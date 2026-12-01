import Anthropic from '@anthropic-ai/sdk'
import { createLogger } from '@sim/logger'
import { toError } from '@sim/utils/errors'
import { createAnthropicMessage } from '@/lib/anthropic/create-message'
import {
  type BindingLayoutPlan,
  layoutPlanForBinding,
} from '@/lib/arena-generative-ui/binding-layout-plan'
import {
  ArenaGenerativeBlockCompileError,
  compileBlocks,
} from '@/lib/arena-generative-ui/blocks/compile'
import {
  type ArenaGenerativeBlockApp,
  arenaGenerativeBlockAppJsonSchema,
  arenaGenerativeBlockAppSchema,
  parseCustomSectionSpec,
} from '@/lib/arena-generative-ui/blocks/schema'
import { arenaGenerativeUiCatalog } from '@/lib/arena-generative-ui/catalog'
import type { ArenaGenerativeGenerateWarning } from '@/lib/arena-generative-ui/generate-warnings'
import {
  type ArenaGenerativeStructuredBrief,
  pageHintsFromStructuredBrief,
} from '@/lib/arena-generative-ui/structured-brief'
import { ARENA_GENERATIVE_UI_TOOL_TIMEOUT_MS } from '@/lib/arena-generative-ui/timeout'
import type {
  ArenaGenerativeApiBinding,
  ArenaGenerativeAppManifest,
  ArenaGenerativeTheme,
} from '@/lib/arena-generative-ui/types'
import { validateArenaGenerativeManifest } from '@/lib/arena-generative-ui/validate-manifest'
import { getRotatingApiKey } from '@/lib/core/config/api-keys'
import { formatProviderNetworkError } from '@/lib/core/utils/opaque-fetch-error'
import { supportsTemperature } from '@/providers/models'

const logger = createLogger('ArenaGenerativeBlocks')

const DEFAULT_MODEL = 'claude-sonnet-4-6'
const BLOCK_OUTPUT_TOKENS = 8_192
const BLOCK_TOOL_NAME = 'emit_block_app'
/** One repair turn: a block reply is small enough to fix in place. */
const MAX_BLOCK_REPAIR_ATTEMPTS = 1
const REPAIR_ISSUE_CAP = 10

const BLOCK_SYSTEM_PROMPT = [
  'You design Arena web apps from semantic blocks. Call emit_block_app with the whole app.',
  'The host compiles blocks into pages. It owns loaders, progress, toasts, errors, back links, and styling, so never describe those.',
  '',
  'Blocks:',
  '- hero {title, subtitle?}: the page heading. At most one per page, first.',
  '- actionForm {action, fields?, submitLabel, onSuccess}: a form that runs a binding. fields are that binding\'s inputs, in order; omit for all. onSuccess is "navigate:<path>" to show results on another page, "showResult" to show them below the form, or "stay" for a save with no result to show.',
  '- resultView {action, layout, fields?, title?}: the response of an action a form submits. layout is prose (markdown), keyValue (scalar fields), cards, or table (a list).',
  '- resourceTable {action, columns?, rowOpens?, search, paginate, title?}: a list. With no form for that action it loads on arrival. rowOpens is "same-page" (pair with detailView fromSelection) or the path of a detail page. paginate only for a binding marked paginated.',
  '- resourceCards {action, titleField?, fields?, rowOpens?, search, paginate, title?}: the same list as cards.',
  '- detailView {action?, fromSelection, fields?, title?}: one record. With action and fromSelection false it loads from the page ?id=. With fromSelection true it shows the row the visitor opened.',
  '- statRow {action, stats: [{label, field, aggregate?}]}: one to four KPIs. field is a numeric response field, or a list item field with aggregate sum, avg, min, max, or count.',
  '- chart {action, chartType, x, y, title?}: x is a list item field, y lists numeric item fields of the same list.',
  '- chat {action, placeholder?, starterPrompts?}: chat composer for a binding marked chat.',
  '- customSection {specJson}: last resort when no block fits. specJson is a JSON string {"root": id, "elements": {id: {"type", "props", "children": [ids]}}} using Arena catalog components (Card, Stack, Grid, Text, Heading, KeyValue, Table, Badge, Alert, Image, List, ListItem, Divider).',
  '',
  'Rules:',
  '- Emit exactly the planned pages with their path, title, and archetype. entryPath is the planned entry.',
  "- action is always a declared binding key. Field names come only from that binding's listed inputs, fields, and lists.",
  '- Show every list a binding returns somewhere in the app.',
  '- Data needed on arrival (lists, KPIs, charts) has no form for that action.',
  "- A form's results appear through resultView on the page its onSuccess shows.",
  '- Copy is short, specific, and sentence case.',
].join('\n')

