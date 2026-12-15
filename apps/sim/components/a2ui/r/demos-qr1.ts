import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  raise_hand: {
    question: 'Who has deployed a production service this week?',
    label: 'Raise hand',
  },
  rating_comparison: {
    title: 'Framework developer experience',
    items: [
      { label: 'Documentation', rating: 4.8, max: 5 },
      { label: 'Build speed', rating: 4.5, max: 5 },
      { label: 'Error messages', rating: 4.2, max: 5 },
      { label: 'Migration path', rating: 3.7, max: 5 },
    ],
  },
  rating_stars: {
    label: 'How helpful was this walkthrough?',
    rating: 4,
    max_rating: 5,
    is_interactive: true,
  },
  rating_summary_bar: {
    average: 4.6,
    total: 240,
    breakdown: [
      { stars: 5, count: 168 },
      { stars: 4, count: 46 },
      { stars: 3, count: 15 },
      { stars: 2, count: 7 },
      { stars: 1, count: 4 },
    ],
  },
  reaction_group: {
    enabled_emojis: ['thumbs_up', 'heart', 'rocket', 'mind_blown'],
  },
  reaction_shower: {
    reactions: ['🔥', '💡', '🤯', '👏'],
  },
  readability_card: {
    title: 'Release notes draft',
    wpm: 230,
    highlight_longest: true,
    text: 'Short sentences keep readers moving. Clear verbs beat heavy nouns every time. When a paragraph piles three clauses into one sprawling line with nested qualifiers and parenthetical caveats, readers slow down and lose the thread. Cut the filler and lead with the point.',
  },
  reading_progress_bar: {
    color: '#6366f1',
  },
  receipt: {
    merchant: 'EVIDENCE RECEIPT',
    issued: '2026-12-03 · Q4 REVIEW',
    claim: 'Caching cut p95 API latency by 64%',
    items: [
      {
        text: 'Baseline p95 latency was 420ms across 14M requests',
        source: 'Datadog Q3',
        url: 'https://example.com/metrics/q3',
      },
      {
        text: 'Post-rollout p95 dropped to 151ms over 30 days',
        source: 'Datadog Q4',
        url: 'https://example.com/metrics/q4',
      },
      { text: 'Cache hit ratio stabilized at 88.4% in production', source: 'Redis telemetry' },
      { text: 'Zero stale-read incidents logged during canary', source: 'Incident log' },
    ],
    total: 0.92,
    total_label: 'CONFIDENCE',
    footer: 'Sources listed. No unsourced stats.',
  },
}
