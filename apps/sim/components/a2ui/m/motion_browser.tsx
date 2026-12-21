'use client'

import { Search } from 'lucide-react'
import { AtomCard, type AtomProps, clamp, color, isRec, list, num, pick, text } from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'
import { MotionControls, useMotionClock, useMotionProgress } from './_m2-motion'

const GRID_COLS: Record<number, string> = {
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
}

export default function MotionBrowser({ props }: AtomProps<'motion_browser'>) {
  const clock = useMotionClock()
  const local = useMotionProgress({ durationMs: 2800, autoplay: false })
  const p = clock ? clock.progress : local.progress
  const s = clock ? clock.step : clamp((p - 0.8) / 0.2, 0, 1)

  const acc = color(props.accent, 'var(--aurora-accent)')
  const query = text(props.query).slice(0, 16)
  const placeholder = text(props.placeholder, 'Search atoms…').slice(0, 24)
  const chips = list(props.chips)
    .slice(0, 6)
    .map((c) => text(c).slice(0, 24))
    .filter(Boolean)
  const cards = list(props.cards).filter(isRec).slice(0, 6)
  const cols = clamp(Math.round(num(props.columns, 3)), 2, 4)
  const pickIdx = cards.length
    ? Math.min(clamp(Math.round(num(props.pick, -1)), -1, 5), cards.length - 1)
    : -1
  const count = text(props.count).slice(0, 16)
  const well = props.well ? color(props.well, '') : ''
  const baseSize = clamp(Math.round(num(props.size, 14)), 11, 22)

  const qProgress = clamp(p * 3.334, 0, 1)
  const typedLen = Math.round(qProgress * query.length)
  const typedQuery = query.slice(0, typedLen)
  const showPlaceholder = !typedQuery && p < 0.04
  const chipsOpacity = clamp(p * 10, 0, 1)
  const countOpacity = clamp((p - 0.3) * 10, 0, 1)
  const cardsPhase = clamp((p - 0.3) * 1.4286, 0, 1)

  const content = (
    <div
      data-a2ui-motion
      className='flex w-full min-w-0 flex-col gap-3'
      style={{ fontSize: `${baseSize}px` }}
    >
      <div
        className='flex items-center gap-2.5 rounded-xl border bg-[var(--aurora-glass2)] px-3.5 py-2.5'
        style={{ borderColor: acc }}
      >
        <Search className='size-4 shrink-0 text-[var(--aurora-text3)]' aria-hidden />
        <div className='min-h-[1.3em] min-w-0 flex-1 truncate font-medium text-[var(--aurora-text)]'>
          {showPlaceholder ? (
            <span className='text-[var(--aurora-text3)]'>{placeholder}</span>
          ) : (
            <span>
              {typedQuery || placeholder}
              {query && typedLen < query.length ? (
                <span
                  className='ml-0.5 inline-block h-[1em] w-[2px] align-middle'
                  style={{ background: acc }}
                />
              ) : null}
            </span>
          )}
        </div>
      </div>

      {chips.length > 0 || count ? (
        <div className='flex flex-wrap items-center gap-1.5' style={{ opacity: chipsOpacity }}>
          {chips.map((chip, i) => (
            <span
              key={i}
              className='rounded-full border px-2.5 py-0.5 font-semibold text-[11px]'
              style={
                i === 0
                  ? {
                      background: `color-mix(in srgb, ${acc} 16%, transparent)`,
                      color: acc,
                      borderColor: 'transparent',
                    }
                  : {
                      borderColor: 'var(--aurora-line)',
                      color: 'var(--aurora-text3)',
                    }
              }
            >
              {chip}
            </span>
          ))}
          {count ? (
            <span
              className='ml-auto font-medium text-[11px] text-[var(--aurora-text3)]'
              style={{ opacity: countOpacity }}
            >
              {count}
            </span>
          ) : null}
        </div>
      ) : null}

      <div className={`grid ${GRID_COLS[cols] ?? GRID_COLS[3]} gap-3`}>
        {cards.map((card, i) => {
          const title = pick(card, 'title', 'name', 'label').slice(0, 28) || 'Atom'
          const body = pick(card, 'text', 'body', 'description').slice(0, 90)
          const badge = text(card.badge).slice(0, 16)
          const source = text(card.source).slice(0, 20)
          const isPicked = i === pickIdx
          const u = clamp((cardsPhase * (cards.length + 2) - i) / 2, 0, 1)
          const liftPx = (1 - u) * 12 - (isPicked ? s * 5 : 0)

          return (
            <div
              key={i}
              className='relative flex min-w-0 flex-col overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)]'
              style={{
                opacity: u,
                transform: `translateY(${liftPx.toFixed(1)}px)`,
              }}
            >
              <div
                aria-hidden
                className='flex h-24 items-center justify-center overflow-hidden border-[var(--aurora-line)] border-b p-2'
                style={{
                  backgroundColor: well || 'var(--aurora-inset)',
                  backgroundImage: 'radial-gradient(var(--aurora-line2) 1px, transparent 1px)',
                  backgroundSize: '12px 12px',
                }}
              >
                {hasBlocks(card.preview) ? (
                  <div className='pointer-events-none w-full scale-90'>
                    <AtomBlocks blocks={card.preview} />
                  </div>
                ) : (
                  <span className='font-mono text-[11px] text-[var(--aurora-text3)]'>{title}</span>
                )}
              </div>

              <div className='flex flex-1 flex-col gap-1.5 p-3'>
                <div className='truncate font-semibold text-[13px] text-[var(--aurora-text)]'>
                  {title}
                </div>
                {body ? (
                  <p className='line-clamp-2 min-h-[2.4em] text-[11px] text-[var(--aurora-text2)] leading-snug'>
                    {body}
                  </p>
                ) : null}
                {badge || source ? (
                  <div className='mt-auto flex items-center justify-between gap-2 pt-1.5'>
                    {badge ? (
                      <span
                        className='truncate rounded-md px-2 py-0.5 font-bold text-[10px]'
                        style={{
                          background: `color-mix(in srgb, ${acc} 16%, transparent)`,
                          color: acc,
                        }}
                      >
                        {badge}
                      </span>
                    ) : (
                      <span />
                    )}
                    {source ? (
                      <span className='truncate rounded-full bg-[var(--aurora-inset)] px-2 py-0.5 font-semibold text-[10px] text-[var(--aurora-text3)]'>
                        {source}
                      </span>
                    ) : null}
                  </div>
                ) : null}
              </div>

              {isPicked ? (
                <span
                  aria-hidden
                  className='pointer-events-none absolute inset-0 rounded-xl border-2'
                  style={{
                    borderColor: acc,
                    boxShadow: `0 10px 28px color-mix(in srgb, ${acc} 28%, transparent)`,
                    opacity: s,
                  }}
                />
              ) : null}
            </div>
          )
        })}
      </div>
    </div>
  )

  if (clock?.controlled) {
    return content
  }

  return (
    <AtomCard bodyClassName='flex flex-col gap-3'>
      {content}
      <MotionControls
        progress={local.progress}
        playing={local.playing}
        onPlay={local.play}
        onPause={local.pause}
        onSeek={local.seek}
        onReset={local.reset}
        label='Catalogue browser animation progress'
      />
    </AtomCard>
  )
}
