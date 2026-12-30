import { db } from '@sim/db'
import { agentBuilder } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { sleep } from '@sim/utils/helpers'
import { generateId } from '@sim/utils/id'
import { and, eq } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import { type AgentSpecWorkflow, executeEnvelopeForWorkflow } from '@/lib/agent-builder/agent-spec'
import { joinDeployCurls } from '@/lib/agent-builder/deploy-curls'
import { freezeAgentGraphs } from '@/lib/agent-builder/graph-freeze'
import { ownedGraphHash } from '@/lib/agent-builder/graph-gate'
import { consumeExecuteStream, pollWorkflowJob } from '@/lib/agent-builder/harness-run'
import {
  assignOwnedWorkflowsToSpecApis,
  loadActiveAgentWorkflows,
} from '@/lib/agent-builder/linked-workflows'
import { buildWorkflowExecuteCurl } from '@/lib/agent-builder/response-mapping'
import { requireConfirmedAgentSpec } from '@/lib/agent-builder/spec-store'
import { disconnectedSpecTools } from '@/lib/agent-builder/spec-tools'
import { fillDummyInputs } from '@/lib/agent-builder/suite-judge'
import { caseFailedUnexpectedly } from '@/lib/agent-builder/test-cases'
import { runAgentTestHarness } from '@/lib/agent-builder/test-harness'
import {
  deployAndTestAgentBuilderContract,
  getDeployAndTestAgentBuilderContract,
} from '@/lib/api/contracts/agent-builder'
import { WORKFLOW_EXECUTION_ID_HEADER } from '@/lib/api/contracts/workflows'
import { parseRequest } from '@/lib/api/server'
import { performCreateWorkspaceApiKey } from '@/lib/api-key/orchestration'
import { getSession } from '@/lib/auth'
import { getBaseUrl, getInternalApiBaseUrl } from '@/lib/core/utils/urls'
import { withRouteHandler } from '@/lib/core/utils/with-route-handler'
import {
  ensureWorkspaceFileFolderPath,
  findWorkspaceFileFolderIdByPath,
} from '@/lib/uploads/contexts/workspace/file-folder-manager'
import {
  fetchWorkspaceFileBuffer,
  getWorkspaceFileByName,
  uploadWorkspaceFile,
} from '@/lib/uploads/contexts/workspace/file-manager'
import { performFullDeploy } from '@/lib/workflows/orchestration/deploy'
import { loadWorkflowFromNormalizedTables } from '@/lib/workflows/persistence/utils'
import {
  AGENT_STREAM_PROTOCOL_HEADER_LABEL,
  AGENT_STREAM_PROTOCOL_V1,
} from '@/lib/workflows/streaming/agent-stream-protocol'
import { checkWorkspaceAccess, getUserEntityPermissions } from '@/lib/workspaces/permissions/utils'

const logger = createLogger('AgentBuilderDeployAndTestAPI')

const MAX_RESPONSE_BYTES = 2 * 1024 * 1024

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

type StoredDeployResult = NonNullable<(typeof agentBuilder)['$inferSelect']['deployResult']>
type StoredDeployFields = Omit<StoredDeployResult, 'linkedWorkflows'>
type StoredLinkedWorkflow = NonNullable<StoredDeployResult['linkedWorkflows']>[number]
type LinkedWorkflowResponse = StoredLinkedWorkflow & { responseBody: string }

interface DeployedWorkflowOutcome {
  stored: StoredDeployFields
  responseBody: string
  graphChanged: boolean
}

interface LinkedWorkflowOutcome {
  stored: StoredLinkedWorkflow
  responseBody: string
  graphChanged: boolean
}

interface DeployWorkflowParams {
  cookieHeader: string
  workspaceId: string
  userId: string
  userEmail: string
  agentSlug: string
  workflowId: string
  /** Name used for the API key and as the response-file label. */
  label: string
  /** File name stem for the saved response, unique per workflow within the agent. */
  responseFileSlug: string
  specWorkflow: AgentSpecWorkflow
}

function toAgentSlug(agentName: string): string {
  const slug = agentName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64)
  return slug || 'agent'
}

