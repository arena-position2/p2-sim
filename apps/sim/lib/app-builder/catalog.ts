import { defineCatalog } from '@json-render/core'
import { schema } from '@json-render/react/schema'
// json-render 0.23 resolves `zod` to the hoisted top-level package, so the catalog uses the same one.
import { z } from 'zod'
import { A2UI_CATALOG } from '@/components/a2ui/schemas.generated'

const runStatus = z.enum(['idle', 'running', 'done', 'error', 'cancelled'])
const anyValue = z.unknown().optional()
const chartData = z.array(z.object({ label: z.string(), value: z.number() })).max(24)
const badgeTone = z.enum(['neutral', 'success', 'warning', 'error', 'info'])
// The A2UI v1 basic catalog icon names, so models trained on A2UI output use the same vocabulary.
const iconName = z.enum([
  'accountCircle',
  'add',
  'arrowBack',
  'arrowForward',
  'attachFile',
  'calendarToday',
  'call',
  'camera',
  'check',
  'close',
  'delete',
  'download',
  'edit',
  'event',
  'error',
  'fastForward',
  'favorite',
  'favoriteOff',
  'folder',
  'help',
  'home',
  'info',
  'locationOn',
  'lock',
  'lockOpen',
  'mail',
  'menu',
  'moreVert',
  'moreHoriz',
  'notificationsOff',
  'notifications',
  'pause',
  'payment',
  'person',
  'phone',
  'photo',
  'play',
  'print',
  'refresh',
  'rewind',
  'search',
  'send',
  'settings',
  'share',
  'shoppingCart',
  'skipNext',
  'skipPrevious',
  'star',
  'starHalf',
  'starOff',
  'stop',
  'upload',
  'visibility',
  'visibilityOff',
  'volumeDown',
  'volumeMute',
  'volumeOff',
  'volumeUp',
  'warning',
])
const tableColumns = z
  .array(z.object({ key: z.string(), label: z.string() }))
  .nullable()
  .optional()

