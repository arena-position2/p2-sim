import { projectIntegrationToolsForViewer } from '@/lib/integrations/tool-projection'
import { getBlockVisibilityForCopilot } from '@/lib/mothership/block-visibility'
import { resolvePermissionGroupConfig } from '@/lib/permission-groups/config-scope.server'
import { adaptListIntegrationToolsForLocal } from '@/local-copilot/lib/tools/adapt-list-integration-tools'
import type { ToolExecutionContext, ToolExecutionResult } from '@/local-copilot/lib/tools/executor'

const LIST_INTEGRATION_TOOLS_NAME = 'list_integration_tools'

function normalizeService(value: string): string {
  return value.trim().toLowerCase().replace(/-/g, '_')
}

/** Whether an exposed integration tool belongs to the service the model asked for. */
export function integrationToolMatches(
  tool: { service: string; blockType: string; toolId: string },
  integration: string
): boolean {
  const needle = normalizeService(integration)
  if (!needle) return false
  const service = normalizeService(tool.service)
  const blockType = normalizeService(tool.blockType)
  const toolId = normalizeService(tool.toolId)
  return (
    service === needle ||
    blockType === needle ||
    service.startsWith(`${needle}_`) ||
    blockType.startsWith(`${needle}_`) ||
    toolId.startsWith(`${needle}_`)
  )
}

function fail(message: string): ToolExecutionResult {
  return {
    toolName: LIST_INTEGRATION_TOOLS_NAME,
    success: false,
    error: message,
    result: { error: message },
  }
}

/** Local `list_integration_tools` from the viewer projection, then the Arena invoke adapter. */
export async function executeListIntegrationTools(
  args: Record<string, unknown>,
  ctx: Pick<ToolExecutionContext, 'userId' | 'workspaceId'>
): Promise<ToolExecutionResult> {
  const integration = typeof args.integration === 'string' ? args.integration.trim() : ''
  if (!integration) return fail('integration is required')

  const [visibility, permissionConfig] = await Promise.all([
    getBlockVisibilityForCopilot(ctx.userId, ctx.workspaceId),
    ctx.workspaceId
      ? resolvePermissionGroupConfig(ctx.userId, ctx.workspaceId, undefined)
      : Promise.resolve(null),
  ])
  const projection = projectIntegrationToolsForViewer(visibility, permissionConfig)
  const tools = projection.tools
    .filter((tool) => integrationToolMatches(tool, integration))
    .map((tool) => ({
      id: tool.toolId,
      name: tool.config.name,
      description: tool.config.description,
    }))

  return {
    toolName: LIST_INTEGRATION_TOOLS_NAME,
    success: true,
    result: adaptListIntegrationToolsForLocal({
      integration,
      tools,
      message:
        tools.length > 0
          ? `Found ${tools.length} ${integration} tool(s). Call invoke_integration_tool with the exact id.`
          : `No ${integration} tools are available in this workspace.`,
    }),
  }
}
