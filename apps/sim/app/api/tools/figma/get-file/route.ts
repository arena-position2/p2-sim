import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { figmaGetFileToolContract } from '@/lib/api/contracts/tools/figma'
import { getValidationErrorMessage, parseRequest } from '@/lib/api/server'
import { checkInternalAuth } from '@/lib/auth/hybrid'
import { withRouteHandler } from '@/lib/core/utils/with-route-handler'
import { formatFigmaDesignContent, normalizeNodeIds, resolveFigmaTarget } from '@/tools/figma/utils'

const logger = createLogger('FigmaGetFileAPI')

export const dynamic = 'force-dynamic'
export const maxDuration = 300

/**
 * POST /api/tools/figma/get-file
 *
 * Fetches a Figma file on the server and returns only the layer outline plus
 * light file metadata. Calling api.figma.com from the tool runner would hit
 * the 10MB tool-response cap on large files before transformResponse can run.
 */
export const POST = withRouteHandler(async (request: NextRequest) => {
  const authResult = await checkInternalAuth(request, { requireWorkflowId: false })
  if (!authResult.success) {
    logger.error('Authentication failed for Figma get file', { error: authResult.error })
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const parsed = await parseRequest(
    figmaGetFileToolContract,
    request,
    {},
    {
      validationErrorResponse: (error) =>
        NextResponse.json(
          { error: getValidationErrorMessage(error, 'Invalid JSON body') },
          { status: 400 }
        ),
    }
  )
  if (!parsed.success) return parsed.response
  const body = parsed.data.body

  let fileKey: string
  let ids: string[]
  try {
    const target = resolveFigmaTarget({
      figmaUrl: body.figmaUrl,
      fileKey: body.fileKey,
      // Get File only narrows by explicit node IDs, not the node in a pasted link.
      ids: body.ids ?? undefined,
    })
    fileKey = target.fileKey
    ids = normalizeNodeIds(body.ids ?? undefined)
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error, 'Invalid Figma target') },
      { status: 400 }
    )
  }

  const queryParams = new URLSearchParams()
  if (typeof body.version === 'string' && body.version) queryParams.append('version', body.version)
  if (ids.length > 0) queryParams.append('ids', ids.join(','))
  if (body.depth != null && Number.isFinite(Number(body.depth))) {
    queryParams.append('depth', String(body.depth))
  }
  if (typeof body.geometry === 'string' && body.geometry) {
    queryParams.append('geometry', body.geometry)
  }
  if (typeof body.plugin_data === 'string' && body.plugin_data) {
    queryParams.append('plugin_data', body.plugin_data)
  }
  if (body.branch_data !== undefined) {
    queryParams.append('branch_data', String(Boolean(body.branch_data)))
  }

  const figmaUrl = `https://api.figma.com/v1/files/${fileKey}${
    queryParams.toString() ? `?${queryParams.toString()}` : ''
  }`

  try {
    const figmaResponse = await fetch(figmaUrl, {
      headers: { 'X-Figma-Token': process.env.FIGMA_API_KEY || '' },
    })

    if (!figmaResponse.ok) {
      const errorData = await figmaResponse.json().catch(() => ({}))
      const message =
        typeof (errorData as { message?: string }).message === 'string'
          ? (errorData as { message: string }).message
          : figmaResponse.statusText
      logger.error('Figma API get file failed', { fileKey, status: figmaResponse.status, message })
      return NextResponse.json(
        { error: `Figma API error: ${figmaResponse.status} ${message}` },
        { status: figmaResponse.status === 404 ? 404 : 502 }
      )
    }

    const data = (await figmaResponse.json()) as {
      key?: string
      name?: string
      lastModified?: string
      thumbnailUrl?: string
      version?: string
      role?: string
      editorType?: string
      linkAccess?: string
      document?: unknown
    }

    return NextResponse.json({
      content: formatFigmaDesignContent(
        `Successfully retrieved Figma file "${data.name ?? ''}"`,
        data.document ? [data.document as never] : []
      ),
      metadata: {
        file: {
          key: data.key || fileKey,
          name: data.name ?? '',
          lastModified: data.lastModified ?? '',
          thumbnailUrl: data.thumbnailUrl || '',
          version: data.version || '1',
          role: data.role || 'viewer',
          editorType: data.editorType || 'figma',
          linkAccess: data.linkAccess || 'private',
        },
      },
    })
  } catch (error) {
    const message = getErrorMessage(error, 'Figma get file failed')
    logger.error('Figma get file failed', { error: message, fileKey })
    return NextResponse.json({ error: message }, { status: 500 })
  }
})
