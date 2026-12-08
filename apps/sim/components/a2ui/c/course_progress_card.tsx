'use client'

import {
  AtomCard,
  type AtomProps,
  clamp,
  color,
  EmptyNote,
  Meter,
  num,
  pick,
  records,
  text,
} from '../shared'

export default function CourseProgressCard({ props }: AtomProps<'course_progress_card'>) {
  const courseTitle = text(props.course_title ?? props.title, 'Course Progress')
  const rawModules = Array.isArray(props.modules) ? records(props.modules) : []
  const accent = color(props.accent)

  let lessonsTotal = 0
  let lessonsDone = 0
  const parsed = rawModules.map((mod, index) => {
    const total = Math.max(1, Math.round(num(mod.lessons_total ?? mod.total, 1)))
    const done = clamp(Math.round(num(mod.lessons_done ?? mod.done ?? mod.completed, 0)), 0, total)
    lessonsTotal += total
    lessonsDone += done
    return {
      title: pick(mod, 'title', 'name', 'label') || `Module ${index + 1}`,
      total,
      done,
      pct: Math.round((done / total) * 100),
    }
  })

  const overallPct = lessonsTotal > 0 ? Math.round((lessonsDone / lessonsTotal) * 100) : 0
  const ringSize = 48
  const stroke = 4.5
  const r = (ringSize - stroke) / 2
  const circ = 2 * Math.PI * r
  const offset = circ * (1 - overallPct / 100)

  return (
    <AtomCard
      title={courseTitle}
      subtitle={parsed.length ? `${lessonsDone} of ${lessonsTotal} lessons completed` : undefined}
      actions={
        <div
          className='relative flex shrink-0 items-center justify-center'
          style={{ width: ringSize, height: ringSize }}
        >
          <svg
            role='img'
            aria-label={`${overallPct}% complete`}
            width={ringSize}
            height={ringSize}
            className='-rotate-90'
          >
            <circle
              cx={ringSize / 2}
              cy={ringSize / 2}
              r={r}
              fill='none'
              stroke='var(--aurora-track)'
              strokeWidth={stroke}
            />
            <circle
              cx={ringSize / 2}
              cy={ringSize / 2}
              r={r}
              fill='none'
              stroke={accent}
              strokeWidth={stroke}
              strokeLinecap='round'
              strokeDasharray={circ}
              strokeDashoffset={offset}
            />
          </svg>
          <span className='absolute font-bold font-mono text-[11px] text-[var(--aurora-text)] tabular-nums'>
            {overallPct}%
          </span>
        </div>
      }
      bodyClassName='flex flex-col gap-3'
    >
      {parsed.length ? (
        parsed.map((mod, index) => (
          <div key={index} className='flex flex-col gap-1.5'>
            <div className='flex items-baseline justify-between gap-2 text-[13px]'>
              <span className='min-w-0 truncate font-medium text-[var(--aurora-text)]'>
                {mod.title}
              </span>
              <span className='shrink-0 font-mono text-[12px] text-[var(--aurora-text3)] tabular-nums'>
                {mod.done}/{mod.total} · {mod.pct}%
              </span>
            </div>
            <Meter value={mod.pct} color={accent} label={mod.title} />
          </div>
        ))
      ) : (
        <EmptyNote>No course modules listed yet.</EmptyNote>
      )}
    </AtomCard>
  )
}
