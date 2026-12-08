'use client'

import { Table2 } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  color,
  EmptyNote,
  itemsOf,
  list,
  Meter,
  optNum,
  percent,
  pick,
  rec,
  text,
} from '../shared'

const DEFAULT_LEVELS = ['Beginning', 'Developing', 'Proficient', 'Exemplary']

export default function RubricCard({ props }: AtomProps<'rubric_card'>) {
  const raw = rec(props)
  const title = text(props.title, 'Assessment Rubric')
  const accent = color(props.accent)

  const rawLevels = list(props.levels)
    .slice(0, 12)
    .map((entry, index) => text(entry).trim() || `Level ${index + 1}`)
  const levels = rawLevels.length > 0 ? rawLevels : DEFAULT_LEVELS

  const criteria = itemsOf(raw, 'criteria').slice(0, 100)
  const hasDescriptors = criteria.some(
    (c) => Array.isArray(c.descriptors) || Array.isArray(c.descriptions)
  )

  return (
    <AtomCard
      title={
        <span className='inline-flex items-center gap-2'>
          <Table2 aria-hidden className='size-4 text-[var(--aurora-accent)]' />
          <span>{title}</span>
        </span>
      }
    >
      {!criteria.length ? (
        <EmptyNote>No rubric criteria provided.</EmptyNote>
      ) : hasDescriptors ? (
        <div className='overflow-x-auto rounded-xl border border-[var(--aurora-line)]'>
          <table className='w-full min-w-[480px] border-collapse text-left'>
            <thead>
              <tr className='border-[var(--aurora-line)] border-b bg-[var(--aurora-glass2)]'>
                <th
                  scope='col'
                  className='px-3.5 py-2.5 font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.08em]'
                >
                  Criterion
                </th>
                {levels.map((level, index) => {
                  const colColor =
                    index === levels.length - 1
                      ? 'var(--aurora-done)'
                      : index >= levels.length - 2
                        ? accent
                        : 'var(--aurora-text3)'
                  return (
                    <th
                      key={index}
                      scope='col'
                      className='min-w-[110px] px-3.5 py-2.5 text-center font-semibold text-[11px] uppercase tracking-[0.08em]'
                      style={{ color: colColor }}
                    >
                      {level}
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody className='divide-y divide-[var(--aurora-line)]'>
              {criteria.map((row, rowIndex) => {
                const criterion =
                  pick(row, 'criterion', 'name', 'label', 'title') || `Criterion ${rowIndex + 1}`
                const descriptors = list(row.descriptors ?? row.descriptions)
                return (
                  <tr
                    key={rowIndex}
                    className='transition-colors hover:bg-[var(--aurora-glass2)]/60'
                  >
                    <th
                      scope='row'
                      className='px-3.5 py-3 align-top font-semibold text-[13px] text-[var(--aurora-text)]'
                    >
                      {criterion}
                    </th>
                    {levels.map((_, colIndex) => (
                      <td
                        key={colIndex}
                        className='px-3.5 py-3 text-center align-top text-[12px] text-[var(--aurora-text2)] leading-relaxed'
                      >
                        {text(descriptors[colIndex], '—')}
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className='flex flex-col gap-3'>
          {criteria.map((row, index) => {
            const criterion =
              pick(row, 'criterion', 'name', 'label', 'title') || `Criterion ${index + 1}`
            const score = optNum(row.score)
            const max = optNum(row.max) ?? 5
            const pct = score !== undefined ? percent(score, max) : 0
            return (
              <div key={index} className='flex flex-col gap-1.5'>
                <div className='flex items-center justify-between gap-2 text-[13px]'>
                  <span className='font-semibold text-[var(--aurora-text)]'>{criterion}</span>
                  {score !== undefined ? (
                    <span className='font-mono text-[12px] text-[var(--aurora-text2)]'>
                      {score}/{max}
                    </span>
                  ) : null}
                </div>
                {score !== undefined ? (
                  <Meter value={pct} color={accent} label={criterion} />
                ) : null}
              </div>
            )
          })}
        </div>
      )}
    </AtomCard>
  )
}
