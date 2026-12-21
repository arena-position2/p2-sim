'use client'

import { useState } from 'react'
import { AtomCard, type AtomProps, EmptyNote, isRec, list, optNum, rec, text } from '../shared'
import { compact } from '../shared/chart'

const TAU = 2 * Math.PI
const EPS = 1e-12
const SB_R = 300
const SB_PAD = 0.005
const SB_PADR = 450
const SB_IH = 360
const SB_IW = 900

const PALETTE = [
  '#19294E',
  '#810998',
  '#0F6C4F',
  '#9A6120',
  '#0369A1',
  '#B4235A',
  '#4D6B0E',
  '#5B5F66',
]
const SHADE = [0, 16, 40, 60]

interface SunburstItem {
  name: string
  value: number
  chain: string[]
}

interface TreeGroup {
  name: string
  children: TreeEntry[]
  chain: string[]
  topc: number
}

interface TreeLeaf {
  name: string
  value: number
  item: SunburstItem
  topc: number
}

type TreeEntry = TreeGroup | TreeLeaf

interface PartitionNode {
  src: TreeEntry
  depth: number
  kids: PartitionNode[] | null
  value: number
  x0: number
  y0: number
  x1: number
  y1: number
  pathLabel: string
}

function isGroup(entry: TreeEntry): entry is TreeGroup {
  return 'children' in entry
}

function parsePath(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  return raw
    .slice(0, 3)
    .map((segment) => text(segment).trim().slice(0, 20))
    .filter(Boolean)
}

function buildTree(items: SunburstItem[]): { root: TreeGroup; tops: TreeEntry[] } {
  const root: TreeGroup = { name: '', children: [], chain: [], topc: 0 }
  const tops: TreeEntry[] = []

  for (const item of items) {
    let node: TreeGroup = root
    for (const seg of item.chain) {
      let next = node.children.find(
        (child): child is TreeGroup => isGroup(child) && child.name === seg
      )
      if (!next) {
        const topc = node === root ? tops.length : node.topc
        next = { name: seg, children: [], chain: [...node.chain, seg], topc }
        if (node === root) tops.push(next)
        node.children.push(next)
      }
      node = next
    }
    const topc = node === root ? tops.length : node.topc
    const leaf: TreeLeaf = { name: item.name, value: item.value, item, topc }
    if (node === root) tops.push(leaf)
    node.children.push(leaf)
  }

  return { root, tops }
}

function buildHierarchy(entry: TreeEntry, depth: number): PartitionNode {
  if (!isGroup(entry) || entry.children.length === 0) {
    const val = isGroup(entry) ? 0 : entry.value
    const pathLabel = isGroup(entry)
      ? entry.chain.join(' / ')
      : [...entry.item.chain, entry.name].join(' / ')
    return {
      src: entry,
      depth,
      kids: null,
      value: val,
      x0: 0,
      y0: 0,
      x1: 0,
      y1: 0,
      pathLabel,
    }
  }

  const kids = entry.children.map((c) => buildHierarchy(c, depth + 1))
  let sum = 0
  for (let i = kids.length - 1; i >= 0; i -= 1) {
    sum += kids[i].value
  }
  kids.sort((a, b) => b.value - a.value)

  return {
    src: entry,
    depth,
    kids,
    value: sum,
    x0: 0,
    y0: 0,
    x1: 0,
    y1: 0,
    pathLabel: entry.chain.join(' / '),
  }
}

function treeHeight(node: PartitionNode): number {
  if (!node.kids || !node.kids.length) return 0
  return 1 + Math.max(...node.kids.map(treeHeight))
}

