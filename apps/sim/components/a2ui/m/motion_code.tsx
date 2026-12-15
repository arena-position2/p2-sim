'use client'

import { Fragment } from 'react'
import { AtomCard, type AtomProps, clamp, color, list, num, text } from '../shared'
import { MotionControls, useMotionClock, useMotionProgress } from './_m2-motion'

const KEYWORD_RE =
  /\b(const|let|var|function|return|export|default|import|from|await|async|if|else|for|new)\b/g

function renderCodeLine(visibleText: string, accent: string) {
  if (/^[ \t]*\/\//.test(visibleText)) {
    return <span className='text-[var(--aurora-text3)]'>{visibleText}</span>
  }
  const parts: Array<{ text: string; isKw: boolean }> = []
  let lastIndex = 0
  let match: RegExpExecArray | null
  KEYWORD_RE.lastIndex = 0
  while ((match = KEYWORD_RE.exec(visibleText)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ text: visibleText.slice(lastIndex, match.index), isKw: false })
    }
    parts.push({ text: match[0], isKw: true })
    lastIndex = match.index + match[0].length
  }
  if (lastIndex < visibleText.length) {
    parts.push({ text: visibleText.slice(lastIndex), isKw: false })
  }
  return parts.map((part, idx) =>
    part.isKw ? (
      <span key={idx} style={{ color: accent }}>
        {part.text}
      </span>
    ) : (
      <Fragment key={idx}>{part.text}</Fragment>
    )
  )
}

export default function MotionCode({ props }: AtomProps<'motion_code'>) {
  const clock = useMotionClock()
  const local = useMotionProgress({ durationMs: 2600, autoplay: false })
  const p = clock ? clock.progress : local.progress

  const rawLines = list(props.lines)
    .slice(0, 14)
    .map((ln) =>
      typeof ln === 'string' ? ln.replace(/[ \t\r\n]+$/, '').slice(0, 72) : text(ln).slice(0, 72)
    )
  const lines = rawLines.length ? rawLines : ['// code']
  const file = text(props.file).slice(0, 32)
  const size = clamp(Math.round(num(props.size, 14)), 10, 36)
  const acc = color(props.accent, 'var(--aurora-accent)')

  const starts: number[] = []
  let total = 0
  for (const ln of lines) {
    starts.push(total)
    total += ln.length
  }
  const totalChars = Math.max(1, total)
  const typedTotal = p * totalChars

  const codeWindow = (
    <div
      data-a2ui-motion
      className='w-full min-w-0 overflow-x-auto rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] px-4 py-3.5 font-mono text-[var(--aurora-text)]'
      style={{ fontSize: `${size}px` }}
    >
      <div aria-hidden className='mb-3 flex items-center gap-1.5'>
        <span className='size-2.5 rounded-full bg-[var(--aurora-line2)]' />
        <span className='size-2.5 rounded-full bg-[var(--aurora-line2)]' />
        <span className='size-2.5 rounded-full bg-[var(--aurora-line2)]' />
        {file ? (
          <span className='ml-2 text-[0.75em] text-[var(--aurora-text3)]'>{file}</span>
        ) : null}
      </div>
      <span className='sr-only'>{lines.join(' ')}</span>
      <div aria-hidden className='flex flex-col'>
        {lines.map((ln, i) => {
          const revealed = Math.round(clamp(typedTotal - starts[i], 0, ln.length))
          const isTypingLine = typedTotal > starts[i] && typedTotal < starts[i] + ln.length
          return (
            <div key={i} className='flex min-h-[1.6em] items-center whitespace-pre'>
              <span>{renderCodeLine(ln.slice(0, revealed), acc)}</span>
              {isTypingLine ? (
                <span
                  className='inline-block h-[1.15em] w-[0.6ch] shrink-0'
                  style={{ background: acc }}
                />
              ) : null}
            </div>
          )
        })}
      </div>
    </div>
  )

  if (clock?.controlled) {
    return codeWindow
  }

  return (
    <AtomCard bodyClassName='flex flex-col gap-3'>
      {codeWindow}
      <MotionControls
        progress={local.progress}
        playing={local.playing}
        onPlay={local.play}
        onPause={local.pause}
        onSeek={local.seek}
        onReset={local.reset}
        label='Code typing animation progress'
      />
    </AtomCard>
  )
}
