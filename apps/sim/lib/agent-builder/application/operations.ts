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
  // permission-group-exempt: reading the agent's last test run, governed by workspace role
  readTestCases: defineWorkspaceOperation({
    id: 'agent_builder.test_cases.read',
    minimumRole: 'read',
    workspaceApiKey: 'deny',
    capability: 'none',
    principalKinds: ['session'],
  }),
  // permission-group-exempt: a test run executes only the agent's own deployed workflow, as a write-role key would
  runTestCases: defineWorkspaceOperation({
    id: 'agent_builder.test_cases.run',
    minimumRole: 'write',
    workspaceApiKey: 'deny',
    capability: 'none',
    principalKinds: ['session'],
  }),
  // permission-group-exempt: turning the schedule on redeploys only the agent's own workflow, as Deploy & Test already does
  setSchedule: defineWorkspaceOperation({
    id: 'agent_builder.schedule.set',
    minimumRole: 'write',
    workspaceApiKey: 'deny',
    capability: 'none',
    principalKinds: ['session'],
  }),
  // permission-group-exempt: reading the agent's schedule and its own run history, governed by workspace role like `workflows.read`
  readSchedule: defineWorkspaceOperation({
    id: 'agent_builder.schedule.read',
    minimumRole: 'read',
    workspaceApiKey: 'deny',
    capability: 'none',
    principalKinds: ['session'],
  }),
  // permission-group-exempt: editing one example and re-running it, the same reach as a full test run
  updateTestCase: defineWorkspaceOperation({
    id: 'agent_builder.test_cases.update',
    minimumRole: 'write',
    workspaceApiKey: 'deny',
    capability: 'none',
    principalKinds: ['session'],
  }),
  // permission-group-exempt: saving Clarify example values writes only the draft checklist
  saveRequirementExamples: defineWorkspaceOperation({
    id: 'agent_builder.requirements.examples.save',
    minimumRole: 'write',
    workspaceApiKey: 'deny',
    capability: 'none',
    principalKinds: ['session'],
  }),
  // permission-group-exempt: proposing Clarify example drafts writes nothing and stays on the draft checklist
  generateRequirementExamples: defineWorkspaceOperation({
    id: 'agent_builder.requirements.examples.generate',
    minimumRole: 'write',
    workspaceApiKey: 'deny',
    capability: 'none',
    principalKinds: ['session'],
  }),
  // permission-group-exempt: running the agent's own deployed workflow from its app, as a workspace member
  runApp: defineWorkspaceOperation({
    id: 'agent_builder.app.run',
    minimumRole: 'read',
    workspaceApiKey: 'deny',
    capability: 'none',
    principalKinds: ['session'],
  }),
  // permission-group-exempt: reading this user's chat history on the agent's app
  readChatHistory: defineWorkspaceOperation({
    id: 'agent_builder.chat_history.read',
    minimumRole: 'read',
    workspaceApiKey: 'deny',
    capability: 'none',
    principalKinds: ['session'],
  }),
  // permission-group-exempt: saving this user's chat history on the agent's app
  saveChatHistory: defineWorkspaceOperation({
    id: 'agent_builder.chat_history.save',
    minimumRole: 'read',
    workspaceApiKey: 'deny',
    capability: 'none',
    principalKinds: ['session'],
  }),
} as const