function partitionLayout(root: TreeGroup, dx: number, dy: number): PartitionNode[] {
  const top = buildHierarchy(root, 0)
  const n = treeHeight(top) + 1
  top.x0 = 0
  top.y0 = 0
  top.x1 = dx
  top.y1 = dy / n

  const out: PartitionNode[] = []
  const stack: PartitionNode[] = [top]

  while (stack.length) {
    const nd = stack.pop()
    if (!nd) break
    out.push(nd)
    if (nd.kids?.length) {
      let x0 = nd.x0
      const y0 = (dy * (nd.depth + 1)) / n
      const x1 = nd.x1
      const y1 = (dy * (nd.depth + 2)) / n
      const k = nd.value ? (x1 - x0) / nd.value : 0
      for (const child of nd.kids) {
        child.y0 = y0
        child.y1 = y1
        child.x0 = x0
        x0 += child.value * k
        child.x1 = x0
      }
    }
    if (nd.x1 < nd.x0) {
      const mid = (nd.x0 + nd.x1) / 2
      nd.x0 = mid
      nd.x1 = mid
    }
    if (nd.y1 < nd.y0) {
      const mid = (nd.y0 + nd.y1) / 2
      nd.y0 = mid
      nd.y1 = mid
    }
    if (nd.kids) {
      for (let i = nd.kids.length - 1; i >= 0; i -= 1) {
        stack.push(nd.kids[i])
      }
    }
  }

  return out
}

function fmtNum(v: number): string {
  const rounded = Math.round(v * 1000) / 1000
  return String(Object.is(rounded, -0) ? 0 : rounded)
}

function clampAsin(v: number): number {
  return v >= 1 ? Math.PI / 2 : v <= -1 ? -Math.PI / 2 : Math.asin(v)
}

function arcPath(
  a0In: number,
  a1In: number,
  r0In: number,
  r1In: number,
  padAngle: number,
  padRadius: number
): string {
  const d: string[] = []
  let x0: number | null = null
  let y0: number | null = null
  let x1: number | null = null
  let y1: number | null = null

  const moveTo = (x: number, y: number) => {
    x0 = x
    x1 = x
    y0 = y
    y1 = y
    d.push(`M${fmtNum(x)},${fmtNum(y)}`)
  }

  const lineTo = (x: number, y: number) => {
    x1 = x
    y1 = y
    d.push(`L${fmtNum(x)},${fmtNum(y)}`)
  }

  const arc = (cx: number, cy: number, r: number, s0: number, s1: number, ccw: boolean) => {
    const dx = r * Math.cos(s0)
    const dy = r * Math.sin(s0)
    const ax0 = cx + dx
    const ay0 = cy + dy
    const cw = ccw ? 0 : 1
    let da = ccw ? s0 - s1 : s1 - s0

    if (x1 === null || y1 === null) {
      moveTo(ax0, ay0)
    } else if (Math.abs(x1 - ax0) > 1e-6 || Math.abs(y1 - ay0) > 1e-6) {
      lineTo(ax0, ay0)
    }
    if (!r) return
    if (da < 0) da = (da % TAU) + TAU
    if (da > TAU - 1e-6) {
      d.push(
        `A${fmtNum(r)},${fmtNum(r)},0,1,${cw},${fmtNum(cx - dx)},${fmtNum(cy - dy)}` +
          `A${fmtNum(r)},${fmtNum(r)},0,1,${cw},${fmtNum(ax0)},${fmtNum(ay0)}`
      )
      x1 = ax0
      y1 = ay0
    } else if (da > 1e-6) {
      const ex = cx + r * Math.cos(s1)
      const ey = cy + r * Math.sin(s1)
      d.push(
        `A${fmtNum(r)},${fmtNum(r)},0,${da >= Math.PI ? 1 : 0},${cw},${fmtNum(ex)},${fmtNum(ey)}`
      )
      x1 = ex
      y1 = ey
    }
  }

  const a0 = a0In - Math.PI / 2
  const a1 = a1In - Math.PI / 2
  const da = Math.abs(a1 - a0)
  const cw = a1 > a0
  let r0 = r0In
  let r1 = r1In
  if (r1 < r0) {
    const tmp = r0
    r0 = r1
    r1 = tmp
  }

  if (!(r1 > EPS)) {
    moveTo(0, 0)
  } else if (da > TAU - EPS) {
    moveTo(r1 * Math.cos(a0), r1 * Math.sin(a0))
    arc(0, 0, r1, a0, a1, !cw)
    if (r0 > EPS) {
      moveTo(r0 * Math.cos(a1), r0 * Math.sin(a1))
      arc(0, 0, r0, a1, a0, cw)
    }
  } else {
    let a01 = a0
    let a11 = a1
    let a00 = a0
    let a10 = a1
    let da0 = da
    let da1 = da
    const ap = padAngle / 2
    const rp = ap > EPS ? padRadius : 0

    if (rp > EPS) {
      const sa = Math.sin(ap)
      const p0Raw = r0
        ? clampAsin((rp / r0) * sa)
        : sa > 0
          ? Math.PI / 2
          : sa < 0
            ? -Math.PI / 2
            : 0
      const p1Raw = clampAsin((rp / r1) * sa)
      da0 -= p0Raw * 2
      if (da0 > EPS) {
        const p0 = p0Raw * (cw ? 1 : -1)
        a00 += p0
        a10 -= p0
      } else {
        da0 = 0
        a00 = (a0 + a1) / 2
        a10 = a00
      }
      da1 -= p1Raw * 2
      if (da1 > EPS) {
        const p1 = p1Raw * (cw ? 1 : -1)
        a01 += p1
        a11 -= p1
      } else {
        da1 = 0
        a01 = (a0 + a1) / 2
        a11 = a01
      }
    }

    const x01 = r1 * Math.cos(a01)
    const y01 = r1 * Math.sin(a01)
    const x10 = r0 * Math.cos(a10)
    const y10 = r0 * Math.sin(a10)
    moveTo(x01, y01)
    if (da1 > EPS) arc(0, 0, r1, a01, a11, !cw)
    if (!(r0 > EPS) || !(da0 > EPS)) {
      lineTo(x10, y10)
    } else {
      arc(0, 0, r0, a10, a00, cw)
    }
  }

  if (x1 !== null && x0 !== null && y0 !== null) {
    d.push('Z')
  }
  return d.join('')
}

