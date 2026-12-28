/**
 * The project the coding CLI edits inside the sandbox. It is baked into the `sim-ui-agent` E2B template, or
 * written and installed at run start when no template is configured. `npm run check` must pass before a
 * build is accepted, and `vite-plugin-singlefile` makes `dist/index.html` the whole app.
 */

import { UI_KIT_FILES } from '@/lib/agent-builder/ui-codegen/ui-kit'

export const UI_AGENT_APP_DIR = '/home/user/app'

export interface StarterFile {
  path: string
  content: string
}

const PACKAGE_JSON = `{
  "name": "sim-generated-app",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "check": "tsc --noEmit && vite build"
  },
  "dependencies": {
    "clsx": "^2.1.1",
    "lucide-react": "^0.468.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "recharts": "^2.15.0",
    "tailwind-merge": "^2.6.0"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.0.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "^4.3.4",
    "tailwindcss": "^4.0.0",
    "typescript": "^5.7.2",
    "vite": "^6.0.0",
    "vite-plugin-singlefile": "^2.1.0"
  }
}
`

const VITE_CONFIG = `import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile()],
  build: { chunkSizeWarningLimit: 4096 },
})
`

const TSCONFIG = `{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
`

const INDEX_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>App</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`

const MAIN_TSX = `import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { ToastProvider } from './components/ui'
import './index.css'

const root = document.getElementById('root')
if (root) {
  createRoot(root).render(
    <StrictMode>
      <ToastProvider>
        <App />
      </ToastProvider>
    </StrictMode>
  )
}
`

const APP_TSX = `/**
 * EXAMPLE ONLY: shows the house style for a records agent (page heading with the primary action, stat row,
 * segmented filters with counts, a List with hover actions, a Dialog form, toasts, and loading, error and
 * empty states). Replace it entirely with the app TASK.md describes.
 */
import { type FormEvent, useMemo, useState } from 'react'
import { CalendarClock, CheckCircle2, Inbox, ListChecks, Pencil, Plus, Search, Sparkles, Trash2 } from 'lucide-react'
import {
  Alert,
  AppShell,
  Badge,
  Button,
  Checkbox,
  Dialog,
  EmptyState,
  Field,
  Input,
  List,
  ListItem,
  Skeleton,
  StatCard,
  Tabs,
  Textarea,
  useToast,
} from './components/ui'
import { useEndpoint } from './sim'

interface Idea {
  id: string
  title: string
  note: string
  done: boolean
  priority: 'high' | 'medium' | 'low'
}

const PRIORITY_TONE = { high: 'danger', medium: 'warning', low: 'neutral' } as const

