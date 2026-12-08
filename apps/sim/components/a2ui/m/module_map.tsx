'use client'

import { useState } from 'react'
import { ArrowRight, BookOpen, Check, Clock, Lock, X } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  bool,
  clamp,
  EmptyNote,
  itemsOf,
  list,
  num,
  Pill,
  pick,
  safeUrl,
  text,
} from '../shared'
import { AtomBlocks, hasBlocks } from '../shared/blocks'
import { AtomIcon } from '../shared/icon'

const GRID_COLS: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
}

export default function ModuleMap({ props, emit }: AtomProps<'module_map'>) {
  const title = text(props.title, 'Course Modules')
  const modules = itemsOf(props, 'modules', 'items')
  const cols = clamp(Math.round(num(props.columns, 3)), 1, 4)
  const gridClass = GRID_COLS[cols] ?? GRID_COLS[3]

  const [completed, setCompleted] = useState<Set<string>>(() => {
    const initial = new Set<string>()
    modules.forEach((m, i) => {
      if (bool(m.completed, false)) {
        initial.add(text(m.id, `mod-${i}`))
      }
    })
    return initial
  })
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  if (!modules.length) {
    return (
      <AtomCard title={title}>
        <EmptyNote>No course modules available.</EmptyNote>
      </AtomCard>
    )
  }

  const toggleComplete = (id: string) => {
    setCompleted((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    emit('change')
  }

  const activeModule = activeIndex !== null ? modules[activeIndex] : null
  const activeId =
    activeModule && activeIndex !== null ? text(activeModule.id, `mod-${activeIndex}`) : ''

  return (
    <AtomCard
      eyebrow={
        <span className='inline-flex items-center gap-1.5'>
          <BookOpen className='size-3.5' />
          Curriculum
        </span>
      }
      title={title}
      actions={
        <Pill tone={completed.size === modules.length ? 'success' : 'neutral'}>
          {completed.size} / {modules.length} done
        </Pill>
      }
      bodyClassName='flex flex-col gap-4'
    >
      <div className={`grid ${gridClass} gap-3`}>
        {modules.map((m, index) => {
          const id = text(m.id, `mod-${index}`)
          const modTitle = pick(m, 'title', 'name', 'label') || `Module ${index + 1}`
          const description = text(m.description)
          const icon = text(m.icon, 'book-open')
          const duration = text(m.duration)
          const lessons = text(m.lessons)
          const required = list(m.required)
            .map((r) => text(r))
            .filter(Boolean)
          const url = safeUrl(m.url)
          const hasPage = hasBlocks(m.page)

          const isDone = completed.has(id)
          const isLocked = required.length > 0 && required.some((reqId) => !completed.has(reqId))
          const isSelected = activeIndex === index

          const cardBody = (
            <div
              className={`relative flex h-full min-h-[144px] flex-col gap-2.5 rounded-xl border p-4 text-left transition-all ${
                isDone
                  ? 'border-[var(--aurora-done)]/35 bg-[var(--aurora-done-bg)]'
                  : isLocked
                    ? 'cursor-not-allowed border-[var(--aurora-line)] bg-[var(--aurora-glass2)] opacity-55'
                    : isSelected
                      ? 'border-[var(--aurora-accent)] bg-[var(--aurora-selected)]'
                      : 'border-[var(--aurora-line)] bg-[var(--aurora-glass2)] hover:border-[var(--aurora-accent)]/50 hover:bg-[var(--aurora-selected)]/40'
              }`}
            >
              <div className='flex items-center justify-between gap-2'>
                <span className='font-bold text-[10px] text-[var(--aurora-text3)] uppercase tracking-[0.1em]'>
                  Module {index + 1}
                </span>
                {isDone ? (
                  <Pill tone='success'>
                    <Check className='size-3' /> Done
                  </Pill>
                ) : isLocked ? (
                  <Pill tone='neutral'>
                    <Lock className='size-3' /> Locked
                  </Pill>
                ) : (
                  <Pill tone='accent'>
                    Start <ArrowRight className='size-3' />
                  </Pill>
                )}
              </div>

              <div className='flex items-center gap-2.5'>
                <span className='inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--aurora-inset)] text-[var(--aurora-accent)]'>
                  <AtomIcon name={icon} size={18} />
                </span>
                <div className='min-w-0 font-semibold text-[14px] text-[var(--aurora-text)] leading-snug'>
                  {modTitle}
                </div>
              </div>

              {description ? (
                <p className='line-clamp-3 text-[12px] text-[var(--aurora-text2)] leading-relaxed'>
                  {description}
                </p>
              ) : null}

              <div className='mt-auto flex flex-wrap items-center gap-3 pt-1 text-[11px] text-[var(--aurora-text3)]'>
                {duration ? (
                  <span className='inline-flex items-center gap-1'>
                    <Clock className='size-3' /> {duration}
                  </span>
                ) : null}
                {lessons ? <span>{lessons} lessons</span> : null}
              </div>
            </div>
          )

          if (!isLocked && url && url !== '#' && !hasPage) {
            const external = /^https:/i.test(url)
            return (
              <a
                key={id}
                href={url}
                onClick={() => emit('press')}
                className='block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                {cardBody}
              </a>
            )
          }

          return (
            <button
              key={id}
              type='button'
              disabled={isLocked}
              onClick={() => {
                if (isLocked) return
                emit('press')
                if (hasPage) {
                  setActiveIndex((prev) => (prev === index ? null : index))
                } else {
                  toggleComplete(id)
                }
              }}
              className='block h-full w-full cursor-pointer rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)] disabled:cursor-not-allowed'
            >
              {cardBody}
            </button>
          )
        })}
      </div>

      {activeModule && hasBlocks(activeModule.page) ? (
        <div className='rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-panel)] p-4'>
          <div className='mb-3 flex items-center justify-between gap-3 border-[var(--aurora-line)] border-b pb-2.5'>
            <div className='font-semibold text-[14px] text-[var(--aurora-text)]'>
              {pick(activeModule, 'title', 'name', 'label')}
            </div>
            <div className='flex items-center gap-2'>
              <button
                type='button'
                onClick={() => toggleComplete(activeId)}
                className='cursor-pointer rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-2.5 py-1 font-medium text-[12px] text-[var(--aurora-text)] hover:border-[var(--aurora-accent)]'
              >
                {completed.has(activeId) ? 'Completed ✓' : 'Mark complete'}
              </button>
              <button
                type='button'
                aria-label='Close module preview'
                onClick={() => setActiveIndex(null)}
                className='inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-[var(--aurora-text3)] hover:bg-[var(--aurora-glass2)] hover:text-[var(--aurora-text)]'
              >
                <X className='size-4' />
              </button>
            </div>
          </div>
          <div className='flex flex-col gap-3'>
            <AtomBlocks blocks={activeModule.page} />
          </div>
        </div>
      ) : null}
    </AtomCard>
  )
}
