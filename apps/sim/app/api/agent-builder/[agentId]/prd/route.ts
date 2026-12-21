import { db } from '@sim/db'
import { agentBuilder } from '@sim/db/schema'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { and, eq } from 'drizzle-orm'
import { type NextRequest, NextResponse } from 'next/server'
import { saveAgentSpec } from '@/lib/agent-builder/application/spec'
import { toAgentSlug } from '@/lib/agent-builder/prd-file'
import { extractAgentSpec } from '@/lib/agent-builder/spec-extraction'
import { hasBuiltArtifact } from '@/lib/agent-builder/stale-step'
import {
  generateAgentBuilderPrdContract,
  getAgentBuilderPrdContract,
  updateAgentBuilderPrdContract,
} from '@/lib/api/contracts/agent-builder'
import { parseRequest } from '@/lib/api/server'
import { getSession } from '@/lib/auth'
import { withRouteHandler } from '@/lib/core/utils/with-route-handler'
import {
  ensureWorkspaceFileFolderPath,
  findWorkspaceFileFolderIdByPath,
} from '@/lib/uploads/contexts/workspace/file-folder-manager'
import {
  fetchWorkspaceFileBuffer,
  getWorkspaceFileByName,
  updateWorkspaceFileContent,
  uploadWorkspaceFile,
} from '@/lib/uploads/contexts/workspace/file-manager'
import { getUserEntityPermissions } from '@/lib/workspaces/permissions/utils'
import { getMessages } from '@/local-copilot/lib/persistence/store'
import type { ChatMessage } from '@/local-copilot/lib/providers/types'
import type { LocalCopilotMessageContent } from '@/local-copilot/lib/types'

const logger = createLogger('AgentBuilderPrdAPI')

const MAX_PRD_BYTES = 2 * 1024 * 1024

function formatSSE(payload: Record<string, unknown>): string {
  return `data: ${JSON.stringify(payload)}\n\n`
}

export const GET = withRouteHandler(
  async (request: NextRequest, context: { params: Promise<{ agentId: string }> }) => {
    const session = await getSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const parsed = await parseRequest(getAgentBuilderPrdContract, request, context)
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

    const prdPath = agent.prdPath ?? null
    if (!prdPath) {
      return NextResponse.json({
        prdPath: null,
        fileName: null,
        content: null,
      })
    }

    const segments = prdPath.split('/').filter(Boolean)
    const fileName = segments.pop() ?? null
    if (!fileName) {
      return NextResponse.json({ prdPath, fileName: null, content: null })
    }

    const folderId =
      segments.length > 0 ? await findWorkspaceFileFolderIdByPath(workspaceId, segments) : null
    const fileRecord = await getWorkspaceFileByName(workspaceId, fileName, {
      folderId: folderId ?? null,
    })

    if (!fileRecord) {
      return NextResponse.json({ prdPath, fileName, content: null })
    }

    const buffer = await fetchWorkspaceFileBuffer(fileRecord, { maxBytes: MAX_PRD_BYTES })

    return NextResponse.json({
      prdPath,
      fileName: fileRecord.name,
      content: buffer.toString('utf-8'),
    })
  }
)

export const POST = withRouteHandler(
  async (request: NextRequest, context: { params: Promise<{ agentId: string }> }) => {
    const session = await getSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const parsed = await parseRequest(generateAgentBuilderPrdContract, request, context)
    if (!parsed.success) {
      return parsed.response
    }

    const { agentId } = parsed.data.params
    const { workspaceId, regenerate = false } = parsed.data.body
    const userId = session.user.id

    const permission = await getUserEntityPermissions(userId, 'workspace', workspaceId)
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

    const wantsStream = request.headers.get('accept')?.includes('text/event-stream') ?? false

    if (agent.prdPath && !regenerate) {
      const existingSegments = agent.prdPath.split('/').filter(Boolean)
      const existingFileName = existingSegments.pop() ?? null
      if (existingFileName) {
        const existingFolderId =
          existingSegments.length > 0
            ? await findWorkspaceFileFolderIdByPath(workspaceId, existingSegments)
            : null
        const existingFile = await getWorkspaceFileByName(workspaceId, existingFileName, {
          folderId: existingFolderId ?? null,
        })
        if (existingFile) {
          const existingBuffer = await fetchWorkspaceFileBuffer(existingFile, {
            maxBytes: MAX_PRD_BYTES,
          })
          const existingPayload = {
            prdPath: agent.prdPath,
            fileId: existingFile.id,
            fileName: existingFile.name,
            content: existingBuffer.toString('utf-8'),
            status: agent.status ?? 'PRD_GENERATED',
            currentStage: agent.currentStage ?? 'PRD_GENERATED',
          }
          if (wantsStream) {
            const encoder = new TextEncoder()
            const doneStream = new ReadableStream({
              start(controller) {
                controller.enqueue(encoder.encode(formatSSE({ type: 'done', ...existingPayload })))
                controller.close()
              },
            })
            return new Response(doneStream, {
              headers: {
                'Content-Type': 'text/event-stream',
                'Cache-Control': 'no-cache, no-transform',
                Connection: 'keep-alive',
              },
            })
          }
          return NextResponse.json(existingPayload)
        }
      }
    }

    const historyRows = agent.conversationId ? await getMessages(agent.conversationId) : []
    const conversation: ChatMessage[] = historyRows
      .filter((row) => row.role === 'user' || row.role === 'assistant')
      .map((row) => {
        const content = row.content as LocalCopilotMessageContent
        return {
          role: row.role as 'user' | 'assistant',
          content: content.text ?? '',
        }
      })
    const nextStatus = 'PRD_GENERATED'
    const nextStage = 'PRD_GENERATED'

    const generateFromSpec = async () => {
      const spec = await extractAgentSpec({
        agentName: agent.agentName,
        goals: agent.goals,
        conversation,
      })
      const saved = await saveAgentSpec({
        workspaceId,
        agentId,
        userId,
        spec,
        expectedRevision: null,
        source: 'generate',
      })
      await db
        .update(agentBuilder)
        .set({ status: nextStatus, currentStage: nextStage })
        .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))
      return {
        prdPath: saved.prdPath,
        fileId: saved.fileId,
        fileName: saved.fileName,
        content: saved.prdMarkdown,
        status: nextStatus,
        currentStage: nextStage,
      }
    }

    if (!wantsStream) {
      try {
        return NextResponse.json(await generateFromSpec())
      } catch (error) {
        logger.error('Failed to generate agent spec', {
          agentId,
          workspaceId,
          error: getErrorMessage(error),
        })
        return NextResponse.json(
          { error: getErrorMessage(error, 'Failed to generate PRD') },
          { status: 500 }
        )
      }
    }

    const encoder = new TextEncoder()
    const specStream = new ReadableStream({
      async start(controller) {
        let payload: Record<string, unknown>
        try {
          payload = { type: 'done', ...(await generateFromSpec()) }
        } catch (error) {
          logger.error('Failed to generate agent spec', {
            agentId,
            workspaceId,
            error: getErrorMessage(error),
          })
          payload = { type: 'error', message: getErrorMessage(error, 'Failed to generate PRD') }
        }
        try {
          controller.enqueue(encoder.encode(formatSSE(payload)))
          controller.close()
        } catch {}
      },
    })
    return new Response(specStream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      },
    })
  }
)