function bindingSummary(binding: ArenaGenerativeApiBinding, plan: BindingLayoutPlan) {
  const inputs = plan.formFields.map((name) => ({
    name,
    type: binding.inputSchema?.find((field) => field.name === name)?.type ?? 'string',
  }))
  return {
    key: binding.key,
    label: binding.label,
    ...(inputs.length > 0 ? { inputs } : {}),
    ...(plan.collections.length > 0
      ? {
          lists: plan.collections.map((collection) => ({
            field: collection.hostKey,
            itemFields: collection.itemFields.filter((field) => !field.includes('.')),
            numericItemFields: collection.numericItemFields,
            ...(collection.samePageSelect ? { opensProse: true } : {}),
          })),
        }
      : {}),
    ...(plan.metricPaths.length > 0 ? { numbers: plan.metricPaths } : {}),
    ...(plan.stringFieldNames.length + plan.scalarPaths.length > 0
      ? { fields: [...plan.stringFieldNames, ...plan.scalarPaths] }
      : {}),
    ...(plan.recordKeys.length > 0 ? { records: plan.recordKeys } : {}),
    ...(plan.kind === 'prose' || plan.stream ? { prose: true } : {}),
    ...(binding.pagination ? { paginated: true } : {}),
    ...(plan.chatProtocol?.input ? { chat: true } : {}),
  }
}

function briefSummary(brief: ArenaGenerativeStructuredBrief) {
  return {
    title: brief.title,
    purpose: brief.purpose,
    archetype: brief.archetype,
    entryPath: brief.entryPath,
    ...(brief.shell ? { shell: brief.shell } : {}),
    pages: brief.pages.map((page) => ({
      path: page.path,
      title: page.title,
      archetype: page.archetype ?? brief.archetype,
      purpose: page.purpose,
      data: page.data,
      ...(page.actions.length > 0 ? { actions: page.actions } : {}),
    })),
  }
}

/** A customSection the catalog would reject becomes a dropped section, not a failed app. */
function dropInvalidCustomSections(app: ArenaGenerativeBlockApp): {
  app: ArenaGenerativeBlockApp
  warnings: ArenaGenerativeGenerateWarning[]
} {
  const warnings: ArenaGenerativeGenerateWarning[] = []
  const pages = app.pages.map((page) => ({
    ...page,
    sections: page.sections.filter((section, index) => {
      if (section.kind !== 'customSection') return true
      const spec = parseCustomSectionSpec(section)
      const valid =
        spec !== undefined &&
        arenaGenerativeUiCatalog.validate({
          root: '__page',
          elements: {
            ...spec.elements,
            __page: { type: 'Page', props: {}, children: [spec.root] },
          },
        }).success
      if (!valid) {
        warnings.push({
          code: 'custom-section-dropped',
          message: `Dropped custom section ${index + 1} on page "${page.path}"; it did not pass the catalog.`,
        })
      }
      return valid
    }),
  }))
  return { app: { ...app, pages }, warnings }
}

type Attempt =
  | { ok: true; manifest: ArenaGenerativeAppManifest; app: ArenaGenerativeBlockApp }
  | { ok: false; issues: string[] }

