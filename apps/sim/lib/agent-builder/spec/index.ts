export { staleStepAfterSpecEdit } from '@/lib/agent-builder/spec/diff'
export {
  agentTableName,
  deriveRecordsWorkflows,
  RECORDS_ANY_FILTER_VALUE,
  recordActionWorkflowId,
  recordListInputs,
  recordListOutput,
  recordOperationWorkflowId,
  recordRowOutputSchema,
} from '@/lib/agent-builder/spec/records'
export { renderAgentPrd } from '@/lib/agent-builder/spec/render-prd'
export {
  type AgentSpec,
  agentSpecSchema,
  CHAT_CONVERSATION_KEY,
  CHAT_MESSAGE_KEY,
  type OutputSchemaNode,
  RECORD_FIELD_TYPES,
  RECORD_OPERATIONS,
  RESERVED_RECORD_FIELD_KEYS,
  type RecordAction,
  type RecordField,
  type RecordFieldType,
  type RecordOperation,
  type RecordsConfig,
} from '@/lib/agent-builder/spec/schema'
