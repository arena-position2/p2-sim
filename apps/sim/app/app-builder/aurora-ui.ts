/**
 * One control per job. Only `buttonPrimary` is the blue fill.
 * - primary: the action that moves the work forward (run, generate, download, add)
 * - secondary: a supporting action. Glass pill edged with the aurora ring.
 * - tertiary: a hollow pill. Text only at rest, a hairline on hover, no fill and no shadow.
 * - tab / tabOn: a flat glass chip with a gray hairline. No ring, no shadow.
 */
const buttonPrimary =
  "aurora-manage inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[image:var(--aurora-grad-primary)] px-4 text-[13px] font-semibold text-white shadow-[0_12px_32px_-10px_rgba(var(--aurora-glow),0.6)] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-10px_rgba(var(--aurora-glow),0.75)] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-[0_12px_32px_-10px_rgba(var(--aurora-glow),0.6)]";

const buttonSecondary =
  "aurora-secondary inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-transparent bg-[var(--aurora-glass2)] px-4 text-[13px] font-semibold text-[var(--aurora-text)] disabled:cursor-not-allowed disabled:opacity-50";

const buttonTertiary =
  "inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-transparent bg-transparent px-3 text-[13px] font-medium text-[var(--aurora-text2)] transition-colors hover:border-[var(--aurora-line)] hover:text-[var(--aurora-text)] disabled:cursor-not-allowed disabled:opacity-50";

const tab =
  "aurora-chip rounded-full px-2.5 py-1 text-[12px] font-medium transition-colors";

const tabOn = "aurora-chip on px-3";

export const AURORA_UI = {
  page: "aurora-page min-h-0 w-full flex-1 overflow-hidden p-5 text-sm sm:p-6",
  header:
    "flex w-full min-w-0 shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6",
  title:
    "min-w-0 shrink-0 text-[clamp(22px,2.2vw,28px)] font-bold leading-[1.15] tracking-[-0.03em] text-[var(--aurora-text)]",
  headerActions:
    "flex w-full min-w-0 flex-wrap items-center gap-2 sm:ml-auto sm:w-auto sm:max-w-full sm:flex-1 sm:flex-nowrap sm:justify-end sm:gap-3",
  buttonPrimary,
  buttonSecondary,
  buttonTertiary,
  /** @deprecated Use `buttonPrimary`. Kept so existing call sites stay on the same style. */
  manageAgents: buttonPrimary,
  filters: "aurora-filters flex shrink-0 flex-col gap-3",
  toolbar:
    "aurora-g flex flex-wrap items-center gap-3 rounded-full px-2.5 py-2",
  tabRow: "flex min-w-0 flex-wrap items-center gap-1.5",
  chipRow: "aurora-chip-row",
  tab,
  tabOn,
  /** @deprecated Use `tab`. */
  chip: tab,
  /** @deprecated Use `tabOn`. */
  chipOn: tabOn,
  searchWrap:
    "min-w-0 w-full flex-1 basis-full sm:ml-auto sm:w-auto sm:min-w-[180px] sm:max-w-[380px] sm:basis-auto",
  searchShell:
    "flex h-9 w-full min-w-0 items-center gap-2.5 overflow-hidden rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3.5",
  searchInput:
    "w-full min-w-0 flex-1 appearance-none border-0 bg-transparent text-[13px] text-[var(--aurora-text)] outline-none placeholder:text-[var(--aurora-text3)] [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none",
  body: "flex min-h-0 flex-1 flex-col gap-3.5 overflow-hidden",
  grid: "aurora-card-grid grid min-h-0 flex-1 auto-rows-max grid-cols-1 content-start gap-3.5 overflow-y-auto px-1 pt-1 pb-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4",
  gridCollapsed: "xl:grid-cols-4",
  skeleton: "aurora-g min-h-[200px] w-full animate-pulse",
  empty:
    "aurora-g col-span-full flex min-h-[240px] flex-col items-center justify-center gap-2 px-8 py-16 text-center text-sm text-[var(--aurora-text2)]",
} as const;
