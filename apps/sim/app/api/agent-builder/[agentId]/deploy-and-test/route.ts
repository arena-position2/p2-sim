import type { Principal } from '@sim/auth/principal'
import { db } from '@sim/db'
import { agentBuilder, workflowBlocks, workflowEdges } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { sleep } from '@sim/utils/helpers'
import { generateId } from '@sim/utils/id'
import { omit } from '@sim/utils/object'
import { and, eq } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import { joinDeployCurls } from '@/lib/agent-builder/deploy-curls'
import { fillEmptyOAuthCredentials } from '@/lib/agent-builder/fill-oauth-credentials'
import { loadActiveAgentWorkflows } from '@/lib/agent-builder/linked-workflows'
import {
  buildUiResponseMapping,
  buildWorkflowExecuteCurl,
  responseHasBlockOutputs,
  withSelectedOutputs,
} from '@/lib/agent-builder/response-mapping'
import {
  buildStartExecuteBody,
  loadStartInputFormat,
} from '@/lib/agent-builder/start-execute-input'
import {
  finalizeAgentBuilderWorkflows,
  sanitizeBuiltWorkflow,
} from '@/lib/agent-builder/sanitize-built-workflow'
import { checkTerminalOutputPolicy } from '@/lib/agent-builder/terminal-output-policy'
import {
  refreshSavedTestCaseDocumentCurls,
  runAgentTestHarness,
} from '@/lib/agent-builder/test-harness'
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
import { planStream } from '@/lib/workflows/streaming/sections'
import { checkWorkspaceAccess, getUserEntityPermissions } from '@/lib/workspaces/permissions/utils'

const logger = createLogger('AgentBuilderDeployAndTestAPI')

const MAX_RESPONSE_BYTES = 2 * 1024 * 1024
const MAX_PRD_BYTES = 512 * 1024

async function loadPrdContent(workspaceId: string, prdPath: string | null): Promise<string | null> {
  if (!prdPath) return null
  try {
    const segments = prdPath.split('/').filter(Boolean)
    const fileName = segments.pop()
    if (!fileName) return null
    const folderId =
      segments.length > 0 ? await findWorkspaceFileFolderIdByPath(workspaceId, segments) : null
    const fileRecord = await getWorkspaceFileByName(workspaceId, fileName, {
      folderId: folderId ?? null,
    })
    if (!fileRecord) return null
    const buffer = await fetchWorkspaceFileBuffer(fileRecord, { maxBytes: MAX_PRD_BYTES })
    return buffer.toString('utf-8')
  } catch {
    return null
  }
}

const VALID_INPUT_TYPES = new Set([
  'string',
  'number',
  'boolean',
  'object',
  'array',
  'files',
  'file[]',
])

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
  principal: Principal
  userEmail: string
  agentName: string
  agentSlug: string
  goals: string
  workflowId: string
  /** Name used for the API key and as the response-file label. */
  label: string
  /** File name stem for the saved response, unique per workflow within the agent. */
  responseFileSlug: string
  /** Linked workflows drop unused reserved Start fields. The primary chat contract keeps them. */
  pruneReservedStartFields?: boolean
}

function normalizeWorkflowInputType(rawType: unknown): string {
  if (typeof rawType !== 'string') return 'string'
  const lower = rawType.trim().toLowerCase()
  if (VALID_INPUT_TYPES.has(lower)) return lower
  if (lower === 'json' || lower === 'dict' || lower === 'map' || lower === 'record') return 'object'
  if (lower === 'int' || lower === 'integer' || lower === 'float' || lower === 'decimal') {
    return 'number'
  }
  if (lower === 'bool') return 'boolean'
  if (lower === 'list') return 'array'
  if (lower === 'file') return 'files'
  return 'string'
}

/**
 * Sanitizes any invalid Copilot-generated `inputFormat` field types (such as `"json"`)
 * on workflow trigger blocks so deployment validation succeeds.
 */
