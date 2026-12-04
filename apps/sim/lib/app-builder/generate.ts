import { buildUserPrompt, defineCatalog, type StateModel } from "@json-render/core";
import { schema } from "@json-render/react/schema";
import { A2UI_DEMOS, atomPayload } from "@/components/a2ui/demos.generated";
import { A2UI_CATALOG, type A2uiAtomName } from "@/components/a2ui/schemas.generated";
import { AURORA_ACTION_DEFINITIONS } from "./catalog";
import type { EndpointDescriptor } from "./curl";
import { A2UI_RECIPE_META, type RecipeMeta } from "./recipes";
import type { RepairRequest } from "./repair";
import { REVISION_OUTPUT_RULE, revisionSection, type RevisionRequest } from "./revise";
import { selectAtoms } from "./select-atoms";

const ANTHROPIC_MESSAGES_URL = "https://api.anthropic.com/v1/messages";
const ANTHROPIC_VERSION = "2023-06-01";
const MAX_OUTPUT_TOKENS = 64_000;

const STOREFRONT_RULE =
  'Storefronts: for shops, carts, catalogs, checkout, coupons, and wishlists, follow the ecommerce recipe. The header is store_header with value bound to /ui/page. The hero is store_hero (one surface: promo column and a 2x2 stat grid stretched to the same height). Never build a hero from a glass_card wrapped around another card plus metric_row. Category rows are category_tile. Product grids are product_card inside columns with cols 3 or 4. A product page is split-left: carousel beside rating_stars, variant_selector, quantity_stepper, and product_spec_table. The cart is sidebar-right with align stretch: cart_line elements beside price_summary. Coupons are coupon_card. The footer is site_footer. With no endpoints, put sample products, coupons, cart lines, and orders inline in props.';

