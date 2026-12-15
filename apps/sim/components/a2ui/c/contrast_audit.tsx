'use client'

import { AtomCard, type AtomProps, bool, isRec, list, Pill, text } from '../shared'

type Rgb = [number, number, number]

function parseHex(value: unknown): string | null {
  const raw = text(value).trim()
  if (/^#[0-9a-f]{6}$/i.test(raw)) return raw.toLowerCase()
  if (/^#[0-9a-f]{3}$/i.test(raw)) {
    const [, r, g, b] = raw
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase()
  }
  return null
}

function hexToRgb(hex: string): Rgb {
  return [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ]
}

function rgbToHex([r, g, b]: Rgb): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0')
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

function relLuminance([r, g, b]: Rgb): number {
  const lin = (c: number) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}

function contrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relLuminance(hexToRgb(fgHex))
  const l2 = relLuminance(hexToRgb(bgHex))
  const hi = Math.max(l1, l2)
  const lo = Math.min(l1, l2)
  return (hi + 0.05) / (lo + 0.05)
}

function mixRgb(a: Rgb, b: Rgb, t: number): Rgb {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
}

function findNearestPass(fgHex: string, bgHex: string): string | null {
  const fg = hexToRgb(fgHex)
  const black: Rgb = [0, 0, 0]
  const white: Rgb = [255, 255, 255]
  const targets: Rgb[] =
    contrastRatio('#000000', bgHex) >= contrastRatio('#ffffff', bgHex)
      ? [black, white]
      : [white, black]

  for (const target of targets) {
    for (let step = 1; step <= 20; step++) {
      const candidate = rgbToHex(mixRgb(fg, target, step * 0.05))
      if (contrastRatio(candidate, bgHex) >= 4.5) return candidate
    }
  }
  return null
}

type AuditPair = { fg: string; bg: string; label: string }

export default function ContrastAudit({ props }: AtomProps<'contrast_audit'>) {
  const showFix = bool(props.show_fix, true)
  const rawList = Array.isArray(props.pairs)
    ? list(props.pairs)
    : [{ fg: props.fg, bg: props.bg, label: props.label }]

  const pairs: AuditPair[] = []
  for (const entry of rawList) {
    if (pairs.length >= 12) break
    if (!isRec(entry)) continue
    const fg = parseHex(entry.fg)
    const bg = parseHex(entry.bg)
    if (!fg || !bg) continue
    pairs.push({ fg, bg, label: text(entry.label).slice(0, 40) })
  }

  if (!pairs.length) {
    pairs.push({ fg: '#767676', bg: '#ffffff', label: 'Example' })
  }

  const results = pairs.map((pair) => {
    const ratio = contrastRatio(pair.fg, pair.bg)
    const aa = ratio >= 4.5
    const aaLarge = ratio >= 3.0
    const aaa = ratio >= 7.0
    const fix = !aa && showFix ? findNearestPass(pair.fg, pair.bg) : null
    const fixRatio = fix ? contrastRatio(fix, pair.bg) : null
    return { ...pair, ratio, aa, aaLarge, aaa, fix, fixRatio }
  })

  const passCount = results.filter((r) => r.aa).length

  return (
    <AtomCard
      eyebrow='Contrast audit · WCAG 2.1'
      actions={
        <Pill tone={passCount === results.length ? 'success' : 'warning'}>
          {passCount} of {results.length} pass AA
        </Pill>
      }
      bodyClassName='flex flex-col divide-y divide-[var(--aurora-line)]'
    >
      {results.map((row, idx) => (
        <div
          key={idx}
          className='grid grid-cols-1 items-center gap-3 py-3 first:pt-0 last:pb-0 sm:grid-cols-[120px_minmax(0,1fr)_auto]'
        >
          <div
            className='flex items-baseline gap-1 rounded-lg border border-[var(--aurora-line2)] px-3 py-2.5 leading-none'
            style={{ background: row.bg, color: row.fg }}
          >
            <span className='font-bold text-[18px]'>Aa</span>
            <span className='text-[12px]'>Text</span>
          </div>

          <div className='flex min-w-0 flex-col gap-1.5'>
            <div className='flex flex-wrap items-baseline gap-x-2 text-[13px]'>
              {row.label ? (
                <span className='font-semibold text-[var(--aurora-text)]'>{row.label}</span>
              ) : null}
              <span className='font-mono text-[12px] text-[var(--aurora-text3)]'>
                {row.fg} on {row.bg}
              </span>
            </div>

            <div className='flex flex-wrap gap-1.5'>
              <Pill tone={row.aa ? 'success' : 'error'}>AA {row.aa ? 'pass' : 'fail'}</Pill>
              <Pill tone={row.aaLarge ? 'success' : 'error'}>
                AA large {row.aaLarge ? 'pass' : 'fail'}
              </Pill>
              <Pill tone={row.aaa ? 'success' : 'error'}>AAA {row.aaa ? 'pass' : 'fail'}</Pill>
            </div>

            {row.fix && row.fixRatio !== null ? (
              <div className='flex items-center gap-1.5 text-[12px] text-[var(--aurora-text3)]'>
                <span>Nearest AA pass:</span>
                <span
                  aria-hidden
                  className='inline-block size-3 rounded-sm border border-[var(--aurora-line2)]'
                  style={{ background: row.fix }}
                />
                <span className='font-medium font-mono text-[var(--aurora-text)]'>{row.fix}</span>
                <span className='font-mono'>({row.fixRatio.toFixed(2)}:1)</span>
              </div>
            ) : null}
          </div>

          <div
            className={
              row.aa
                ? 'font-bold font-mono text-[18px] text-[var(--aurora-text)] sm:text-right'
                : 'font-bold font-mono text-[18px] text-[var(--aurora-bad-text)] sm:text-right'
            }
          >
            {row.ratio.toFixed(2)}:1
          </div>
        </div>
      ))}
    </AtomCard>
  )
}