function toPrimaryFields(result: StoredDeployResult): StoredDeployFields {
  return {
    apiKeyId: result.apiKeyId,
    apiKeyName: result.apiKeyName,
    deploymentVersion: result.deploymentVersion,
    curlCommand: result.curlCommand,
    executeStatus: result.executeStatus,
    responseFilePath: result.responseFilePath,
    responseFileName: result.responseFileName,
    specFingerprint: result.specFingerprint,
    graphHash: result.graphHash,
  }
}

async function readStoredResponseBody(
  workspaceId: string,
  responseFilePath: string | null
): Promise<string> {
  if (!responseFilePath) return ''
  try {
    const segments = responseFilePath.split('/').filter(Boolean)
    const fileName = segments.pop()
    if (!fileName) return ''
    const folderId =
      segments.length > 0 ? await findWorkspaceFileFolderIdByPath(workspaceId, segments) : null
    const fileRecord = await getWorkspaceFileByName(workspaceId, fileName, {
      folderId: folderId ?? null,
    })
    if (!fileRecord) return ''
    const buffer = await fetchWorkspaceFileBuffer(fileRecord, {
      maxBytes: MAX_RESPONSE_BYTES,
    })
    return buffer.toString('utf-8')
  } catch (error) {
    logger.warn('Could not read saved deploy response file', {
      responseFilePath,
      error: getErrorMessage(error),
    })
    return ''
  }
}

async function readLinkedWorkflowResponses(
  workspaceId: string,
  stored: StoredLinkedWorkflow[]
): Promise<LinkedWorkflowResponse[]> {
  const responses: LinkedWorkflowResponse[] = []
  for (const item of stored) {
    responses.push({
      ...item,
      responseBody: await readStoredResponseBody(workspaceId, item.responseFilePath),
    })
  }
  return responses
}

/**
 * Deploys one workflow, creates a workspace API key for it, runs its start trigger once,
 * and saves the response as a workspace file. Throws when the deploy fails.
 */
