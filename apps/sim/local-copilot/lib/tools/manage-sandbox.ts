import { canonicalizeSandboxCliTools } from '@/lib/execution/remote-sandbox/cli-tools'
import type { SandboxLanguage } from '@/lib/execution/remote-sandbox/spec'
import { messageForCopilotApplicationError } from '@/lib/mothership/application/errors'
import {
  createWorkspaceSandboxUseCase,
  deleteWorkspaceSandboxUseCase,
  listWorkspaceSandboxesUseCase,
  updateWorkspaceSandboxUseCase,
} from '@/lib/sandboxes/application/use-cases'
import { toCopilotServerToolContext } from '@/local-copilot/lib/tools/copilot-server-tool-context'
import { executeCopilotSandboxUseCase } from '@/local-copilot/lib/tools/execute-sandbox-use-case'
import type { ToolExecutionContext, ToolExecutionResult } from '@/local-copilot/lib/tools/executor'
import { rejectHtmlFileViaSandbox } from '@/local-copilot/lib/tools/reject-html-via-sandbox'
import { rejectOfficeFileViaSandbox } from '@/local-copilot/lib/tools/reject-office-via-sandbox'

const MANAGE_SANDBOX_TOOL_NAME = 'manage_sandbox'

interface ProjectedSandbox {
  sandboxId: string
  name: string
  language: string
  dependencies: readonly string[]
  cliTools: readonly string[]
  systemPackages: readonly string[]
  buildStatus: string | null
  errorMessage?: string | null
}

function fail(message: string): ToolExecutionResult {
  return {
    toolName: MANAGE_SANDBOX_TOOL_NAME,
    success: false,
    error: message,
    result: { error: message },
  }
}