const CUSTOM_RULES = [
  "Output only JSONL patch lines. No prose and no code fences.",
  "Every component is an A2UI atom from the catalog. Use only the atom names, props and enum values the catalog lists, and give every element type and props ({} when it has none). Props marked required must be present.",
  'Layout & grid: the root is a columns atom with items: [] (no cols) so top-level sections stack vertically. For 1D horizontal toolbars, headers, filter/action bars, and compact button groups, use columns with items: [], layout: "row", justify: "between" | "end" | "start" | "center", align: "center", gap: "0.75rem" — NEVER put action buttons inside cols: 2 (that puts a huge gap between them). For 2D grids, use columns with items: [] plus: cols: 2–12 for equal columns; layout: "master-detail" (260–340px sidebar beside a flexible detail pane), "sidebar-left" | "sidebar-right" (1:3), "split-left" | "split-right" (1:2), "holy-grail" (1:3:1), or a ratio like "2:1" / "1:2:1"; layout: "bento" with cols: 3 or 4; spans: [per-child number or {"col": 2, "row": 2}]; row_height: "180px"; gap: "1rem". layout: "panel" is one scroll-managed card that fills its cell: pin_head and pin_foot keep those children fixed while the middle scrolls; pad: "inset" pads a sidebar. Set height to "min(760px, calc(100dvh - 6.5rem))" and align: "stretch" when two panes must share one height. bento_grid (columns: 3, optional heading and spans) also accepts live children. All grids collapse to one column on phones.',
  'Overlays (modals, drawers, popovers): use modal with children for secondary forms and filters. Set presentation: "popover" for a floating filter/options popup anchored under its trigger, "drawer" for a right slide-over panel (filters or create/edit forms), or "modal" (default) for a centered dialog. Set trigger_icon to a Lucide name (e.g. "sliders-horizontal" for Filters, "plus" for New Task, "pencil" for Edit, "trash-2" for Delete) and trigger_variant: "icon" (icon-only), "secondary", or "primary". Optionally bind open: {"$bindState": "/ui/<name>"} so a submit button inside the modal can close it with setState {"statePath": "/ui/<name>", "value": false}.',
  'Workspace UX: for CRUD apps (todos, tasks, tickets, expenses, inventory), keep the live data view (table or list) visible right on the page under a compact horizontal toolbar (layout: "row", justify: "between") holding a Refresh button on the left and Filter popover/drawer + "+ New" modal/drawer + Update/Delete modal triggers on the right. Do NOT turn Create / Update / Delete into top-level tabs, and do NOT dump a full-width multi-field filter form permanently above the table when a Filter popover or drawer is cleaner.',
  'Multi-page navigation: when an app has multiple distinct pages/views, use tab_group ALONE as the top page switcher bound to value: {"$bindState": "/ui/page"} with one container child per page in tab_group.children (page.children lists ONLY ["header", "pages"] — NEVER list page panels in page.children, and NEVER add a static nav_bar above tab_group). Reserve sidebar-left strictly for compact filter sidebars. Any ripple_button inside a page can navigate to another page via on.press: [runEndpoint(...), {"action": "setState", "params": {"statePath": "/ui/page", "value": "results"}}] (or just setState when there is no endpoint), and sub-pages should include a secondary Back button (icon: "arrow-left", variant: "secondary").',
  "Sections: group each section inside glass_card (a titled card), color_section (blocks: [], a tinted band) or collapsible_panel (title). Only atoms whose catalog entry has slots take children; every other atom is self-contained and gets its data from props.",
  'Icons: NEVER use emojis, HTML entities (&#128187;), or ASCII/Unicode symbols (no ✅, 📋, ➕, ✏️, 🗑️, 🔍, →, ←) anywhere — not in icon props, not in button labels, not in headings or tab labels. Always pass kebab-case Lucide icon names in the icon prop (e.g. "check-square", "clipboard-list", "plus", "pencil", "trash-2", "search", "filter", "refresh-cw", "list", "sliders-horizontal", "send", "arrow-right", "arrow-left").',
  'No raw HTML: NEVER write raw HTML tags (<p>, <b>, <br/>, <small>, <div>, <img>, style=...) in any prop. Use plain Markdown (**bold**, newlines, - bullets) for formatted text, and dedicated image/gallery atoms (photo_grid, carousel, image_card) for images.',
  'Aurora Theme Palette: do not pass raw hex, custom bg, or custom border on cards, buttons, or sections. Buttons use variant ("primary" | "secondary" | "ghost" | "danger") and callouts use kind ("info" | "warning" | "tip" | "danger"). When a stat, icon, badge, coupon, or chart needs a color, use one of these theme names: violet, sky, teal, rose, indigo, cyan, emerald, amber, orange, fuchsia, lime, plum. The same names repeat in that order when a row has several items.',
  'No-API / Dummy-Data Mode: when the Endpoints list is empty ([]), populate every table, product grid, gallery, cart, order list, and metric directly with realistic inline sample data in props so every page renders complete, rich content immediately (never bind to empty /data/... paths when no endpoint populates them).',
  'Forms: lay out every form in deliberate, visually balanced rows — never drop mismatched fields into random columns. Put the primary title/name field full-width on its own row at the top; group equal-height single-line fields (form_input, form_select, form_date_picker) into clean 2-column rows (cols: 2) or one 3-column row of selects (cols: 3) — except inside a narrow sidebar (sidebar-left / sidebar-right), where form fields must stay single-column so inputs never truncate. ALWAYS put form_textarea (Description, Notes, Message) full-width on its own row — NEVER place a form_textarea next to a single-line input or date picker. Keep labels concise ("Title", not "Title (required)" — pass rules: ["required"] for the asterisk). Put form submit/reset buttons in a right-aligned flex row (layout: "row", justify: "end", gap: "0.75rem") at natural compact width (omit full_width).',
  'Buttons: use semantic variant on ripple_button — "primary" (default) for the single main CTA, "secondary" for sample/back/cancel/utility buttons, "ghost" for quiet links, and "danger" for destructive actions. Do NOT pass random bright hex colors as accent. Keep ripple_button compact (omit full_width) inside toolbars, filter bars, and form footers; use full_width: true only inside narrow single-column cards or modals.',
  "Interactive atoms (form_input, form_select, form_textarea, form_date_picker, form_slider, toggle_switch, ripple_button, data_table_sortable) must be their own elements in the children tree, never entries inside another atom's blocks or items prop: nested blocks render display-only and their events go nowhere.",
  "The app already provides state at /form (inputs), /config (endpoints), and /run (status, error, output of the last run). Do not redefine them. You may also use /ui/<name>, /filters/<name>, /selection/<name> for UI state, and /data/<name> for endpoint results written with target.",
  'Bind an input atom with {"$bindState": "/form/<key>"} on its value prop, for example {"type": "form_input", "props": {"label": "Title", "name": "title", "value": {"$bindState": "/form/title"}}}. Pick form_select for fixed options, toggle_switch for booleans, form_slider for bounded numbers, form_date_picker for dates (YYYY-MM-DD), form_textarea for long text, and form_input otherwise (type "number" or "email" where it fits).',
  'Call an endpoint from a ripple_button whose on.press is the runEndpoint action. Always pass params {"endpoint": "<endpoint name>"} when the app has more than one endpoint.',
  'Multi-endpoint apps: target (a state path such as "/data/tasks") writes that endpoint\'s output there on success and leaves /run/status alone, so use it to load lists and other slices the page keeps side by side. Failures still go to /run/error. input is merged over the /form values, and each value may be an expression such as {"$state": "/form/id"} or {"$item": "id"}. There is no on-load event: load a list from a Refresh ripple_button, or from watch {"/filters/<name>": <runEndpoint action>} on the list element so it reloads when a filter changes.',
  'Sequences: on.press may be an array of actions that run in order, for example [runEndpoint to save, runEndpoint with target to reload the list]. Use it for create-then-refresh and delete-then-refresh flows.',
  'Status: show loading_skeleton with visible {"$state": "/run/status", "eq": "running"}, inline_feedback_message type "error" with message {"$state": "/run/error"} and visible eq "error", and a success inline_feedback_message with visible eq "done". Put visible inside the element value, never at the top level of the patch.',
  'Records: show a list of records with data_table_sortable {headers: [<field names>], rows: {"$state": "/data/<name>"}}. Show 2–4 headline numbers with metric_row {metrics: [{label, value}]}. Show a run\'s result by binding atom props to {"$computed": "pick", "args": {"source": {"$state": "/run/output"}, "path": "<path>"}} using the paths from the PRD & APIs, inside a container shown only when /run/status is "done".',
  'Client-side filtering & search: when a table or list has filter dropdowns or a search input over local/dummy data (or already-loaded /data/<name> arrays), store the full array of row objects in /data/<name> and bind the table\'s rows prop to {"$computed": "filterRows", "args": {"rows": {"$state": "/data/<name>"}, "where": {"<field>": {"$state": "/filters/<key>"}}, "search": {"$state": "/filters/search"}, "searchFields": ["<field1>", "<field2>"]}}. Use "" as the value for "All …" select options; empty/null/undefined filter values match every row. Never hardcode static rows on a table that has filter controls.',
  'Repeating cards: set repeat on a container atom with one child as the row template: {"type": "columns", "props": {"items": []}, "repeat": {"statePath": "/data/<name>", "key": "id"}, "children": ["<row>"]}. The row reads fields with {"$item": "<field>"}. $item works only inside a repeat, and the statePath must hold an array.',
  'Wizards: track the step at /ui/step, show each step\'s color_section with visible {"$state": "/ui/step", "eq": <n>} (use neq for the first step, since /ui/step starts empty), show progress with stepper {steps, active_index: {"$state": "/ui/step"}}, and move with ripple_button on.press setState {"statePath": "/ui/step", "value": <n>}.',
  'Formatting: write money, counts, and dates with $computed and the format helpers, not raw numbers. {"$computed": "formatCurrency", "args": {"value": <number>, "currency": "USD"}}, {"$computed": "formatNumber", "args": {"value": <number>, "decimals": 0}}, {"$computed": "formatDate", "args": {"value": <ISO date>, "style": "medium"}} (style: short, medium, long, or full), and {"$computed": "pluralize", "args": {"count": <number>, "one": "task", "other": "tasks"}}. Their args can read $state, $item, or a nested pick.',
  "Media atoms render only https URLs. Use an https URL from the PRD & APIs or a bound state path that returns one.",
  "Build only what the app prompt and the PRD & APIs text ask for. Use only the endpoints listed in the endpoint list and only the fields they declare. Do not invent endpoints, fields, or outputs. Follow the PRD & APIs for which response fields to show.",
  "Atom events: buttons, links and chips emit press; inputs, toggles and selectors emit change; forms emit submit; picking an item (a quiz or poll answer, a node, hotspot, gallery photo, map marker or menu entry) emits select; dismissing a modal atom emits close. Wire them with on, e.g. on.press runEndpoint or on.select setState.",
];

