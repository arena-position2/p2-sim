import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  page_header: {
    title: 'Q3 Platform Reliability Brief',
    subtitle: 'Latency, error budgets, and regional failover readiness across core services.',
    icon: 'rocket',
    tag: 'Operations',
    accent: '#6366f1',
    meta: [
      { label: 'Owner', value: 'SRE Core' },
      { label: 'SLO', value: '99.95%' },
      { label: 'Updated', value: '2026-10-14' },
    ],
  },
  pagination: {
    current_page: 3,
    total_pages: 12,
    base_url: 'https://example.com/releases',
    page_param: 'page',
  },
  palette: {
    accent: '#6366f1',
    accent2: '#06b6d4',
    block_gap: '1.25rem',
  },
  paragraph: {
    text: 'Edge caching cut median API latency by **38%** across European regions while keeping origin load flat during peak traffic.',
  },
  parallax_card: {
    badge: '3D Interactive',
    title: 'Aurora Spatial Card',
    body: 'Move your cursor across the card to tilt the surface along both axes with depth-separated layers.',
    accent: '#6366f1',
    depth: 16,
  },
  parallax_section: {
    eyebrow: 'Depth Canvas',
    title: 'Layered Ambient Motion',
    body: 'Three depth planes of soft orbs drift smoothly and respond to pointer movement.',
    colors: ['#6366f1', '#ec4899', '#06b6d4'],
    depth: 'normal',
    height: 260,
  },
  parallel_coords: {
    title: 'Inference Engine Comparison',
    color_by: 'Throughput',
    row_labels: ['Engine A', 'Engine B', 'Engine C', 'Engine D', 'Engine E'],
    dimensions: [
      { label: 'Latency (ms)', values: [42, 68, 29, 95, 51], reverse: true },
      { label: 'Throughput', values: [1200, 1850, 940, 2400, 1520] },
      { label: 'VRAM (GB)', values: [16, 24, 12, 40, 20], reverse: true },
      { label: 'Quality', values: [88, 92, 81, 96, 90] },
    ],
  },
  particle_burst: {
    count: 18,
    colours: ['#6366f1', '#ec4899', '#06b6d4', '#f59e0b', '#34d399'],
    size: 8,
    duration: 750,
    gravity: 1.2,
  },
  particle_type: {
    text: 'AURORA\nA2UI',
    font: 'sans',
    weight: 'black',
    colors: ['#38bdf8', '#818cf8', '#f472b6'],
    height: 260,
    density: 'normal',
    dot: 'normal',
  },
  pattern_background: {
    title: 'Modular Design Grid',
    text: 'Subtle repeating dot matrices add structure behind section intros without visual clutter.',
    color: '#6366f1',
    size: 22,
  },
  pdf_preview: {
    title: '2026 Architecture Whitepaper.pdf',
    pdf_url: 'https://example.com/whitepaper-2026.pdf',
    thumbnail_url:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80',
    alt_text: 'Preview of the 2026 Architecture Whitepaper',
  },
  person_card: {
    name: 'Maya Lin',
    role: 'Staff Infrastructure Engineer',
    photo_url:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&q=80',
    bio: 'Leads distributed scheduling and zero-downtime regional failovers.',
    email: 'maya.lin@example.com',
    linkedin: 'https://linkedin.com/in/mayalin',
    tags: 'Kubernetes, Go, Reliability',
    accent: '#6366f1',
  },
  photo_grid: {
    cols: 3,
    images: [
      {
        id: 'img-1',
        url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=640&q=80',
        caption: 'Yosemite Valley',
        badge: '★ 14',
        active: true,
      },
      {
        id: 'img-2',
        url: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=640&q=80',
        caption: 'Misty Ridge',
        badge: '★ 9',
      },
      {
        id: 'img-3',
        url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=640&q=80',
        caption: 'Sunlit Pine Trail',
        badge: '★ 6',
      },
    ],
  },
  photo_stepper: {
    trigger_label: 'Browse full screen',
    accent: '#0f766e',
    images: [
      {
        id: 'chair-1',
        name: 'Nordic Oak Lounge Chair',
        url: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1000&q=80',
        price_display: '$420',
        badge: '★ 3',
        starred_by_display: 'Alex, Sam, Priya',
        active: true,
      },
      {
        id: 'chair-2',
        name: 'Minimalist Walnut Desk',
        url: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=1000&q=80',
        price_display: '$680',
        badge: '★ 2',
        starred_by_display: 'Alex, Jordan',
      },
      {
        id: 'chair-3',
        name: 'Ceramic Pendant Lamp',
        url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1000&q=80',
        price_display: '$195',
        badge: '★ 1',
        starred_by_display: 'Priya',
      },
    ],
  },
  pipeline: {
    steps: [
      { title: 'Lint & Typecheck', status: 'done' },
      { title: 'Unit Tests', status: 'done' },
      { title: 'Build Image', status: 'running' },
      { title: 'Canary Deploy', status: 'pending' },
    ],
  },
  playbook: {
    transition: 'fade',
    slides: [
      {
        id: 'overview',
        label: 'Overview',
        title: 'Incident Response Playbook',
        body: 'Use this deck to triage elevated 5xx rates and coordinate mitigation.',
      },
      {
        id: 'triage',
        label: 'Triage',
        title: 'Verify Blast Radius',
        body: 'Check regional error dashboards, recent deployments, and upstream dependency health.',
      },
      {
        id: 'mitigate',
        label: 'Mitigate',
        title: 'Rollback & Communicate',
        body: 'Shift traffic away from the degraded region and post a status update within 10 minutes.',
      },
    ],
  },
  polar_chart: {
    title: 'Model Capability Profile',
    unit: 'pts',
    categories: ['Reasoning', 'Coding', 'Speed', 'Safety', 'Context', 'Tool Use'],
    series: [
      {
        label: 'Model A',
        r: [92, 88, 76, 94, 85, 90],
        theta: ['Reasoning', 'Coding', 'Speed', 'Safety', 'Context', 'Tool Use'],
        fill: 'toself',
      },
      {
        label: 'Model B',
        r: [81, 84, 95, 86, 78, 82],
        theta: ['Reasoning', 'Coding', 'Speed', 'Safety', 'Context', 'Tool Use'],
        fill: 'toself',
      },
    ],
  },
  poll_block: {
    question: 'Which deployment cadence works best for your team?',
    options: [
      { text: 'Continuous on merge', votes: 42 },
      { text: 'Daily release train', votes: 29 },
      { text: 'Weekly scheduled window', votes: 14 },
    ],
  },
  post_metadata_bar: {
    author: 'Elena Rostova',
    date: '2026-10-18',
    readTime: 6,
  },
  prerequisite_checklist: {
    title: 'Before you start',
    items: [
      { label: 'Bun 1.2+ installed locally', done: true },
      { label: 'Access to the staging Postgres database', done: false },
      { label: 'API token configured in `.env.local`', done: false },
    ],
  },
}