async function deployAndTestWorkflow(
  params: DeployWorkflowParams
): Promise<DeployedWorkflowOutcome> {
  const {
    cookieHeader,
    workspaceId,
    userId,
    userEmail,
    agentSlug,
    workflowId,
    label,
    responseFileSlug,
    specWorkflow,
  } = params

  // The browser origin can be https while this process listens on http.
  // Self-calls use the internal base URL so they do not open a TLS handshake against that port.
  const internalOrigin = getInternalApiBaseUrl()
  const publicOrigin = getBaseUrl()
  const graphChanged = false

  // Deploy the workflow via the official Deploy API endpoint
  let deploymentVersion: number | null = null
  // boundary-raw-fetch: invoke internal workflow deploy API with caller session cookie
  const deployApiResponse = await fetch(`${internalOrigin}/api/workflows/${workflowId}/deploy`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(cookieHeader ? { cookie: cookieHeader } : {}),
    },
    body: JSON.stringify({ deployChatEnabled: false }),
  })

  if (deployApiResponse.ok) {
    try {
      const deployJson = (await deployApiResponse.json()) as {
        version?: number
        activeDeployment?: { version?: number }
      }
      deploymentVersion = deployJson.version ?? deployJson.activeDeployment?.version ?? null
    } catch {
      deploymentVersion = null
    }
  } else {
    const deployFallback = await performFullDeploy({
      workflowId,
      userId,
    })
    if (!deployFallback.success) {
      const errText = await deployApiResponse.text().catch(() => '')
      throw new Error(
        deployFallback.error ??
          (errText || `Failed to deploy workflow (${deployApiResponse.status})`)
      )
    }
    deploymentVersion = deployFallback.version ?? null
  }

  // Poll deployment status briefly so async outbox activation completes before calling /execute
  for (let attempt = 0; attempt < 16; attempt++) {
    // boundary-raw-fetch: poll internal workflow deployment status until active
    const statusRes = await fetch(`${internalOrigin}/api/workflows/${workflowId}/deploy`, {
      method: 'GET',
      headers: cookieHeader ? { cookie: cookieHeader } : undefined,
    })
    if (statusRes.ok) {
      const statusJson = (await statusRes.json()) as {
        isDeployed?: boolean
        activeDeployment?: { version?: number } | null
        latestDeploymentAttempt?: {
          status?: string
          error?: { message?: string } | null
        } | null
      }
      if (statusJson.isDeployed) {
        deploymentVersion = statusJson.activeDeployment?.version ?? deploymentVersion
        break
      }
      if (statusJson.latestDeploymentAttempt?.status === 'failed') {
        throw new Error(
          statusJson.latestDeploymentAttempt.error?.message ?? 'Workflow deployment failed'
        )
      }
    }
    await sleep(500)
  }

  const apiKeyResult = await performCreateWorkspaceApiKey({
    workspaceId,
    userId,
    name: `${label} Key (${Date.now().toString(36)})`,
  })

  if (!apiKeyResult.success || !apiKeyResult.key) {
    throw new Error(apiKeyResult.error ?? 'Failed to create workspace API key')
  }

  const plainApiKey = apiKeyResult.key.key
  const executeUrl = `${publicOrigin}/api/workflows/${workflowId}/execute`
  const internalExecuteUrl = `${internalOrigin}/api/workflows/${workflowId}/execute`
  const loadedGraph = await loadWorkflowFromNormalizedTables(workflowId)
  const envelope = executeEnvelopeForWorkflow(
    specWorkflow,
    loadedGraph ? { blocks: loadedGraph.blocks, edges: loadedGraph.edges } : undefined
  )
  const filled = await fillDummyInputs({
    workflow: specWorkflow,
    sample: {
      id: 'deploy-sample',
      title: specWorkflow.name,
      description: specWorkflow.name,
      workflowName: specWorkflow.name,
      kind: 'happy',
      input: Object.fromEntries(
        specWorkflow.startInputs.map((field) => [field.name, field.example])
      ),
      assertions: [],
      expectedStatus: '2xx',
      expectedResult: specWorkflow.name,
    },
    workspaceId,
    userId,
    agentSlug,
  })
  if (filled.error) {
    throw new Error(filled.error)
  }
  const payload: Record<string, unknown> = {
    ...filled.input,
    ...(envelope.stream ? { stream: true } : {}),
    ...(envelope.includeSteps ? { includeSteps: true } : {}),
    ...(envelope.includeThinking ? { includeThinking: true } : {}),
    ...(envelope.includeToolCalls ? { includeToolCalls: true } : {}),
  }
  const extraHeaders: Record<string, string> = {
    ...(envelope.stream ? { [AGENT_STREAM_PROTOCOL_HEADER_LABEL]: AGENT_STREAM_PROTOCOL_V1 } : {}),
    ...(envelope.async ? { 'X-Execution-Mode': 'async' } : {}),
  }
  const executeHeaders: Record<string, string> = {
    'X-API-Key': plainApiKey,
    ...(userEmail ? { 'X-Sim-Email': userEmail } : {}),
    'Content-Type': 'application/json',
    ...extraHeaders,
  }

  let executeStatus = 200
  let responseBody = ''
  try {
    const firstExecutionId = generateId()
    // boundary-raw-fetch: invoke deployed workflow execute endpoint with newly created workspace API key
    const execResponse = await fetch(internalExecuteUrl, {
      method: 'POST',
      headers: {
        ...executeHeaders,
        [WORKFLOW_EXECUTION_ID_HEADER]: firstExecutionId,
      },
      body: JSON.stringify(payload),
    })
    executeStatus = execResponse.status
    if (envelope.async) {
      const json: unknown = await execResponse.json().catch(() => null)
      if (execResponse.status !== 202 || !isRecord(json) || typeof json.jobId !== 'string') {
        responseBody = JSON.stringify(json ?? { error: 'Async execute failed.' }, null, 2)
      } else {
        const polled = await pollWorkflowJob({
          jobId: json.jobId,
          headers: executeHeaders,
        })
        executeStatus = polled.statusCode
        responseBody = JSON.stringify(polled.body, null, 2)
      }
    } else if (envelope.stream) {
      if (!execResponse.ok || !execResponse.body) {
        const rawText = await execResponse.text()
        try {
          responseBody = JSON.stringify(JSON.parse(rawText), null, 2)
        } catch {
          responseBody = rawText || JSON.stringify({ error: `HTTP ${execResponse.status}` })
        }
      } else {
        const consumed = await consumeExecuteStream(execResponse.body)
        if (consumed.finalData === undefined || consumed.finalData === null) {
          executeStatus = 500
          responseBody = JSON.stringify(
            { error: consumed.error ?? 'Stream ended without a final frame.' },
            null,
            2
          )
        } else {
          responseBody = JSON.stringify(consumed.finalData, null, 2)
        }
      }
    } else {
      const rawText = await execResponse.text()
      try {
        responseBody = JSON.stringify(JSON.parse(rawText), null, 2)
      } catch {
        responseBody = rawText
      }
    }
  } catch (error) {
    executeStatus = 500
    responseBody = JSON.stringify(
      { error: getErrorMessage(error, 'Failed to execute deployed workflow') },
      null,
      2
    )
  }

  const curlCommand = buildWorkflowExecuteCurl({
    executeUrl,
    apiKey: plainApiKey,
    userEmail,
    payload,
    extraHeaders,
  })

  const folderSegments = ['agent-builder', agentSlug]
  const { folderId } = await ensureWorkspaceFileFolderPath({
    workspaceId,
    userId,
    pathSegments: folderSegments,
  })

  const uploaded = await uploadWorkspaceFile(
    workspaceId,
    userId,
    Buffer.from(responseBody, 'utf-8'),
    `${responseFileSlug}-response.json`,
    'application/json',
    {
      folderId,
      notifyWorkspaceChange: true,
    }
  )

  return {
    stored: {
      apiKeyId: apiKeyResult.key.id,
      apiKeyName: apiKeyResult.key.name,
      deploymentVersion,
      curlCommand,
      executeStatus,
      responseFilePath: `${folderSegments.join('/')}/${uploaded.name}`,
      responseFileName: uploaded.name,
    },
    responseBody,
    graphChanged,
  }
}