/** Layout, input, record and status atoms every app needs, always offered on top of the request's own matches. */
const BASE_ATOMS: readonly A2uiAtomName[] = [
  "columns",
  "page_header",
  "heading",
  "subheading",
  "text_block",
  "glass_card",
  "color_section",
  "collapsible_panel",
  "form_input",
  "form_select",
  "form_textarea",
  "form_date_picker",
  "form_slider",
  "toggle_switch",
  "ripple_button",
  "data_table_sortable",
  "metric_row",
  "inline_feedback_message",
  "loading_skeleton",
  "empty_state",
  "modal",
  "tab_group",
  "stepper",
  "divider",
];

const BASE_ATOM_SET = new Set<A2uiAtomName>(BASE_ATOMS);

const ATOM_EXAMPLE_MAX_CHARS = 900;
const ATOM_EXAMPLE_MAX_ITEMS = 2;
const ATOM_EXAMPLE_BUDGET = 4_000;
const MAX_RECIPES_PER_PROMPT = 3;

/** Shortens every array to its first few items so a data-heavy demo still teaches the shape cheaply. */
function trimArrays(value: unknown): unknown {
  if (Array.isArray(value)) return value.slice(0, ATOM_EXAMPLE_MAX_ITEMS).map(trimArrays);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, trimArrays(entry)]));
  }
  return value;
}

