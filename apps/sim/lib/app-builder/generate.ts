import { buildUserPrompt, type StateModel } from '@json-render/core'
import { A2UI_DEMOS, atomPayload } from '@/components/a2ui/demos.generated'
import { A2UI_CATALOG, type A2uiAtomName } from '@/components/a2ui/schemas.generated'
import { auroraCatalog } from './catalog'
import type { EndpointDescriptor } from './curl'
import { A2UI_RECIPE_META, type RecipeMeta } from './recipes'
import type { RepairRequest } from './repair'
import {
  REVISION_LAYOUT_RULE,
  REVISION_OUTPUT_RULE,
  type RevisionRequest,
  revisionSection,
} from './revise'
import { atomPackFor, selectAtoms, selectAtomsForContract } from './select-atoms'
import { type UiContract, uiContractPromptRules } from './ui-contract'

const ANTHROPIC_MESSAGES_URL = 'https://api.anthropic.com/v1/messages'
const ANTHROPIC_VERSION = '2023-06-01'
const MAX_OUTPUT_TOKENS = 64_000

/**
 * A description clipped through an emoji leaves one half of the pair. JSON then emits a lone
 * `\u` escape, which Anthropic rejects as an invalid request body.
 */
function dropLoneSurrogates(value: string): string {
  let out = ''
  for (let index = 0; index < value.length; index++) {
    const code = value.charCodeAt(index)
    const high = code >= 0xd800 && code <= 0xdbff
    const low = code >= 0xdc00 && code <= 0xdfff
    if (high) {
      const next = value.charCodeAt(index + 1)
      if (next >= 0xdc00 && next <= 0xdfff) {
        out += value[index] + value[index + 1]
        index += 1
      }
      continue
    }
    if (!low) out += value[index]
  }
  return out
}

const STOREFRONT_RULE =
  'Storefronts: for shops, carts, catalogs, checkout, coupons, and wishlists, compose the layout from catalog atoms and keep the tabbed shell. The header is store_header with value bound to /ui/page, and each section (home, products, product, cart, checkout) is one tab. The hero is store_hero (one surface: promo column and a 2x2 stat grid stretched to the same height). Never build a hero from a glass_card wrapped around another card plus metric_row. Category rows are category_tile. Product grids are product_card inside columns with cols 3 or 4. On a tab, stack the content: filters above the grid, the gallery above the buy box, the cart summary under the lines. Coupons are coupon_card. The footer is site_footer. With no endpoints, put sample products, coupons, cart lines, and orders inline in props.'

const ASSISTANT_THREAD_RULE =
  'Assistant thread: copy the selected recipe. Place search, then New chat and Delete, then conversation_list in a left sidebar pane, and the open thread (chat_header, chat_sequence style "document", any optional form inputs in a cols: 2 grid rather than layout "row", then chat_composer) in the right pane using columns with layout "sidebar-left" (no fixed height). Do not wrap the thread or any turn in glass_card, and do not replace it with expandable_text, form_textarea, a Send button, or a callout. Conversations and messages are UI state at /ui/conversations and /ui/messages, not /data paths, because /data is the execute sample. chat_sequence messages are filterRows of /ui/messages where conversationId equals /ui/activeConversation. Bind chat_sequence live to {"$state":"/run/live/content"} and thinking to {"$state":"/run/live/thinking"} so the open turn streams in the thread. chat_composer bind value to /ui/draft, attachments to /ui/attachments, status to /run/status, attach: true, on.stop stopRun. on.send pushes the user turn into /ui/messages, runs the endpoint with target set to the binding-contract target, maps {"$state":"/ui/draft"} onto each declared string field such as message or prompt, maps {"$state":"/ui/attachments"} onto each declared file field, and does not put the draft string on files, history, or conversationId, then clears /ui/draft and /ui/attachments. New chat is startChat. Delete chat is deleteChat. A watch on "<target>/<prose field>" pushes the assistant turn only after that field changes. The prose field is the contract scalar (for an agent, "content"). Do not bind model, tokens, toolCalls, providerTiming, or cost. When an endpoint exists, do not seed fake replies.'

const INBOX_THREAD_RULE =
  'Messaging thread: compose the layout from catalog atoms. The open thread is conversation_list, then chat_header, then chat_sequence style "bubbles", then chat_composer. Do not wrap the thread or any turn in glass_card, and do not replace it with expandable_text, form_textarea, a Send button, or a callout.'

const ATOMS_ONLY_RULE =
  'No product recipe matches this request. Build any layout the catalog atoms can express. Do not copy a run-once, chat, records, wizard, or ops-room recipe unless the request is that screen. Inside a tab, place the atoms the request needs.'

