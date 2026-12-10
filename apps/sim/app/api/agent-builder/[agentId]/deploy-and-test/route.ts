import { db } from '@sim/db'
import { agentBuilder, workflowBlocks } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { sleep } from '@sim/utils/helpers'
import { and, eq } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import { fillEmptyOAuthCredentials } from '@/lib/agent-builder/fill-oauth-credentials'
import {
  buildStartExecuteBody,
  loadStartInputFormat,
} from '@/lib/agent-builder/start-execute-input'
import {
  deployAndTestAgentBuilderContract,
  getDeployAndTestAgentBuilderContract,
} from '@/lib/api/contracts/agent-builder'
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
import { checkWorkspaceAccess, getUserEntityPermissions } from '@/lib/workspaces/permissions/utils'

const logger = createLogger('AgentBuilderDeployAndTestAPI')

const MAX_RESPONSE_BYTES = 2 * 1024 * 1024

const VALID_INPUT_TYPES = new Set([
  'string',
  'number',
  'boolean',
  'object',
  'array',
  'files',
  'file[]',
])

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
async function sanitizeWorkflowInputFormats(workflowId: string): Promise<void> {
  const blocks = await db
    .select({ id: workflowBlocks.id, subBlocks: workflowBlocks.subBlocks })
    .from(workflowBlocks)
    .where(eq(workflowBlocks.workflowId, workflowId))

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
}

