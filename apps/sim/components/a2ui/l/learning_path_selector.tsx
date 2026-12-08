'use client'

import { CheckCircle2, Clock, Compass } from 'lucide-react'
import {
  ActionLink,
  AtomCard,
  type AtomProps,
  color,
  EmptyNote,
  pick,
  rec,
  records,
  safeUrl,
  TONE,
  text,
  useAtomValue,
} from '../shared'
import { AtomIcon } from '../shared/icon'

export default function LearningPathSelector({
  props,
  emit,
  bindings,
}: AtomProps<'learning_path_selector'>) {
  const raw = rec(props)
  const title = text(props.title, 'Choose your path')
  const intro = text(props.intro)
  const paths = records(props.paths)

  const [selectedId, setSelectedId] = useAtomValue<string>(text(raw.value), bindings?.value, '')

  if (!paths.length) {
    return (
      <AtomCard title={title} subtitle={intro || undefined}>
        <EmptyNote>No learning paths available.</EmptyNote>
      </AtomCard>
    )
  }

  const normalized = paths.map((item, index) => {
    const label = pick(item, 'label', 'name', 'title') || `Path ${index + 1}`
    const id = text(item.id) || label
    return {
      id,
      label,
      description: pick(item, 'description', 'text', 'summary'),
      icon: text(item.icon),
      accent: color(item.accent, 'var(--aurora-accent)'),
      duration: text(item.duration),
      url: safeUrl(item.url ?? item.href),
    }
  })

  const selectedPath = normalized.find((p) => p.id === selectedId) ?? null

  const choose = (id: string) => {
    setSelectedId(id)
    emit('select')
    emit('change')
  }

  return (
    <AtomCard title={title} subtitle={intro || undefined} bodyClassName='flex flex-col gap-3'>
      <div
        role='radiogroup'
        aria-label={title}
        className={`grid grid-cols-1 gap-3 ${normalized.length >= 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}
      >
        {normalized.map((path) => {
          const isSelected = selectedId === path.id
          return (
            <button
              key={path.id}
              type='button'
              role='radio'
              aria-checked={isSelected}
              onClick={() => choose(path.id)}
              className='group flex cursor-pointer flex-col items-start gap-2.5 rounded-xl border-2 p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
              style={{
                borderColor: isSelected ? path.accent : 'var(--aurora-line)',
                background: isSelected
                  ? `color-mix(in srgb, ${path.accent} 10%, var(--aurora-panel))`
                  : 'var(--aurora-glass2)',
              }}
            >
              <div className='flex w-full items-center justify-between gap-2'>
                <span
                  className='inline-flex size-9 items-center justify-center rounded-xl'
                  style={{
                    background: `color-mix(in srgb, ${path.accent} 16%, transparent)`,
                    color: path.accent,
                  }}
                >
                  {path.icon ? (
                    <AtomIcon name={path.icon} size={20} />
                  ) : (
                    <Compass aria-hidden className='size-5' />
                  )}
                </span>
                {isSelected ? (
                  <CheckCircle2
                    aria-hidden
                    className='size-5 shrink-0'
                    style={{ color: path.accent }}
                  />
                ) : null}
              </div>

              <div className='font-semibold text-[14px] text-[var(--aurora-text)] leading-snug'>
                {path.label}
              </div>

              {path.description ? (
                <p className='text-[12px] text-[var(--aurora-text2)] leading-relaxed'>
                  {path.description}
                </p>
              ) : null}

              {path.duration ? (
                <div className='mt-auto inline-flex items-center gap-1 pt-1 font-medium text-[11px] text-[var(--aurora-text3)]'>
                  <Clock aria-hidden className='size-3' />
                  <span>{path.duration}</span>
                </div>
              ) : null}
            </button>
          )
        })}
      </div>

      {selectedPath ? (
        <div
          role='status'
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-[13px] ${TONE.success.bg} ${TONE.success.border} ${TONE.success.text}`}
        >
          <span className='inline-flex items-center gap-2 font-medium'>
            <CheckCircle2 aria-hidden className='size-4 shrink-0' />
            <span>Path selected: {selectedPath.label}</span>
          </span>
          {selectedPath.url && selectedPath.url !== '#' ? (
            <ActionLink label='Start path' href={selectedPath.url} variant='primary' />
          ) : null}
        </div>
      ) : null}
    </AtomCard>
  )
}
