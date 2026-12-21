'use client'

import { AtomCard, type AtomProps, bool, EmptyNote, optNum, text } from '../shared'
import {
  HEATMAP_COMPACT,
  HeatmapGrid,
  heatmapDomain,
  resolveHeatmapStops,
} from './_hl1-heatmap-utils'
import {
  bisectRight,
  hgBin,
  hgDecimals,
  hgFinite,
  hgFormatNum,
  hgTarget,
} from './_hl1-histogram-math'

const H2_MAX_POINTS = 20000
const H2_MAX_BINS = 40

function binAxisCapped(
  vals: number[],
  target?: number
): { edges: Array<[number, number]>; indices: number[] } {
  let t = target
  for (let guard = 0; guard < 45; guard += 1) {
    const { edges } = hgBin(vals, t)
    const inner = edges.slice(1).map((e) => e[0])
    const indices = vals.map((v) => bisectRight(inner, v))
    if (edges.length <= H2_MAX_BINS) return { edges, indices }
    t = (t ?? Math.max(1, Math.ceil(Math.log2(vals.length)) + 1)) - 1
    if (t < 2)
      return {
        edges: edges.slice(0, H2_MAX_BINS),
        indices: indices.map((i) => Math.min(i, H2_MAX_BINS - 1)),
      }
  }
  const { edges } = hgBin(vals, 2)
  const inner = edges.slice(1).map((e) => e[0])
  return { edges, indices: vals.map((v) => bisectRight(inner, v)) }
}

function formatEdgeLabels(edges: Array<[number, number]>): string[] {
  const flat = edges.flat()
  const d = hgDecimals(flat)
  return edges.map(([a, b]) =>
    a === b ? hgFormatNum(a, d) : `${hgFormatNum(a, d)}–${hgFormatNum(b, d)}`
  )
}

export default function Histogram2d({ props }: AtomProps<'histogram2d'>) {
  const title = text(props.title).slice(0, 80)
  const rx = Array.isArray(props.x) ? props.x : []
  const ry = Array.isArray(props.y) ? props.y : []
  const total = Math.min(rx.length, ry.length)

  const pts: Array<[number, number]> = []
  for (let i = 0; i < total; i += 1) {
    const u = rx[i]
    const v = ry[i]
    if (hgFinite(u) && hgFinite(v)) pts.push([u, v])
  }

  const notes: string[] = []
  const skipped = total - pts.length
  if (skipped > 0) {
    notes.push(
      `${skipped} ${skipped === 1 ? 'pair was' : 'pairs were'} not two usable numbers and skipped.`
    )
  }
  const usable = pts.length > H2_MAX_POINTS ? pts.slice(0, H2_MAX_POINTS) : pts
  if (pts.length > H2_MAX_POINTS) {
    notes.push(
      `Using the first ${hgFormatNum(H2_MAX_POINTS, 0)} of ${hgFormatNum(pts.length, 0)} points.`
    )
  }
  const version = optNum(props.version)
  if (version !== undefined && Number.isInteger(version) && version > 1) {
    notes.push(`Written for histogram2d version ${version}; drawn as version 1.`)
  }

  if (usable.length < 2) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>A 2D histogram needs at least two points with usable x and y values.</EmptyNote>
      </AtomCard>
    )
  }

  const xs = usable.map((p) => p[0])
  const ys = usable.map((p) => p[1])

  const { edges: ex, indices: ix } = binAxisCapped(xs, hgTarget(optNum(props.nbinsx)))
  const { edges: ey, indices: iy } = binAxisCapped(ys, hgTarget(optNum(props.nbinsy)))

  const counts: number[][] = Array.from({ length: ey.length }, () =>
    new Array<number>(ex.length).fill(0)
  )
  for (let i = 0; i < usable.length; i += 1) {
    counts[iy[i]][ix[i]] += 1
  }

  const gridTopDown: Array<Array<number | null>> = [...counts].reverse()
  const colLabels = formatEdgeLabels(ex)
  const rowLabels = formatEdgeLabels([...ey].reverse())

  const flatCounts = counts.flat()
  const peak = Math.max(0, ...flatCounts)
  const { stops, note: scaleNote } = resolveHeatmapStops(
    text(props.scale).trim() || 'YlGnBu',
    undefined
  )
  if (scaleNote) notes.push(scaleNote)

  const { lo, hi } = heatmapDomain(flatCounts)
  const xLabel = text(props.x_label).trim().slice(0, 40)
  const yLabel = text(props.y_label).trim().slice(0, 40)

  notes.unshift(
    `${hgFormatNum(usable.length, 0)} points in ${ey.length} ${ey.length === 1 ? 'row' : 'rows'} by ${ex.length} ${ex.length === 1 ? 'column' : 'columns'}; busiest cell holds ${hgFormatNum(peak, 0)}.`
  )

  const showValues =
    props.show_values === undefined || props.show_values === null
      ? ex.length <= HEATMAP_COMPACT
      : bool(props.show_values, true)

  return (
    <AtomCard title={title || undefined}>
      <HeatmapGrid
        grid={gridTopDown}
        rowLabels={rowLabels}
        colLabels={colLabels}
        stops={stops}
        lo={lo}
        hi={hi}
        midOn={false}
        unit=''
        showValues={showValues}
        showColorbar={bool(props.show_colorbar, true)}
        valueFormat=',.0f'
        notes={notes}
        xAxisTitle={xLabel || undefined}
        yAxisTitle={yLabel || undefined}
      />
    </AtomCard>
  )
}