/** The Aurora core components: PascalCase layout, form, data and overlay primitives. */
export const AURORA_CORE_COMPONENTS = {
  Page: {
    props: z.object({
      eyebrow: z.string().nullable().optional(),
      title: z.string(),
      subtitle: z.string().nullable().optional(),
    }),
    slots: ['default'],
    description:
      'Top-level Aurora page wrapper with an optional uppercase eyebrow, title, and subtitle. Always the root.',
    example: {
      eyebrow: 'Keyword research',
      title: 'Find keywords worth targeting',
      subtitle: 'Enter a seed keyword and run the research.',
    },
  },
  Card: {
    props: z.object({
      title: z.string().nullable().optional(),
      subtitle: z.string().nullable().optional(),
      centered: z.boolean().nullable().optional(),
    }),
    slots: ['default'],
    description:
      'Aurora glass card. Set centered: true for the centered form card shown before a run starts.',
    example: {
      title: 'Run settings',
      subtitle: 'Only the seed keyword is required.',
      centered: true,
    },
  },
  Stack: {
    props: z.object({ gap: z.enum(['sm', 'md', 'lg']).nullable().optional() }),
    slots: ['default'],
    description:
      'Vertical stack of children. Pair with Row for toolbars/button groups and Grid for multi-column layouts.',
    example: { gap: 'md' },
  },
  Row: {
    props: z.object({
      gap: z.enum(['sm', 'md', 'lg']).nullable().optional(),
      align: z.enum(['start', 'center', 'end', 'stretch']).nullable().optional(),
      justify: z
        .enum(['start', 'center', 'end', 'between', 'spaceAround', 'spaceEvenly', 'stretch'])
        .nullable()
        .optional(),
      wrap: z.boolean().nullable().optional(),
    }),
    slots: ['default'],
    description:
      'Horizontal flex container for toolbars, filter bars, inline controls, and action button groups.',
    example: { gap: 'sm', align: 'center', justify: 'between', wrap: true },
  },
  Grid: {
    props: z.object({
      columns: z
        .union([z.literal(2), z.literal(3)])
        .nullable()
        .optional(),
      gap: z.enum(['sm', 'md', 'lg']).nullable().optional(),
    }),
    slots: ['default'],
    description:
      'Responsive 2- or 3-column grid (collapses to 1 column on narrow screens). Use for dashboards, charts, or side-by-side cards.',
    example: { columns: 2, gap: 'md' },
  },
  Divider: {
    props: z.object({
      label: z.string().nullable().optional(),
      axis: z.enum(['horizontal', 'vertical']).nullable().optional(),
    }),
    description:
      'Subtle separator. Horizontal by default, with an optional centered label. axis: "vertical" for a divider between items in a Row.',
    example: { label: 'Details', axis: 'horizontal' },
  },
  Heading: {
    props: z.object({ text: z.string(), level: z.number().nullable().optional() }),
    description: 'Section heading. level 1 to 3.',
    example: { text: 'Keywords', level: 2 },
  },
  Text: {
    props: z.object({
      content: z.string(),
      variant: z.enum(['h1', 'h2', 'h3', 'h4', 'h5', 'body', 'caption']).nullable().optional(),
      muted: z.boolean().nullable().optional(),
    }),
    description:
      'Text block. variant: "h1" to "h5" for in-page headings, "body" (default) for paragraphs, "caption" for small labels. muted true for secondary copy.',
    example: { content: 'Ranked by monthly search volume.', variant: 'body', muted: true },
  },
  Notice: {
    props: z.object({
      title: z.string().nullable().optional(),
      message: z.string(),
      tone: z.enum(['info', 'warn', 'error']).nullable().optional(),
    }),
    description:
      'Inline message for warnings, errors, or hints. An optional title is shown in bold before the message.',
    example: { message: 'Results can take a minute for broad queries.', tone: 'info' },
  },
  EmptyState: {
    props: z.object({ title: z.string(), body: z.string().nullable().optional() }),
    description: 'Placeholder shown before results exist.',
    example: { title: 'No keywords yet', body: 'Run the research to see results here.' },
  },
  TextInput: {
    props: z.object({
      label: z.string(),
      value: z.string().nullable().optional(),
      placeholder: z.string().nullable().optional(),
      type: z.enum(['text', 'password', 'email', 'url']).nullable().optional(),
    }),
    description:
      'Single-line field. type: "email", "password", or "url" for those inputs. Bind value with {"$bindState": "/form/<key>"} or {"$bindItem": "<field>"} inside a repeat.',
    example: {
      label: 'Seed keyword',
      value: { $bindState: '/form/keyword' },
      placeholder: 'e.g. running shoes',
    },
  },
  TextareaInput: {
    props: z.object({
      label: z.string(),
      value: z.string().nullable().optional(),
      placeholder: z.string().nullable().optional(),
      rows: z.number().nullable().optional(),
    }),
    description: 'Multi-line field. Bind value with {"$bindState": "/form/<key>"}.',
    example: { label: 'Brief', value: { $bindState: '/form/brief' }, rows: 4 },
  },
  SelectInput: {
    props: z.object({
      label: z.string(),
      value: z.string().nullable().optional(),
      options: z.array(z.string()),
    }),
    description:
      'Dropdown with a fixed option list. Bind value with {"$bindState": "/form/<key>"}.',
    example: {
      label: 'Match type',
      value: { $bindState: '/form/matchType' },
      options: ['broad', 'phrase', 'exact'],
    },
  },
  NumberInput: {
    props: z.object({
      label: z.string(),
      value: z.number().nullable().optional(),
      placeholder: z.string().nullable().optional(),
      min: z.number().nullable().optional(),
      max: z.number().nullable().optional(),
      step: z.number().nullable().optional(),
    }),
    description: 'Numeric input field. Bind value with {"$bindState": "/form/<key>"}.',
    example: {
      label: 'Budget',
      value: { $bindState: '/form/budget' },
      min: 0,
      step: 50,
      placeholder: '1000',
    },
  },
  DateInput: {
    props: z.object({
      label: z.string(),
      value: z.string().nullable().optional(),
      enableTime: z.boolean().nullable().optional(),
      min: z.string().nullable().optional(),
      max: z.string().nullable().optional(),
    }),
    description:
      'Date picker (YYYY-MM-DD). enableTime: true adds a time picker (value becomes YYYY-MM-DDTHH:mm). min and max bound the allowed dates. Bind value with {"$bindState": "/form/<key>"} or {"$bindItem": "<field>"}.',
    example: { label: 'Due date', value: { $bindState: '/form/dueDate' }, enableTime: false },
  },
  Switch: {
    props: z.object({
      label: z.string(),
      description: z.string().nullable().optional(),
      checked: z.boolean().nullable().optional(),
    }),
    description:
      'Boolean toggle switch for settings, flags, and preferences. Bind checked with {"$bindState": "/form/<key>"}.',
    example: {
      label: 'Email notifications',
      description: 'Receive daily digest summaries',
      checked: { $bindState: '/form/notifications' },
    },
  },
  RadioGroup: {
    props: z.object({
      label: z.string().nullable().optional(),
      options: z.array(z.string()).min(1).max(10),
      value: z.string().nullable().optional(),
    }),
    description: 'Single-choice radio list. Bind value with {"$bindState": "/form/<key>"}.',
    example: {
      label: 'Priority',
      options: ['low', 'medium', 'high'],
      value: { $bindState: '/form/priority' },
    },
  },
  Button: {
    props: z.object({
      label: z.string(),
      variant: z.enum(['primary', 'secondary', 'tertiary']).nullable().optional(),
      fullWidth: z.boolean().nullable().optional(),
      icon: z.enum(['sparkles', 'rerun', 'new', 'download', 'stop']).nullable().optional(),
    }),
    events: ['press'],
    description:
      'Clickable button. Put the behavior on on.press. The main submit is variant: "primary", fullWidth: true, icon: "sparkles".',
    example: { label: 'Find keywords', variant: 'primary', fullWidth: true, icon: 'sparkles' },
  },
  RunBar: {
    props: z.object({
      status: runStatus.nullable().optional(),
      summary: z.string().nullable().optional(),
    }),
    events: ['stop', 'rerun', 'newRun'],
    description:
      'Status strip shown while or after a run. summary is plain text, usually a $template such as "\u0024{/form/<key>}". Emits rerun (Re-Run), stop (Stop), and newRun (New).',
    example: {
      status: { $state: '/run/status' },
      summary: { $template: 'Finding keywords for \u0024{/form/keyword}' },
    },
  },
  RunSteps: {
    props: z.object({
      status: runStatus.nullable().optional(),
      blocks: anyValue,
      streamErrors: anyValue,
      error: z.string().nullable().optional(),
    }),
    events: ['retry'],
    description:
      'Live progress for a streamed run: a step rail with one panel per block. Bind status to {"$state": "/run/status"}, blocks to /run/blocks, streamErrors to /run/streamErrors, error to /run/error. Emits retry.',
    example: {
      status: { $state: '/run/status' },
      blocks: { $state: '/run/blocks' },
      streamErrors: { $state: '/run/streamErrors' },
      error: { $state: '/run/error' },
    },
  },
  ResultView: {
    props: z.object({
      title: z.string().nullable().optional(),
      source: anyValue,
      view: z.enum(['auto', 'table', 'markdown', 'stats', 'json']).nullable().optional(),
      loading: z.boolean().nullable().optional(),
      emptyText: z.string().nullable().optional(),
      columns: tableColumns,
      downloadName: z.string().nullable().optional(),
    }),
    description:
      'Shows any value and picks the layout from its shape: an array of objects is a sortable table, text is markdown, an object is a stat grid. Bind source to a state path such as {"$state": "/run/output"}, or to a nested value with {"$computed": "pick", "args": {"source": {"$state": "/run/output"}, "path": "<block UUID>.<field>"}}, the per-block output of a streamed run. For a table, columns sets the header label and order: [{"key": "<field>", "label": "<Header>"}]. Use the field names from the PRD & APIs. Set downloadName (a short file name without extension, such as "keyword-results") to add a Download button in the header: a list downloads as CSV, text as markdown. Set loading: true to show a matching skeleton while empty.',
    example: {
      title: 'Keywords',
      source: { $state: '/run/output' },
      view: 'table',
      columns: [
        { key: 'keyword', label: 'Keyword' },
        { key: 'monthly_searches', label: 'Monthly searches' },
      ],
      emptyText: 'No keywords yet.',
      downloadName: 'keyword-results',
    },
  },
  Spinner: {
    props: z.object({
      size: z.enum(['sm', 'md', 'lg']).nullable().optional(),
      label: z.string().nullable().optional(),
      centered: z.boolean().nullable().optional(),
    }),
    description:
      'Aurora conic-gradient spinner with an optional status label. Use while a run is in progress.',
    example: { size: 'md', label: 'Loading keywords', centered: false },
  },
  Skeleton: {
    props: z.object({
      title: z.string().nullable().optional(),
      variant: z.enum(['article', 'table', 'stats', 'card']).nullable().optional(),
      rows: z.number().nullable().optional(),
      label: z.string().nullable().optional(),
    }),
    description:
      'Aurora glass loading placeholder matching the shape of the upcoming ResultView ("article" for reports/markdown, "table" for row lists, "stats" for metric grids, "card" for a centered spinner card). Show with visible: {"$state": "/run/status", "eq": "running"} inside "value".',
    example: { title: 'Keywords', variant: 'table', rows: 4, label: 'Loading keywords' },
  },
  StatRow: {
    props: z.object({
      items: z
        .array(
          z.object({
            label: z.string(),
            value: z.string(),
            detail: z.string().nullable().optional(),
            trend: z.enum(['up', 'down', 'neutral']).nullable().optional(),
          })
        )
        .max(4),
    }),
    description:
      'Row of up to four headline numbers. Each tile has a label, a large value, an optional detail line, and an optional trend arrow. Pass values already formatted as text, such as "1,240" or "3.2%".',
    example: {
      items: [
        { label: 'Keywords found', value: '128' },
        { label: 'Average volume', value: '4,300', detail: 'per month', trend: 'up' },
      ],
    },
  },
  ScoreRing: {
    props: z.object({
      label: z.string(),
      score: z.number().min(0).max(100),
      detail: z.string().nullable().optional(),
    }),
    description:
      'Circular 0 to 100 score with a label and an optional one-line explanation. Use for a single overall rating such as content quality or confidence.',
    example: { label: 'Content score', score: 82, detail: 'Strong structure, weak examples' },
  },
  BarChart: {
    props: z.object({
      title: z.string().nullable().optional(),
      data: chartData,
      unit: z.string().nullable().optional(),
    }),
    description:
      'Vertical bars comparing labeled numbers, such as spend per campaign or score per page. Pass numbers that are already computed; do not aggregate raw rows here. Values are non-negative.',
    example: {
      title: 'Spend by campaign',
      data: [
        { label: 'Brand', value: 1200 },
        { label: 'Prospecting', value: 860 },
        { label: 'Retargeting', value: 340 },
      ],
      unit: '$',
    },
  },
  LineChart: {
    props: z.object({
      title: z.string().nullable().optional(),
      data: chartData,
      unit: z.string().nullable().optional(),
      compact: z.boolean().nullable().optional(),
    }),
    description:
      'Line through values in the order given, such as results per week. Points connect in array order. compact: true draws a small sparkline with no labels, for use inside a card.',
    example: {
      title: 'Weekly clicks',
      data: [
        { label: 'Week 1', value: 320 },
        { label: 'Week 2', value: 410 },
        { label: 'Week 3', value: 390 },
      ],
    },
  },
  Donut: {
    props: z.object({
      title: z.string().nullable().optional(),
      data: chartData,
      unit: z.string().nullable().optional(),
    }),
    description:
      'Share of a whole: each slice is a label and a value, shown with its percentage of the total. Use when the parts add up to one total.',
    example: {
      title: 'Traffic by channel',
      data: [
        { label: 'Organic', value: 52 },
        { label: 'Paid', value: 30 },
        { label: 'Email', value: 18 },
      ],
      unit: '%',
    },
  },
  Steps: {
    props: z.object({
      items: z
        .array(
          z.object({
            title: z.string(),
            detail: z.string().nullable().optional(),
            status: z.enum(['done', 'active', 'pending', 'error']),
          })
        )
        .max(12),
    }),
    description:
      'Ordered checklist with a status per step: done, active, pending, or error. Use for a plan or a known sequence of stages. For a streamed workflow that lists includeSteps, bind items to {"$state": "/run/steps"} — each row has title (or name), status, and detail (the description that step received). Show that list while the run is running, and do not add a loading skeleton beside it. RunSteps is the older per-block rail on /run/blocks; prefer Steps on /run/steps when that path is present.',
    example: {
      items: [
        { title: 'Read the PRD', status: 'done' },
        { title: 'Pull campaign data', detail: 'Last 28 days', status: 'active' },
        { title: 'Write recommendations', status: 'pending' },
      ],
    },
  },
  ResourceCards: {
    props: z.object({
      items: z
        .array(
          z.object({
            title: z.string(),
            subtitle: z.string().nullable().optional(),
            imageUrl: z.string().nullable().optional(),
            badge: z.string().nullable().optional(),
            tone: z.enum(['neutral', 'success', 'warning', 'error']).nullable().optional(),
            metrics: z
              .array(z.object({ label: z.string(), value: z.string() }))
              .max(4)
              .nullable()
              .optional(),
          })
        )
        .max(24),
    }),
    description:
      'Grid of cards, one per record: a title, optional subtitle, an optional status badge with a tone, and up to four labeled values (value as text). Use for lists where each item has a few key facts, such as campaigns, pages, or accounts.',
    example: {
      items: [
        {
          title: 'Spring sale',
          subtitle: 'Email',
          badge: 'Live',
          tone: 'success',
          metrics: [
            { label: 'Open rate', value: '41%' },
            { label: 'Clicks', value: '1,204' },
          ],
        },
        {
          title: 'Retargeting',
          subtitle: 'Paid social',
          badge: 'Paused',
          tone: 'warning',
          metrics: [{ label: 'CPA', value: '$48' }],
        },
      ],
    },
  },
  Tabs: {
    props: z.object({
      tabs: z
        .array(
          z.object({ id: z.string(), label: z.string(), count: z.number().nullable().optional() })
        )
        .min(1)
        .max(8),
      value: z.string().nullable().optional(),
    }),
    slots: ['default'],
    description:
      'Tab bar with one panel per tab. Children are the panels, in the same order as tabs: the first child shows for the first tab. value is the selected tab id, bound with {"$bindState": "/ui/<name>"}; until a tab is picked, the first tab shows.',
    example: {
      tabs: [
        { id: 'overview', label: 'Overview', count: 12 },
        { id: 'people', label: 'People', count: 4 },
      ],
      value: null,
    },
  },
  Modal: {
    props: z.object({
      title: z.string(),
      subtitle: z.string().nullable().optional(),
    }),
    slots: ['default'],
    events: ['close'],
    description:
      'Overlay dialog for details or a form. Show it with visible: {"$state": "/ui/<name>", "eq": "<id>"}. The close button and Escape emit "close": set on.close to a setState that writes "" to that path. Children are the dialog body.',
    example: { title: 'Campaign detail', subtitle: 'Last 28 days' },
  },
  Badge: {
    props: z.object({
      label: z.string(),
      tone: badgeTone.nullable().optional(),
    }),
    description:
      'Small status pill for a label such as Live, Paused, High, or a count. Use inside cards, rows, and headers.',
    example: { label: 'Live', tone: 'success' },
  },
  ChipGroup: {
    props: z.object({
      label: z.string().nullable().optional(),
      options: z
        .array(
          z.object({
            value: z.string(),
            label: z.string(),
            count: z.number().nullable().optional(),
          })
        )
        .min(1)
        .max(12),
      value: z.string().nullable().optional(),
    }),
    description:
      'Single-choice filter chips. value is the chosen option value, bound with {"$bindState": "/filters/<name>"}. Give the "All" option value "" so an empty path means no filter.',
    example: {
      label: 'Stage',
      options: [
        { value: '', label: 'All' },
        { value: 'won', label: 'Won', count: 3 },
        { value: 'open', label: 'Open', count: 9 },
      ],
      value: '',
    },
  },
  CheckList: {
    props: z.object({
      label: z.string().nullable().optional(),
      items: z
        .array(
          z.object({
            value: z.string(),
            label: z.string(),
            subtitle: z.string().nullable().optional(),
            badge: z.string().nullable().optional(),
          })
        )
        .max(50),
      value: z.array(z.string()).nullable().optional(),
    }),
    description:
      'Multi-select list with a checkbox per item. value is the array of selected item values, bound with {"$bindState": "/selection/<name>"}. Use it to choose items to act on, such as which competitors to analyze.',
    example: {
      label: 'Competitors',
      items: [
        { value: 'acme', label: 'Acme Corp', subtitle: 'acme.com', badge: '92' },
        { value: 'globex', label: 'Globex', subtitle: 'globex.io' },
      ],
      value: [],
    },
  },
  KeyValueList: {
    props: z.object({
      items: z
        .array(
          z.object({
            label: z.string(),
            value: z.string(),
            href: z.string().nullable().optional(),
          })
        )
        .max(12),
    }),
    description:
      'Label and value rows, like an At a glance facts panel. Set href to link a value; only https links are shown as links.',
    example: {
      items: [
        { label: 'Industry', value: 'Software' },
        { label: 'Website', value: 'acme.com', href: 'https://acme.com' },
      ],
    },
  },
  EntityHeader: {
    props: z.object({
      title: z.string(),
      eyebrow: z.string().nullable().optional(),
      subtitle: z.string().nullable().optional(),
      imageUrl: z.string().nullable().optional(),
    }),
    description:
      'Header for one entity such as a person, company, or account: avatar (imageUrl, https only, or initials), title, eyebrow, and subtitle. Put it at the top of a view about one entity.',
    example: {
      title: 'Acme Corp',
      eyebrow: 'Company',
      subtitle: 'Software · 500 to 1,000 employees',
    },
  },
  ItemList: {
    props: z.object({
      ranked: z.boolean().nullable().optional(),
      items: z
        .array(
          z.object({
            title: z.string(),
            subtitle: z.string().nullable().optional(),
            meta: z.string().nullable().optional(),
            badge: z.string().nullable().optional(),
            tone: badgeTone.nullable().optional(),
            href: z.string().nullable().optional(),
          })
        )
        .max(50),
    }),
    description:
      'Vertical list of rows: title, subtitle, a meta line, and an optional badge. ranked: true shows each position number. Set href (https only) to make a row a link. Use for feeds, history, and ranked lists.',
    example: {
      ranked: true,
      items: [
        {
          title: 'Acme Corp',
          subtitle: 'Renewal in 30 days',
          meta: 'Today',
          badge: 'High',
          tone: 'error',
        },
        {
          title: 'Globex',
          subtitle: 'Hiring four sales roles',
          meta: '2 days ago',
          badge: 'Medium',
          tone: 'warning',
        },
      ],
    },
  },
  Accordion: {
    props: z.object({
      heading: z.string().nullable().optional(),
      items: z.array(z.object({ title: z.string(), body: z.string() })).max(12),
    }),
    description:
      'Expandable questions and answers. Each body is Markdown. Use for FAQs or details that would make the page too long.',
    example: {
      heading: 'FAQ',
      items: [
        { title: 'How often does it refresh?', body: 'Every 24 hours, on the scheduled run.' },
      ],
    },
  },
  Markdown: {
    props: z.object({ text: z.string() }),
    description:
      'Formatted Markdown: headings, lists, links, tables, and callouts. Use for written summaries and recommendations.',
    example: {
      text: '**Focus:** shift budget to the LinkedIn carousel ads.\n\n- Move 20% of spend\n- Test two hooks',
    },
  },
  MeterList: {
    props: z.object({
      items: z
        .array(
          z.object({
            label: z.string(),
            value: z.number(),
            max: z.number().nullable().optional(),
            caption: z.string().nullable().optional(),
          })
        )
        .max(12),
    }),
    description:
      'Horizontal meters, one per item: value out of max (default 100), with an optional caption. Use for scores by criterion or rankings.',
    example: {
      items: [
        { label: 'Structure', value: 8, max: 10, caption: 'Clear headings' },
        { label: 'Depth', value: 5, max: 10, caption: 'Thin on examples' },
      ],
    },
  },
  ShareBar: {
    props: z.object({
      title: z.string().nullable().optional(),
      segments: z.array(z.object({ label: z.string(), value: z.number() })).max(8),
    }),
    description:
      'One stacked bar showing how a total splits into parts, with a legend. Use when the parts add up to one whole. For a ring chart, use Donut.',
    example: {
      title: 'Format mix',
      segments: [
        { label: 'Video', value: 45 },
        { label: 'Image', value: 35 },
        { label: 'Carousel', value: 20 },
      ],
    },
  },
  Progress: {
    props: z.object({
      label: z.string().nullable().optional(),
      value: z.number().min(0),
      max: z.number().positive().nullable().optional(),
      showValue: z.boolean().nullable().optional(),
    }),
    description: 'Linear progress bar for completion, quotas, or capacity. Defaults max to 100.',
    example: { label: 'Sprint completion', value: 68, max: 100, showValue: true },
  },
  Image: {
    props: z.object({
      src: z.string(),
      alt: z.string(),
      aspectRatio: z.enum(['auto', 'video', 'square', 'wide']).nullable().optional(),
      fit: z.enum(['contain', 'cover', 'fill', 'none', 'scaleDown']).nullable().optional(),
      variant: z
        .enum(['icon', 'avatar', 'smallFeature', 'mediumFeature', 'largeFeature', 'header'])
        .nullable()
        .optional(),
      caption: z.string().nullable().optional(),
    }),
    description:
      'Rounded Aurora image frame. Only https URLs are rendered; other URLs show the alt text placeholder. variant sets the size: "icon", "avatar" (round), "smallFeature", "mediumFeature", "largeFeature", or "header" (full width). fit sets object-fit (default "cover").',
    example: {
      src: 'https://example.com/preview.png',
      alt: 'Campaign preview',
      variant: 'mediumFeature',
      fit: 'cover',
    },
  },
  Icon: {
    props: z.object({
      name: iconName,
      size: z.enum(['sm', 'md', 'lg']).nullable().optional(),
      tone: z.enum(['neutral', 'accent', 'success', 'warning', 'error']).nullable().optional(),
    }),
    description:
      'A standard icon by name, such as check, close, warning, star, or calendarToday. Use it beside labels, in badges, and as row markers.',
    example: { name: 'calendarToday', size: 'md', tone: 'neutral' },
  },
  CheckBox: {
    props: z.object({
      label: z.string(),
      checked: z.boolean().nullable().optional(),
    }),
    description:
      'Checkbox for one yes/no choice. Bind checked with {"$bindState": "/form/<key>"}, or {"$bindItem": "<field>"} inside a repeat, so each row keeps its own value.',
    example: { label: 'Mark as done', checked: { $bindItem: 'completed' } },
  },
  Slider: {
    props: z.object({
      label: z.string().nullable().optional(),
      value: z.number().nullable().optional(),
      min: z.number(),
      max: z.number(),
      step: z.number().positive().nullable().optional(),
    }),
    description:
      'Range slider with a live numeric readout. Bind value with {"$bindState": "/form/<key>"}. Give min and max; step defaults to 1.',
    example: {
      label: 'Budget',
      value: { $bindState: '/form/budget' },
      min: 0,
      max: 1000,
      step: 50,
    },
  },
  List: {
    props: z.object({
      direction: z.enum(['vertical', 'horizontal']).nullable().optional(),
      gap: z.enum(['sm', 'md', 'lg']).nullable().optional(),
    }),
    slots: ['default'],
    description:
      'Repeating list container. Set repeat on the List itself, with the row template as its only child: {"type": "List", "repeat": {"statePath": "<list path>", "key": "<id field>"}, "children": ["<row>"]}. The row is rendered once per item. Inside it, read fields with {"$item": "<field>"} and edit them with {"$bindItem": "<field>"}. direction: "horizontal" lays items out in a row.',
    example: { direction: 'vertical', gap: 'sm' },
  },
  Video: {
    props: z.object({
      url: z.string(),
      posterUrl: z.string().nullable().optional(),
      caption: z.string().nullable().optional(),
    }),
    description:
      'Video player for https URLs with optional poster and caption. Other URLs are not rendered.',
    example: {
      url: 'https://example.com/clip.mp4',
      posterUrl: 'https://example.com/poster.jpg',
      caption: 'Trailer',
    },
  },
  AudioPlayer: {
    props: z.object({
      url: z.string(),
      description: z.string().nullable().optional(),
    }),
    description:
      'Audio player for https URLs with an optional one-line description. Other URLs are not rendered.',
    example: { url: 'https://example.com/episode.mp3', description: 'Episode 12 · 38 min' },
  },
  Drawer: {
    props: z.object({
      title: z.string(),
      subtitle: z.string().nullable().optional(),
    }),
    slots: ['default'],
    events: ['close'],
    description:
      'Right-side panel for details or edit forms, shown with visible: {"$state": "/ui/<name>", "eq": "<id>"}. Closing it (close button, Escape, or outside click) emits "close": set on.close to a setState that writes "" to that path. Children are the panel body.',
    example: { title: 'Edit task', subtitle: 'Changes save when you press Save.' },
  },
  AlertDialog: {
    props: z.object({
      title: z.string(),
      description: z.string().nullable().optional(),
      confirmLabel: z.string().nullable().optional(),
      cancelLabel: z.string().nullable().optional(),
      destructive: z.boolean().nullable().optional(),
    }),
    events: ['cancel', 'confirm'],
    description:
      'Confirmation dialog for destructive or irreversible actions, shown with visible on a boolean or id path. Emits "confirm" when the confirm button is pressed and "cancel" when cancelled or dismissed. Set destructive: true for Delete. Wire on.confirm to an array: the runEndpoint action first, then a setState that clears the flag. Wire on.cancel to a setState that clears the flag.',
    example: {
      title: 'Delete task?',
      description: 'This cannot be undone.',
      confirmLabel: 'Delete',
      cancelLabel: 'Keep',
      destructive: true,
    },
  },
  Breadcrumb: {
    props: z.object({
      items: z
        .array(z.object({ label: z.string(), href: z.string().nullable().optional() }))
        .min(1)
        .max(8),
    }),
    description:
      'Navigation trail, such as Workspace / Projects / Launch. The last item is the current page. href is optional and only https links are shown as links.',
    example: {
      items: [{ label: 'Workspace', href: 'https://example.com' }, { label: 'Launch plan' }],
    },
  },
  Pagination: {
    props: z.object({
      page: z.number().int().min(1),
      totalPages: z.number().int().min(1).max(999),
    }),
    description:
      'Previous and next page controls with a "Page x of y" label. Bind page with {"$bindState": "/ui/<name>"}; the endpoint input can read it from there.',
    example: { page: { $bindState: '/ui/page' }, totalPages: 8 },
  },
  ToggleGroup: {
    props: z.object({
      options: z
        .array(z.object({ value: z.string(), label: z.string() }))
        .min(2)
        .max(6),
      value: z.string().nullable().optional(),
    }),
    description:
      'Segmented control for one view or mode, such as List / Board / Grid. Bind value with {"$bindState": "/ui/<name>"} and use visible on the views it switches.',
    example: {
      options: [
        { value: 'list', label: 'List' },
        { value: 'board', label: 'Board' },
      ],
      value: { $bindState: '/ui/view' },
    },
  },
}

