import { buildFolderPath } from '@/lib/folders/paths'
import { messageForCopilotApplicationError } from '@/lib/mothership/application/errors'
import {
  executeCopilotFileUseCase,
  resolveCopilotWorkspaceFileReference,
} from '@/lib/mothership/application/execute-file-use-case'
import { deleteWorkspaceFileOperation } from '@/lib/workspace-files/application/delete-workspace-file'
import { moveWorkspaceFileItemsOperation } from '@/lib/workspace-files/application/move-workspace-file-items'
import { type FileOperation, fileOperations } from '@/lib/workspace-files/application/operations'
import { renameWorkspaceFile } from '@/lib/workspace-files/application/rename-workspace-file'
import { folderPathSegments } from '@/lib/workspace-files/folder-display-path'
import { toCopilotServerToolContext } from '@/local-copilot/lib/tools/copilot-server-tool-context'
import type { ToolExecutionContext, ToolExecutionResult } from '@/local-copilot/lib/tools/executor'
import {
  WorkspaceFileDeliveryUnobservedError,
  withLocalWorkspaceFileDeliveryObservation,
} from '@/local-copilot/lib/tools/observe-workspace-file-delivery'

const WORKSPACE_FILE_ITEM_TOOLS = ['delete_file', 'rename_file', 'move_file'] as const

export type WorkspaceFileItemToolName = (typeof WORKSPACE_FILE_ITEM_TOOLS)[number]

export function isWorkspaceFileItemToolName(
  toolName: string
): toolName is WorkspaceFileItemToolName {
  return (WORKSPACE_FILE_ITEM_TOOLS as readonly string[]).includes(toolName)
}

function fail(toolName: string, message: string): ToolExecutionResult {
  return { toolName, success: false, error: message, result: { error: message } }
}

function stringArg(args: Record<string, unknown>, key: string): string | undefined {
  const value = args[key]
  return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

function pathsFrom(args: Record<string, unknown>): string[] {
  const single = stringArg(args, 'path')
  const listed = args.paths
  const fromList = Array.isArray(listed)
    ? listed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    : []
  return [...new Set([...(single ? [single] : []), ...fromList.map((path) => path.trim())])]
}

function requireWorkspaceFilePaths(paths: string[]): string | null {
  const invalid = paths.find((path) => !path.startsWith('files/'))
  if (!invalid) return null
  return `Workspace file tools accept files/ paths. Got: ${invalid}`
}

function isRootDestination(destinationPath: string | undefined): boolean {
  if (!destinationPath) return true
  return destinationPath === 'files' || destinationPath === 'files/'
}

/** `files/Reports/2026` is the folder index path `/Reports/2026`. */
function canonicalMoveFolderPath(destinationPath: string): string {
  const withoutFilesPrefix = destinationPath.replace(/^files\/?/, '')
  if (!withoutFilesPrefix || withoutFilesPrefix === '/') return '/'
  const displayPath = withoutFilesPrefix.startsWith('/')
    ? withoutFilesPrefix.slice(1)
    : withoutFilesPrefix
  return buildFolderPath(folderPathSegments(displayPath))
}

async function resolveFileId(
  ctx: ToolExecutionContext,
  operation: FileOperation,
  path: string
): Promise<string> {
  const file = await resolveCopilotWorkspaceFileReference(
    toCopilotServerToolContext(ctx),
    operation,
    {
      workspaceId: ctx.workspaceId,
      reference: path,
    }
  )
  return file.id
}

/** delete_file, rename_file, and move_file through the authorized workspace-file use cases. */
export async function executeWorkspaceFileItemTool(
  toolName: WorkspaceFileItemToolName,
  args: Record<string, unknown>,
  ctx: ToolExecutionContext
): Promise<ToolExecutionResult> {
  if (!ctx.workspaceId) return fail(toolName, 'workspaceId is required')
  const paths = pathsFrom(args)
  if (paths.length === 0) return fail(toolName, 'paths is required')
  const invalid = requireWorkspaceFilePaths(paths)
  if (invalid) return fail(toolName, invalid)

  try {
    return await withLocalWorkspaceFileDeliveryObservation(ctx, async () => {
      const toolContext = toCopilotServerToolContext(ctx)
      if (toolName === 'rename_file') {
        const newName = stringArg(args, 'newName') ?? stringArg(args, 'name')
        if (!newName) return fail(toolName, 'newName is required')
        if (paths.length !== 1) return fail(toolName, 'rename_file takes one path')
        const fileId = await resolveFileId(ctx, fileOperations.rename, paths[0])
        const result = await executeCopilotFileUseCase(toolContext, renameWorkspaceFile, {
          fileId,
          assertedWorkspaceId: ctx.workspaceId,
          name: newName,
        })
        return {
          toolName,
          success: true,
          result: { fileId: result.file.id, name: result.file.name, path: paths[0] },
        }
      }

      if (toolName === 'move_file') {
        const destinationPath = stringArg(args, 'destinationPath')
        if (
          destinationPath &&
          !isRootDestination(destinationPath) &&
          !destinationPath.startsWith('files/')
        ) {
          return fail(toolName, `destinationPath must be a files/ folder. Got: ${destinationPath}`)
        }
        const folderTarget =
          !destinationPath || isRootDestination(destinationPath)
            ? { targetFolderId: null }
            : { targetFolderPath: canonicalMoveFolderPath(destinationPath) }
        const fileIds = await Promise.all(
          paths.map((path) => resolveFileId(ctx, fileOperations.move, path))
        )
        const moved = await executeCopilotFileUseCase(
          toolContext,
          moveWorkspaceFileItemsOperation,
          {
            workspaceId: ctx.workspaceId,
            fileIds,
            ...folderTarget,
          }
        )
        return {
          toolName,
          success: true,
          result: { paths, destinationPath: destinationPath ?? 'files', ...moved },
        }
      }

      const deleted: string[] = []
      for (const path of paths) {
        const fileId = await resolveFileId(ctx, fileOperations.delete, path)
        await executeCopilotFileUseCase(toolContext, deleteWorkspaceFileOperation, {
          fileId,
          assertedWorkspaceId: ctx.workspaceId,
        })
        deleted.push(path)
      }
      return { toolName, success: true, result: { deleted } }
    })
  } catch (error) {
    if (error instanceof WorkspaceFileDeliveryUnobservedError) {
      return fail(toolName, error.message)
    }
    const message = messageForCopilotApplicationError(error, `${toolName} failed`)
    return fail(toolName, message)
  }
}
