'use client'

import { AtomCard, type AtomProps, bool, EmptyNote, list, optNum, text } from '../shared'
import {
  HEATMAP_CAP,
  HEATMAP_COMPACT,
  HeatmapGrid,
  heatmapDomain,
  heatmapNumber,
  pivotLegacyHeatmap,
  resolveHeatmapStops,
} from './_hl1-heatmap-utils'

export default function Heatmap({ props }: AtomProps<'heatmap'>) {
  const title = text(props.title)
  const rawData = props.data
  const pivoted = pivotLegacyHeatmap(rawData)

  const notes: string[] = []
  let grid: Array<Array<number | null>> = []
  let rowLabels: string[] = []
  let colLabels: string[] = []

  if (pivoted) {
    const R = Math.min(HEATMAP_CAP, pivoted.matrix.length)
    const C = Math.min(HEATMAP_CAP, pivoted.colLabels.length)
    if (pivoted.matrix.length > R)
      notes.push(`Showing the first ${R} of ${pivoted.matrix.length} rows.`)
    if (pivoted.colLabels.length > C)
      notes.push(`Showing the first ${C} of ${pivoted.colLabels.length} columns.`)
    grid = pivoted.matrix.slice(0, R).map((r) => r.slice(0, C))
    rowLabels = pivoted.rowLabels.slice(0, R)
    colLabels = pivoted.colLabels.slice(0, C)
  } else if (Array.isArray(rawData)) {
    const rowsIn = rawData.filter(Array.isArray) as unknown[][]
    const nrAll = rowsIn.length
    const ncAll = rowsIn.reduce((max, r) => Math.max(max, r.length), 0)
    const R = Math.min(HEATMAP_CAP, nrAll)
    const C = Math.min(HEATMAP_CAP, ncAll)
    if (nrAll > R) notes.push(`Showing the first ${R} of ${nrAll} rows.`)
    if (ncAll > C) notes.push(`Showing the first ${C} of ${ncAll} columns.`)
    grid = Array.from({ length: R }, (_, i) =>
      Array.from({ length: C }, (_, j) =>
        j < rowsIn[i].length ? heatmapNumber(rowsIn[i][j]) : null
      )
    )
    const ly = list(props.labels_y ?? props.rows)
    const lx = list(props.labels_x ?? props.cols)
    rowLabels = Array.from({ length: R }, (_, i) => text(ly[i]).trim() || `Row ${i + 1}`)
    colLabels = Array.from({ length: C }, (_, j) => text(lx[j]).trim() || `Col ${j + 1}`)
  }

  const vals = grid.flat().filter((v): v is number => v !== null)
  if (!vals.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>A heatmap needs at least one numeric value in data.</EmptyNote>
      </AtomCard>
    )
  }

  const { stops, note: scaleNote } = resolveHeatmapStops(
    props.scale,
    props.color_scale,
    props.color_scheme
  )
  if (scaleNote) notes.push(scaleNote)

  const zMin = optNum(props.z_min)
  const zMax = optNum(props.z_max)
  const zMid = optNum(props.z_mid)
  const { lo, hi, midOn } = heatmapDomain(vals, zMin, zMax, zMid)

  const rawFmt = text(props.value_format).trim()
  let valueFormat: string | undefined
  if (rawFmt) {
    if (/^(,)?(?:\.([0-9]))?([f%d])?$/.test(rawFmt)) {
      valueFormat = rawFmt
    } else {
      notes.push(`value_format "${rawFmt.slice(0, 20)}" is not understood; using default format.`)
    }
  }

  const showValues = bool(props.show_values, false)
  if (showValues && colLabels.length > HEATMAP_COMPACT) {
    notes.push(`Values are hidden above ${HEATMAP_COMPACT} columns; hover a cell to inspect.`)
  }
  const missingCount = grid.flat().filter((v) => v === null).length
  if (missingCount > 0) {
    notes.push(
      `${missingCount} ${missingCount === 1 ? 'cell has' : 'cells have'} no usable number.`
    )
  }
  const version = optNum(props.version)
  if (version !== undefined && version > 1) {
    notes.push(`Version ${version} rendered using v1 layout.`)
  }

  return (
    <AtomCard title={title || undefined}>
      <HeatmapGrid
        grid={grid}
        rowLabels={rowLabels}
        colLabels={colLabels}
        stops={stops}
        lo={lo}
        hi={hi}
        midOn={midOn}
        zMid={zMid}
        unit={text(props.unit).trim().slice(0, 12)}
        showValues={showValues}
        showColorbar={bool(props.show_colorbar, true)}
        valueFormat={valueFormat}
        notes={notes}
      />
    </AtomCard>
  )
}
