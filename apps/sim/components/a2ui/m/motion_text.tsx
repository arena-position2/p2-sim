'use client'

import type { CSSProperties, ReactNode } from 'react'
import { AtomCard, type AtomProps, bool, clamp, color, list, num, text } from '../shared'
import { MotionControls, motionFontFamily, useMotionClock, useMotionProgress } from './_m2-motion'

const WEIGHT_MAP: Record<string, number> = {
  regular: 400,
  bold: 700,
  black: 900,
}

const ALIGN_MAP: Record<string, 'left' | 'center' | 'right'> = {
  start: 'left',
  left: 'left',
  middle: 'center',
  center: 'center',
  end: 'right',
  right: 'right',
}

const REVEALS = new Set([
  'mask',
  'rise',
  'drop',
  'fade',
  'blur',
  'bar',
  'flap',
  'reel',
  'pop',
  'decode',
  'bloom',
])
const NOISE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#@%&*'
const FLAP_CHARS = 'AEIOURSTLN0123456789'

interface CharToken {
  ch: string
  accent: boolean
}

function parseChars(line: string): CharToken[] {
  const out: CharToken[] = []
  let acc = false
  for (let i = 0; i < line.length; i += 1) {
    if (line[i] === '*') {
      if (line[i + 1] === '*') {
        out.push({ ch: '*', accent: acc })
        i += 1
      } else {
        acc = !acc
      }
    } else {
      out.push({ ch: line[i], accent: acc })
    }
  }
  return out
}

function splitWords(chars: CharToken[]): CharToken[][] {
  const words: CharToken[][] = []
  let cur: CharToken[] = []
  for (const c of chars) {
    if (c.ch === ' ') {
      if (cur.length) {
        words.push(cur)
        cur = []
      }
    } else {
      cur.push(c)
    }
  }
  if (cur.length) words.push(cur)
  return words
}

function seededNoise(seed: number, idx: number): number {
  const x = Math.sin(seed * 127.1 + idx * 311.7) * 43758.5453
  return x - Math.floor(x)
}