export default function App() {
  const ideas = useEndpoint<{ items: Idea[] }>('example', { auto: true, input: { action: 'list' } })
  const save = useEndpoint<unknown>('example')
  const toast = useToast()
  const [filter, setFilter] = useState('open')
  const [query, setQuery] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [note, setNote] = useState('')

  const items = ideas.data?.items ?? []
  const visible = useMemo(
    () =>
      items.filter(
        (item) => (filter === 'all' || (filter === 'done') === item.done) && item.title.toLowerCase().includes(query.toLowerCase())
      ),
    [items, filter, query]
  )
  const openCount = items.filter((item) => !item.done).length

  const onCreate = async (event: FormEvent) => {
    event.preventDefault()
    const result = await save.run({ action: 'create', title: title.trim(), note: note.trim() })
    if (!result.ok) return
    setDialogOpen(false)
    setTitle('')
    setNote('')
    toast({ title: 'Idea added' })
    void ideas.run({ action: 'list' })
  }

  return (
    <AppShell
      title="Idea board"
      eyebrow="Product team"
      description="Capture ideas, rank them, and ship the best ones."
      icon={<Sparkles />}
      actions={
        <Button icon={<Plus />} onClick={() => setDialogOpen(true)}>
          New idea
        </Button>
      }
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Open" value={openCount} icon={<Inbox />} />
        <StatCard label="Shipped" value={items.length - openCount} icon={<CheckCircle2 />} tone="success" />
        <StatCard label="High priority" value={items.filter((item) => item.priority === 'high').length} icon={<CalendarClock />} tone="danger" />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          variant="segmented"
          value={filter}
          onChange={setFilter}
          tabs={[
            { id: 'open', label: 'Open', count: openCount },
            { id: 'done', label: 'Shipped', count: items.length - openCount },
            { id: 'all', label: 'All', count: items.length },
          ]}
        />
        <div className="sm:w-64">
          <Input icon={<Search />} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search ideas" aria-label="Search ideas" />
        </div>
      </div>

      {ideas.isLoading && !ideas.data ? (
        <List>
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex items-start gap-3.5 px-5 py-4">
              <Skeleton className="size-5 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            </div>
          ))}
        </List>
      ) : ideas.error ? (
        <Alert tone="danger" title="Could not load ideas" action={<Button size="sm" variant="secondary" onClick={() => void ideas.run({ action: 'list' })}>Retry</Button>}>
          {ideas.error}
        </Alert>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl bg-card shadow-card">
          <EmptyState
            icon={<ListChecks />}
            title={query ? 'No ideas match your search' : 'No ideas yet'}
            description="Add the first one and the team can start ranking it."
            action={<Button variant="soft" icon={<Plus />} onClick={() => setDialogOpen(true)}>New idea</Button>}
          />
        </div>
      ) : (
        <List>
          {visible.map((item, index) => (
            <ListItem
              key={item.id}
              index={index}
              done={item.done}
              leading={<Checkbox checked={item.done} onChange={() => toast({ title: item.done ? 'Reopened' : 'Marked as shipped' })} label={'Mark ' + item.title + ' as shipped'} />}
              title={item.title}
              description={item.note}
              meta={<Badge tone={PRIORITY_TONE[item.priority]} dot>{item.priority} priority</Badge>}
              actions={
                <>
                  <Button variant="ghost" size="sm" iconOnly icon={<Pencil />} aria-label={'Edit ' + item.title} />
                  <Button variant="ghost" size="sm" iconOnly icon={<Trash2 />} aria-label={'Delete ' + item.title} />
                </>
              }
            />
          ))}
        </List>
      )}

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="New idea"
        description="A short title and a sentence on why it matters."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button type="submit" form="idea-form" loading={save.isLoading} disabled={!title.trim()}>Add idea</Button>
          </>
        }
      >
        <form id="idea-form" onSubmit={onCreate} className="flex flex-col gap-4">
          {save.error ? <Alert tone="danger" title="Could not save the idea">{save.error}</Alert> : null}
          <Field label="Title" htmlFor="idea-title" required>
            <Input id="idea-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Weekly digest email" autoFocus />
          </Field>
          <Field label="Why it matters" htmlFor="idea-note" hint="One or two sentences is plenty.">
            <Textarea id="idea-note" value={note} onChange={(event) => setNote(event.target.value)} rows={3} placeholder="e.g. Keeps inactive users in the loop" />
          </Field>
        </form>
      </Dialog>
    </AppShell>
  )
}
`

const INDEX_CSS = `@import "tailwindcss";

/* Sim's light palette. Use these token names (bg-card, text-muted, border-border, bg-brand...) and never raw hex. */
@theme {
  --font-sans: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  --font-mono: ui-monospace, "SF Mono", Menlo, monospace;

  --shadow-xs: 0 1px 2px rgb(16 24 40 / 0.05);
  --shadow-card: 0 0 0 1px rgb(16 24 40 / 0.05), 0 1px 2px rgb(16 24 40 / 0.04), 0 2px 6px -2px rgb(16 24 40 / 0.05);
  --shadow-elevated: 0 0 0 1px rgb(16 24 40 / 0.05), 0 4px 8px -4px rgb(16 24 40 / 0.08), 0 16px 40px -12px rgb(16 24 40 / 0.18);
  --shadow-brand: 0 1px 2px rgb(59 111 224 / 0.35), 0 6px 16px -6px rgb(59 111 224 / 0.55), inset 0 1px 0 rgb(255 255 255 / 0.2);

  --animate-fade-in: fade-in 0.35s cubic-bezier(0.22, 1, 0.36, 1) both;
  --animate-slide-up: slide-up 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
  --animate-scale-in: scale-in 0.2s cubic-bezier(0.22, 1, 0.36, 1) both;

  @keyframes fade-in {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes slide-up {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: none; }
  }
  @keyframes scale-in {
    from { opacity: 0; transform: scale(0.97); }
    to { opacity: 1; transform: none; }
  }

  --color-canvas: #f8f9fb;
  --color-card: #ffffff;
  --color-subtle: #f5f5f5;
  --color-subtle-2: #ececec;
  --color-border: #e5e5e5;
  --color-border-strong: #d8d8d8;

  --color-fg: #1a1a1a;
  --color-fg-secondary: #525252;
  --color-muted: #7a7a7a;

  --color-brand: #3b6fe0;
  --color-brand-hover: #325fc4;
  --color-brand-fg: #ffffff;
  --color-brand-soft: #eef3fd;
  --color-accent: #6f3dfa;
  --color-accent-soft: #f3eeff;

  --color-success: #16a34a;
  --color-success-soft: #effbf3;
  --color-warning: #c2780a;
  --color-warning-soft: #fff8eb;
  --color-danger: #e5484d;
  --color-danger-soft: #fff1f1;

  --chart-1: #3b6fe0;
  --chart-2: #6f3dfa;
  --chart-3: #33c482;
  --chart-4: #f59e0b;
  --chart-5: #00b0b0;
}

