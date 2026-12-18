import { messageForCopilotApplicationError } from '@/lib/mothership/application/errors'
import { resolveCopilotFilePrincipal } from '@/lib/mothership/auth/file-delegation'
import {
  ExternalUrlValidationError,
  fetchExternalUrl,
} from '@/lib/uploads/utils/fetch-external-url.server'
import { createWorkspaceFileBufferByPath } from '@/lib/workspace-files/application/write-workspace-file-by-path'
import { MAX_WORKSPACE_FILE_CONTENT_BYTES } from '@/lib/workspace-files/orchestration/content'
import { toCopilotServerToolContext } from '@/local-copilot/lib/tools/copilot-server-tool-context'
import type { ToolExecutionContext, ToolExecutionResult } from '@/local-copilot/lib/tools/executor'

const DOWNLOAD_TOOL_NAME = 'download_to_workspace_file'

function fail(message: string): ToolExecutionResult {
  return {
    toolName: DOWNLOAD_TOOL_NAME,
    success: false,
    error: message,
    result: { error: message },
  }
}

function stringArg(args: Record<string, unknown>, key: string): string | undefined {
  const value = args[key]
  return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

function safeFileName(name: string): string {
  const base = name.split(/[/\\]/).pop()?.trim() || 'download'
  const stripped = base.replace(/^\.+/, '')
  return stripped || 'download'
}

/** `files/Reports/data.csv`, or `files/<name>` when the caller omits a path. */
export function workspaceDownloadPath(path: string | undefined, fileName: string): string {
  const name = safeFileName(fileName)
  if (!path || path === 'files' || path === 'files/') return `files/${name}`
  if (path.endsWith('/')) return `${path}${name}`
  return path
}

function mimeTypeOf(header: string): string {
  const mime = header.split(';', 1)[0]?.trim()
  return mime || 'application/octet-stream'
}

/** Downloads an http(s) URL into a workspace file. SSRF checks happen before the fetch. */
export async function executeDownloadToWorkspaceFile(
  args: Record<string, unknown>,
  ctx: ToolExecutionContext
): Promise<ToolExecutionResult> {
  if (!ctx.workspaceId) return fail('workspaceId is required')
  const url = stringArg(args, 'url')
  if (!url) return fail('url is required')
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return fail('url must be an http(s) URL')
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return fail('url must be an http(s) URL')
  }
  // Arena/Sim file-serve URLs need a session bearer; unauthenticated fetch → 401.
  // Prefer materialize_file (uploads) or google_drive_* / google_docs_* with OAuth.
  if (parsed.pathname.includes('/api/files/serve/')) {
    return fail(
      'download_to_workspace_file cannot fetch /api/files/serve/ URLs (they require auth and return 401). ' +
        'For chat uploads use materialize_file. For Google Drive export/download, use the ' +
        'workspacePath under files/ from the tool result (Arena promotes copilot/ exports automatically) ' +
        'and mount it in function_execute — or google_docs_read and create_file for text.'
    )
  }

  const fileName = stringArg(args, 'fileName')
  const requestedPath =
    stringArg(args, 'path') ?? (fileName?.startsWith('files/') ? fileName : undefined)
  if (requestedPath && requestedPath !== 'files' && !requestedPath.startsWith('files/')) {
    return fail(`path must be a files/ destination. Got: ${requestedPath}`)
  }

  try {
    const downloaded = await fetchExternalUrl({
      url,
      maxDownloadBytes: MAX_WORKSPACE_FILE_CONTENT_BYTES,
    })
    const path = workspaceDownloadPath(
      requestedPath,
      fileName && !fileName.startsWith('files/') ? fileName : downloaded.filename
    )
    if (!path.startsWith('files/')) return fail(`path must be a files/ destination. Got: ${path}`)

    const written = await createWorkspaceFileBufferByPath.execute({
      principal: resolveCopilotFilePrincipal(toCopilotServerToolContext(ctx)),
      input: {
        workspaceId: ctx.workspaceId,
        path,
        content: downloaded.buffer,
        contentType: mimeTypeOf(downloaded.mimeType),
        mode: 'create',
        exactName: true,
      },
    })
    return {
      toolName: DOWNLOAD_TOOL_NAME,
      success: true,
      result: {
        path: written.vfsPath,
        fileId: written.id,
        name: written.name,
        size: written.size,
        contentType: written.contentType,
      },
    }
  } catch (error) {
    if (error instanceof ExternalUrlValidationError) return fail(error.message)
    if (
      error instanceof Error &&
      (error.message.startsWith('Failed to fetch URL:') ||
        error.message.startsWith('Workspace file') ||
        error.message.startsWith('File size'))
    ) {
      return fail(error.message)
    }
    return fail(messageForCopilotApplicationError(error, 'download_to_workspace_file failed'))
  }
}
