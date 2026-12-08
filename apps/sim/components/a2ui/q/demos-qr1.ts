import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  quiet_link: {
    text: 'Skip for now and continue as guest',
  },
  quiver: {
    title: 'Coastal breeze vector field',
    x_label: 'East',
    y_label: 'North',
    unit: 'm/s',
    arrows: [
      { x: 0, y: 0, u: 2.1, v: 0.8, label: 'Harbor' },
      { x: 1, y: 0, u: 3.0, v: 1.2, label: 'Pier' },
      { x: 2, y: 0, u: 3.8, v: 1.5, label: 'Reef' },
      { x: 0, y: 1, u: 1.6, v: 1.4, label: 'Dunes' },
      { x: 1, y: 1, u: 2.5, v: 2.1, label: 'Bay' },
      { x: 2, y: 1, u: 3.4, v: 2.6, label: 'Channel' },
      { x: 0, y: 2, u: 0.9, v: 1.8, label: 'Ridge' },
      { x: 1, y: 2, u: 1.8, v: 2.4, label: 'Headland' },
      { x: 2, y: 2, u: 2.8, v: 3.1, label: 'Offshore' },
    ],
  },
  quiz_question: {
    question:
      'Which HTTP status code indicates that a request succeeded and created a new resource?',
    options: ['200 OK', '201 Created', '204 No Content', '301 Moved Permanently'],
    correct: 1,
    explanation:
      '201 Created confirms the request succeeded and resulted in one or more new resources being created.',
  },
  quiz_result_summary: {
    score: 8,
    total: 10,
    quiz_id: 'distributed-systems-101',
    pass_mark: 70,
    time_secs: 245,
    questions: [
      { label: 'Q1: CAP theorem', correct: true },
      { label: 'Q2: Raft leader election', correct: true },
      { label: 'Q3: Vector clocks', correct: false },
      { label: 'Q4: Idempotency keys', correct: true },
      { label: 'Q5: Consistent hashing', correct: true },
      { label: 'Q6: Quorum reads', correct: true },
      { label: 'Q7: Two-phase commit', correct: false },
      { label: 'Q8: Circuit breakers', correct: true },
      { label: 'Q9: Backpressure', correct: true },
      { label: 'Q10: Gossip protocols', correct: true },
    ],
    next_url: 'https://example.com/courses/distributed-systems/module-2',
    retry_url: 'https://example.com/courses/distributed-systems/quiz-1',
  },
  quiz_set: {
    title: 'Web Performance Essentials',
    pass_score: 70,
    questions: [
      {
        question: 'Which metric measures visual stability as a page loads?',
        options: [
          'LCP (Largest Contentful Paint)',
          'CLS (Cumulative Layout Shift)',
          'INP (Interaction to Next Paint)',
          'TTFB (Time to First Byte)',
        ],
        correct: 1,
        explanation:
          'CLS quantifies unexpected layout shifts during the entire lifespan of the page.',
      },
      {
        question: 'What does adding loading="lazy" to an image do?',
        options: [
          'Compresses the image',
          'Defers fetching until near the viewport',
          'Converts it to WebP',
          'Preloads it at high priority',
        ],
        correct: 1,
        explanation:
          'Native lazy loading delays offscreen image downloads until the user scrolls close to them.',
      },
      {
        question: 'Which cache directive tells browsers a fingerprinted asset will never change?',
        options: ['no-store', 'must-revalidate', 'immutable', 'private'],
        correct: 2,
        explanation:
          'Cache-Control: immutable prevents unnecessary conditional revalidation requests on reload.',
      },
    ],
    on_pass: {
      title: 'Performance Pro',
      message: 'You nailed the Core Web Vitals fundamentals.',
      badge: 'Core Web Vitals Certified',
    },
    on_fail: {
      title: 'Review & Retry',
      message: 'Revisit the loading and caching section, then give it another shot.',
    },
  },
  quote: {
    text: 'Simplicity is prerequisite for reliability.',
    attribution: 'Edsger W. Dijkstra',
  },
}