export default function MotionText({ props }: AtomProps<'motion_text'>) {
  const clock = useMotionClock()
  const local = useMotionProgress({ durationMs: 2200, autoplay: false })

  const p = clamp(clock ? clock.progress : local.progress, 0, 1)
  const s = clamp(clock ? clock.step : local.progress, 0, 1)

  const rawLines = text(props.text).split('\n')
  const lines: string[] = []
  let totalChars = 0
  for (const ln0 of rawLines) {
    if (lines.length >= 4) break
    const ln = ln0
      .trim()
      .slice(0, 60)
      .slice(0, Math.max(0, 160 - totalChars))
    if (!ln) continue
    totalChars += ln.length
    lines.push(ln)
  }

  const cycleWords = list(props.cycle)
    .map((w) => text(w).trim().slice(0, 40))
    .filter(Boolean)
    .slice(0, 6)

  if (!lines.length && cycleWords.length < 2) {
    lines.push('Text')
  }

  const prismWords = list(props.prism)
    .map((w) => text(w).trim().slice(0, 14))
    .filter(Boolean)
    .slice(0, 4)

  const size = clamp(Math.round(num(props.size, 64)), 10, 400)
  const weight = WEIGHT_MAP[text(props.weight, 'bold').toLowerCase()] ?? 700
  const fontFamily = motionFontFamily(text(props.font, 'sans'))
  const rawMode = text(props.mode, 'lines').toLowerCase()
  let mode: 'lines' | 'words' | 'chars' | 'block' =
    rawMode === 'words' || rawMode === 'chars' || rawMode === 'block' ? rawMode : 'lines'

  const rawReveal = text(props.reveal, 'rise').toLowerCase()
  const reveal = REVEALS.has(rawReveal) ? rawReveal : 'rise'
  const overlap = clamp(Math.round(num(props.overlap, 3)), 1, 8)
  const tracking = clamp(num(props.tracking, -0.02), -0.1, 0.5)
  const lineHeight = clamp(num(props.line_height, 1.05), 0.8, 2)
  const ink = color(props.color, 'var(--aurora-text)')
  const align = ALIGN_MAP[text(props.align, 'start').toLowerCase()] ?? 'left'
  const uppercase = bool(props.uppercase, false)
  const accent = color(props.accent, 'var(--aurora-accent)')

  const agList = list(props.accent_gradient)
  const agA = agList.length >= 2 ? color(agList[0], '') : ''
  const agB = agList.length >= 2 ? color(agList[1], '') : ''
  const hasAccentGrad = Boolean(agA && agB)

  const accentFont = props.accent_font ? motionFontFamily(text(props.accent_font)) : undefined
  const accentItalic = text(props.accent_style).toLowerCase() === 'italic'

  const glow = clamp(Math.round(num(props.glow, 0)), 0, 40)
  const glowColor = color(props.glow_color, accent)
  const shine = bool(props.shine, false)
  const barColor = color(props.bar, accent)
  const extrude = clamp(Math.round(num(props.extrude, 0)), 0, 30)
  const extrudeColor = color(props.extrude_color, '#0b0b14')
  const extrudeDown = text(props.extrude_dir, 'diagonal').toLowerCase() === 'down'

  const rawDecor = text(props.decor).toLowerCase()
  const decor =
    rawDecor === 'strike' || rawDecor === 'underline' || rawDecor === 'highlight' ? rawDecor : ''
  const decorColor = color(props.decor_color, accent)

  const rawKara = text(props.karaoke).toLowerCase()
  const karaoke = rawKara === 'pill' || rawKara === 'color' ? rawKara : ''

  const splitPx = clamp(Math.round(num(props.split, 0)), 0, 60)
  const splitA = color(props.split_a, '#ff2d6f')
  const splitB = color(props.split_b, '#19d3ff')

  const rawOrder = text(props.order, 'forward').toLowerCase()
  const orderMode =
    rawOrder === 'reverse' || rawOrder === 'centre' || rawOrder === 'random' ? rawOrder : 'forward'
  const orderSeed = clamp(Math.round(num(props.order_seed, 3)), 0, 999)

  const wavePx = clamp(Math.round(num(props.wave, 0)), 0, 40)
  const startScale = clamp(num(props.start_scale, 1), 1, 12)
  const caret = bool(props.caret, false)

  const renderRuns = (chars: CharToken[]): ReactNode => {
    const groups: Array<{ text: string; accent: boolean }> = []
    for (const c of chars) {
      const last = groups[groups.length - 1]
      if (last && last.accent === c.accent) {
        last.text += c.ch
      } else {
        groups.push({ text: c.ch, accent: c.accent })
      }
    }
    return groups.map((g, gi) => {
      if (!g.accent) return <span key={gi}>{g.text}</span>
      const st: CSSProperties = {
        color: hasAccentGrad ? 'transparent' : accent,
        fontFamily: accentFont,
        fontStyle: accentItalic ? 'italic' : undefined,
        ...(hasAccentGrad
          ? {
              backgroundImage: `linear-gradient(90deg, ${agA}, ${agB})`,
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }
          : {}),
      }
      return (
        <span key={gi} style={st}>
          {g.text}
        </span>
      )
    })
  }

  // Build unit list
  type Unit = { chars: CharToken[]; brk?: boolean; sp?: boolean; charSplit?: boolean }
  let units: Unit[] = []
  if (mode === 'block') {
    const joined: CharToken[] = []
    lines.forEach((ln, li) => {
      if (li > 0) joined.push({ ch: ' ', accent: false })
      joined.push(...parseChars(ln))
    })
    units = [{ chars: joined }]
  } else {
    lines.forEach((ln, li) => {
      const chs = parseChars(ln)
      if (mode === 'lines') {
        units.push({ chars: chs })
      } else {
        splitWords(chs).forEach((wd, wi) => {
          units.push({
            chars: wd,
            brk: li > 0 && wi === 0,
            sp: wi > 0,
            charSplit: mode === 'chars',
          })
        })
      }
    })
  }

  let totalUnits = units.reduce((accN, u) => accN + (u.charSplit ? u.chars.length : 1), 0)
  if (totalUnits > 120) {
    const joined: CharToken[] = []
    lines.forEach((ln, li) => {
      if (li > 0) joined.push({ ch: ' ', accent: false })
      joined.push(...parseChars(ln))
    })
    units = [{ chars: joined }]
    totalUnits = 1
    mode = 'block'
  }

  // Order map
  const ordMap = Array.from({ length: totalUnits }, (_, i) => i)
  if (orderMode === 'reverse') {
    for (let i = 0; i < totalUnits; i += 1) ordMap[i] = totalUnits - 1 - i
  } else if (orderMode === 'centre') {
    const mid = (totalUnits - 1) / 2
    const sorted = Array.from({ length: totalUnits }, (_, i) => i).sort(
      (a, b) => Math.abs(a - mid) - Math.abs(b - mid) || a - b
    )
    sorted.forEach((pos, rank) => {
      ordMap[pos] = rank
    })
  } else if (orderMode === 'random') {
    const sorted = Array.from({ length: totalUnits }, (_, i) => i).sort(
      (a, b) => seededNoise(orderSeed, a) - seededNoise(orderSeed, b) || a - b
    )
    sorted.forEach((pos, rank) => {
      ordMap[pos] = rank
    })
  }

  const unitProgress = (idx: number): number => {
    const ord = ordMap[idx] ?? idx
    return clamp((p * (totalUnits + overlap) - ord) / overlap, 0, 1)
  }

  const renderUnit = (
    content: ReactNode,
    idx: number,
    blockish: boolean,
    len: number
  ): ReactNode => {
    const u = unitProgress(idx)
    const display = blockish ? 'block' : 'inline-block'
    let node: ReactNode

    if (reveal === 'bar') {
      node = (
        <span
          style={{
            display,
            width: blockish ? 'fit-content' : undefined,
            padding: '0.04em 0.3em',
            marginBottom: '0.08em',
            background: `linear-gradient(${barColor}, ${barColor}) no-repeat 0 0 / ${(u * 100).toFixed(1)}% 100%`,
          }}
        >
          <span style={{ display: 'inherit', opacity: clamp((u - 0.4) * 2, 0, 1) }}>{content}</span>
        </span>
      )
    } else if (reveal === 'flap') {
      const decoys = [0, 1, 2].map((dk) => FLAP_CHARS[(idx * 7 + dk * 11 + 3) % FLAP_CHARS.length])
      node = (
        <span className='inline-block h-[1em] overflow-hidden align-bottom leading-none'>
          <span className='block' style={{ transform: `translateY(${(-u * 3).toFixed(3)}em)` }}>
            {decoys.map((d, di) => (
              <span key={di} aria-hidden='true' className='block h-[1em]'>
                {d}
              </span>
            ))}
            <span className='block h-[1em]'>{content}</span>
          </span>
        </span>
      )
    } else if (reveal === 'mask') {
      node = (
        <span
          style={{
            display,
            overflow: 'hidden',
            paddingBottom: '0.12em',
            marginBottom: '-0.12em',
            verticalAlign: 'bottom',
          }}
        >
          <span
            style={{ display: 'inherit', transform: `translateY(${((1 - u) * 108).toFixed(2)}%)` }}
          >
            {content}
          </span>
        </span>
      )
    } else if (reveal === 'pop') {
      const sc = 0.2 + 0.8 * u + 0.5 * Math.sin(u * Math.PI)
      node = (
        <span
          style={{ display, opacity: clamp(u * 4, 0, 1), transform: `scale(${sc.toFixed(3)})` }}
        >
          {content}
        </span>
      )
    } else if (reveal === 'decode') {
      const noise = Array.from(
        { length: Math.min(len || 1, 32) },
        (_, zi) =>
          NOISE_CHARS[Math.floor(seededNoise(orderSeed, idx * 61 + zi) * NOISE_CHARS.length)]
      ).join('')
      node = (
        <span style={{ position: 'relative', display }}>
          <span style={{ opacity: clamp(u * 1.6 - 0.3, 0, 1) }}>{content}</span>
          <span
            aria-hidden='true'
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              whiteSpace: 'nowrap',
              opacity: clamp(1.2 - u * 1.6, 0, 1),
            }}
          >
            {noise}
          </span>
        </span>
      )
    } else if (reveal === 'bloom') {
      const inv = 1 - u
      node = (
        <span
          style={{
            display,
            opacity: clamp(u * 3, 0, 1),
            filter: `brightness(${(1 + inv * 1.6).toFixed(2)}) drop-shadow(0 0 ${(inv * 0.5).toFixed(2)}em currentColor) blur(${(inv * 0.4).toFixed(2)}em)`,
            transform: `scale(${(0.9 + 0.1 * u).toFixed(3)})`,
          }}
        >
          {content}
        </span>
      )
    } else {
      const extra: CSSProperties =
        reveal === 'fade'
          ? {}
          : reveal === 'drop'
            ? { transform: `translateY(${((1 - u) * -0.6).toFixed(3)}em)` }
            : reveal === 'blur'
              ? {
                  filter: `blur(${((1 - u) * 0.25).toFixed(3)}em)`,
                  transform: `translateY(${((1 - u) * 0.15).toFixed(3)}em)`,
                }
              : { transform: `translateY(${((1 - u) * 0.6).toFixed(3)}em)` }
      node = <span style={{ display, opacity: u, ...extra }}>{content}</span>
    }

    if (karaoke) {
      const k = clamp(1.5 - Math.abs(s * totalUnits - (idx + 0.5)) * 3, 0, 1)
      node = (
        <span
          style={{
            display: 'inline-block',
            padding: '0.04em 0.24em',
            borderRadius: '0.3em',
            color: `color-mix(in srgb, ${ink} ${((1 - k) * 100).toFixed(1)}%, ${karaoke === 'pill' ? '#0b0712' : accent})`,
            background:
              karaoke === 'pill'
                ? `color-mix(in srgb, ${accent} ${(k * 100).toFixed(1)}%, transparent)`
                : undefined,
          }}
        >
          {node}
        </span>
      )
    }

    if (decor) {
      const dv = clamp((s * (totalUnits + overlap) - idx) / overlap, 0, 1)
      const barStyle: CSSProperties =
        decor === 'strike'
          ? {
              left: '-2%',
              top: '54%',
              height: '0.09em',
              width: `${(104 * dv).toFixed(1)}%`,
              background: decorColor,
            }
          : decor === 'underline'
            ? {
                left: 0,
                bottom: '-0.08em',
                height: '0.1em',
                width: `${(100 * dv).toFixed(1)}%`,
                background: decorColor,
              }
            : {
                left: '-0.15em',
                top: '12%',
                height: '78%',
                width: `calc((100% + 0.3em) * ${dv.toFixed(3)})`,
                background: `color-mix(in srgb, ${decorColor} 38%, transparent)`,
                zIndex: -1,
              }
      node = (
        <span
          style={{
            position: 'relative',
            isolation: 'isolate',
            display: blockish ? 'block' : 'inline-block',
            width: blockish ? 'fit-content' : undefined,
          }}
        >
          {node}
          <span aria-hidden='true' style={{ position: 'absolute', ...barStyle }} />
        </span>
      )
    }

    if (wavePx > 0) {
      const dy = wavePx * Math.sin(s * Math.PI) * Math.sin(s * 12.566 - idx * 0.8)
      node = <span style={{ display, transform: `translateY(${dy.toFixed(2)}px)` }}>{node}</span>
    }

    if (caret && !blockish) {
      const ca = clamp(u * 20, 0, 1)
      const cb = idx + 1 < totalUnits ? clamp(unitProgress(idx + 1) * 20, 0, 1) : 0
      const co = idx + 1 < totalUnits ? ca * (1 - cb) : ca
      node = (
        <>
          {node}
          <span
            aria-hidden='true'
            style={{
              display: 'inline-block',
              width: '0.08em',
              height: '0.9em',
              background: 'currentColor',
              marginLeft: '0.05em',
              verticalAlign: '-0.1em',
              opacity: co,
            }}
          />
        </>
      )
    }

    return node
  }

  let unitCursor = 0
  const nextIdx = () => {
    const cur = unitCursor
    unitCursor += 1
    return cur
  }

  // Text shadow (extrude + chromatic split)
  const shadows: string[] = []
  for (let si = 1; si <= extrude; si += 1) {
    shadows.push(`${extrudeDown ? '0' : `${si}px`} ${si}px 0 ${extrudeColor}`)
  }
  if (splitPx > 0) {
    const sd = s * splitPx
    shadows.push(`${(-sd).toFixed(2)}px 0 ${splitA}`, `${sd.toFixed(2)}px 0 ${splitB}`)
  }

  const plainSr = lines
    .map((ln) =>
      parseChars(ln)
        .map((c) => c.ch)
        .join('')
    )
    .join(' ')

  const outerStyle: CSSProperties = {
    fontFamily,
    fontSize: `clamp(18px, 6vw, ${size}px)`,
    fontWeight: weight,
    lineHeight,
    letterSpacing: `${tracking}em`,
    color: ink,
    textAlign: align,
    textTransform: uppercase ? 'uppercase' : undefined,
    textShadow: shadows.length ? shadows.join(', ') : undefined,
    position: shine ? 'relative' : undefined,
    overflow: startScale > 1 ? 'hidden' : undefined,
    filter: glow
      ? `drop-shadow(0 0 ${(glow / 3).toFixed(1)}px color-mix(in srgb, ${glowColor} 85%, transparent)) drop-shadow(0 0 ${glow}px color-mix(in srgb, ${glowColor} 55%, transparent))`
      : undefined,
  }

  const scaleFactor = startScale > 1 ? 1 + (startScale - 1) * (1 - clamp(p * 1.3, 0, 1)) : 1

  const renderedBody: ReactNode =
    reveal === 'reel' && lines.length > 0 ? (
      <span
        className='relative block'
        style={{ height: `${lineHeight}em`, opacity: clamp(p * 4, 0, 1) }}
      >
        {lines.map((ln, ri) => {
          const rd = ri - s * (lines.length - 1)
          const absD = Math.abs(rd)
          return (
            <span
              key={ri}
              className='absolute top-0 left-0 w-full whitespace-nowrap'
              style={{
                transformOrigin:
                  align === 'right' ? '100% 50%' : align === 'center' ? '50% 50%' : '0 50%',
                transform: `translateY(${(rd * lineHeight).toFixed(3)}em) scale(${(1 - absD * 0.07).toFixed(3)})`,
                opacity: clamp(1 - absD * 0.66, 0, 1),
                filter: `blur(${(absD * 0.045).toFixed(3)}em)`,
              }}
            >
              {renderRuns(parseChars(ln))}
            </span>
          )
        })}
      </span>
    ) : (
      units.map((u, ui) => {
        if (mode === 'block' || mode === 'lines') {
          const i = nextIdx()
          return <span key={ui}>{renderUnit(renderRuns(u.chars), i, true, u.chars.length)}</span>
        }
        return (
          <span key={ui}>
            {u.brk ? <br /> : null}
            {u.sp ? ' ' : null}
            {u.charSplit ? (
              <span className='inline-block whitespace-nowrap'>
                {u.chars.map((ch, ci) => {
                  const i = nextIdx()
                  return <span key={ci}>{renderUnit(renderRuns([ch]), i, false, 1)}</span>
                })}
              </span>
            ) : (
              renderUnit(renderRuns(u.chars), nextIdx(), false, u.chars.length)
            )}
          </span>
        )
      })
    )

  const prismNode =
    prismWords.length >= 2 ? (
      <span
        className='relative ml-[0.3em] inline-block h-[1em] align-bottom leading-none'
        style={{
          width: `${clamp(Math.max(...prismWords.map((w) => w.length)) * 0.62, 1, 12).toFixed(2)}em`,
          perspective: '12em',
          color: accent,
          opacity: clamp(p * 6, 0, 1),
        }}
      >
        <span className='sr-only'>{prismWords.join(', ')}</span>
        <span
          aria-hidden='true'
          className='absolute inset-0'
          style={{
            transformStyle: 'preserve-3d',
            transform: `translateZ(-${prismWords.length === 3 ? '0.289' : '0.5'}em) rotateX(${(-s * 360).toFixed(1)}deg)`,
          }}
        >
          {(prismWords.length === 2
            ? [prismWords[0], prismWords[1], prismWords[0], prismWords[1]]
            : prismWords
          ).map((pw, pj, arr) => (
            <span
              key={pj}
              className='absolute top-0 left-0 h-[1em] w-full leading-none'
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: `rotateX(${Math.round((360 * pj) / arr.length)}deg) translateZ(${arr.length === 3 ? '0.289' : '0.5'}em)`,
              }}
            >
              {pw}
            </span>
          ))}
        </span>
      </span>
    ) : null

  const cycleNode =
    cycleWords.length >= 2 ? (
      <span
        className='inline-grid align-bottom'
        style={{
          marginLeft: lines.length ? '0.3em' : undefined,
          color: accent,
          opacity: clamp(p * 6, 0, 1),
        }}
      >
        <span className='sr-only'>{cycleWords.join(', ')}</span>
        {cycleWords.map((cw, ci) => {
          const cv = clamp(1.5 - Math.abs(s * (cycleWords.length - 1) - ci) * 3, 0, 1)
          return (
            <span
              key={ci}
              aria-hidden='true'
              className='col-start-1 row-start-1 whitespace-nowrap'
              style={{
                opacity: cv,
                filter: `blur(${((1 - cv) * 0.22).toFixed(3)}em)`,
                transform: `translateY(${((ci - s * (cycleWords.length - 1)) * 0.3).toFixed(3)}em)`,
              }}
            >
              {cw}
            </span>
          )
        })}
      </span>
    ) : null

  const kinetic = (
    <div data-a2ui-motion className='w-full min-w-0' style={outerStyle}>
      <span className='sr-only'>{plainSr}</span>
      <span
        aria-hidden='true'
        className='block'
        style={
          startScale > 1
            ? { transform: `scale(${scaleFactor.toFixed(3)})`, transformOrigin: '50% 50%' }
            : undefined
        }
      >
        {renderedBody}
        {prismNode}
        {cycleNode}
      </span>
      {shine ? (
        <span
          aria-hidden='true'
          className='pointer-events-none absolute top-0 left-0 block w-full text-transparent'
          style={{
            backgroundImage: `linear-gradient(100deg, transparent ${(s * 170 - 60).toFixed(1)}%, rgba(255,255,255,0.95) ${(s * 170 - 32).toFixed(1)}%, transparent ${(s * 170 - 4).toFixed(1)}%)`,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            opacity: clamp((p - 0.6) * 4, 0, 1),
          }}
        >
          {lines.map((ln, i) => (
            <span key={i} className='block'>
              {parseChars(ln)
                .map((c) => c.ch)
                .join('')}
            </span>
          ))}
        </span>
      ) : null}
    </div>
  )

  if (clock?.controlled) {
    return kinetic
  }

  return (
    <AtomCard bodyClassName='flex flex-col gap-3'>
      <div className='py-1'>{kinetic}</div>
      <MotionControls
        progress={local.progress}
        playing={local.playing}
        onPlay={local.play}
        onPause={local.pause}
        onSeek={local.seek}
        onReset={local.reset}
        label='Kinetic text animation progress'
      />
    </AtomCard>
  )
}