export const GET = withRouteHandler(
  async (request: NextRequest, context: { params: Promise<{ agentId: string }> }) => {
    const session = await getSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const parsed = await parseRequest(getDeployAndTestAgentBuilderContract, request, context)
    if (!parsed.success) {
      return parsed.response
    }

    const { agentId } = parsed.data.params
    const { workspaceId } = parsed.data.query

    const permission = await getUserEntityPermissions(session.user.id, 'workspace', workspaceId)
    if (!permission) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const [agent] = await db
      .select()
      .from(agentBuilder)
      .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))
      .limit(1)

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    const saved = agent.deployResult ?? null
    if (!saved || !agent.workflowId || agent.status !== 'DEPLOYED') {
      return NextResponse.json({ result: null })
    }

    const responseBody = await readStoredResponseBody(workspaceId, saved.responseFilePath)
    const linkedWorkflows = await readLinkedWorkflowResponses(
      workspaceId,
      saved.linkedWorkflows ?? []
    )

    return NextResponse.json({
      result: {
        workflowId: agent.workflowId,
        ...toPrimaryFields(saved),
        responseBody,
        linkedWorkflows,
        status: agent.status ?? 'DEPLOYED',
        currentStage: agent.currentStage ?? 'DEPLOYED',
      },
    })
  }
)