async function sanitizeWorkflowInputFormats(workflowId: string): Promise<boolean> {
  const blocks = await db
    .select({ id: workflowBlocks.id, subBlocks: workflowBlocks.subBlocks })
    .from(workflowBlocks)
    .where(eq(workflowBlocks.workflowId, workflowId))

  let graphChanged = false
  for (const block of blocks) {
    const subBlocks = block.subBlocks as Record<string, { value?: unknown } | undefined> | null
    const inputFormat = subBlocks?.inputFormat
    if (!inputFormat || !Array.isArray(inputFormat.value)) continue

    let changed = false
    const sanitized = inputFormat.value.map((field: unknown) => {
      if (!field || typeof field !== 'object') return field
      const record = field as Record<string, unknown>
      if (record.type !== undefined) {
        const normalized = normalizeWorkflowInputType(record.type)
        if (normalized !== record.type) {
          changed = true
          return { ...record, type: normalized }
        }
      }
      return field
    })

    if (changed && subBlocks) {
      graphChanged = true
      await db
        .update(workflowBlocks)
        .set({
          subBlocks: {
            ...subBlocks,
            inputFormat: {
              ...inputFormat,
              value: sanitized,
            },
          },
        })
        .where(eq(workflowBlocks.id, block.id))
    }
  }
  return graphChanged
}

function toAgentSlug(agentName: string): string {
  const slug = agentName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64)
  return slug || 'agent'
}