function evaluateBlockReply(
  input: unknown,
  params: GenerateBlockAppManifestParams,
  warnings: ArenaGenerativeGenerateWarning[]
): Attempt {
  const parsed = arenaGenerativeBlockAppSchema.safeParse(input)
  if (!parsed.success) {
    return {
      ok: false,
      issues: parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`),
    }
  }
  const cleaned = dropInvalidCustomSections(parsed.data)
  warnings.push(...cleaned.warnings)
  let compiled: ArenaGenerativeAppManifest
  try {
    compiled = compileBlocks(cleaned.app, params.apiBindings)
  } catch (error) {
    if (error instanceof ArenaGenerativeBlockCompileError)
      return { ok: false, issues: error.issues }
    throw error
  }
  const validation = validateArenaGenerativeManifest(
    compiled,
    params.existingBlocks
      ? { apiBindings: params.apiBindings }
      : {
          apiBindings: params.apiBindings,
          pageHints: pageHintsFromStructuredBrief(params.brief),
          entryPath: params.brief.entryPath,
        }
  )
  if (!validation.success || !validation.manifest) {
    return { ok: false, issues: [validation.error ?? 'The compiled app failed validation.'] }
  }
  return {
    ok: true,
    app: cleaned.app,
    manifest: {
      ...validation.manifest,
      blocks: cleaned.app,
      ...(params.theme ? { theme: params.theme } : {}),
    },
  }
}

export interface GenerateBlockAppManifestParams {
  brief: ArenaGenerativeStructuredBrief
  userInput: string
  apiBindings: ArenaGenerativeApiBinding[]
  designNotes?: string
  /**
   * Blocks of the draft being edited. The reply rewrites these, not page specs,
   * and may add or remove pages, so the brief's sitemap is not enforced.
   */
  existingBlocks?: ArenaGenerativeBlockApp
  theme?: ArenaGenerativeTheme
}

export interface GenerateBlockAppManifestResult {
  success: boolean
  manifest?: ArenaGenerativeAppManifest
  title?: string
  error?: string
  warnings: ArenaGenerativeGenerateWarning[]
  /** Model turns spent, first reply included. */
  attempts: number
}

/**
 * Generates an app as semantic blocks and compiles them into a manifest. The
 * reply is forced tool input, so it is never prose to parse. The tool is not
 * `strict`: Anthropic rejects the block union's compiled grammar as too large.
 * Block, compile, or catalog failures get one repair turn naming every issue.
 */
export async function generateBlockAppManifest(
  params: GenerateBlockAppManifestParams
): Promise<GenerateBlockAppManifestResult> {
  const warnings: ArenaGenerativeGenerateWarning[] = []
  const bindings = params.apiBindings.map((binding) =>
    bindingSummary(binding, layoutPlanForBinding(binding))
  )
  const userPayload = [
    params.existingBlocks
      ? 'Mode: edit. Return the whole app with only the requested changes applied; keep every other block identical.'
      : 'Mode: generate.',
    `Planned app:\n${JSON.stringify(briefSummary(params.brief), null, 2)}`,
    `Declared bindings:\n${JSON.stringify(bindings, null, 2)}`,
    params.designNotes?.trim() ? `Design notes:\n${params.designNotes.trim()}` : '',
    params.existingBlocks ? `Current blocks:\n${JSON.stringify(params.existingBlocks)}` : '',
    params.existingBlocks
      ? `Requested changes:\n${params.userInput}`
      : `User request:\n${params.userInput}`,
  ]
    .filter((section) => section.length > 0)
    .join('\n\n')

  const anthropic = new Anthropic({
    apiKey: getRotatingApiKey('anthropic'),
    timeout: ARENA_GENERATIVE_UI_TOOL_TIMEOUT_MS,
  })
  const tool: Anthropic.Messages.Tool = {
    name: BLOCK_TOOL_NAME,
    description: 'Emit the complete app as semantic blocks.',
    input_schema: { ...arenaGenerativeBlockAppJsonSchema(), type: 'object' },
  }
  const messages: Anthropic.Messages.MessageParam[] = [{ role: 'user', content: userPayload }]
  let attempts = 0
  let lastIssues: string[] = []

  try {
    for (let attempt = 0; attempt <= MAX_BLOCK_REPAIR_ATTEMPTS; attempt += 1) {
      attempts += 1
      const message = await createAnthropicMessage(anthropic, {
        model: DEFAULT_MODEL,
        max_tokens: BLOCK_OUTPUT_TOKENS,
        ...(supportsTemperature(DEFAULT_MODEL) ? { temperature: 0.2 } : {}),
        system: BLOCK_SYSTEM_PROMPT,
        tools: [tool],
        tool_choice: { type: 'tool', name: BLOCK_TOOL_NAME },
        messages,
      })
      const toolUse = message.content.find(
        (block): block is Anthropic.Messages.ToolUseBlock =>
          block.type === 'tool_use' && block.name === BLOCK_TOOL_NAME
      )
      if (!toolUse) {
        return { success: false, error: 'Model returned no block app', warnings, attempts }
      }
      const outcome = evaluateBlockReply(toolUse.input, params, warnings)
      if (outcome.ok) {
        return {
          success: true,
          manifest: outcome.manifest,
          title: outcome.app.title,
          warnings,
          attempts,
        }
      }
      lastIssues = outcome.issues
      logger.warn('Block app failed validation', {
        attempt: attempts,
        issues: outcome.issues.slice(0, REPAIR_ISSUE_CAP),
      })
      const shown = outcome.issues.slice(0, REPAIR_ISSUE_CAP)
      messages.push(
        { role: 'assistant', content: message.content },
        {
          role: 'user',
          content: [
            {
              type: 'tool_result',
              tool_use_id: toolUse.id,
              is_error: true,
              content: [
                'That app failed validation:',
                ...shown.map((issue, index) => `${index + 1}. ${issue}`),
                'Call emit_block_app again with the whole corrected app. Fix every numbered issue and keep everything else identical.',
              ].join('\n'),
            },
          ],
        }
      )
    }
  } catch (error) {
    logger.error('Block app generation failed', { error: toError(error).message })
    return {
      success: false,
      error: formatProviderNetworkError(error, 'Failed to generate app'),
      warnings,
      attempts,
    }
  }
  return {
    success: false,
    error: `Block app failed validation after a repair turn: ${lastIssues.slice(0, 3).join('; ')}`,
    warnings,
    attempts,
  }
}