html,
body,
#root {
  min-height: 100%;
}

body {
  margin: 0;
  background-color: var(--color-canvas);
  background-image: radial-gradient(1100px 420px at 50% -160px, rgb(59 111 224 / 0.09), transparent 70%),
    radial-gradient(700px 300px at 85% -120px, rgb(111 61 250 / 0.06), transparent 70%);
  background-repeat: no-repeat;
  color: var(--color-fg);
  font-family: var(--font-sans);
  font-feature-settings: "cv11", "ss01";
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

/* The brand gradient. Small accents only: the brand mark, avatars, progress fills. */
@utility bg-brand-gradient {
  background-image: linear-gradient(135deg, var(--color-brand) 0%, var(--color-accent) 100%);
}

::selection {
  background: var(--color-brand-soft);
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
`

const UTILS_TS = `import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
`

const SIM_TS = `/**
 * The only way this app talks to Sim. The app runs in a sandboxed iframe; every call is relayed to the
 * Sim page with postMessage, which runs the workflow with the signed-in user's credentials.
 * Do not use fetch for workflow calls, and never hardcode URLs or API keys.
 */
import { useCallback, useEffect, useRef, useState } from 'react'

export interface RunBlock {
  blockId: string
  text: string
  parsed: unknown
  complete: boolean
}

export interface StreamUpdate<T = unknown> {
  status: string
  blocks: RunBlock[]
  output: T | null
  blockOutputs: Record<string, unknown> | null
}

export interface EndpointResult<T = unknown> {
  ok: boolean
  /** The workflow's response body, exactly as TASK.md shows under "What each call returns". */
  output: T | null
  /** Per-block debug outputs; usually null. Do not bind the UI to it. */
  blockOutputs: Record<string, unknown> | null
  /** Streamed blocks emitted during a streaming workflow run. */
  blocks: RunBlock[]
  error: string
}

export interface SimContext {
  email: string
  endpoints: string[]
}

type HostReply = { source: 'sim-host'; id: string; type?: string } & Record<string, unknown>

const pending = new Map<
  string,
  { resolve: (reply: HostReply) => void; onStream?: (reply: HostReply) => void }
>()
let sequence = 0

function inSim(): boolean {
  return typeof window !== 'undefined' && window.parent !== window
}

if (typeof window !== 'undefined') {
  window.addEventListener('message', (event: MessageEvent) => {
    if (event.source !== window.parent) return
    const data = event.data as Partial<HostReply> | null
    if (!data || data.source !== 'sim-host' || typeof data.id !== 'string') return
    const entry = pending.get(data.id)
    if (!entry) return
    if (data.type === 'stream') {
      entry.onStream?.(data as HostReply)
      return
    }
    pending.delete(data.id)
    entry.resolve(data as HostReply)
  })
}

function request(
  type: string,
  payload: Record<string, unknown>,
  onStream?: (reply: HostReply) => void
): Promise<HostReply> {
  return new Promise((resolve) => {
    sequence += 1
    const id = 'req-' + Date.now() + '-' + sequence
    pending.set(id, { resolve, onStream })
    window.parent.postMessage({ source: 'sim-app', type, id, ...payload }, '*')
  })
}

/** Runs one workflow endpoint by its name from TASK.md. Never throws; check result.ok. */
export async function callEndpoint<T = unknown>(
  endpoint: string,
  input: Record<string, unknown> = {},
  options?: { onUpdate?: (update: StreamUpdate<T>) => void }
): Promise<EndpointResult<T>> {
  if (!inSim()) {
    return {
      ok: false,
      output: null,
      blockOutputs: null,
      blocks: [],
      error: 'Open this app inside Sim to call the workflow.',
    }
  }
  const reply = await request(
    'call',
    { endpoint, input },
    options?.onUpdate
      ? (chunk) => {
          options.onUpdate?.({
            status: typeof chunk.status === 'string' ? chunk.status : 'running',
            blocks: Array.isArray(chunk.blocks) ? (chunk.blocks as RunBlock[]) : [],
            output: (chunk.output ?? null) as T | null,
            blockOutputs: (chunk.blockOutputs ?? null) as Record<string, unknown> | null,
          })
        }
      : undefined
  )
  return {
    ok: reply.ok === true,
    output: (reply.output ?? null) as T | null,
    blockOutputs: (reply.blockOutputs ?? null) as Record<string, unknown> | null,
    blocks: Array.isArray(reply.blocks) ? (reply.blocks as RunBlock[]) : [],
    error: typeof reply.error === 'string' ? reply.error : '',
  }
}

/** The signed-in user and the endpoint names this app may call. */
export async function getContext(): Promise<SimContext> {
  if (!inSim()) return { email: '', endpoints: [] }
  const reply = await request('context', {})
  return {
    email: typeof reply.email === 'string' ? reply.email : '',
    endpoints: Array.isArray(reply.endpoints) ? reply.endpoints.filter((n): n is string => typeof n === 'string') : [],
  }
}

export interface UseEndpointOptions {
  /** Run once on mount with this input (for list/read endpoints). */
  auto?: boolean
  input?: Record<string, unknown>
}

/** React state around callEndpoint: data, blocks (live stream), error, isLoading, and run(input). */
export function useEndpoint<T = unknown>(endpoint: string, options: UseEndpointOptions = {}) {
  const [data, setData] = useState<T | null>(null)
  const [blocks, setBlocks] = useState<RunBlock[]>([])
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(Boolean(options.auto))
  const latest = useRef(0)
  const autoInput = useRef(options.input)

  const run = useCallback(
    async (input: Record<string, unknown> = {}) => {
      const ticket = ++latest.current
      setIsLoading(true)
      setError('')
      setBlocks([])
      const result = await callEndpoint<T>(endpoint, input, {
        onUpdate: (update) => {
          if (ticket !== latest.current) return
          setBlocks(update.blocks)
          if (update.output !== null) setData(update.output)
        },
      })
      if (ticket === latest.current) {
        setBlocks(result.blocks)
        if (result.ok) setData(result.output)
        else setError(result.error || 'The request failed.')
        setIsLoading(false)
      }
      return result
    },
    [endpoint]
  )

  useEffect(() => {
    if (options.auto) void run(autoInput.current ?? {})
  }, [options.auto, run])

  return { data, blocks, error, isLoading, run, setData }
}
`

const CLAUDE_MD = `# Generated app for a Sim agent

You are building a single-page React app that is the user-facing UI of an AI agent (a Sim workflow).
The full brief is in TASK.md. Read it first.

## Stack (already installed, do not add packages)

- React 19 + TypeScript (strict), Vite 6, Tailwind CSS 4 (configured in src/index.css with @theme tokens)
- lucide-react for icons, recharts for charts, clsx + tailwind-merge via cn() in src/lib/utils.ts
- Never run npm install or add dependencies. Use relative imports (no path aliases).

## Talking to the workflow

Use only src/sim.ts:

- callEndpoint(name, input, { onUpdate }) returns { ok, output, blockOutputs, blocks, error } and never throws.
- useEndpoint(name, { auto, input }) gives { data, blocks, error, isLoading, run(input), setData }.
- output (and data from useEndpoint) is exactly the JSON shown under "What each call returns" in
  TASK.md: the body the workflow's Response block sends. Type it from those examples and bind every
  screen to those fields. The same endpoint can return different shapes per input (for example per
  action); branch on a field that the examples show, such as action or success.
- A call can succeed at the transport level and still report a business failure in the body (for
  example success: false with a message). Show that message to the user.
- Ignore blockOutputs, blocks, Start, Validate and other per-block traces in the PRD and Test Cases.
  They are debugging data, not what the app receives. blocks is usually empty; use it only for live
  progress text when TASK.md says the endpoint streams agent prose.
- Never call fetch for workflow calls, never hardcode URLs, emails, or keys. Do not edit src/sim.ts.
- Workflow calls can take 10 to 60 seconds. Always show a clear loading state, and an error state with
  the error text and a retry button.

## Quality bar (read twice)

This app is the product the user sees. It must look like something a top design team shipped
(Linear, Vercel, Raycast, Stripe): crafted, confident, calm, with clear hierarchy and delightful details.
A bare form in a card, a plain table, or a generic admin page is a FAILED build even if it compiles.
Light theme only, matching Sim: neutral surfaces, generous whitespace, one blue brand accent.

src/App.tsx is a worked example of the house style; read it, then replace it.

## Design system (mandatory)

Build with the kit in src/components/ui (import from './components/ui'). Do not restyle raw HTML when a
kit component exists:

- AppShell: translucent top bar with the brand mark, then a page heading (eyebrow, 32px title,
  description) with page actions on the right. Every app starts with it. Put the primary action in
  actions, the signed-in user's Avatar in topBar. width="wide" for dashboards; compact for chat apps.
- Card (interactive for clickable cards), CardHeader (title, description, icon, actions, divider),
  CardContent, CardFooter (form actions).
- List + ListItem for any collection of records (tasks, tickets, leads, files): leading Checkbox /
  Avatar / icon tile, title, description, meta Badges, trailing date or amount, hover actions as ghost
  iconOnly Buttons with aria-label, done for completed items, index for the staggered entrance.
- Dialog for create, edit and delete-confirm flows. useToast() to confirm every successful action
  ("Task created", "Changes saved"); ToastProvider is already mounted in main.tsx.
- Tabs: variant="segmented" for filters (with counts), "underline" for page sections.
- Field + Input (icon prop for search) / Textarea / Select; Checkbox for completion.
- Button variants: primary (one per view), secondary, soft, ghost, danger; loading and icon props.
- Badge (tone, dot), Alert, EmptyState, Skeleton / SkeletonText, Spinner, StatCard (icon, tone), Avatar.
- DataTable only for wide numeric or tabular data (5+ columns); prefer List for records.
- Markdown for agent prose. FormattedOutput only as a fallback for open-ended nested output.
- Add app-specific components in src/components, composed from the kit and tokens.

Tokens (src/index.css): bg-canvas, bg-card, bg-subtle, border-border, text-fg, text-fg-secondary,
text-muted, bg-brand / text-brand / bg-brand-soft, success / warning / danger with -soft variants,
accent, shadow-card / shadow-elevated / shadow-brand, animate-fade-in / animate-slide-up / animate-scale-in,
bg-brand-gradient (small accents only: a progress fill, an icon tile). Charts use var(--chart-1..5).
Never use raw hex colors, Tailwind palette colors (blue-500...), or new gradients and backgrounds.

## Layout patterns

- Data or CRUD agent (the most common): page heading with the primary "New ..." Button in actions;
  a row of 3 to 4 StatCards summarizing the data (e.g. Open, Due this week, Overdue, Completed);
  a toolbar with segmented Tabs filters (with counts) on the left and a search Input on the right;
  then a List of rows. Create and edit in a Dialog with a two-column grid of Fields on sm+. Delete asks
  for confirmation in a small Dialog. Update the list optimistically and toast on success; on failure
  roll back and show the error.
- Run-style agent (inputs in, a result out): two columns on lg, the input Card left (lg:sticky
  lg:top-20, ~380px) and the result right; the result is designed UI (StatCards for key facts, Badges,
  sections), with a history of earlier runs as a List.
- Conversational agent: AppShell compact width="narrow" (it fills the viewport and never scrolls; put
  Tabs in nav). Each tab panel is a flex column filling the rest: the thread is
  \`min-h-0 flex-1 overflow-y-auto\` and the composer is \`shrink-0\` below it, so the composer stays at
  the bottom and only the thread scrolls (auto-scroll to the newest message). Never give the thread
  flex-1 inside a parent without a height; that collapses it to nothing. Empty thread: a centered
  welcome (icon tile, heading, one sentence) and 3 to 4 suggested prompts as a 2-column grid of
  interactive Cards (icon, short title, one muted line) that send on click. Messages: user bubbles right
  (bg-brand text-brand-fg rounded-2xl rounded-br-md, max-w-[80%]), agent replies left with a small
  brand Avatar and Markdown on bg-card shadow-card rounded-2xl rounded-bl-md, a copy ghost iconOnly
  Button on hover, and a typing indicator (three pulsing dots) or streaming text while loading. The
  composer is one rounded-2xl bg-card shadow-card surface: an auto-growing Textarea (1 to 6 rows,
  Enter sends, Shift+Enter new line) with the send Button inside on the right, and a muted hint
  below. History and other non-chat panels use \`min-h-0 flex-1 overflow-y-auto\` too.
- Monitoring or report agent: StatCards, then charts in Cards (recharts, rounded bars, no grid noise,
  token colors), then a List or DataTable.
- Sign-in-like gates (e.g. an email the workflow needs): prefill from getContext().email and skip the
  gate when it is available; otherwise a centered narrow Card with a friendly heading, never a bare form.

## Craft details (these separate great from generic)

- Hierarchy: one clear focal point per screen; secondary info in text-muted 13px; group related facts.
- Rhythm: 4px grid; gap-6 between sections, px-6 py-5 inside cards, gap-4 between fields; align edges.
- Dates: relative and human ("Due tomorrow", "Overdue by 2 days" as a danger Badge, "Created 3h ago");
  numbers tabular-nums; pluralize correctly ("1 task", "3 tasks"); truncate long text with title attr.
- Status and priority: Badge with dot and tone (high = danger, medium = warning, low = neutral; done =
  success). Tags as neutral Badges.
- States: skeletons shaped like the real content (rows for a list, tiles for stats); EmptyState with an
  icon, a helpful sentence and the primary action; Alert tone="danger" with a Retry action on failure;
  buttons show loading while their request runs; disable double submits.
- Motion: the kit animates entrances; pass index to ListItem for a stagger. No other animation.
- Polish: every interactive surface has a hover state (bg-subtle or shadow-elevated) and a 150ms
  transition; icon tiles (size-9 rounded-xl bg-brand-soft text-brand) lead Card headers and list rows;
  section headers pair a 15px semibold title with a 13px muted line; use dividers sparingly.
- No dead space: the first screen must show the agent's value above the fold at 1280x720 and 390x740
  (heading, the main input or data, and a clear next action). Do not autofocus an input that scrolls
  the page past its heading.
- Overlays: use Dialog and useToast; they portal to document.body. Do not build your own fixed-position
  panels inside AppShell (its animated content column would trap them).
- Keyboard: Enter submits forms, Escape closes dialogs, visible focus rings everywhere.
- Copy: specific to this agent, action verbs on buttons ("Add task", "Save changes"), friendly empty
  states that say what to do next. No emojis, no "Lorem ipsum", no developer wording (endpoint, payload,
  JSON, workflow) in the UI.
- Never show raw JSON or internal ids to the user. Never use alert() or confirm().
- Responsive from 360px to 1440px; stack toolbars on mobile; nothing overflows horizontally.

## Code

- Split into components under src/components when App.tsx grows past ~200 lines.
- Type the endpoint output from the sample response; guard optional fields.
- No TODOs and no leftover example code.

## Done means

1. Run \`npm run check\` (tsc --noEmit && vite build) and fix every error until it passes.
2. Review every screen and state as a demanding senior product designer would, against the quality bar,
   layout pattern and craft details above. Write down the 5 weakest details, fix all of them.
   Also confirm: AppShell with heading and actions; kit components only; no raw hex or palette colors;
   one primary Button per view; loading, empty and error states for every call; toasts on success;
   no JSON or ids shown; no example code left. For a chat app, confirm the thread and empty state are
   visible (nothing inside a zero-height flex-1 parent) and the composer sits at the bottom.
3. Run \`npm run check\` again, then stop. Do not start a dev server.
`

export const UI_AGENT_STARTER_FILES: readonly StarterFile[] = [
  { path: 'package.json', content: PACKAGE_JSON },
  { path: 'vite.config.ts', content: VITE_CONFIG },
  { path: 'tsconfig.json', content: TSCONFIG },
  { path: 'index.html', content: INDEX_HTML },
  { path: 'CLAUDE.md', content: CLAUDE_MD },
  { path: 'GEMINI.md', content: CLAUDE_MD },
  { path: 'src/main.tsx', content: MAIN_TSX },
  { path: 'src/App.tsx', content: APP_TSX },
  { path: 'src/index.css', content: INDEX_CSS },
  { path: 'src/sim.ts', content: SIM_TS },
  { path: 'src/lib/utils.ts', content: UTILS_TS },
  ...UI_KIT_FILES,
]

/** Installs the starter's dependencies; run from {@link UI_AGENT_APP_DIR}. */
export const UI_AGENT_STARTER_INSTALL = 'npm install --no-audit --no-fund --loglevel=error'

/** Installs the Claude Code CLI globally; run as root. */
export const UI_AGENT_CLI_INSTALL =
  'npm install -g @anthropic-ai/claude-code --no-audit --no-fund --loglevel=error'

/** Installs the Gemini CLI globally; run as root. */
export const UI_AGENT_GEMINI_CLI_INSTALL =
  'npm install -g @google/gemini-cli --no-audit --no-fund --loglevel=error'
