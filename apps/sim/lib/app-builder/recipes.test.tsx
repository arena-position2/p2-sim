import type { ComponentType } from 'react'
import { createStateStore, type Spec } from '@json-render/core'
import { defineRegistry, JSONUIProvider, Renderer } from '@json-render/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, describe, expect, it } from 'vitest'
import { A2UI_COMPONENTS } from '@/components/a2ui/registry.generated'
import { A2UI_CATALOG } from '@/components/a2ui/schemas.generated'
import type { AtomContext } from '@/components/a2ui/shared/types'
import { auroraCatalog } from './catalog'
import { auroraComputedFunctions } from './computed'
import { auroraSystemPrompt, selectRecipeMeta } from './generate'
import { A2UI_RECIPE_META, A2UI_RECIPES } from './recipes'
import { handlers as buildHandlers, registry } from './registry'
import { readSpecIssues } from './spec-check'

type Element = {
  type: string
  props?: Record<string, unknown>
  children?: string[]
  repeat?: unknown
  visible?: unknown
}

const atomModules = import.meta.glob<{ default: ComponentType<AtomContext> }>(
  '../../components/a2ui/*/*.tsx'
)

/** The live registry lazy-loads atoms, which a static render shows only as fallbacks, so the recipes' atoms load up front. */
let eagerRegistry: typeof registry = registry
beforeAll(async () => {
  const loaded = await Promise.all(
    [...new Set(recipeTypes())].map(async (type) => {
      const [, load] =
        Object.entries(atomModules).find(([path]) => path.endsWith(`/${type}.tsx`)) ?? []
      if (!load) throw new Error(`No component file for ${type}`)
      const { default: Atom } = await load()
      return [type, (ctx: AtomContext) => <Atom {...ctx} />] as const
    })
  )
  eagerRegistry = defineRegistry(auroraCatalog, {
    components: { ...A2UI_COMPONENTS, ...Object.fromEntries(loaded) },
  }).registry
})

/** Rebuilds the spec a recipe describes, from its add-patch lines. The description line is skipped. */
function specOf(text: string): Spec {
  let root = ''
  const elements: Record<string, Element> = {}
  const state: Record<string, unknown> = {}
  for (const line of text.split('\n')) {
    if (!line.startsWith('{')) continue
    const patch = JSON.parse(line) as { path: string; value: unknown }
    if (patch.path === '/root') root = String(patch.value)
    if (patch.path.startsWith('/elements/'))
      elements[patch.path.replace('/elements/', '')] = patch.value as Element
    if (patch.path.startsWith('/state/')) state[patch.path.replace('/state/', '')] = patch.value
  }
  return { root, elements, state } as unknown as Spec
}

/** Every element type the recipes use. */
function recipeTypes(): string[] {
  return A2UI_RECIPES.flatMap((text) =>
    Object.values(specOf(text).elements as unknown as Record<string, Element>).map(
      (element) => element.type
    )
  )
}

/** Element keys whose `$item` or `$bindItem` is read outside every `repeat`. */
function itemReadsOutsideRepeat(spec: Spec): string[] {
  const offenders: string[] = []
  const elements = spec.elements as unknown as Record<string, Element>
  const visit = (key: string, inRepeat: boolean) => {
    const element = elements[key]
    if (!element) return
    const ownScope = element.repeat !== undefined ? { ...element, visible: undefined } : element
    const json = JSON.stringify(ownScope)
    if (!inRepeat && (json.includes('"$item"') || json.includes('"$bindItem"'))) offenders.push(key)
    const nextInRepeat = inRepeat || element.repeat !== undefined
    for (const child of element.children ?? []) visit(child, nextInRepeat)
  }
  visit(spec.root, false)
  return offenders
}

/** Sample app state covering every path the recipes read. */
const SAMPLE_STATE = {
  form: {},
  config: { endpoints: [] },
  ui: {},
  filters: {},
  selection: {},
  run: {
    status: 'done',
    endpoint: 'sample',
    blocks: [],
    streamErrors: [],
    output: {
      total: 1188,
      monthlyTotal: 33,
      title: 'A2UI vs Astryx',
      summary: 'Three gaps worth closing.',
      takeaways: ['Ship charts', 'Add maps'],
      gaps: [{ feature: 'Charts', gap: 'No sparkline', priority: 'High' }],
      recommendation: 'Start with charts.',
    },
    blockOutputs: null,
    error: '',
  },
  data: {
    entries: [
      {
        id: 't1',
        title: 'Review PR',
        owner: 'Sarah Chen',
        status: 'To do',
        due_date: '2026-12-12',
      },
      {
        id: 't2',
        title: 'Ship release',
        owner: 'Raj Patel',
        status: 'CI flaky',
        due_date: '2026-12-09',
      },
    ],
    expenses: [
      { date: '2026-12-01', category: 'Travel', description: 'Train to London', amount: 42 },
    ],
    summary: { active: 3, claimed: 2, resolved: 9 },
    incidents: [
      { id: 'INC-7', title: 'Checkout down', severity: 'P1', status: 'Active', owner: 'Ops' },
    ],
    lines: [{ code: 'TRV-01', name: 'Travel', remaining: 1200 }],
  },
}