const CUSTOM_RULES = [
  'Output only JSONL patch lines. No prose and no code fences.',
  'Every component is an A2UI atom from the catalog. Use only the atom names, props and enum values the catalog lists, and give every element type and props ({} when it has none). Props marked required must be present.',
  'Layout & grid: the root is a columns atom with items: [] (no cols) so the header and the tab_group stack vertically. For 1D horizontal toolbars, headers, filter/action bars, and compact button groups, use columns with items: [], layout: "row", justify: "between" | "end" | "start" | "center", align: "center", gap: "0.75rem" — NEVER put action buttons inside cols: 2 (that puts a huge gap between them). Inside a tab, a card grid uses columns with items: [] and cols: 2–4. Use layout "sidebar-left" only for chat history beside a chat thread (never for page navigation); do NOT use layout "master-detail", "sidebar-right", "split-left", "split-right", "holy-grail", or "panel", and do NOT set a fixed height. The window scrolls. All grids collapse to one column on phones.',
  'Overlays (modals, drawers, popovers): use modal with children for filters and short create/edit forms only. Set presentation: "popover" for a floating filter/options popup anchored under its trigger, "drawer" for a right slide-over of filters or a short create/edit form, or "modal" (default) for a centered confirm dialog. Do not put a brief, article, product, or result detail in a drawer or modal — that content is its own tab_group page. Set trigger_icon to a Lucide name (e.g. "sliders-horizontal" for Filters, "plus" for New Task, "pencil" for Edit, "trash-2" for Delete) and trigger_variant: "icon" (icon-only), "secondary", or "primary". Optionally bind open: {"$bindState": "/ui/<name>"} so a submit button inside the modal can close it with setState {"statePath": "/ui/<name>", "value": false}.',
  'Workspace UX: for CRUD apps (todos, tasks, tickets, expenses, inventory), keep the live data view (table or list) visible right on the page. Directly above the table, one toolbar row (layout: "row", justify: "between", align: "center") holds a form_input type "search" on the left (placeholder only, no label, so it stays visible and grows) and, on the right, the Filter popover then the primary action (Add, New). Search is never inside the Filter popover. Do not leave Filter on its own row, under the stats, or on the title row while Add sits somewhere else. Edit and Delete belong on each table row (row_actions), never as toolbar buttons that ask for a record id. Do NOT turn Create / Update / Delete into top-level tabs, and do NOT dump a full-width multi-field filter form permanently above the table when a Filter popover is cleaner.',
  'Hierarchy for a product app, top to bottom: one page_header for the app name (the bordered card, used once), then the tab_group, then inside a tab a context row (layout "row", justify "between", align "center") whose left side is page_header variant "pane" and whose right side is the page actions, then a heading for each section. The pane is a one-line label for the current item, with no icon and no card. A second bordered page_header repeats the app name. gradient_hero is a marketing banner for a landing page, never the app name.',
  'Every app uses the tabbed shell, including a list, a chat, a shop, a calculator, and a dashboard. The root columns lists only ["header", "pages"]. pages is a tab_group whose value is {"$bindState": "/ui/page"}, whose options are the sections in order, and whose children are one container per section in that same order. One section is still a tab_group with that one tab (the single-tab bar is hidden automatically). The tab_group shows only the active child, so pages must NOT also set visible on /ui/page. NEVER put page navigation inside a sidebar or give the page a fixed height. Inside a tab, copy the selected recipe when one is supplied. Otherwise place catalog atoms. A button can jump to a tab with setState {"statePath": "/ui/page", "value": "<tab>"} and a secondary page can include a Back button (icon: "arrow-left", variant: "secondary").',
  'Sections: a recipe atom stays as the recipe wrote it. Do not wrap it in a second titled card. When the recipe does not already supply the section, group its fields inside glass_card (a titled card), color_section (blocks: [], a tinted band) or collapsible_panel (title). Only atoms whose catalog entry has slots take children; every other atom is self-contained and gets its data from props.',
  'Icons: NEVER use emojis, HTML entities (&#128187;), or ASCII/Unicode symbols (no ✅, 📋, ➕, ✏️, 🗑️, 🔍, →, ←) anywhere — not in icon props, not in button labels, not in headings or tab labels. Always pass kebab-case Lucide icon names in the icon prop (e.g. "check-square", "clipboard-list", "plus", "pencil", "trash-2", "search", "filter", "refresh-cw", "list", "sliders-horizontal", "send", "arrow-right", "arrow-left").',
  'No raw HTML: NEVER write raw HTML tags (<p>, <b>, <br/>, <small>, <div>, <img>, style=...) in any prop. Use plain Markdown (**bold**, newlines, - bullets) for formatted text, and dedicated image/gallery atoms (photo_grid, carousel, image_card) for images.',
  'Aurora Theme Palette: do not pass raw hex, custom bg, or custom border on cards, buttons, or sections. Buttons use variant ("primary" | "secondary" | "ghost" | "danger") and callouts use kind ("info" | "warning" | "tip" | "danger"). When a stat, icon, badge, coupon, or chart needs a color, use one of these theme names: violet, sky, teal, rose, indigo, cyan, emerald, amber, orange, fuchsia, lime, plum. The same names repeat in that order when a row has several items.',
  'No-API / Dummy-Data Mode: when the Endpoints list is empty ([]), populate every table, product grid, gallery, cart, order list, and metric directly with realistic inline sample data in props so every page renders complete, rich content immediately (never bind to empty /data/... paths when no endpoint populates them). When records can be added, edited, deleted or filtered, seed them in state at /data/<name> instead and derive everything from there: create with pushState, an edit drawer\'s Save with saveRow {"statePath": "/data/<name>", "value": {"$state": "/selection/<name>"}}, and a delete confirmation with removeRow {"statePath": "/data/<name>", "id": {"$state": "/selection/<name>/id"}} (never removeState with $index outside a repeat).',
  'Derived numbers: metrics, chart data and summaries over /data/<name> must be computed, never hardcoded next to a filter, so they change with it. Total: {"$computed": "sumRows", "args": {"rows": <rows>, "field": "amount"}}; count: {"$computed": "count", "args": {"value": <rows>}}; chart labels and values per group: {"$computed": "groupRows", "args": {"rows": <rows>, "by": "category", "field": "amount", "order": "desc", "part": "labels"}} and the same with "part": "values". <rows> is {"$state": "/data/<name>"} or a filterRows over it; wrap a total in formatCurrency for display.',
  'Every filter, month picker and select bound under /filters or /ui must change what the page shows: feed it into the filterRows where (a month picker storing "2026-12" matches ISO dates with {"date": {"startsWith": {"$state": "/ui/month"}}}) or a visible condition. A control nothing reads is a dead control: remove it rather than leave it.',
  'Forms: lay out every form in deliberate, visually balanced rows — never drop mismatched fields into random columns. Put the primary title/name field full-width on its own row at the top; group equal-height single-line fields (form_input, form_select, form_date_picker) into clean 2-column rows (cols: 2) or one 3-column row of selects (cols: 3). ALWAYS put form_textarea (Description, Notes, Message) full-width on its own row — NEVER place a form_textarea next to a single-line input or date picker. Keep labels concise ("Title", not "Title (required)" — pass rules: ["required"] for the asterisk). Put form submit/reset buttons in a right-aligned flex row (layout: "row", justify: "end", gap: "0.75rem") at natural compact width (omit full_width).',
  'Buttons: exactly one primary ripple_button per view, the action that moves the work forward (Add, Save, Submit). variant "secondary" for Refresh, Filter, Export, Cancel and Sample. variant "tertiary" for Back, Clear, Reset and Close. variant "danger" for Delete. A Filter popover uses trigger_variant "secondary". Do NOT leave every button primary, and do NOT pass hex colors as accent. In a header row that pairs a labeled field (View Month) with a button (Add Expense), set layout "row", align "end", so the button lines up with the field rather than its label. Keep buttons compact (omit full_width) in toolbars; use full_width only inside a narrow card or modal.',
  "Interactive atoms (form_input, form_select, form_textarea, form_date_picker, form_slider, toggle_switch, ripple_button, data_table_sortable) must be their own elements in the children tree, never entries inside another atom's blocks or items prop: nested blocks render display-only and their events go nowhere.",
  'The app already provides state at /form (inputs), /config (endpoints), and /run (status, error, output of the last run). Do not redefine them. You may also use /ui/<name>, /filters/<name>, /selection/<name> for UI state, and /data/<name> for endpoint results written with target.',
  'Bind an input atom with {"$bindState": "/form/<key>"} on its value prop, for example {"type": "form_input", "props": {"label": "Title", "name": "title", "value": {"$bindState": "/form/title"}}}. Pick form_select for fixed options, toggle_switch for booleans, form_slider for bounded numbers, form_date_picker for dates (YYYY-MM-DD), form_textarea for long text, form_input type "file" for uploads, and form_input otherwise (type "number" or "email" where it fits). A file field stores uploaded workspace files, not a URL string.',
  'Call an endpoint from a ripple_button whose on.press is the runEndpoint action. Always pass params {"endpoint": "<endpoint name>"} when the app has more than one endpoint.',
  'Multi-endpoint apps: target (a state path such as "/data/tasks") writes that endpoint\'s output there on success. Every runEndpoint, with or without target, sets /run/status to "running" while the call is in flight and to "done" or "error" when it settles. Failures also set /run/error. input is merged over the /form values, and each value may be an expression such as {"$state": "/form/id"} or {"$item": "id"}. json-render has no page-load event, and watch does not run on the first paint. The preview runs each watch runEndpoint that has a target once when the app is shown, then again when that path changes. The read that fills a list MUST be that watch runEndpoint. A Refresh button repeats the same action. A watch whose action is setState only copies state and does not call the API. Example: watch: {"/filters/status": {"action": "runEndpoint", "params": {"endpoint": "read", "target": "/data/tasks"}}}.',
  'Sequences: on.press may be an array of actions that run in order, for example [runEndpoint to save, runEndpoint with target to reload the list]. Use it for create-then-refresh and delete-then-refresh flows.',
  'Status: whenever the app calls any endpoint, include this even if the PRD never mentions loading. A loading_skeleton with visible {"$state": "/run/status", "eq": "running"} (props lines: 4 for a list), and an inline_feedback_message type "error" with message {"$state": "/run/error"} and visible {"$state": "/run/status", "eq": "error"}. The data table and metric_row that show that endpoint\'s data use visible {"$state": "/run/status", "neq": "running"}, so the previous rows are not on screen under the skeleton. Put visible on the element, never inside props and never at the top level of the patch. These cover the initial list load, refresh, create, update, and delete, because every runEndpoint sets /run/status. When the endpoint streams steps (includeSteps), do not add that skeleton or a Running indicator: one status_timeline (events) or Steps list (items) bound to {"$state": "/run/steps"} and visible while /run/status is "running" is the progress UI. Each row already carries title, status, and detail. A chat screen keeps the live reply in chat_sequence and does not add that step list.',
  'Response shape: a target stores data.output (normalized), not inventing sibling paths. Default runEndpoint target is "/data/result". When a Binding contract section is present, copy its statePaths exactly — that contract is authoritative over the PRD prose. Never invent /data/<name> siblings of the target (e.g. /data/briefs when the contract says /data/result/briefs). When the endpoint lists selectedOutputs, the live response also includes blockOutputs; the runtime merges object blockOutputs into the stored value with output winning on key clashes. Prefer terminal output fields for the primary UI. Bind only keys listed in the Binding contract / Response mapping / sample — never invent fields, and never bind run metadata (success, runId, status, logs, traceSpans). Terminal kinds: Agent (text) → the prose is pick path "content"; put that string in the text the selected recipe already shows, and do not render the agent object as cards. Response (structured) → bind object fields and list keys under the target; never treat model/tokens/toolCalls as card lists. Take the list location and the field location from the Binding contract (or PRD) and pass them as path and lift on filterRows, count, sortRows, findRow, sumRows, and groupRows. path is the array inside that output ("rows", "items", "results", "briefs"). lift is the nested object that holds the fields ("data", "fields", "product"). Omit path when the stored value is already the array. Omit lift when the fields are already on each row. Do not watch-copy the raw output into a second path.',
  'Records: show a list of records with data_table_sortable {columns: [{key: "<field after path and lift>", label: "<Header>"}], rows: {"$computed": "filterRows", "args": {"rows": {"$state": "/data/<name>"}, "path": "<array path or omit>", "lift": "<nested key or omit>"}}}. Bind that rows arg to the same path the read target writes. For edit and delete, add row_actions: [{id: "edit", label: "Edit", icon: "pencil"}, {id: "delete", label: "Delete", icon: "trash-2", tone: "danger"}] and selection: {"$bindState": "/selection/<name>"}; the click writes the row there and emits the action id, so on.edit and on.delete open a modal with trigger: false whose open is bound to /ui/<name>. Bind the edit drawer\'s inputs to /selection/<name>/<field> so they arrive prefilled, and pass {"id": {"$state": "/selection/<name>/id"}} as the update and delete input. Show 2–4 headline numbers with metric_row {metrics: [{label, value}]}. Show a run\'s result by binding atom props to {"$computed": "pick", "args": {"source": {"$state": "/run/output"}, "path": "<path>"}} using the paths from the PRD & APIs, inside a container shown only when /run/status is "done".',
  'Client-side filtering & search: when a table or list has filter dropdowns or a search input over local/dummy data (or already-loaded /data/<name> arrays), store the endpoint output at /data/<name> and bind the table\'s rows prop to {"$computed": "filterRows", "args": {"rows": {"$state": "/data/<name>"}, "path": "<array path or omit>", "lift": "<nested key or omit>", "where": {"<field>": {"$state": "/filters/<key>"}}, "search": {"$state": "/filters/search"}, "searchFields": ["<field1>", "<field2>"]}}. where and searchFields use the field names after lift. Use "" as the value for "All …" select options; empty/null/undefined filter values match every row. Never hardcode static rows on a table that has filter controls. A sort form_select bound to /filters/sort must be read by the table: wrap those rows in {"$computed": "sortRows", "args": {"rows": {"$state": "/data/<name>"}, "path": "<same>", "lift": "<same>", "by": {"$state": "/filters/sort"}}}. Option values are field names such as "due_date" and "priority". Do not add a sort control that nothing reads.',
  'Repeating cards: set repeat on the columns atom itself (not on an inner stack) with cols: 2|3|4 and one child as the card template: {"type": "columns", "props": {"items": [], "cols": 3, "gap": "1.25rem"}, "repeat": {"statePath": "/data/<name>/briefs", "key": "id"}, "children": ["<card>"]}. The card reads fields with {"$item": "<field>"}. $item works only inside a repeat, and the statePath must hold an array. A card CTA that opens a brief, article, product, or result goes to a page: copyState {"from": {"$item": ""}, "to": "/selection/<name>"} (in action params $item is a path; copyState reads that path and writes the object), then setState {"statePath": "/ui/page", "value": "<detail tab>"}. Add that detail tab to the tab_group, bind its fields to /selection/<name>/<field>, and give it a Back button (icon "arrow-left", variant "secondary") that setState /ui/page back to the list tab. Do not open that detail in a drawer or modal. Never setState value to {"$item": ""}. Drawers and popovers stay for filters and short create/edit forms. For tables, prefer selection: {"$bindState": "/selection/<name>"} and keep edit/delete in a drawer. For string[] fields (gaps, keywords, key points), either bind a text_block to {"$computed": "join", "args": {"value": {"$state": "/selection/<name>/<field>"}, "separator": " · "}} or a data_table_sortable with one column — string rows fill that first column. To filter the cards, give the repeat container a visible that tests $item, e.g. {"$and": [{"$or": [{"$state": "/filters/category", "not": true}, {"$item": "category", "eq": {"$state": "/filters/category"}}]}, {"$item": "price", "lte": {"$state": "/filters/maxPrice"}}]}; lte and gte compare numbers only.',
  'Wizards: track the step at /ui/step, show each step\'s color_section with visible {"$state": "/ui/step", "eq": <n>} (use neq for the first step, since /ui/step starts empty), show progress with stepper {steps, active_index: {"$state": "/ui/step"}}, and move with ripple_button on.press setState {"statePath": "/ui/step", "value": <n>}.',
  'Formatting: write money, counts, and dates with $computed and the format helpers, not raw numbers. {"$computed": "formatCurrency", "args": {"value": <number>, "currency": "USD"}}, {"$computed": "formatNumber", "args": {"value": <number>, "decimals": 0}}, {"$computed": "formatDate", "args": {"value": <ISO date>, "style": "medium"}} (style: short, medium, long, or full), {"$computed": "pluralize", "args": {"count": <number>, "one": "task", "other": "tasks"}}, and string lists with {"$computed": "join", "args": {"value": {"$state": "/selection/<name>/secondary_keywords"}, "separator": " · "}}. Their args can read $state, $item, or a nested pick.',
  'Media atoms render https URLs and same-origin paths such as /api/files/serve/. Use an https URL from the PRD & APIs, a bound state path that returns one, or an attached file URL the user asked to show.',
  'Build only what the app prompt and the PRD & APIs text ask for. Use only the endpoints listed in the endpoint list and only the fields they declare. Do not invent endpoints, fields, or outputs. Recipe names such as list, create, update, delete, submit, summary, and notify are samples: rewrite every runEndpoint to a listed endpoint. When the list has one execute curl, every call uses that curl. Follow the PRD & APIs for which response fields to show. The loading_skeleton and error inline_feedback_message bound to /run/status are required on every app that calls an endpoint, even when the PRD never mentions loading, except a streamed run whose progress is the /run/steps timeline: that timeline replaces the skeleton.',
  'Atom events: buttons, links and chips emit press; inputs, toggles and selectors emit change; forms emit submit; picking an item (a quiz or poll answer, a node, hotspot, gallery photo, map marker or menu entry) emits select; opening a modal from its trigger emits open, its confirm button emits press and dismissing it emits close; a table row action emits its id (edit, delete, view, open, duplicate, archive, otherwise action). Each catalog entry lists its events; use only those names. Wire them with on, e.g. on.press runEndpoint or on.select setState.',
]