function stringArg(args: Record<string, unknown>, key: string): string | undefined {
  const value = args[key]
  return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

function stringList(value: unknown): string[] | undefined {
  if (value === undefined) return undefined
  if (!Array.isArray(value)) return []
  return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
}

function projectSandbox(sandbox: ProjectedSandbox) {
  return {
    sandboxId: sandbox.sandboxId,
    name: sandbox.name,
    language: sandbox.language,
    dependencies: sandbox.dependencies,
    cliTools: sandbox.cliTools,
    systemPackages: sandbox.systemPackages,
    buildStatus: sandbox.buildStatus,
    ...(sandbox.errorMessage ? { errorMessage: sandbox.errorMessage } : {}),
  }
}

function fromRecord(sandbox: {
  id: string
  name: string
  language: string
  dependencies: readonly string[]
  cliTools: readonly string[]
  systemPackages: readonly string[]
  buildStatus: string | null
  errorMessage: string | null
}): ProjectedSandbox {
  return {
    sandboxId: sandbox.id,
    name: sandbox.name,
    language: sandbox.language,
    dependencies: sandbox.dependencies,
    cliTools: sandbox.cliTools,
    systemPackages: sandbox.systemPackages,
    buildStatus: sandbox.buildStatus,
    errorMessage: sandbox.errorMessage,
  }
}

/** Arena custom sandboxes are Python-only. A missing language defaults to python. */
export function localSandboxLanguage(language: unknown): SandboxLanguage | ToolExecutionResult {
  if (
    language === undefined ||
    language === null ||
    (typeof language === 'string' && !language.trim())
  ) {
    return 'python'
  }
  if (typeof language === 'string' && language.trim().toLowerCase() === 'python') return 'python'
  return fail(
    'manage_sandbox supports language "python" only. javascript is not available in Arena Local Copilot.'
  )
}

/** add, edit, list, and delete for a workspace custom sandbox. */
export async function executeManageSandbox(
  args: Record<string, unknown>,
  ctx: ToolExecutionContext
): Promise<ToolExecutionResult> {
  if (!ctx.workspaceId) return fail('workspaceId is required')
  const officeRejection = rejectOfficeFileViaSandbox(MANAGE_SANDBOX_TOOL_NAME, args)
  if (officeRejection) return officeRejection
  const htmlRejection = rejectHtmlFileViaSandbox(MANAGE_SANDBOX_TOOL_NAME, args)
  if (htmlRejection) return htmlRejection

  const operation = stringArg(args, 'operation')
  if (!operation) return fail('operation is required')
  if (!['add', 'edit', 'list', 'delete'].includes(operation)) {
    return fail(`Unsupported manage_sandbox operation: ${operation}`)
  }

  const language = localSandboxLanguage(args.language)
  if (typeof language !== 'string') return language

  let cliTools: ReturnType<typeof canonicalizeSandboxCliTools> | undefined
  if (args.cliTools !== undefined) {
    try {
      cliTools = canonicalizeSandboxCliTools(stringList(args.cliTools) ?? [])
    } catch (error) {
      return fail(error instanceof Error ? error.message : 'Invalid cliTools')
    }
  }

  const toolContext = toCopilotServerToolContext(ctx)
  try {
    if (operation === 'list') {
      const listed = await executeCopilotSandboxUseCase(
        toolContext,
        listWorkspaceSandboxesUseCase,
        {
          workspaceId: ctx.workspaceId,
        }
      )
      return {
        toolName: MANAGE_SANDBOX_TOOL_NAME,
        success: true,
        result: {
          sandboxes: listed.sandboxes.map(fromRecord),
          entitled: listed.entitled,
          strategy: listed.strategy,
        },
      }
    }

    if (operation === 'add') {
      const name = stringArg(args, 'name')
      if (!name) return fail('name is required for add')
      const created = await executeCopilotSandboxUseCase(
        toolContext,
        createWorkspaceSandboxUseCase,
        {
          workspaceId: ctx.workspaceId,
          name,
          language,
          dependencies: stringList(args.dependencies) ?? [],
          ...(cliTools ? { cliTools } : {}),
          ...(args.systemPackages !== undefined
            ? { systemPackages: stringList(args.systemPackages) ?? [] }
            : {}),
          source: 'tool_input',
        }
      )
      return {
        toolName: MANAGE_SANDBOX_TOOL_NAME,
        success: true,
        result: {
          message: `Created sandbox "${created.sandbox.name}". Pass sandboxId to function_execute.`,
          ...projectSandbox(fromRecord(created.sandbox)),
        },
      }
    }

    const sandboxId = stringArg(args, 'sandboxId')
    if (!sandboxId) return fail(`sandboxId is required for ${operation}`)

    if (operation === 'delete') {
      const deleted = await executeCopilotSandboxUseCase(
        toolContext,
        deleteWorkspaceSandboxUseCase,
        {
          workspaceId: ctx.workspaceId,
          sandboxId,
          source: 'tool_input',
        }
      )
      return {
        toolName: MANAGE_SANDBOX_TOOL_NAME,
        success: true,
        result: { deleted: true, sandboxId: deleted.sandbox.id, name: deleted.sandbox.name },
      }
    }

    const updated = await executeCopilotSandboxUseCase(toolContext, updateWorkspaceSandboxUseCase, {
      workspaceId: ctx.workspaceId,
      sandboxId,
      ...(stringArg(args, 'name') ? { name: stringArg(args, 'name') } : {}),
      ...(args.language !== undefined ? { language } : {}),
      ...(args.dependencies !== undefined
        ? { dependencies: stringList(args.dependencies) ?? [] }
        : {}),
      ...(cliTools ? { cliTools } : {}),
      ...(args.systemPackages !== undefined
        ? { systemPackages: stringList(args.systemPackages) ?? [] }
        : {}),
      source: 'tool_input',
    })
    return {
      toolName: MANAGE_SANDBOX_TOOL_NAME,
      success: true,
      result: projectSandbox(fromRecord(updated.sandbox)),
    }
  } catch (error) {
    return fail(messageForCopilotApplicationError(error, `manage_sandbox ${operation} failed`))
  }
}