export const PATCH = withRouteHandler(
  async (request: NextRequest, context: { params: Promise<{ agentId: string }> }) => {
    const session = await getSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const parsed = await parseRequest(updateAgentBuilderPrdContract, request, context)
    if (!parsed.success) {
      return parsed.response
    }

    const { agentId } = parsed.data.params
    const { workspaceId, content } = parsed.data.body
    const userId = session.user.id

    const permission = await getUserEntityPermissions(userId, 'workspace', workspaceId)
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

    if (agent.spec) {
      return NextResponse.json(
        { error: 'This PRD is rendered from the agent spec. Edit the spec instead.' },
        { status: 409 }
      )
    }

    const agentSlug = toAgentSlug(agent.agentName)
    let prdPath = agent.prdPath ?? null
    let fileName: string

    if (prdPath) {
      const segments = prdPath.split('/').filter(Boolean)
      const targetName = segments.pop() ?? `${agentSlug}-prd.md`
      const folderId =
        segments.length > 0 ? await findWorkspaceFileFolderIdByPath(workspaceId, segments) : null
      const existingFile = await getWorkspaceFileByName(workspaceId, targetName, {
        folderId: folderId ?? null,
      })

      if (existingFile) {
        await updateWorkspaceFileContent(
          workspaceId,
          existingFile.id,
          userId,
          Buffer.from(content, 'utf-8'),
          'text/markdown',
          {
            version: { source: 'api', authorUserId: userId },
          }
        )
        fileName = existingFile.name
      } else {
        const folderSegments = segments.length > 0 ? segments : ['agent-builder', agentSlug]
        const { folderId: ensuredFolderId } = await ensureWorkspaceFileFolderPath({
          workspaceId,
          userId,
          pathSegments: folderSegments,
        })
        const uploaded = await uploadWorkspaceFile(
          workspaceId,
          userId,
          Buffer.from(content, 'utf-8'),
          targetName,
          'text/markdown',
          { folderId: ensuredFolderId, notifyWorkspaceChange: true }
        )
        prdPath = `${folderSegments.join('/')}/${uploaded.name}`
        fileName = uploaded.name
      }
    } else {
      const folderSegments = ['agent-builder', agentSlug]
      const targetName = `${agentSlug}-prd.md`
      const { folderId: ensuredFolderId } = await ensureWorkspaceFileFolderPath({
        workspaceId,
        userId,
        pathSegments: folderSegments,
      })
      const uploaded = await uploadWorkspaceFile(
        workspaceId,
        userId,
        Buffer.from(content, 'utf-8'),
        targetName,
        'text/markdown',
        { folderId: ensuredFolderId, notifyWorkspaceChange: true }
      )
      prdPath = `${folderSegments.join('/')}/${uploaded.name}`
      fileName = uploaded.name
    }

    // Clear cached required_tools so Step 3 re-extracts tools from the updated PRD
    await db
      .update(agentBuilder)
      .set({
        prdPath,
        requiredTools: null,
        ...(hasBuiltArtifact(agent)
          ? { staleFromStep: 'tools' as const }
          : { staleFromStep: null }),
      })
      .where(and(eq(agentBuilder.id, agentId), eq(agentBuilder.workspaceId, workspaceId)))

    logger.info('Updated Agent PRD content', { agentId, workspaceId, userId, prdPath })

    return NextResponse.json({
      prdPath,
      fileName,
      content,
    })
  }
)