/** Layout, input, record and status atoms every app needs, always offered on top of the request's own matches. */
const BASE_ATOMS: readonly A2uiAtomName[] = [
  'columns',
  'page_header',
  'heading',
  'subheading',
  'text_block',
  'glass_card',
  'color_section',
  'collapsible_panel',
  'form_input',
  'form_select',
  'form_textarea',
  'form_date_picker',
  'form_slider',
  'toggle_switch',
  'ripple_button',
  'data_table_sortable',
  'metric_row',
  'inline_feedback_message',
  'loading_skeleton',
  'empty_state',
  'modal',
  'tab_group',
  'stepper',
  'divider',
]

const BASE_ATOM_SET = new Set<A2uiAtomName>(BASE_ATOMS)

const ATOM_EXAMPLE_MAX_CHARS = 900
const ATOM_EXAMPLE_MAX_ITEMS = 2
const ATOM_EXAMPLE_BUDGET = 4_000
const MAX_RECIPES_PER_PROMPT = 3

/** Shortens every array to its first few items so a data-heavy demo still teaches the shape cheaply. */
function trimArrays(value: unknown): unknown {
  if (Array.isArray(value)) return value.slice(0, ATOM_EXAMPLE_MAX_ITEMS).map(trimArrays)
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, trimArrays(entry)]))
  }
  return value
}

