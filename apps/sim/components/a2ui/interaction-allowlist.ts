/**
 * Interactive elements the interaction harness may find inert, keyed by atom. An entry names element labels
 * (or a label pattern) and why the element does nothing jsdom can observe. Each reason must hold in a browser.
 */
export type AllowlistEntry = { labels?: string[]; pattern?: RegExp; reason: string }

const CANVAS_CAMERA =
  'Moves a WebGL/canvas camera or map projection; jsdom has no canvas, and the default view is already shown.'
const REPLAY = 'Restarts a requestAnimationFrame animation, which draws nothing in jsdom.'
const MOTION_SCRUBBER: AllowlistEntry = {
  pattern: /progress$/,
  reason: 'Animation preview scrubber: cosmetic playback position, not a user choice an app reads.',
}

export const INTERACTION_ALLOWLIST: Record<string, AllowlistEntry> = {
  agent_sketchpad: { labels: ['Replay last stroke'], reason: REPLAY },
  scramble_reveal: { labels: ['Replay scramble animation'], reason: REPLAY },
  word_scramble: { labels: ['Replay scramble'], reason: REPLAY },
  geo_europe_airspace: { labels: ['Zoom out', 'Reset map view'], reason: CANVAS_CAMERA },
  geo_mercator_radar: { labels: ['Reset pan'], reason: CANVAS_CAMERA },
  globe_3d: { labels: ['Reset globe view'], reason: CANVAS_CAMERA },
  isometric_mesh: { labels: ['Reset camera'], reason: CANVAS_CAMERA },
  json_tree_viewer: {
    labels: ['Expand all nodes'],
    reason: 'Every node starts expanded, so Expand all is a no-op until the user collapses one.',
  },
  ...Object.fromEntries(
    [
      'arch',
      'bricks',
      'browser',
      'checklist',
      'code',
      'counter',
      'envelope',
      'finish',
      'hud',
      'leader',
      'lower_third',
      'map3d',
      'mark',
      'mask',
      'orbit',
      'pill',
      'rays',
      'shader',
      'shape',
      'sketch',
      'text',
      'transition',
    ].map((name) => [`motion_${name}`, MOTION_SCRUBBER])
  ),
}

export function isAllowlisted(atom: string, label: string): boolean {
  const entry = INTERACTION_ALLOWLIST[atom]
  if (!entry) return false
  return Boolean(entry.labels?.includes(label) || entry.pattern?.test(label))
}