export const AURORA_ACTION_DEFINITIONS = {
  runEndpoint: {
    params: z.object({
      endpoint: z.string().nullable().optional(),
      input: z.record(z.string(), z.unknown()).nullable().optional(),
      target: z.string().nullable().optional(),
      append: z.string().nullable().optional(),
      async: z.boolean().nullable().optional(),
    }),
    description:
      'Run one of the pasted endpoints by name. Its input is the /form values, overridden by params.input (per-call values, e.g. {"id": {"$item": "id"}} inside a repeat row). Every call sets /run/status to "running" while it is in flight, then "done" or "error". Without target, the result is /run/output and a new call aborts the previous one. With target (a state path such as "/data/tasks"), the output is written there on success and /run/status still updates so a loading_skeleton can show. Failures set /run/error.',
  },
  stopRun: {
    params: z.object({}),
    description: 'Abort the endpoint call that is running.',
  },
  resetRun: {
    params: z.object({}),
    description: 'Clear /run and return to the idle state.',
  },
  copyState: {
    params: z.object({
      from: z.string(),
      to: z.string(),
    }),
    description:
      'Copy the value at one state path into another. In action params, {"$item": ""} and {"$item": "<field>"} resolve to absolute paths (not values) — use that for from inside a repeat: {"action": "copyState", "params": {"from": {"$item": ""}, "to": "/selection/<name>"}} then setState /ui/page to the detail tab. Do not setState a $item expression as value; that stores the path string and leaves the page empty. A brief or result detail is a tab_group page, not a drawer. Prefer data_table_sortable selection: {"$bindState": "/selection/<name>"} when the list is a table.',
  },
  saveRow: {
    params: z.object({
      statePath: z.string(),
      value: z.record(z.string(), z.unknown()),
      key: z.string().nullable().optional(),
    }),
    description:
      'Upsert one row into the array at statePath (a /data/<name> list kept in state, for apps without endpoints): replaces the row whose key field (default "id") equals value\'s, or appends it. Use it for an edit drawer\'s Save with value {"$state": "/selection/<name>"} when the drawer inputs bind /selection/<name>/<field>.',
  },
  removeRow: {
    params: z.object({
      statePath: z.string(),
      id: z.unknown(),
      key: z.string().nullable().optional(),
    }),
    description:
      'Remove every row whose key field (default "id") equals id from the array at statePath, e.g. {"statePath": "/data/<name>", "id": {"$state": "/selection/<name>/id"}} on a delete confirmation. Use it instead of removeState, whose index only exists inside a repeat.',
  },
  reload: {
    params: z.object({}),
    description:
      'Show the loading skeleton, then mark the run done without changing /data. Use it for Refresh on a list that already lives in state, so the page reloads and creates, edits, and deletes stay.',
  },
  exportCsv: {
    params: z.object({
      source: z.string(),
      format: z.enum(['csv', 'markdown']).nullable().optional(),
    }),
    description:
      'Download the value at a state path as CSV (array of objects) or markdown (text), e.g. "/data/<name>" or "/run/output/<blockId>/<key>". Named after the last path segment. Attach it to a button\'s on.press with params {"source": "<state path>", "format": "csv" | "markdown"}. The rows must live at that state path, not be hardcoded in a table.',
  },
  toggleSelectedId: {
    params: z.object({
      statePath: z.string(),
      id: z.unknown(),
      rowsPath: z.string().nullable().optional(),
    }),
    description:
      'Add or remove one id from the string array at statePath. Inside a repeat, {"$item": "id"} is the row id path, e.g. {"statePath": "/selection/ids", "id": {"$item": "id"}} on a card Select button. When rowsPath is set, also write selected true or false on each row at that path.',
  },
  syncSelectedRows: {
    params: z.object({
      rowsPath: z.string(),
      idsPath: z.string(),
    }),
    description:
      'Write selected true or false on each row at rowsPath from the id array at idsPath. Use it after a list reload so card selection stays visible.',
  },
  appendChatUserMessage: {
    params: z.object({}),
    description:
      'Append the current chat draft, plus any attached file names, as a user message on the open conversation.',
  },
  appendChatAssistantMessage: {
    params: z.object({
      sender: z.string().nullable().optional(),
      citations: z.boolean().nullable().optional(),
    }),
    description:
      'Append the latest chat reply as an assistant message on the open conversation. When citations is true, a trailing Sources section is left out of the message text.',
  },
  dropLastChatAssistant: {
    params: z.object({}),
    description:
      'Remove the last assistant message on the open conversation, so Retry or Regenerate can replace it.',
  },
  renameChat: {
    params: z.object({
      name: z.unknown().optional(),
    }),
    description:
      'Rename the open chat from params.name or /ui/renameDraft and close the rename dialog.',
  },
  toggleChatPin: {
    params: z.object({}),
    description: 'Pin or unpin the open chat and keep pinned chats at the top of the list.',
  },
  updateChatPreview: {
    params: z.object({
      lastMessage: z.unknown(),
      newChatLabel: z.string().nullable().optional(),
      rename: z.boolean().nullable().optional(),
    }),
    description:
      'Update the open chat in /ui/conversations: write last_message, and when rename is true replace the placeholder name with the first user message.',
  },
  startChatConversation: {
    params: z.object({
      newChatLabel: z.string().nullable().optional(),
      assistantName: z.string().nullable().optional(),
      welcome: z.string().nullable().optional(),
    }),
    description:
      'Start a new chat: write a string conversation id to /ui/activeConversation, add the conversation row, optionally add the welcome message, and clear attached files and the draft.',
  },
}

/**
 * The full catalog: the A2UI atoms only. Validation always uses this one. AURORA_CORE_COMPONENTS stays
 * defined but is not part of generation or rendering.
 */
export const auroraCatalog = defineCatalog(schema, {
  components: A2UI_CATALOG,
  actions: AURORA_ACTION_DEFINITIONS,
})

/** The parked Aurora core components, kept compiling for a later return. Nothing generates or renders from it. */
export const auroraCoreCatalog = defineCatalog(schema, {
  components: AURORA_CORE_COMPONENTS,
  actions: AURORA_ACTION_DEFINITIONS,
})