function toAgentSlug(agentName: string): string {
  const slug = agentName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64)
  return slug || 'agent'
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

    let responseBody = ''
    try {
      const segments = saved.responseFilePath.split('/').filter(Boolean)
      const fileName = segments.pop()
      if (fileName) {
        const folderId =
          segments.length > 0 ? await findWorkspaceFileFolderIdByPath(workspaceId, segments) : null
        const fileRecord = await getWorkspaceFileByName(workspaceId, fileName, {
          folderId: folderId ?? null,
        })
        if (fileRecord) {
          const buffer = await fetchWorkspaceFileBuffer(fileRecord, {
            maxBytes: MAX_RESPONSE_BYTES,
          })
          responseBody = buffer.toString('utf-8')
        }
      }
    } catch (error) {
      logger.warn('Could not read saved deploy response file', {
        agentId,
        responseFilePath: saved.responseFilePath,
        error: getErrorMessage(error),
      })
    }

    return NextResponse.json({
      result: {
        workflowId: agent.workflowId,
        deploymentVersion: saved.deploymentVersion,
        apiKeyId: saved.apiKeyId,
        apiKeyName: saved.apiKeyName,
        curlCommand: saved.curlCommand,
        executeStatus: saved.executeStatus,
        responseFilePath: saved.responseFilePath,
        responseFileName: saved.responseFileName,
        responseBody,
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
    const { workspaceId } = parsed.data.body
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

    if (
      agent.deployResult &&
      agent.deployResult.executeStatus >= 200 &&
      agent.deployResult.executeStatus < 300
    ) {
      let existingBody = ''
      try {
        const segments = agent.deployResult.responseFilePath.split('/').filter(Boolean)
        const fileName = segments.pop()
        if (fileName) {
          const folderId =
            segments.length > 0
              ? await findWorkspaceFileFolderIdByPath(workspaceId, segments)
              : null
          const fileRecord = await getWorkspaceFileByName(workspaceId, fileName, {
            folderId: folderId ?? null,
          })
          if (fileRecord) {
            const buffer = await fetchWorkspaceFileBuffer(fileRecord, {
              maxBytes: MAX_RESPONSE_BYTES,
            })
            existingBody = buffer.toString('utf-8')
          }
        }
      } catch {
        // Return saved metadata even if file read fails
      }

      return NextResponse.json({
        workflowId,
        deploymentVersion: agent.deployResult.deploymentVersion,
        apiKeyId: agent.deployResult.apiKeyId,
        apiKeyName: agent.deployResult.apiKeyName,
        curlCommand: agent.deployResult.curlCommand,
        executeStatus: agent.deployResult.executeStatus,
        responseFilePath: agent.deployResult.responseFilePath,
        responseFileName: agent.deployResult.responseFileName,
        responseBody: existingBody,
        status: agent.status ?? 'DEPLOYED',
        currentStage: agent.currentStage ?? 'DEPLOYED',
      })
    }

    const keyName = `${agent.agentName} Key (${Date.now().toString(36)})`

    const apiKeyResult = await performCreateWorkspaceApiKey({
      workspaceId,
      userId,
      name: keyName,
    })

    if (!apiKeyResult.success || !apiKeyResult.key) {
      return NextResponse.json(
        { error: apiKeyResult.error ?? 'Failed to create workspace API key' },
        { status: 500 }
      )
    }

    const plainApiKey = apiKeyResult.key.key
    // The browser origin can be https while this process listens on http.
    // Self-calls use the internal base URL so they do not open a TLS handshake against that port.
    const internalOrigin = getInternalApiBaseUrl()
    const publicOrigin = getBaseUrl()
    const cookieHeader = request.headers.get('cookie') ?? ''

    // Sanitize any invalid Start trigger inputFormat types (e.g. "json" -> "object")
    // and ensure connected user OAuth credentials are wired onto blocks before deploying.
    await sanitizeWorkflowInputFormats(workflowId)
    await fillEmptyOAuthCredentials({ workflowId, workspaceId, userId })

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
        return NextResponse.json(
          {
            error:
              deployFallback.error ??
              (errText || `Failed to deploy workflow (${deployApiResponse.status})`),
          },
          { status: 500 }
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
          return NextResponse.json(
            {
              error:
                statusJson.latestDeploymentAttempt.error?.message ?? 'Workflow deployment failed',
            },
            { status: 500 }
          )
        }
      }
      await sleep(500)
    }

    const executeUrl = `${publicOrigin}/api/workflows/${workflowId}/execute`
    const internalExecuteUrl = `${internalOrigin}/api/workflows/${workflowId}/execute`
    const userEmail = session.user.email ?? ''
    const inputFormat = await loadStartInputFormat(workflowId)
    const payload = buildStartExecuteBody(
      inputFormat,
      `Initial test run for ${agent.agentName}: ${agent.goals}`
    )

    const curlCommand = [
      `curl -X POST "${executeUrl}" \\`,
      `  -H "X-API-Key: ${plainApiKey}" \\`,
      ...(userEmail ? [`  -H "X-Sim-Email: ${userEmail}" \\`] : []),
      '  -H "Content-Type: application/json" \\',
      `  -d '${JSON.stringify(payload).replaceAll("'", `'\\''`)}'`,
    ].join('\n')

    let executeStatus = 200
    let responseBody = ''
    try {
      // boundary-raw-fetch: invoke deployed workflow execute endpoint with newly created workspace API key
      const execResponse = await fetch(internalExecuteUrl, {
        method: 'POST',
        headers: {
          'X-API-Key': plainApiKey,
          ...(userEmail ? { 'X-Sim-Email': userEmail } : {}),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })
      executeStatus = execResponse.status
      const rawText = await execResponse.text()
      try {
        responseBody = JSON.stringify(JSON.parse(rawText), null, 2)
      } catch {
        responseBody = rawText
      }
    } catch (error) {
      executeStatus = 500
      responseBody = JSON.stringify(
        { error: getErrorMessage(error, 'Failed to execute deployed workflow') },
        null,
        2
      )
    }

    const agentSlug = toAgentSlug(agent.agentName)
    const folderSegments = ['agent-builder', agentSlug]
    const targetFileName = `${agentSlug}-response.json`

    const { folderId } = await ensureWorkspaceFileFolderPath({
      workspaceId,
      userId,
      pathSegments: folderSegments,
    })

    const uploaded = await uploadWorkspaceFile(
      workspaceId,
      userId,
      Buffer.from(responseBody, 'utf-8'),
      targetFileName,
      'application/json',
      {
        folderId,
        notifyWorkspaceChange: true,
      }
    )

    const responseFilePath = `${folderSegments.join('/')}/${uploaded.name}`
    const nextStatus = 'DEPLOYED'
    const nextStage = 'DEPLOYED'
    const deployResultPayload = {
      apiKeyId: apiKeyResult.key.id,
      apiKeyName: apiKeyResult.key.name,
      deploymentVersion,
      curlCommand,
      executeStatus,
      responseFilePath,
      responseFileName: uploaded.name,
    }

    await db
      .update(agentBuilder)
      .set({
        status: nextStatus,
        currentStage: nextStage,
        deployResult: deployResultPayload,
      })
      .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))

    logger.info('Deployed and tested agent builder workflow', {
      agentId,
      workflowId,
      workspaceId,
      executeStatus,
      responseFilePath,
    })

    return NextResponse.json({
      workflowId,
      deploymentVersion,
      apiKeyId: apiKeyResult.key.id,
      apiKeyName: apiKeyResult.key.name,
      curlCommand,
      executeStatus,
      responseFilePath,
      responseFileName: uploaded.name,
      responseBody,
      status: nextStatus,
      currentStage: nextStage,
    })
  }
)