export const POST = withRouteHandler(
  async (request: NextRequest, context: { params: Promise<{ agentId: string }> }) => {
    const session = await getSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const parsed = await parseRequest(deployAndTestAgentBuilderContract, request, context)
    if (!parsed.success) {
      return parsed.response
    }

    const { agentId } = parsed.data.params
    const { workspaceId, regenerate = false } = parsed.data.body
    const userId = session.user.id

    const access = await checkWorkspaceAccess(workspaceId, userId)
    if (!access.hasAccess || (!access.canWrite && !access.canAdmin)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const [agent] = await db
      .select()
      .from(agentBuilder)
      .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))
      .limit(1)

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    if (!agent.workflowId) {
      return NextResponse.json(
        { error: 'Workflow has not been created for this agent yet' },
        { status: 400 }
      )
    }

    const workflowId = agent.workflowId
    let loadedSpec
    try {
      loadedSpec = await requireConfirmedAgentSpec({
        workspaceId,
        prdPath: agent.prdPath ?? null,
        agentName: agent.agentName,
        agentId,
      })
    } catch (error) {
      return NextResponse.json({ error: getErrorMessage(error) }, { status: 409 })
    }
    const spec = loadedSpec.stored.spec
    const heldSecretTypes = new Set(
      Object.keys(agent.toolSecrets ?? {}).filter((blockType) => blockType.length > 0)
    )
    const disconnected = await disconnectedSpecTools({
      spec,
      workspaceId,
      userId,
      heldSecretTypes,
    })
    if (disconnected.length > 0) {
      return NextResponse.json(
        { error: `Connect required tools before deploy: ${disconnected.join(', ')}.` },
        { status: 409 }
      )
    }
    const draftCases = agent.testCasesResult?.testCases ?? []
    const needsDraftSuite = spec.workflows.some((workflow) => workflow.responseStyle !== 'async')
    const draftFailed =
      (needsDraftSuite && draftCases.length === 0) ||
      draftCases.some((sample) => caseFailedUnexpectedly(sample))
    if (draftFailed) {
      return NextResponse.json(
        { error: 'Deploy stays closed until the draft suite passes.' },
        { status: 409 }
      )
    }

    const frozen = await freezeAgentGraphs({
      spec,
      workspaceId,
      userId,
      sessionId: session.session?.id ?? userId,
      agentId,
      primaryWorkflowId: workflowId,
      workflowIds: [workflowId, ...(agent.workflowIds ?? [])],
    })
    if (frozen.issues.length > 0) {
      return NextResponse.json(
        {
          error: frozen.issues
            .flatMap((item) => item.issues.map((issue) => `${item.name}: ${issue}`))
            .join(' '),
        },
        { status: 409 }
      )
    }
    agent.workflowIds = frozen.workflowIds
    await db
      .update(agentBuilder)
      .set({ workflowIds: frozen.workflowIds })
      .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))

    const agentSlug = toAgentSlug(agent.agentName)
    const cookieHeader = request.headers.get('cookie') ?? ''
    const userEmail = session.user.email ?? ''
    const graphHash = await ownedGraphHash(frozen.workflowIds)
    const ownedForSpec = await loadActiveAgentWorkflows(workspaceId, frozen.workflowIds)
    const assignedForSpec = assignOwnedWorkflowsToSpecApis(
      spec.workflows.map((workflow) => workflow.name),
      ownedForSpec,
      workflowId
    )
    const specWorkflowFor = (targetWorkflowId: string): AgentSpecWorkflow | undefined => {
      const specName = assignedForSpec.find(
        (entry) => entry.workflowId === targetWorkflowId
      )?.specName
      return spec.workflows.find((entry) => entry.name === specName)
    }

    const sharedParams = {
      cookieHeader,
      workspaceId,
      userId,
      userEmail,
      agentSlug,
    }

    const savedPrimary =
      !regenerate &&
      agent.deployResult &&
      agent.deployResult.specFingerprint === loadedSpec.stored.fingerprint &&
      agent.deployResult.graphHash === graphHash &&
      agent.deployResult.deploymentVersion != null
        ? agent.deployResult
        : null

    let anyFreshRun = false

    // Deploy linked workflows first. A deployed parent run calls the deployed child.
    const linkedTargets = (
      await loadActiveAgentWorkflows(
        workspaceId,
        (agent.workflowIds ?? []).filter((id) => id !== workflowId)
      )
    ).sort((left, right) => {
      const leftNested = specWorkflowFor(left.id)?.nested === true ? 0 : 1
      const rightNested = specWorkflowFor(right.id)?.nested === true ? 0 : 1
      return leftNested - rightNested
    })
    const savedLinked = regenerate ? [] : (agent.deployResult?.linkedWorkflows ?? [])
    const linkedOutcomes: LinkedWorkflowOutcome[] = []
    for (const target of linkedTargets) {
      const saved = savedPrimary
        ? savedLinked.find(
            (entry) => entry.workflowId === target.id && Boolean(entry.curlCommand?.trim())
          )
        : undefined
      if (saved) {
        linkedOutcomes.push({
          stored: { ...saved, workflowName: target.name },
          responseBody: await readStoredResponseBody(workspaceId, saved.responseFilePath),
          graphChanged: false,
        })
        continue
      }

      anyFreshRun = true
      try {
        const specWorkflow = specWorkflowFor(target.id)
        if (!specWorkflow) {
          throw new Error(`Linked workflow "${target.name}" is not declared in the spec.`)
        }
        const outcome = await deployAndTestWorkflow({
          ...sharedParams,
          workflowId: target.id,
          label: target.name,
          responseFileSlug: `${agentSlug}-${toAgentSlug(target.name)}-${target.id.slice(-6)}`,
          specWorkflow,
        })
        linkedOutcomes.push({
          stored: {
            workflowId: target.id,
            workflowName: target.name,
            ...outcome.stored,
            error: null,
          },
          responseBody: outcome.responseBody,
          graphChanged: outcome.graphChanged,
        })
      } catch (error) {
        const message = getErrorMessage(error, 'Failed to deploy workflow')
        logger.warn('Could not deploy linked agent workflow', {
          agentId,
          linkedWorkflowId: target.id,
          error: message,
        })
        linkedOutcomes.push({
          stored: {
            workflowId: target.id,
            workflowName: target.name,
            error: message,
            apiKeyId: null,
            apiKeyName: null,
            deploymentVersion: null,
            curlCommand: null,
            executeStatus: null,
            responseFilePath: null,
            responseFileName: null,
          },
          responseBody: '',
          graphChanged: false,
        })
      }
    }

    for (let index = 0; index < linkedOutcomes.length; index++) {
      const current = linkedOutcomes[index]
      if (current.stored.curlCommand?.trim()) continue
      const target = linkedTargets.find((entry) => entry.id === current.stored.workflowId)
      if (!target) continue
      try {
        const specWorkflow = specWorkflowFor(target.id)
        if (!specWorkflow) {
          throw new Error(`Linked workflow "${target.name}" is not declared in the spec.`)
        }
        const outcome = await deployAndTestWorkflow({
          ...sharedParams,
          workflowId: target.id,
          label: target.name,
          responseFileSlug: `${agentSlug}-${toAgentSlug(target.name)}-${target.id.slice(-6)}`,
          specWorkflow,
        })
        linkedOutcomes[index] = {
          stored: {
            workflowId: target.id,
            workflowName: target.name,
            ...outcome.stored,
            error: null,
          },
          responseBody: outcome.responseBody,
          graphChanged: outcome.graphChanged,
        }
      } catch (error) {
        const message = getErrorMessage(error, 'Failed to deploy workflow')
        linkedOutcomes[index] = {
          ...current,
          stored: { ...current.stored, error: message },
        }
      }
    }

    const linkedFailure = linkedOutcomes.find((outcome) => !outcome.stored.curlCommand?.trim())
    if (linkedFailure) {
      if (agent.deployResult) {
        await db
          .update(agentBuilder)
          .set({
            deployResult: {
              ...agent.deployResult,
              linkedWorkflows: linkedOutcomes.map((outcome) => outcome.stored),
            },
          })
          .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))
      }
      return NextResponse.json(
        {
          error:
            linkedFailure.stored.error ??
            `Could not deploy linked workflow ${linkedFailure.stored.workflowName}.`,
        },
        { status: 500 }
      )
    }

    let primaryOutcome: DeployedWorkflowOutcome
    if (savedPrimary) {
      primaryOutcome = {
        stored: toPrimaryFields(savedPrimary),
        responseBody: await readStoredResponseBody(workspaceId, savedPrimary.responseFilePath),
        graphChanged: false,
      }
    } else {
      try {
        const specWorkflow = specWorkflowFor(workflowId)
        if (!specWorkflow) {
          throw new Error('Primary spec workflow is missing.')
        }
        primaryOutcome = await deployAndTestWorkflow({
          ...sharedParams,
          workflowId,
          label: agent.agentName,
          responseFileSlug: agentSlug,
          specWorkflow,
        })
      } catch (error) {
        return NextResponse.json(
          { error: getErrorMessage(error, 'Failed to deploy workflow') },
          { status: 500 }
        )
      }
      anyFreshRun = true
    }

    const linkedStored = linkedOutcomes.map((outcome) => outcome.stored)
    const nextStatus = 'DEPLOYED'
    const nextStage = 'DEPLOYED'

    if (anyFreshRun) {
      await db
        .update(agentBuilder)
        .set({
          deployResult: {
            ...primaryOutcome.stored,
            specFingerprint: loadedSpec.stored.fingerprint,
            graphHash,
            linkedWorkflows: linkedStored,
          },
        })
        .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))
    }

    const deployedCurls = joinDeployCurls({
      curlCommand: primaryOutcome.stored.curlCommand,
      linkedWorkflows: linkedOutcomes.map((outcome) => outcome.stored),
    })
    if (!primaryOutcome.stored.curlCommand) {
      return NextResponse.json({ error: 'Deploy did not produce an API curl.' }, { status: 500 })
    }
    try {
      const harnessResult = await runAgentTestHarness({
        agentId,
        workspaceId,
        userId,
        userPermission: access.canAdmin ? 'admin' : 'write',
        agentName: agent.agentName,
        goals: agent.goals,
        workflowId,
        workflowIds: agent.workflowIds ?? [],
        prdPath: agent.prdPath ?? null,
        curlCommand: deployedCurls,
        deployed: true,
        userEmail,
      })
      if (
        harnessResult.testCases.length === 0 ||
        harnessResult.testCases.some((sample) => caseFailedUnexpectedly(sample))
      ) {
        return NextResponse.json(
          { error: 'Deployed API-key suite failed. Agent and Test stay incomplete.' },
          { status: 409 }
        )
      }
    } catch (error) {
      return NextResponse.json(
        { error: getErrorMessage(error, 'Test harness failed after deploy') },
        { status: 500 }
      )
    }

    await db
      .update(agentBuilder)
      .set({
        status: nextStatus,
        currentStage: nextStage,
      })
      .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))

    logger.info('Deployed and tested agent builder workflows', {
      agentId,
      workflowId,
      workspaceId,
      linkedWorkflowCount: linkedOutcomes.length,
      linkedFailureCount: linkedStored.filter((entry) => entry.error !== null).length,
    })

    const [freshAgent] = await db
      .select({
        deployResult: agentBuilder.deployResult,
        status: agentBuilder.status,
        currentStage: agentBuilder.currentStage,
      })
      .from(agentBuilder)
      .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))
      .limit(1)
    const freshDeploy = freshAgent?.deployResult
    const freshLinked = await readLinkedWorkflowResponses(
      workspaceId,
      freshDeploy?.linkedWorkflows ?? linkedOutcomes.map((outcome) => outcome.stored)
    )

    return NextResponse.json({
      workflowId,
      ...(freshDeploy ? toPrimaryFields(freshDeploy) : primaryOutcome.stored),
      responseBody: freshDeploy
        ? await readStoredResponseBody(workspaceId, freshDeploy.responseFilePath)
        : primaryOutcome.responseBody,
      linkedWorkflows:
        freshLinked.length > 0
          ? freshLinked
          : linkedOutcomes.map((outcome) => ({
              ...outcome.stored,
              responseBody: outcome.responseBody,
            })),
      status: freshAgent?.status ?? (anyFreshRun ? nextStatus : (agent.status ?? nextStatus)),
      currentStage:
        freshAgent?.currentStage ?? (anyFreshRun ? nextStage : (agent.currentStage ?? nextStage)),
    })
  }
)