function isSuccessStatus(status: number | null | undefined): status is number {
  return typeof status === 'number' && status >= 200 && status < 300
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
    agentName,
    agentSlug,
    goals,
    workflowId,
    label,
    responseFileSlug,
    pruneReservedStartFields = true,
  } = params

  // The browser origin can be https while this process listens on http.
  // Self-calls use the internal base URL so they do not open a TLS handshake against that port.
  const internalOrigin = getInternalApiBaseUrl()
  const publicOrigin = getBaseUrl()

  // Sanitize any invalid Start trigger inputFormat types (e.g. "json" -> "object")
  // and ensure connected user OAuth credentials are wired onto blocks before deploying.
  const sanitized = await sanitizeWorkflowInputFormats(workflowId)
  const repaired = await sanitizeBuiltWorkflow(workflowId, { pruneReservedStartFields })
  const filledCredentials = await fillEmptyOAuthCredentials({ workflowId, workspaceId, userId })
  const graphChanged = sanitized || repaired || filledCredentials > 0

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
  const inputFormat = await loadStartInputFormat(workflowId)
  let payload = buildStartExecuteBody(inputFormat, `Initial test run for ${agentName}: ${goals}`)
  const [blockRows, edgeRows] = await Promise.all([
    db
      .select({
        id: workflowBlocks.id,
        type: workflowBlocks.type,
        name: workflowBlocks.name,
        positionX: workflowBlocks.positionX,
        positionY: workflowBlocks.positionY,
      })
      .from(workflowBlocks)
      .where(eq(workflowBlocks.workflowId, workflowId)),
    db
      .select({
        sourceBlockId: workflowEdges.sourceBlockId,
        targetBlockId: workflowEdges.targetBlockId,
      })
      .from(workflowEdges)
      .where(eq(workflowEdges.workflowId, workflowId)),
  ])
  const streamPlan = planStream(
    blockRows.map((row) => {
      const x = Number(row.positionX)
      const y = Number(row.positionY)
      return {
        id: row.id,
        type: row.type,
        name: row.name.trim() || row.type || 'Step',
        ...(Number.isFinite(x) ? { x } : {}),
        ...(Number.isFinite(y) ? { y } : {}),
      }
    }),
    edgeRows
  )

  let executeStatus = 200
  let responseBody = ''
  try {
    const firstExecutionId = generateId()
    // boundary-raw-fetch: invoke deployed workflow execute endpoint with newly created workspace API key
    const execResponse = await fetch(internalExecuteUrl, {
      method: 'POST',
      headers: {
        'X-API-Key': plainApiKey,
        [WORKFLOW_EXECUTION_ID_HEADER]: firstExecutionId,
        ...(userEmail ? { 'X-Sim-Email': userEmail } : {}),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })
    executeStatus = execResponse.status
    // Persist raw wire body for JSON Render binding (pretty-print only — no trace enrich).
    const rawText = await execResponse.text()
    try {
      responseBody = JSON.stringify(JSON.parse(rawText), null, 2)
    } catch {
      responseBody = rawText
    }

    // Bake selectedOutputs into the curl only when a second raw execute already returns wire blockOutputs.
    const mapping = buildUiResponseMapping(responseBody)
    if (
      !streamPlan.fields.stream &&
      mapping &&
      mapping.selectedOutputs.length > 0 &&
      executeStatus >= 200 &&
      executeStatus < 300
    ) {
      const verifiedPayload = withSelectedOutputs(payload, mapping.selectedOutputs)
      const verifyExecutionId = generateId()
      // boundary-raw-fetch: re-execute with selectedOutputs to verify live blockOutputs shape
      const verifyResponse = await fetch(internalExecuteUrl, {
        method: 'POST',
        headers: {
          'X-API-Key': plainApiKey,
          [WORKFLOW_EXECUTION_ID_HEADER]: verifyExecutionId,
          ...(userEmail ? { 'X-Sim-Email': userEmail } : {}),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(verifiedPayload),
      })
      if (verifyResponse.ok) {
        const verifyText = await verifyResponse.text()
        let verifiedBody = verifyText
        try {
          verifiedBody = JSON.stringify(JSON.parse(verifyText), null, 2)
        } catch {}
        if (responseHasBlockOutputs(verifiedBody)) {
          payload = verifiedPayload
          responseBody = verifiedBody
          executeStatus = verifyResponse.status
        } else {
          logger.warn('selectedOutputs verify lacked wire blockOutputs; curl stays input-only', {
            workflowId,
            selectedOutputs: mapping.selectedOutputs,
          })
        }
      } else {
        logger.warn('selectedOutputs verify execute failed; curl stays input-only', {
          workflowId,
          status: verifyResponse.status,
          selectedOutputs: mapping.selectedOutputs,
        })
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

  const curlPayload: Record<string, unknown> = streamPlan.fields.stream
    ? {
        ...omit(payload, ['selectedOutputs']),
        stream: true,
        includeSteps: true,
        ...(streamPlan.sections.length > 0 ? { sections: streamPlan.sections } : {}),
      }
    : payload

  const curlCommand = buildWorkflowExecuteCurl({
    executeUrl,
    apiKey: plainApiKey,
    userEmail,
    payload: curlPayload,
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
    if (!saved || !agent.workflowId) {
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
    const finalizedWorkflowIds = await finalizeAgentBuilderWorkflows({
      primaryWorkflowId: workflowId,
      workflowIds: [workflowId, ...(agent.workflowIds ?? [])],
    })
    if (
      finalizedWorkflowIds.length !== (agent.workflowIds ?? []).length ||
      finalizedWorkflowIds.some((id, index) => id !== (agent.workflowIds ?? [])[index])
    ) {
      await db
        .update(agentBuilder)
        .set({ workflowIds: finalizedWorkflowIds })
        .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))
      agent.workflowIds = finalizedWorkflowIds
    }
    const agentSlug = toAgentSlug(agent.agentName)
    const cookieHeader = request.headers.get('cookie') ?? ''
    const userEmail = session.user.email ?? ''

    const prdText = await loadPrdContent(workspaceId, agent.prdPath ?? null)
    const terminalCheck = await checkTerminalOutputPolicy(workflowId, { prdText })
    if (!terminalCheck.ok) {
      logger.warn('Terminal output policy rejected deploy', {
        agentId,
        workflowId,
        expected: terminalCheck.expected,
        issues: terminalCheck.issues,
      })
      return NextResponse.json(
        {
          error:
            terminalCheck.issues[0] ??
            'Workflow terminal must be Response for structured output, or Agent for text.',
          issues: terminalCheck.issues,
          expected: terminalCheck.expected,
        },
        { status: 400 }
      )
    }
    if (terminalCheck.issues.length > 0) {
      logger.info('Terminal output policy soft warnings', {
        agentId,
        workflowId,
        expected: terminalCheck.expected,
        issues: terminalCheck.issues,
      })
    }

    const sharedParams = {
      cookieHeader,
      workspaceId,
      userId,
      principal: { kind: 'session' as const, userId, sessionId: session.session.id },
      userEmail,
      agentName: agent.agentName,
      agentSlug,
      goals: agent.goals,
    }

    const savedPrimary =
      !regenerate && agent.deployResult && isSuccessStatus(agent.deployResult.executeStatus)
        ? agent.deployResult
        : null

    let anyFreshRun = false
    let graphChanged = false
    let linkedFreshDeploy = false

    // Deploy linked workflows first. A deployed parent run calls the deployed child.
    const linkedTargets = await loadActiveAgentWorkflows(
      workspaceId,
      (agent.workflowIds ?? []).filter((id) => id !== workflowId)
    )
    const savedLinked = regenerate ? [] : (agent.deployResult?.linkedWorkflows ?? [])
    const linkedOutcomes: LinkedWorkflowOutcome[] = []
    for (const target of linkedTargets) {
      const saved = savedLinked.find(
        (entry) => entry.workflowId === target.id && Boolean(entry.curlCommand?.trim())
      )
      if (saved) {
        linkedOutcomes.push({
          stored: { ...saved, workflowName: target.name },
          responseBody: await readStoredResponseBody(workspaceId, saved.responseFilePath),
          graphChanged: false,
        })
        continue
      }

      anyFreshRun = true
      linkedFreshDeploy = true
      const linkedTerminal = await checkTerminalOutputPolicy(target.id, { expected: 'unknown' })
      if (!linkedTerminal.ok) {
        const message =
          linkedTerminal.issues[0] ??
          'Linked workflow terminal must be Response for structured output, or Agent for text.'
        logger.warn('Terminal output policy rejected linked deploy', {
          agentId,
          linkedWorkflowId: target.id,
          expected: linkedTerminal.expected,
          issues: linkedTerminal.issues,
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
        continue
      }

      try {
        const outcome = await deployAndTestWorkflow({
          ...sharedParams,
          workflowId: target.id,
          label: target.name,
          responseFileSlug: `${agentSlug}-${toAgentSlug(target.name)}-${target.id.slice(-6)}`,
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
        if (outcome.graphChanged) graphChanged = true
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
        const outcome = await deployAndTestWorkflow({
          ...sharedParams,
          workflowId: target.id,
          label: target.name,
          responseFileSlug: `${agentSlug}-${toAgentSlug(target.name)}-${target.id.slice(-6)}`,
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
        if (outcome.graphChanged) graphChanged = true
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
        primaryOutcome = await deployAndTestWorkflow({
          ...sharedParams,
          workflowId,
          label: agent.agentName,
          responseFileSlug: agentSlug,
          pruneReservedStartFields: false,
        })
      } catch (error) {
        return NextResponse.json(
          { error: getErrorMessage(error, 'Failed to deploy workflow') },
          { status: 500 }
        )
      }
      anyFreshRun = true
      graphChanged = primaryOutcome.graphChanged || graphChanged
    }

    const linkedStored = linkedOutcomes.map((outcome) => outcome.stored)
    const nextStatus = 'DEPLOYED'
    const nextStage = 'DEPLOYED'

    if (anyFreshRun) {
      await db
        .update(agentBuilder)
        .set({
          status: nextStatus,
          currentStage: nextStage,
          deployResult: { ...primaryOutcome.stored, linkedWorkflows: linkedStored },
        })
        .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))

      logger.info('Deployed and tested agent builder workflows', {
        agentId,
        workflowId,
        workspaceId,
        linkedWorkflowCount: linkedOutcomes.length,
        linkedFailureCount: linkedStored.filter((entry) => entry.error !== null).length,
      })
    }

    const savedCaseCount = agent.testCasesResult?.testCases.length ?? 0
    const deployedCurls = joinDeployCurls({
      curlCommand: primaryOutcome.stored.curlCommand,
      linkedWorkflows: linkedOutcomes.map((outcome) => outcome.stored),
    })
    const shouldRunHarness =
      Boolean(primaryOutcome.stored.curlCommand) &&
      (regenerate || savedCaseCount === 0 || graphChanged || linkedFreshDeploy)
    if (shouldRunHarness) {
      try {
        await runAgentTestHarness({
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
        })
      } catch (error) {
        logger.warn('Test harness failed after deploy', {
          agentId,
          workflowId,
          error: getErrorMessage(error, 'Test harness failed'),
        })
      }
    } else if (savedCaseCount > 0 && deployedCurls) {
      try {
        await refreshSavedTestCaseDocumentCurls({
          agentId,
          workspaceId,
          userId,
          curlCommand: deployedCurls,
        })
      } catch (error) {
        logger.warn('Could not write deployed curls into the test-case document', {
          agentId,
          workflowId,
          error: getErrorMessage(error, 'Could not update the test-case document'),
        })
      }
    }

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