/**
 * An atom example worth showing: its demo, or a catalog example that is valid and free of placeholder values.
 * Examples over the size cap are trimmed to a few items per list, and dropped if that still does not fit.
 */
function atomExample(name: A2uiAtomName): Record<string, unknown> | undefined {
  const payload = atomPayload(name)
  if (!Object.keys(payload).length || (!A2UI_DEMOS[name] && Object.values(payload).includes(1)))
    return undefined
  const schema = A2UI_CATALOG[name].props
  if (!schema.safeParse(payload).success) return undefined
  if (JSON.stringify(payload).length <= ATOM_EXAMPLE_MAX_CHARS) return payload
  const trimmed = trimArrays(payload) as Record<string, unknown>
  return JSON.stringify(trimmed).length <= ATOM_EXAMPLE_MAX_CHARS &&
    schema.safeParse(trimmed).success
    ? trimmed
    : undefined
}

/**
 * One line per specialized domain atom with its example props. Base structural atoms are skipped because
 * their exact json-render usage is already demonstrated in the rules and recipes (and their Python-era
 * demos can conflict with json-render slots).
 */
function atomExampleRules(atoms: readonly A2uiAtomName[]): string[] {
  const lines: string[] = []
  let budget = ATOM_EXAMPLE_BUDGET
  for (const name of atoms) {
    if (BASE_ATOM_SET.has(name)) continue
    const example = atomExample(name)
    if (!example) continue
    const line = `Example for ${name}: ${JSON.stringify({ type: name, props: example })}`
    if (line.length > budget) continue
    lines.push(line)
    budget -= line.length
  }
  return lines
}