/**
 * An atom example worth showing: its demo, or a catalog example that is valid and free of placeholder values.
 * Examples over the size cap are trimmed to a few items per list, and dropped if that still does not fit.
 */
function atomExample(name: A2uiAtomName): Record<string, unknown> | undefined {
  const payload = atomPayload(name);
  if (!Object.keys(payload).length || (!A2UI_DEMOS[name] && Object.values(payload).includes(1))) return undefined;
  const schema = A2UI_CATALOG[name].props;
  if (!schema.safeParse(payload).success) return undefined;
  if (JSON.stringify(payload).length <= ATOM_EXAMPLE_MAX_CHARS) return payload;
  const trimmed = trimArrays(payload) as Record<string, unknown>;
  return JSON.stringify(trimmed).length <= ATOM_EXAMPLE_MAX_CHARS && schema.safeParse(trimmed).success
    ? trimmed
    : undefined;
}

/**
 * One line per specialized domain atom with its example props. Base structural atoms are skipped because
 * their exact json-render usage is already demonstrated in the rules and recipes (and their Python-era
 * demos can conflict with json-render slots).
 */
function atomExampleRules(atoms: readonly A2uiAtomName[]): string[] {
  const lines: string[] = [];
  let budget = ATOM_EXAMPLE_BUDGET;
  for (const name of atoms) {
    if (BASE_ATOM_SET.has(name)) continue;
    const example = atomExample(name);
    if (!example) continue;
    const line = `Example for ${name}: ${JSON.stringify({ type: name, props: example })}`;
    if (line.length > budget) continue;
    lines.push(line);
    budget -= line.length;
  }
  return lines;
}