/** Renders one recipe through the same provider the POC page uses, with sample state. */
function renderRecipe(text: string, overrides: Record<string, unknown> = {}): string {
  const store = createStateStore({ ...structuredClone(SAMPLE_STATE), ...overrides })
  const handlers = buildHandlers(
    () => () => undefined,
    () => store.getSnapshot()
  )
  return renderToStaticMarkup(
    <JSONUIProvider
      store={store}
      registry={eagerRegistry}
      handlers={handlers}
      functions={auroraComputedFunctions}
    >
      <Renderer spec={specOf(text)} registry={eagerRegistry} />
    </JSONUIProvider>
  )
}

const indexed = A2UI_RECIPES.map((text, index) => [index + 1, text] as const)
const [crudTable, , orderCalculator, budgetWizard, , reportBrief] = A2UI_RECIPES

describe('A2UI recipes', () => {
  it.each(indexed)('recipe %i renders as written', (_index, text) => {
    expect(readSpecIssues(specOf(text))).toEqual([])
  })

  it.each(indexed)('recipe %i reads $item and $bindItem only inside a repeat', (_index, text) => {
    expect(itemReadsOutsideRepeat(specOf(text))).toEqual([])
  })

  it.each(indexed)('recipe %i renders without throwing', (_index, text) => {
    expect(() => renderRecipe(text)).not.toThrow()
  })

  it('uses only A2UI atoms', () => {
    expect(recipeTypes().filter((type) => !(type in A2UI_CATALOG))).toEqual([])
  })

  it('fills a table from a /data list an endpoint wrote with target', () => {
    const html = renderRecipe(crudTable)
    expect(html).toContain('Review PR')
    expect(html).toContain('CI flaky')
  })

  it('formats a picked run output as money', () => {
    expect(renderRecipe(orderCalculator)).toContain('£1,188.00')
  })

  it('shows only the wizard step /ui/step names', () => {
    const first = renderRecipe(budgetWizard)
    expect(first).toContain('TRV-01')
    expect(first).not.toContain('Submit request')

    const second = renderRecipe(budgetWizard, { ui: { step: 1 } })
    expect(second).toContain('Submit request')
    expect(second).not.toContain('TRV-01')
  })

  it('renders the composable master-detail document workspace for AI assistants', () => {
    const docRecipe =
      A2UI_RECIPE_META.find((entry) => entry.id === 'master-detail-document')?.recipe ?? ''
    expect(docRecipe).toBeTruthy()
    const html = renderRecipe(docRecipe, {
      ui: {
        activeConversation: 'chat-1',
        draft: '',
        conversations: [
          {
            id: 'chat-1',
            name: 'React Server Components guide',
            subtitle: 'Today · Claude Sonnet',
            last_message: 'Here is how RSC streaming works…',
            group: 'Today',
          },
          {
            id: 'chat-2',
            name: 'SQL query indexing review',
            subtitle: 'Yesterday · Claude Sonnet',
            last_message: 'Add a composite index.',
            group: 'Yesterday',
          },
        ],
        messages: [
          {
            id: 'm-1',
            conversationId: 'chat-1',
            role: 'user',
            sender: 'You',
            text: 'Explain Server Components.',
          },
          {
            id: 'm-2',
            conversationId: 'chat-1',
            role: 'assistant',
            sender: 'Assistant',
            text: '### Default to Server Components\n\nKeep DB queries on the server.',
            meta: { model: 'Claude Sonnet', tokens: 184, latency_ms: 920 },
          },
        ],
      },
      filters: { search: '' },
    })
    expect(html).toContain('Today')
    expect(html).toContain('Yesterday')
    expect(html).toContain('React Server Components guide')
    expect(html).toContain('Default to Server Components')
    expect(html).toContain('Ask anything…')
    expect(html).toContain('max-w-3xl')
    expect(html).toContain('Claude Sonnet')
    expect(html).not.toContain('border-dashed')
    expect(html).not.toContain('Unread')
    expect(html).not.toContain('Archived')
  })

  it('renders the composable master-detail filtered inbox and filters by kind', () => {
    const inboxRecipe =
      A2UI_RECIPE_META.find((entry) => entry.id === 'master-detail-inbox')?.recipe ?? ''
    expect(inboxRecipe).toBeTruthy()
    const baseData = {
      conversations: [
        {
          id: 'conv-1',
          name: 'Sarah Wilson',
          subtitle: 'Online · Active now',
          last_message: 'Are you free for a quick call today?',
          time: '2m',
          unread: 2,
          status: 'online',
          kind: 'direct',
        },
        {
          id: 'conv-2',
          name: 'Product Team',
          subtitle: '5 members',
          last_message: 'Roadmap is ready for Q3 review.',
          time: '15m',
          unread: 0,
          status: 'online',
          kind: 'group',
        },
      ],
      messages: [
        {
          id: 'm-1',
          conversationId: 'conv-1',
          role: 'other',
          sender: 'Sarah Wilson',
          text: 'Hey! Are you free for a quick call today?',
          time: '10:02 AM',
        },
        {
          id: 'm-2',
          conversationId: 'conv-1',
          role: 'user',
          sender: 'Alex Morgan',
          text: 'Sure, anytime after 3 PM works for me.',
          time: '10:05 AM',
          status: 'read',
        },
      ],
    }

    const allHtml = renderRecipe(inboxRecipe, {
      ui: { activeConversation: 'conv-1', draft: '' },
      filters: { search: '', kind: '' },
      data: baseData,
    })
    expect(allHtml).toContain('Sarah Wilson')
    expect(allHtml).toContain('Product Team')
    expect(allHtml).toContain('Sure, anytime after 3 PM works for me.')
    expect(allHtml).toContain('Type a message')
    expect(allHtml).toContain('border-b')

    const groupsOnly = renderRecipe(inboxRecipe, {
      ui: { activeConversation: 'conv-2', draft: '' },
      filters: { search: '', kind: 'group' },
      data: baseData,
    })
    expect(groupsOnly).toContain('Product Team')
    expect(groupsOnly).not.toContain('Are you free for a quick call today?')
  })

  it('routes AI assistant prompts to master-detail-document and messaging prompts to master-detail-inbox', () => {
    const aiIds = selectRecipeMeta('build a chatgpt like ai assistant chat app').map((r) => r.id)
    expect(aiIds[0]).toBe('master-detail-document')
    expect(aiIds).not.toContain('master-detail-inbox')

    const aiSidebarIds = selectRecipeMeta(
      'build a chat app like chatgpt with a sidebar of past conversations'
    ).map((r) => r.id)
    expect(aiSidebarIds[0]).toBe('master-detail-document')
    expect(aiSidebarIds).not.toContain('master-detail-inbox')

    const msgIds = selectRecipeMeta(
      'build a whatsapp style messaging app with contacts and groups'
    ).map((r) => r.id)
    expect(msgIds[0]).toBe('master-detail-inbox')
    expect(msgIds).not.toContain('master-detail-document')

    const crmIds = selectRecipeMeta('build a crm leads table with search and status filters').map(
      (r) => r.id
    )
    expect(crmIds[0]).toBe('crud-table')

    const prompt = auroraSystemPrompt([], 'build a chatgpt like ai assistant chat app')
    expect(prompt).not.toContain('chat_workspace')
    expect(prompt).not.toContain('chat_thread')
    expect(prompt).toContain('chat_sequence')
    expect(prompt).toContain('chat_composer')
    expect(prompt).toContain('/ui/messages')
    expect(prompt).toContain('"/data/result/content"')
    expect(prompt).toContain('Recipe 1, CRUD table')
    expect(prompt).toContain('Recipe 9, messaging')
    expect(prompt).not.toContain('Chat tabs are Chats, Contacts, Groups')

    const tablePrompt = auroraSystemPrompt(
      [],
      'build a crm leads table with search and status filters'
    )
    expect(tablePrompt).not.toContain('Assistant thread:')
    expect(tablePrompt).not.toContain('Messaging thread:')
  })

  it('hides the report until the run is done', () => {
    expect(renderRecipe(reportBrief)).toContain('Start with charts.')
    const idle = renderRecipe(reportBrief, { run: { ...SAMPLE_STATE.run, status: 'idle' } })
    expect(idle).not.toContain('Start with charts.')
  })
})