function scoreRecipe(meta: RecipeMeta, promptText: string): number {
  const normalized = ` ${promptText.toLowerCase().replace(/[^a-z0-9]+/g, ' ')} `
  let score = 0
  for (const intent of meta.intents) {
    const phrase = intent
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
    if (!phrase) continue
    if (normalized.includes(` ${phrase} `)) score += phrase.includes(' ') ? 4 : 2
  }
  for (const anti of meta.antiIntents ?? []) {
    const phrase = anti
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
    if (!phrase) continue
    if (normalized.includes(` ${phrase} `)) score -= phrase.includes(' ') ? 5 : 3
  }
  return score
}

/** Picks the top recipes by shape and intent metadata so the model gets the right structural skeleton without keyword collisions. */
export function selectRecipeMeta(promptText?: string): RecipeMeta[] {
  if (!promptText) return []

  const scored = A2UI_RECIPE_META.map((meta, index) => ({
    meta,
    index,
    score: scoreRecipe(meta, promptText),
  }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)

  if (!scored.length) return []

  const topScore = scored[0].score
  const picked: RecipeMeta[] = []
  for (const item of scored) {
    if (picked.length >= MAX_RECIPES_PER_PROMPT) break
    if (picked.length > 0 && item.score < topScore * 0.4) break
    picked.push(item.meta)
  }
  return picked
}

export function selectRecipes(promptText?: string): string[] {
  return selectRecipeMeta(promptText).map((meta) => meta.recipe)
}

/** The atom types an earlier spec used, so a repair turn can keep them. */
function atomsInSpec(spec: unknown): string[] {
  const elements =
    spec && typeof spec === 'object' ? (spec as { elements?: unknown }).elements : undefined
  if (!elements || typeof elements !== 'object') return []
  return Object.values(elements as Record<string, { type?: unknown }>).flatMap((element) =>
    typeof element?.type === 'string' ? [element.type] : []
  )
}

/**
 * The system prompt for one spec call: every A2UI atom, the wiring rules, the matching
 * product recipe when there is one, and a few worked examples for the atoms this request matched.
 */
function revisionLayoutRules(rules: readonly string[]): string[] {
  return rules.map((rule) => {
    if (rule.startsWith('Overlays')) {
      return rule.replace(
        'Do not put a brief, article, product, or result detail in a drawer or modal — that content is its own tab_group page.',
        'A drawer or modal may hold detail when the latest user request asks for it.'
      )
    }
    if (rule.startsWith('Status:')) {
      return rule.replace(
        'A chat screen keeps the live reply in chat_sequence and does not add that step list.',
        'A chat screen keeps the live reply in chat_sequence. Add a step list only when the latest user request asks for it.'
      )
    }
    if (rule.startsWith('Repeating cards:')) {
      return rule
        .replace(
          'Do not open that detail in a drawer or modal.',
          'Open that detail in a drawer or modal only when the latest user request asks for it.'
        )
        .replace(
          'Drawers and popovers stay for filters and short create/edit forms.',
          'Drawers and popovers stay for filters and short create/edit forms unless the latest user request asks for another use.'
        )
    }
    return rule
  })
}

export function auroraSystemPrompt(
  atoms: readonly A2uiAtomName[] = [],
  promptText?: string,
  extraRules: readonly string[] = [],
  recipeId?: string | null,
  revising = false
): string {
  const forced = recipeId ? A2UI_RECIPE_META.filter((meta) => meta.id === recipeId) : []
  const selectedMeta =
    recipeId === null ? [] : forced.length > 0 ? forced : selectRecipeMeta(promptText)
  const recipes = selectedMeta.map((meta) => meta.recipe)
  const requestText = promptText ?? ''
  const contextualRules = [
    ...(/\b(shop|storefront|ecommerce|e-commerce|cart|checkout|wishlist)\b/i.test(requestText)
      ? [STOREFRONT_RULE]
      : []),
    ...(selectedMeta.some((meta) => meta.id === 'master-detail-document')
      ? [ASSISTANT_THREAD_RULE]
      : []),
    ...(/\b(whatsapp|slack|discord|inbox|messaging)\b/i.test(requestText)
      ? [INBOX_THREAD_RULE]
      : []),
    ...(recipes.length === 0 ? [ATOMS_ONLY_RULE] : []),
  ]
  const baseRules =
    forced.length > 0
      ? CUSTOM_RULES.filter((rule) => !rule.startsWith('Every app uses the tabbed shell'))
      : CUSTOM_RULES
  const layoutRules = revising ? revisionLayoutRules(baseRules) : baseRules
  return auroraCatalog.prompt({
    customRules: [
      ...layoutRules,
      ...contextualRules,
      ...recipes,
      ...atomExampleRules(atoms),
      ...extraRules,
    ],
  })
}

/** Atoms that get a worked example. The prompt still lists every catalog atom. */
export function atomsForRequest(
  prompt: string,
  endpoints: EndpointDescriptor[],
  repair?: RepairRequest,
  ui?: UiContract,
  atomQuery?: string
): A2uiAtomName[] {
  const alreadyUsed = repair ? atomsInSpec(repair.previousSpec) : []
  if (ui) {
    return selectAtomsForContract({
      pack: atomPackFor(ui.interaction, ui.result),
      query: atomQuery ?? `${ui.interaction} ${ui.result} ${ui.resultPath}\n${ui.sectionText}`,
      alreadyUsed,
    })
  }
  const endpointText = endpoints.map((endpoint) => JSON.stringify(endpoint)).join(' ')
  return selectAtoms(`${prompt} ${endpointText}`, alreadyUsed)
}

type AnthropicStreamEvent = {
  type?: string
  delta?: { type?: string; text?: string; stop_reason?: string }
  error?: { message?: string }
}

export type SpecStreamOptions = {
  apiKey: string
  model: string
  prompt: string
  endpoints: EndpointDescriptor[]
  state: StateModel
  /** Deterministic bind paths from the picked test cases — injected before free-form PRD. */
  bindingContractInstruction?: string
  /** Present when the caller confirmed a screen or section 8 named one. */
  uiContract?: UiContract | null
  uiContractInstruction?: string
  inputContractInstruction?: string
  testCaseInstruction?: string
  repair?: RepairRequest
  revision?: RevisionRequest
}

function parseEvent(line: string): AnthropicStreamEvent | null {
  if (!line.startsWith('data:')) return null
  try {
    return JSON.parse(line.slice('data:'.length).trim()) as AnthropicStreamEvent
  } catch {
    return null
  }
}

/**
 * The endpoint list the model may bind to. API keys stay in the browser. `X-Sim-Email`, when present,
 * is the signed-in user and is required on that call.
 */
function streamBindingSection(endpoints: EndpointDescriptor[], revising = false): string {
  const streamed = endpoints.filter((endpoint) => endpoint.stream)
  if (streamed.length === 0) return ''
  const chatProgress = revising
    ? 'Chat: bind chat_sequence live to /run/live/content for the whole run so the first word is not delayed for final. Bind thinking to /run/live/thinking on the same chat_sequence. If the workflow also has a structured result, cards under the message bind /data/result. Add a steps, status_timeline, or stepper bound to /run/steps only when the latest user request asks for it.'
    : 'Chat: bind chat_sequence live to /run/live/content for the whole run so the first word is not delayed for final. Bind thinking to /run/live/thinking on the same chat_sequence. If the workflow also has a structured result, cards under the message bind /data/result. Do not add a steps, status_timeline, or stepper bound to /run/steps on a chat screen.'
  const lines = [
    'Streamed workflow runs (stream is true on the curl):',
    "The browser sends X-Sim-Stream-Protocol: agent-events-v1. Bind the last block as the app result at /data/result using the Binding contract paths. While the run is still open, the same object is written to that target as soon as its JSON parses, and it is also at /run/live/value. The last block's raw text is /run/live/content. Its reasoning is /run/live/thinking. Thinking is never a table column and never mixed into the answer.",
    chatProgress,
    'Do not bind /run/output/<block id> and do not treat a selectedOutputs map as the result.',
  ]
  const withSteps = streamed.filter(
    (endpoint) => endpoint.includeSteps || endpoint.sections.length > 0
  )
  if (withSteps.length > 0) {
    lines.push(
      revising
        ? 'When includeSteps is true, bind one status_timeline (events) or Steps list (items) to {"$state": "/run/steps"}, visible while /run/status is "running". Each row has title (and name), status (pending, active, done, or error), and detail (the description that step received). One row per earlier block. A loop pass is its own row. Do not use RunSteps for this timeline, and do not add a loading_skeleton or a Running line beside it. A chat screen keeps the live reply in chat_sequence. Add that step list on a chat screen only when the latest user request asks for it.'
        : 'When includeSteps is true, bind one status_timeline (events) or Steps list (items) to {"$state": "/run/steps"}, visible while /run/status is "running". Each row has title (and name), status (pending, active, done, or error), and detail (the description that step received). One row per earlier block. A loop pass is its own row. Do not use RunSteps for this timeline, and do not add a loading_skeleton or a Running line beside it. A chat screen keeps the live reply in chat_sequence and does not add that step list.',
      'sections lists one stage per earlier block. When itemKeys is non-empty, bind a table to {"$state": "/run/sections/<slug>/items"} when the preview is a bare list, or to the named array on that section, using those columns. When itemKeys is empty, the section is that block\'s JSON object (often primary). Bind it as a stage section. A stage is not the app result, so a SERP list cannot take the place of /data/result. Two stages that both contain primary stay apart because each path includes its slug.'
    )
  }
  return lines.join('\n')
}

function endpointSection(endpoints: EndpointDescriptor[], revising = false): string {
  const streamed = streamBindingSection(endpoints, revising)
  return [
    'Endpoints (the browser calls each one directly; the spec only names them):',
    'When an endpoint lists headers.X-Sim-Email, that call requires the header and the value is the signed-in user. Keep that address. Do not invent another one, omit the header, or copy API keys into the spec.',
    'When an endpoint lists selectedOutputs, the pasted curl already requests those block outputs — bind using the Response mapping in the PRD & APIs, not invented paths.',
    ...(streamed ? [streamed] : []),
    JSON.stringify(endpoints, null, 2),
  ].join('\n')
}

/**
 * The repair request: the problems the last spec failed with, and that spec. The model fixes only the
 * listed problems and emits the whole spec again.
 */
function repairSection(repair: RepairRequest): string {
  return [
    'Repair: the earlier spec for this app failed validation. Emit the complete corrected spec. Fix only the problems listed and keep everything else the same.',
    'Problems:',
    ...repair.issues.map((issue) => `- ${issue}`),
    'Earlier spec:',
    JSON.stringify(repair.previousSpec, null, 2),
  ].join('\n')
}

/**
 * Opens one Claude call and returns its raw SSE body. Upstream rejections throw here, before any
 * response reaches the browser, so the route can answer with a real status code and message.
 */
export async function openSpecStream(
  options: SpecStreamOptions
): Promise<ReadableStream<Uint8Array>> {
  const prior =
    options.repair ??
    (options.revision ? { issues: [], previousSpec: options.revision.previousSpec } : undefined)
  const revising = Boolean(options.revision) && !options.repair
  const uiContract = options.uiContract ?? null
  const atomQuery = uiContract
    ? [
        uiContract.interaction,
        uiContract.result,
        uiContract.resultPath,
        uiContract.sectionText,
        options.revision?.message,
        options.revision?.attachments?.some(
          (attachment) => attachment.image || attachment.type.startsWith('image/')
        )
          ? 'image image_gallery modal'
          : '',
        options.revision?.attachments?.map((attachment) => attachment.name).join(' '),
      ]
        .filter((part) => part && part.trim().length > 0)
        .join('\n')
    : undefined
  const system = auroraSystemPrompt(
    atomsForRequest(options.prompt, options.endpoints, prior, uiContract ?? undefined, atomQuery),
    options.prompt,
    [
      ...(uiContract
        ? uiContractPromptRules(uiContract, { revising: Boolean(options.revision) })
        : []),
      ...(revising ? [REVISION_OUTPUT_RULE] : []),
      ...(options.revision ? [REVISION_LAYOUT_RULE] : []),
    ],
    options.revision ? null : uiContract ? uiContract.recipeId : undefined,
    Boolean(options.revision)
  )
  const sections: string[] = []
  if (options.bindingContractInstruction?.trim()) {
    sections.push(options.bindingContractInstruction.trim())
  }
  if (options.uiContractInstruction?.trim()) {
    sections.push(options.uiContractInstruction.trim())
  }
  if (options.inputContractInstruction?.trim()) {
    sections.push(options.inputContractInstruction.trim())
  }
  if (options.testCaseInstruction?.trim()) {
    sections.push(options.testCaseInstruction.trim())
  }
  sections.push(options.prompt, endpointSection(options.endpoints, Boolean(options.revision)))
  if (options.revision) sections.push(revisionSection(options.revision, Boolean(options.repair)))
  if (options.repair) sections.push(repairSection(options.repair))
  const userText = buildUserPrompt({
    prompt: sections.join('\n\n---\n\n'),
    state: options.state,
  })

  const images =
    options.revision?.attachments?.flatMap((attachment) =>
      attachment.image ? [attachment.image] : []
    ) ?? []
  const userContent =
    images.length === 0
      ? dropLoneSurrogates(userText)
      : [
          { type: 'text' as const, text: dropLoneSurrogates(userText) },
          ...images.map((image) => ({
            type: 'image' as const,
            source: {
              type: 'base64' as const,
              media_type: image.mediaType,
              data: image.data,
            },
          })),
        ]

  const res = await fetch(ANTHROPIC_MESSAGES_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': options.apiKey,
      'anthropic-version': ANTHROPIC_VERSION,
    },
    body: JSON.stringify({
      model: options.model,
      max_tokens: MAX_OUTPUT_TOKENS,
      stream: true,
      system: dropLoneSurrogates(system),
      messages: [{ role: 'user', content: userContent }],
    }),
  })
  if (!res.ok || !res.body) {
    const text = await res.text().catch(() => '')
    throw new Error(`Anthropic request failed (${res.status}). ${text.slice(0, 300)}`)
  }
  return res.body
}

/** Reads Claude's SSE body and forwards each text delta to the browser's spec stream compiler. */
export async function readSpecText(
  body: ReadableStream<Uint8Array>,
  onText: (chunk: string) => void
): Promise<void> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''
    for (const line of lines) {
      const event = parseEvent(line.trim())
      if (!event) continue
      if (event.type === 'error') throw new Error(event.error?.message ?? 'Anthropic stream error')
      if (event.type === 'message_delta' && event.delta?.stop_reason === 'max_tokens') {
        throw new Error('Spec generation reached the model output token limit before finishing.')
      }
      if (
        event.type === 'content_block_delta' &&
        event.delta?.type === 'text_delta' &&
        event.delta.text
      ) {
        onText(event.delta.text)
      }
    }
  }
}
