const SLACK_BLOCK_TYPE_PATTERN = /^slack(_v\d+)?$/
const SLACK_CHANNEL_ID_PATTERN = /^[CGD][A-Z0-9]{6,}$/
const SLACK_CHANNEL_INPUTS = ['manualChannel', 'channel'] as const

interface ExistingBlockRef {
  type?: string
  name?: string
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined
}

function stringValue(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

/** A literal channel value that is not a Slack ID; references and env placeholders resolve at run time. */
function isChannelName(value: string): boolean {
  if (value.includes('<') || value.includes('{{')) return false
  return !SLACK_CHANNEL_ID_PATTERN.test(value)
}

interface SlackOperationInputs {
  op: Record<string, unknown>
  params: Record<string, unknown>
  inputs: Record<string, unknown>
  blockName: string
}

/** The inputs of an add/edit operation on a Slack block, or `undefined` for any other operation. */
function slackOperationInputs(
  item: unknown,
  existingBlocks?: Record<string, ExistingBlockRef>
): SlackOperationInputs | undefined {
  const op = asRecord(item)
  if (!op) return undefined
  const opType = stringValue(op.operation_type) ?? stringValue(op.operationType)
  if (opType !== 'add' && opType !== 'edit') return undefined
  const params = asRecord(op.params)
  const inputs = asRecord(params?.inputs)
  if (!params || !inputs) return undefined

  const blockId = stringValue(op.block_id) ?? stringValue(op.blockId)
  const existing = blockId ? existingBlocks?.[blockId] : undefined
  const blockType = stringValue(params.type) ?? existing?.type
  if (!blockType || !SLACK_BLOCK_TYPE_PATTERN.test(blockType)) return undefined

  const blockName = stringValue(params.name) ?? existing?.name ?? blockId ?? 'Slack'
  return { op, params, inputs, blockName }
}

/**
 * Replaces a Slack block channel set to `channelName` (with or without `#`,
 * any case) by `channelId`. Returns the original array when nothing matches,
 * so callers can skip any gate that only matters for a rewrite.
 */
export function replaceSlackChannelName(
  operations: unknown[],
  channelName: string,
  channelId: string,
  existingBlocks?: Record<string, ExistingBlockRef>
): unknown[] {
  const target = channelName.replace(/^#/, '').toLowerCase()
  let changed = false
  const next = operations.map((item) => {
    const slack = slackOperationInputs(item, existingBlocks)
    if (!slack) return item
    let inputs: Record<string, unknown> | undefined
    for (const key of SLACK_CHANNEL_INPUTS) {
      const value = stringValue(slack.inputs[key])
      if (value?.replace(/^#/, '').toLowerCase() !== target) continue
      inputs ??= { ...slack.inputs }
      inputs[key] = channelId
    }
    if (!inputs) return item
    changed = true
    return { ...slack.op, params: { ...slack.params, inputs } }
  })
  return changed ? next : operations
}

/**
 * Advisory hint when an `edit_workflow` batch sets a Slack block's channel to a
 * name (`#general`, `general`) instead of a channel ID. Slack resolves names
 * for some calls and not others, so the run can fail with `channel_not_found`
 * after the edit looked clean. Returns `undefined` when nothing needs attention.
 */
export function slackChannelNameHint(
  operations: unknown[],
  existingBlocks?: Record<string, ExistingBlockRef>
): string | undefined {
  const findings: string[] = []
  for (const item of operations) {
    const slack = slackOperationInputs(item, existingBlocks)
    if (!slack) continue
    const { inputs, blockName } = slack
    for (const key of SLACK_CHANNEL_INPUTS) {
      const value = stringValue(inputs[key])
      if (value && isChannelName(value)) findings.push(`"${value}" on "${blockName}"`)
    }
  }
  if (findings.length === 0) return undefined
  return (
    `Slack channel set by name: ${findings.join('; ')}. Slack expects a channel ID such as C0123ABCD. ` +
    'Look the ID up with invoke_integration_tool slack_list_channels and edit_workflow again, ' +
    'or ask the user for the channel ID. Do not tell the user the message will be delivered until a run confirms it.'
  )
}