/** Atom types named by the selected recipes, so a recipe can use atoms the 15-atom picker would otherwise drop. */
function recipeAtomNames(recipes: readonly string[]): A2uiAtomName[] {
  const found = new Set<A2uiAtomName>();
  for (const text of recipes) {
    for (const match of text.matchAll(/"type":"([a-z0-9_]+)"/g)) {
      const name = match[1];
      if (name in A2UI_CATALOG) found.add(name as A2uiAtomName);
    }
  }
  return [...found];
}

function scoreRecipe(meta: RecipeMeta, promptText: string): number {
  const normalized = ` ${promptText.toLowerCase().replace(/[^a-z0-9]+/g, " ")} `;
  let score = 0;
  for (const intent of meta.intents) {
    const phrase = intent.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (!phrase) continue;
    if (normalized.includes(` ${phrase} `)) score += phrase.includes(" ") ? 4 : 2;
  }
  for (const anti of meta.antiIntents ?? []) {
    const phrase = anti.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (!phrase) continue;
    if (normalized.includes(` ${phrase} `)) score -= phrase.includes(" ") ? 5 : 3;
  }
  return score;
}

/** Picks the top recipes by shape and intent metadata so the model gets the right structural skeleton without keyword collisions. */
export function selectRecipeMeta(promptText?: string): RecipeMeta[] {
  const entryLog = A2UI_RECIPE_META[0];
  const multiPage = A2UI_RECIPE_META[A2UI_RECIPE_META.length - 1];
  if (!promptText) return [entryLog, multiPage];

  const scored = A2UI_RECIPE_META.map((meta, index) => ({
    meta,
    index,
    score: scoreRecipe(meta, promptText),
  }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index);

  if (!scored.length) return [entryLog, multiPage];

  const topScore = scored[0].score;
  const picked: RecipeMeta[] = [];
  for (const item of scored) {
    if (picked.length >= MAX_RECIPES_PER_PROMPT) break;
    if (picked.length > 0 && item.score < topScore * 0.4) break;
    picked.push(item.meta);
  }
  return picked;
}

export function selectRecipes(promptText?: string): string[] {
  return selectRecipeMeta(promptText).map((meta) => meta.recipe);
}

/** The atom types an earlier spec used, so a repair turn can keep them. */
function atomsInSpec(spec: unknown): string[] {
  const elements = spec && typeof spec === "object" ? (spec as { elements?: unknown }).elements : undefined;
  if (!elements || typeof elements !== "object") return [];
  return Object.values(elements as Record<string, { type?: unknown }>).flatMap((element) =>
    typeof element?.type === "string" ? [element.type] : [],
  );
}

/**
 * The system prompt for one spec call: json-render's base prompt over the base atoms plus the atoms picked
 * for this request, the wiring rules, the most relevant A2UI recipes, and specialized atom examples.
 */
export function auroraSystemPrompt(
  atoms: readonly A2uiAtomName[] = [],
  promptText?: string,
  extraRules: readonly string[] = [],
): string {
  const selectedMeta = selectRecipeMeta(promptText);
  const recipes = selectedMeta.map((meta) => meta.recipe);
  const contextualRules = selectedMeta.some((meta) => meta.id === "shop-storefront") ? [STOREFRONT_RULE] : [];
  const offered = [...new Set<A2uiAtomName>([...atoms, ...recipeAtomNames(recipes), ...BASE_ATOMS])];
  const catalog = defineCatalog(schema, {
    components: Object.fromEntries(offered.map((name) => [name, A2UI_CATALOG[name]])),
    actions: AURORA_ACTION_DEFINITIONS,
  });
  return catalog.prompt({
    customRules: [...CUSTOM_RULES, ...contextualRules, ...recipes, ...atomExampleRules(atoms), ...extraRules],
  });
}

/** The request text atoms are matched against: the app prompt, the PRD, and the endpoint names and descriptions. */
export function atomsForRequest(prompt: string, endpoints: EndpointDescriptor[], repair?: RepairRequest): A2uiAtomName[] {
  const endpointText = endpoints.map((endpoint) => JSON.stringify(endpoint)).join(" ");
  return selectAtoms(`${prompt} ${endpointText}`, repair ? atomsInSpec(repair.previousSpec) : []);
}

type AnthropicStreamEvent = {
  type?: string;
  delta?: { type?: string; text?: string; stop_reason?: string };
  error?: { message?: string };
};

export type SpecStreamOptions = {
  apiKey: string;
  model: string;
  prompt: string;
  endpoints: EndpointDescriptor[];
  state: StateModel;
  repair?: RepairRequest;
  revision?: RevisionRequest;
};

function parseEvent(line: string): AnthropicStreamEvent | null {
  if (!line.startsWith("data:")) return null;
  try {
    return JSON.parse(line.slice("data:".length).trim()) as AnthropicStreamEvent;
  } catch {
    return null;
  }
}

/**
 * The endpoint list the model may bind to. Headers are never included: they carry the API keys and
 * stay in the browser, where the run is made.
 */
function endpointSection(endpoints: EndpointDescriptor[]): string {
  return [
    "Endpoints (the browser calls each one directly with its own headers; the spec only names them):",
    JSON.stringify(endpoints, null, 2),
  ].join("\n");
}

/**
 * The repair request: the problems the last spec failed with, and that spec. The model fixes only the
 * listed problems and emits the whole spec again.
 */
function repairSection(repair: RepairRequest): string {
  return [
    "Repair: the earlier spec for this app failed validation. Emit the complete corrected spec. Fix only the problems listed and keep everything else the same.",
    "Problems:",
    ...repair.issues.map((issue) => `- ${issue}`),
    "Earlier spec:",
    JSON.stringify(repair.previousSpec, null, 2),
  ].join("\n");
}

/**
 * Opens one Claude call and returns its raw SSE body. Upstream rejections throw here, before any
 * response reaches the browser, so the route can answer with a real status code and message.
 */
export async function openSpecStream(options: SpecStreamOptions): Promise<ReadableStream<Uint8Array>> {
  const prior = options.repair ?? (options.revision
    ? { issues: [], previousSpec: options.revision.previousSpec }
    : undefined);
  const revising = Boolean(options.revision) && !options.repair;
  const system = auroraSystemPrompt(
    atomsForRequest(options.prompt, options.endpoints, prior),
    options.prompt,
    revising ? [REVISION_OUTPUT_RULE] : [],
  );
  const sections = [options.prompt, endpointSection(options.endpoints)];
  if (options.revision) sections.push(revisionSection(options.revision, Boolean(options.repair)));
  if (options.repair) sections.push(repairSection(options.repair));
  const userText = buildUserPrompt({
    prompt: sections.join("\n\n---\n\n"),
    state: options.state,
  });

  const res = await fetch(ANTHROPIC_MESSAGES_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": options.apiKey,
      "anthropic-version": ANTHROPIC_VERSION,
    },
    body: JSON.stringify({
      model: options.model,
      max_tokens: MAX_OUTPUT_TOKENS,
      stream: true,
      system,
      messages: [{ role: "user", content: userText }],
    }),
  });
  if (!res.ok || !res.body) {
    const text = await res.text().catch(() => "");
    throw new Error(`Anthropic request failed (${res.status}). ${text.slice(0, 300)}`);
  }
  return res.body;
}

/** Reads Claude's SSE body and forwards each text delta to the browser's spec stream compiler. */
export async function readSpecText(body: ReadableStream<Uint8Array>, onText: (chunk: string) => void): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      const event = parseEvent(line.trim());
      if (!event) continue;
      if (event.type === "error") throw new Error(event.error?.message ?? "Anthropic stream error");
      if (event.type === "message_delta" && event.delta?.stop_reason === "max_tokens") {
        throw new Error("Spec generation reached the model output token limit before finishing.");
      }
      if (event.type === "content_block_delta" && event.delta?.type === "text_delta" && event.delta.text) {
        onText(event.delta.text);
      }
    }
  }
}