function shadeFill(baseHex: string, depth: number): string {
  const pct = SHADE[Math.min(Math.max(depth, 1), 4) - 1]
  const r = Number.parseInt(baseHex.slice(1, 3), 16)
  const g = Number.parseInt(baseHex.slice(3, 5), 16)
  const b = Number.parseInt(baseHex.slice(5, 7), 16)
  const mix = (v: number) => Math.floor(v + ((255 - v) * pct + 50) / 100)
  return `#${[mix(r), mix(g), mix(b)].map((c) => c.toString(16).padStart(2, '0')).join('')}`
}

function contrastInk(hex: string): string {
  const lin = (v: number) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  const r = Number.parseInt(hex.slice(1, 3), 16)
  const g = Number.parseInt(hex.slice(3, 5), 16)
  const b = Number.parseInt(hex.slice(5, 7), 16)
  const lum = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
  return lum <= 0.179 ? '#ffffff' : '#0f172a'
}

function formatVal(value: number, unit: string): string {
  const base =
    Math.abs(value) >= 10000 ? compact(value) : Number(value.toFixed(2)).toLocaleString('en-US')
  return unit ? `${base} ${unit}` : base
}

export default function Sunburst({ props }: AtomProps<'sunburst'>) {
  const raw = rec(props)
  const title = text(props.title).slice(0, 80)
  const unit = text(props.unit).trim().slice(0, 12)
  const layout = text(raw.layout, 'radial').trim().toLowerCase() === 'icicle' ? 'icicle' : 'radial'
  const version = optNum(props.version)

  const rawList = list(props.items)
  const items: SunburstItem[] = []
  let leftOut = 0

  rawList.slice(0, 40).forEach((entry, idx) => {
    if (!isRec(entry)) {
      leftOut += 1
      return
    }
    const v = optNum(entry.value)
    if (v === undefined || !Number.isFinite(v) || v <= 0 || v > 1e12) {
      leftOut += 1
      return
    }
    const nm = text(entry.name).trim()
    items.push({
      name: (nm || `Item ${idx + 1}`).slice(0, 24),
      value: v,
      chain: parsePath(entry.path),
    })
  })

  const beyond = Math.max(0, rawList.length - 40)
  const [activePath, setActivePath] = useState<string | null>(null)

  const notes: string[] = []
  if (leftOut > 0) {
    notes.push(
      `${leftOut} ${leftOut === 1 ? 'entry had no value above 0 or was not an item and was' : 'entries had no value above 0 or were not items and were'} left out.`
    )
  }
  if (beyond > 0) {
    notes.push(
      `${beyond} ${beyond === 1 ? 'item beyond the first 40 was' : 'items beyond the first 40 were'} not drawn.`
    )
  }
  if (version !== undefined && Number.isInteger(version) && version > 1) {
    notes.push(`Rendered as sunburst version 1 (requested version ${version}).`)
  }

  if (items.length < 2) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>A sunburst needs at least 2 items with a value above 0.</EmptyNote>
        {notes.length > 0 ? (
          <p className='mt-2 text-[12px] text-[var(--aurora-text3)]'>{notes.join(' ')}</p>
        ) : null}
      </AtomCard>
    )
  }

  const { root, tops } = buildTree(items)
  const height = Math.max(...items.map((i) => i.chain.length)) + 1
  const ncol = height + 1
  const nodes =
    layout === 'radial'
      ? partitionLayout(root, TAU, SB_R)
      : partitionLayout(root, SB_IH, (SB_IW * ncol) / height)

  const total = nodes[0]?.value || 1
  const visibleNodes = nodes.slice(1)
  const activeNode = activePath
    ? (visibleNodes.find((n) => n.pathLabel === activePath) ?? null)
    : null
  const largestTop = nodes[0]?.kids?.[0]
  const ariaLabel = `${layout === 'icicle' ? 'Icicle chart' : 'Sunburst'} of ${items.length} items in ${tops.length} top-level ${
    tops.length === 1 ? 'group' : 'groups'
  }, total ${formatVal(total, unit)}.${
    largestTop
      ? ` Largest top-level group: ${largestTop.src.name}, ${formatVal(largestTop.value, unit)}, ${((largestTop.value / total) * 100).toFixed(1)}% of the total.`
      : ''
  }`

  return (
    <AtomCard title={title || undefined} bodyClassName='flex flex-col gap-3'>
      {layout === 'radial' ? (
        <div
          role='img'
          aria-label={ariaLabel}
          className='relative mx-auto aspect-square w-full max-w-[440px] select-none'
        >
          <svg viewBox='-302 -302 604 604' className='block size-full'>
            {visibleNodes.map((nd) => {
              const base = PALETTE[nd.src.topc % PALETTE.length]
              const fill = shadeFill(base, nd.depth)
              const ink = contrastInk(fill)
              const ro = Math.max(nd.y0, nd.y1 - 1.5)
              const d = arcPath(
                nd.x0,
                nd.x1,
                nd.y0,
                ro,
                Math.min((nd.x1 - nd.x0) / 2, SB_PAD),
                SB_PADR
              )
              const pct = ((nd.value / total) * 100).toFixed(1)
              const tip = `${nd.pathLabel}: ${formatVal(nd.value, unit)} (${pct}%)`
              const isSelected = activePath === nd.pathLabel
              const isDimmed = activePath !== null && !isSelected

              const radialThickness = ro - nd.y0
              const angleSpan = nd.x1 - nd.x0
              const midR = (nd.y0 + ro) / 2
              const midAngle = (nd.x0 + nd.x1) / 2
              const arcLen = midR * angleSpan
              const showLabel = radialThickness >= 28 && arcLen >= 22
              let deg = (midAngle * 180) / Math.PI - 90
              if (deg > 90) deg -= 180
              const lx = midR * Math.sin(midAngle)
              const ly = -midR * Math.cos(midAngle)
              const maxChars = Math.max(3, Math.floor((radialThickness - 10) / 6.5))
              const displayName =
                nd.src.name.length > maxChars
                  ? `${nd.src.name.slice(0, maxChars - 1)}…`
                  : nd.src.name

              return (
                <g key={nd.pathLabel}>
                  <path
                    d={d}
                    fill={fill}
                    opacity={isDimmed ? 0.5 : 1}
                    stroke={isSelected ? 'var(--aurora-text)' : 'var(--aurora-panel)'}
                    strokeWidth={isSelected ? 2 : 0.75}
                    tabIndex={0}
                    role='button'
                    aria-label={tip}
                    className='cursor-pointer transition-opacity focus-visible:outline-none'
                    onMouseEnter={() => setActivePath(nd.pathLabel)}
                    onMouseLeave={() => setActivePath(null)}
                    onFocus={() => setActivePath(nd.pathLabel)}
                    onBlur={() => setActivePath(null)}
                  >
                    <title>{tip}</title>
                  </path>
                  {showLabel ? (
                    <text
                      x={lx}
                      y={ly}
                      fill={ink}
                      fontSize='11'
                      fontWeight='600'
                      textAnchor='middle'
                      dominantBaseline='central'
                      transform={`rotate(${deg.toFixed(1)} ${lx.toFixed(1)} ${ly.toFixed(1)})`}
                      className='pointer-events-none select-none'
                    >
                      {displayName}
                    </text>
                  ) : null}
                </g>
              )
            })}
          </svg>

          <div className='pointer-events-none absolute inset-0 flex items-center justify-center'>
            <div className='max-w-[36%] px-2 text-center'>
              <div className='truncate font-bold text-[14px] text-[var(--aurora-text)]'>
                {formatVal(activeNode ? activeNode.value : total, unit)}
              </div>
              <div className='truncate text-[11px] text-[var(--aurora-text3)]'>
                {activeNode
                  ? `${activeNode.src.name} · ${((activeNode.value / total) * 100).toFixed(1)}%`
                  : 'total'}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div
          role='img'
          aria-label={ariaLabel}
          className='relative w-full overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)]'
          style={{ height: SB_IH }}
        >
          {visibleNodes.map((nd) => {
            const base = PALETTE[nd.src.topc % PALETTE.length]
            const fill = shadeFill(base, nd.depth)
            const ink = contrastInk(fill)
            const rootY1 = nodes[0]?.y1 ?? 0
            const leftPct = ((nd.y0 - rootY1) / SB_IW) * 100
            const topPct = (nd.x0 / SB_IH) * 100
            const widthPct = ((nd.y1 - nd.y0) / SB_IW) * 100
            const heightPct = ((nd.x1 - nd.x0) / SB_IH) * 100
            const pxH = nd.x1 - nd.x0
            const pct = ((nd.value / total) * 100).toFixed(1)
            const tip = `${nd.pathLabel}: ${formatVal(nd.value, unit)} (${pct}%)`
            const isSelected = activePath === nd.pathLabel
            const isDimmed = activePath !== null && !isSelected

            return (
              <button
                key={nd.pathLabel}
                type='button'
                title={tip}
                aria-label={tip}
                onMouseEnter={() => setActivePath(nd.pathLabel)}
                onMouseLeave={() => setActivePath(null)}
                onFocus={() => setActivePath(nd.pathLabel)}
                onBlur={() => setActivePath(null)}
                className='absolute cursor-pointer overflow-hidden text-ellipsis whitespace-nowrap rounded-[3px] border border-transparent px-1.5 text-left font-semibold text-[11px] transition-opacity focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                style={{
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                  width: `${widthPct}%`,
                  height: `${heightPct}%`,
                  background: fill,
                  backgroundClip: 'padding-box',
                  color: ink,
                  opacity: isDimmed ? 0.5 : 1,
                }}
              >
                {pxH >= 18 ? nd.src.name : null}
              </button>
            )
          })}
        </div>
      )}

      <div className='flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-2 text-[12px]'>
        {activeNode ? (
          <>
            <span className='truncate font-semibold text-[var(--aurora-text)]'>
              {activeNode.pathLabel}
            </span>
            <span className='shrink-0 font-mono text-[var(--aurora-text2)]'>
              {formatVal(activeNode.value, unit)} ({((activeNode.value / total) * 100).toFixed(1)}%)
            </span>
          </>
        ) : (
          <>
            <span className='text-[var(--aurora-text3)]'>
              {layout === 'icicle'
                ? 'Height shows share of total; each column right is one level deeper.'
                : 'Angle shows share of total; each ring out is one level deeper.'}
            </span>
            <span className='shrink-0 font-mono font-semibold text-[var(--aurora-text)]'>
              Total: {formatVal(total, unit)}
            </span>
          </>
        )}
      </div>

      {notes.length > 0 ? (
        <p className='text-[11px] text-[var(--aurora-text3)]'>{notes.join(' ')}</p>
      ) : null}

      <table className='sr-only'>
        <thead>
          <tr>
            <th>Item</th>
            <th>Path</th>
            <th>Value</th>
            <th>Share of total</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, idx) => (
            <tr key={idx}>
              <td>{item.name}</td>
              <td>{item.chain.join(' / ') || 'Top level'}</td>
              <td>{formatVal(item.value, unit)}</td>
              <td>{((item.value / total) * 100).toFixed(1)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </AtomCard>
  )
}
