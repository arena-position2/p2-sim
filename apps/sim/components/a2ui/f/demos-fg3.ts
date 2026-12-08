import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  framed_screenshot: {
    image_url:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
    alt_text: 'Analytics dashboard overview',
    device_type: 'browser',
    caption: 'Real-time deployment telemetry in Aurora Workspace',
  },
  further_reading: {
    links: [
      {
        title: 'Designing Resilient Distributed Systems',
        url: 'https://sre.google/sre-book/table-of-contents/',
        annotation: 'Core principles for error budgets, load shedding, and graceful degradation.',
      },
      {
        title: 'A2UI Component Catalog Specification',
        url: 'https://github.com/a2uicatalog/a2ui',
        annotation: 'Declarative schema and reference renderers for rich agent UI surfaces.',
      },
      {
        title: 'Web Accessibility Initiative (WAI-ARIA) Patterns',
        url: 'https://www.w3.org/WAI/ARIA/apg/',
        annotation: 'Keyboard navigation and screen-reader patterns for interactive widgets.',
      },
    ],
  },
}
