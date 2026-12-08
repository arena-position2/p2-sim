'use client'

import { Check, Minus, Users } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  Avatar,
  bool,
  EmptyNote,
  itemsOf,
  num,
  Pill,
  pick,
  rec,
  records,
  text,
} from '../shared'

function formatShortDate(raw: string): string {
  if (!raw) return '—'
  const dt = new Date(raw)
  if (Number.isNaN(dt.getTime())) return raw
  return dt.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })
}

export default function CohortProgressBoard({ props }: AtomProps<'cohort_progress_board'>) {
  const title = text(props.title, 'Cohort Progress')
  const courseId = text(props.course_id)
  const rawModules = records(props.modules)
  const modules = rawModules.map((m, idx) => ({
    id: pick(m, 'id', 'key') || pick(m, 'label', 'name') || `mod${idx + 1}`,
    label: pick(m, 'label', 'title', 'name', 'id') || `Module ${idx + 1}`,
  }))
  const learners = itemsOf(props, 'items', 'learners', 'students')

  if (!learners.length) {
    return (
      <AtomCard title={title} eyebrow={courseId || undefined}>
        <EmptyNote>No enrolled learners yet</EmptyNote>
      </AtomCard>
    )
  }

  const activeCount = learners.filter(
    (learner) => Object.keys(rec(learner.progress)).length > 0
  ).length

  return (
    <AtomCard
      title={title}
      eyebrow={courseId || undefined}
      actions={
        <div className='flex items-center gap-2'>
          <Pill tone='neutral'>
            <Users className='size-3' />
            {learners.length} Enrolled
          </Pill>
          <Pill tone='success' dot>
            {activeCount} Active
          </Pill>
        </div>
      }
    >
      <div className='overflow-x-auto rounded-xl border border-[var(--aurora-line)]'>
        <table className='w-full border-collapse text-left text-[13px]'>
          <thead>
            <tr className='border-[var(--aurora-line)] border-b bg-[var(--aurora-glass2)] font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
              <th className='px-3 py-2.5'>Learner</th>
              {modules.map((mod) => (
                <th key={mod.id} className='whitespace-nowrap px-3 py-2.5 text-center'>
                  {mod.label}
                </th>
              ))}
              <th className='whitespace-nowrap px-3 py-2.5 text-center'>Progress</th>
              <th className='whitespace-nowrap px-3 py-2.5 text-center'>Avg Score</th>
              <th className='whitespace-nowrap px-3 py-2.5 text-right'>Last Active</th>
            </tr>
          </thead>
          <tbody className='divide-y divide-[var(--aurora-line)]'>
            {learners.map((learner, idx) => {
              const email = pick(learner, 'email', 'name', 'label')
              const displayName =
                pick(learner, 'name') ||
                (email.includes('@') ? email.split('@')[0] : email) ||
                `Learner ${idx + 1}`
              const prog = rec(learner.progress)

              const doneCount = modules.filter((mod) =>
                bool(prog[`done:${mod.id}`] ?? prog[mod.id])
              ).length
              const pct = modules.length ? Math.round((doneCount / modules.length) * 100) : null

              const scoreValues = Object.entries(prog)
                .filter(([key]) => key.startsWith('score:'))
                .map(([, v]) => num(v, Number.NaN))
                .filter((v) => Number.isFinite(v))
              const avgScore = scoreValues.length
                ? Math.round(scoreValues.reduce((a, b) => a + b, 0) / scoreValues.length)
                : null

              const lastActive = formatShortDate(pick(learner, 'updated_at', 'last_active'))

              return (
                <tr key={idx} className='transition-colors hover:bg-[var(--aurora-glass2)]'>
                  <td className='px-3 py-2.5'>
                    <div className='flex items-center gap-2.5'>
                      <Avatar name={displayName} src={learner.avatar} size={28} />
                      <div className='min-w-0'>
                        <div className='truncate font-medium text-[var(--aurora-text)]'>
                          {displayName}
                        </div>
                        {email && email !== displayName ? (
                          <div className='truncate text-[11px] text-[var(--aurora-text3)]'>
                            {email}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </td>
                  {modules.map((mod) => {
                    const isDone = bool(prog[`done:${mod.id}`] ?? prog[mod.id])
                    const modScore = prog[`score:${mod.id}`]
                    return (
                      <td key={mod.id} className='px-3 py-2.5 text-center'>
                        {isDone ? (
                          <span
                            aria-label={`${mod.label} completed`}
                            className='inline-flex size-5 items-center justify-center rounded-full bg-[var(--aurora-done-bg)] text-[var(--aurora-done)]'
                          >
                            <Check className='size-3 stroke-[2.5]' />
                          </span>
                        ) : modScore !== undefined ? (
                          <span className='font-mono font-semibold text-[12px] text-[var(--aurora-text2)]'>
                            {text(modScore)}
                          </span>
                        ) : (
                          <Minus
                            aria-label='Not completed'
                            className='mx-auto size-3.5 text-[var(--aurora-text3)] opacity-45'
                          />
                        )}
                      </td>
                    )
                  })}
                  <td className='px-3 py-2.5 text-center font-mono font-semibold text-[12px]'>
                    {pct !== null ? (
                      <span
                        className={
                          pct >= 80 ? 'text-[var(--aurora-done)]' : 'text-[var(--aurora-warn-text)]'
                        }
                      >
                        {pct}%
                      </span>
                    ) : (
                      <span className='text-[var(--aurora-text3)]'>—</span>
                    )}
                  </td>
                  <td className='px-3 py-2.5 text-center font-mono font-semibold text-[12px]'>
                    {avgScore !== null ? (
                      <span
                        className={
                          avgScore >= 70
                            ? 'text-[var(--aurora-done)]'
                            : 'text-[var(--aurora-bad-text)]'
                        }
                      >
                        {avgScore}%
                      </span>
                    ) : (
                      <span className='text-[var(--aurora-text3)]'>—</span>
                    )}
                  </td>
                  <td className='whitespace-nowrap px-3 py-2.5 text-right text-[12px] text-[var(--aurora-text3)]'>
                    {lastActive}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </AtomCard>
  )
}
