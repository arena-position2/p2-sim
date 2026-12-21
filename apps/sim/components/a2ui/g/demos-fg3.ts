import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  gallery: {
    cols: 3,
    caption: 'Field photography from the Northern Alps expedition',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=80',
        alt: 'Snowy alpine ridge at dawn',
        caption: 'Dawn over the ridge',
      },
      {
        url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80',
        alt: 'Granite peaks above clouds',
        caption: 'Above the inversion layer',
      },
      {
        url: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=900&q=80',
        alt: 'Starry night sky over mountains',
        caption: 'High-altitude night camp',
      },
    ],
  },
  gauge_sla: {
    title: 'API Availability SLA',
    value: 99.4,
    max_value: 100,
    unit: '%',
    label: '30-Day Uptime',
    threshold: 99,
  },
  gdm_rocket_panel: {
    side: 'right',
    layer: 'back',
    loop: true,
  },
  gemini_prompt: {
    label: 'Draft a release brief with AI',
    placeholder: 'Summarize Q4 latency wins and highlight the top 3 customer milestones…',
    accent: '#6366f1',
  },
  geo_contour_waves: {
    title: 'North Atlantic Isobaric Front',
    color: '#38bdf8',
    intensity: 5,
    height: 300,
  },
  geo_europe_airspace: {
    title: 'Western Europe Airspace',
    focus: 'FR',
    airports: true,
    sim_flights: [
      { callsign: 'AFR1042', from: [49.01, 2.55], to: [43.63, 1.36] },
      { callsign: 'BAW308', from: [51.48, -0.46], to: [40.47, -3.56] },
      { callsign: 'DLH914', from: [50.03, 8.57], to: [41.8, 12.24] },
    ],
  },
  geo_iso_fleet: {
    airline: 'AFR',
    rocket: 'ESA',
    livery: 'AIB',
    tab: 'ac',
  },
  geo_iso_heli_hover: {
    title: 'LFBO Helipad 2 — H160 Hover',
    livery: 'SAR',
  },
  geo_iso_rocket_launch: {
    title: 'Kourou ELA-4 — Ariane 6 Ascent',
    vehicle: 'ARIANE_6',
  },
  geo_iso_takeoff: {
    title: 'LFBO RWY 32L — A321neo Departure',
    airline: 'AIB',
  },
  geo_map: {
    title: 'Global Edge Regions & Backbone',
    region_set: 'world-countries',
    projection: 'equal-earth',
    unit: 'ms',
    legend_title: 'Edge Regions',
    points: [
      { id: 'sfo', label: 'San Francisco', lat: 37.77, lon: -122.42, value: 18, group: 'Americas' },
      { id: 'iad', label: 'Ashburn', lat: 39.04, lon: -77.49, value: 14, group: 'Americas' },
      { id: 'fra', label: 'Frankfurt', lat: 50.11, lon: 8.68, value: 22, group: 'Europe' },
      { id: 'lhr', label: 'London', lat: 51.51, lon: -0.13, value: 19, group: 'Europe' },
      { id: 'hnd', label: 'Tokyo', lat: 35.68, lon: 139.65, value: 31, group: 'APAC' },
      { id: 'sin', label: 'Singapore', lat: 1.35, lon: 103.82, value: 28, group: 'APAC' },
    ],
    lines: [
      {
        id: 'transatlantic',
        label: 'Transatlantic',
        path: [
          { lat: 39.04, lon: -77.49 },
          { lat: 51.51, lon: -0.13 },
          { lat: 50.11, lon: 8.68 },
        ],
      },
      {
        id: 'transpacific',
        label: 'Transpacific',
        path: [
          { lat: 37.77, lon: -122.42 },
          { lat: 35.68, lon: 139.65 },
          { lat: 1.35, lon: 103.82 },
        ],
      },
    ],
  },
  geo_mercator_radar: {
    title: 'Global Mesh Telemetry',
    color: '#00f2ff',
    height: 380,
    nodes: [
      { id: 'nyc', name: 'New York', lat: 40.71, lon: -74.01, value: '12 ms' },
      { id: 'lon', name: 'London', lat: 51.51, lon: -0.13, value: '9 ms' },
      { id: 'fra', name: 'Frankfurt', lat: 50.11, lon: 8.68, value: '11 ms' },
      { id: 'tyo', name: 'Tokyo', lat: 35.68, lon: 139.65, value: '24 ms' },
    ],
    links: [
      { from: 'nyc', to: 'lon' },
      { from: 'lon', to: 'fra' },
      { from: 'fra', to: 'tyo' },
      { from: 'tyo', to: 'nyc' },
    ],
  },
  github_activity_grid: {
    title: 'Core Platform Contributions',
    username: 'aurora-eng',
    total_contributions: 684,
    streak_days: 24,
    activity: [
      0, 1, 2, 3, 2, 1, 0, 1, 2, 4, 3, 2, 0, 1, 0, 3, 3, 2, 4, 1, 0, 2, 4, 3, 4, 3, 2, 1, 1, 2, 1,
      3, 4, 2, 0, 0, 1, 2, 2, 3, 1, 0, 2, 3, 4, 4, 3, 2, 1, 1, 2, 3, 2, 1, 0, 0,
    ],
  },
  github_repo_card: {
    repo: 'a2uicatalog/a2ui',
    label: 'a2uicatalog/a2ui',
    description:
      'Declarative catalog of interactive UI atoms for AI agent surfaces and structured rendering.',
  },
}
