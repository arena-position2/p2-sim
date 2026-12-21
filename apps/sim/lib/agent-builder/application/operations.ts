import { defineWorkspaceOperation } from '@/lib/core/application/workspace-operation'

export const agentBuilderOperations = {
  // permission-group-exempt: an agent spec is a draft workflow definition, governed by workspace role like `workflows.read`
  readSpec: defineWorkspaceOperation({
    id: 'agent_builder.spec.read',
    minimumRole: 'read',
    workspaceApiKey: 'deny',
    capability: 'none',
    principalKinds: ['session'],
  }),
  // permission-group-exempt: editing a spec changes only the draft; compiling it into workflows runs through the workflow use cases
  updateSpec: defineWorkspaceOperation({
    id: 'agent_builder.spec.update',
    minimumRole: 'write',
    workspaceApiKey: 'deny',
    capability: 'none',
    principalKinds: ['session'],
  }),
  // permission-group-exempt: the UI is a draft screen for the agent; it runs only the agent's own deployed workflow
  compileUi: defineWorkspaceOperation({
    id: 'agent_builder.ui.compile',
    minimumRole: 'write',
    workspaceApiKey: 'deny',
    capability: 'none',
    principalKinds: ['session'],
  }),
  // permission-group-exempt: a revision edits the draft screen and, for a layout switch, `spec.ui`
  reviseUi: defineWorkspaceOperation({
    id: 'agent_builder.ui.revise',
    minimumRole: 'write',
    workspaceApiKey: 'deny',
    capability: 'none',
    principalKinds: ['session'],
  }),
  // permission-group-exempt: reading the draft screen's history, governed by workspace role
  listUiVersions: defineWorkspaceOperation({
    id: 'agent_builder.ui.versions.list',
    minimumRole: 'read',
    workspaceApiKey: 'deny',
    capability: 'none',
    principalKinds: ['session'],
  }),
  // permission-group-exempt: a restore writes a new draft screen version from an earlier one
  restoreUiVersion: defineWorkspaceOperation({
    id: 'agent_builder.ui.versions.restore',
    minimumRole: 'write',
    workspaceApiKey: 'deny',
    capability: 'none',
    principalKinds: ['session'],
  }),
} as const
