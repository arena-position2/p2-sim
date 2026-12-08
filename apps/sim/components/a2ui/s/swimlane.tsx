'use client'

import {
  AtomCard,
  type AtomProps,
  animation,
  EmptyNote,
  isRec,
  list,
  MotionStyles,
  pick,
  text,
} from '../shared'

interface SwimlaneTask {
  role: string
  phase: string
  task: string
  order: number
}

function norm(v: string): string {
  return v.trim().toLowerCase()
}

export default function Swimlane({ props }: AtomProps<'swimlane'>) {
  const title = text(props.title).slice(0, 80)
  const roles = list(props.roles)
    .slice(0, 4)
    .map((r) => text(r).trim().slice(0, 24))
    .filter(Boolean)
  const phases = list(props.phases)
    .slice(0, 5)
    .map((p) => text(p).trim().slice(0, 24))
    .filter(Boolean)

  const tasks: SwimlaneTask[] = []
  list(props.tasks)
    .slice(0, 12)
    .forEach((entry, index) => {
      if (!isRec(entry)) return
      const role = text(entry.role).trim()
      const phase = text(entry.phase).trim()
      const task = pick(entry, 'task', 'label', 'title', 'text').slice(0, 60)
      if (role && phase && task) {
        tasks.push({ role, phase, task, order: index + 1 })
      }
    })

  if (!roles.length || !phases.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>Provide roles and phases to display a swimlane.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard
      title={title || undefined}
      footer={
        <p className='text-[12px] text-[var(--aurora-text3)]'>
          Numbers show the order of the tasks.
        </p>
      }
    >
      <MotionStyles />
      <div data-a2ui-motion className='overflow-x-auto'>
        <div
          className='grid min-w-[480px] gap-1.5'
          style={{
            gridTemplateColumns: `minmax(100px, 16%) repeat(${phases.length}, minmax(120px, 1fr))`,
          }}
        >
          <div aria-hidden />
          {phases.map((phase, pIdx) => (
            <div
              key={pIdx}
              className='rounded-lg bg-[var(--aurora-selected)] px-2.5 py-2 text-center font-bold text-[12px] text-[var(--aurora-accent)]'
            >
              {phase}
            </div>
          ))}

          {roles.map((role, rIdx) => (
            <div key={rIdx} className='contents'>
              <div className='flex items-center rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3 py-2.5 font-bold text-[12px] text-[var(--aurora-text)]'>
                {role}
              </div>

              {phases.map((phase, pIdx) => {
                const cellTasks = tasks
                  .filter((t) => norm(t.role) === norm(role) && norm(t.phase) === norm(phase))
                  .slice(0, 2)

                return (
                  <div
                    key={`${rIdx}-${pIdx}`}
                    className='flex min-h-[72px] flex-col gap-1.5 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)] p-2'
                  >
                    {cellTasks.map((item) => (
                      <div
                        key={item.order}
                        className='flex items-start gap-2 rounded-lg border border-[var(--aurora-line)] bg-[var(--aurora-card)] px-2.5 py-2 text-[12px] text-[var(--aurora-text)] leading-snug'
                        style={{
                          animation: animation(
                            'a2ui-fade-up',
                            320,
                            Math.min((item.order - 1) * 70, 800),
                            'both ease-out'
                          ),
                        }}
                      >
                        <span className='flex size-5 shrink-0 items-center justify-center rounded-full bg-[image:var(--aurora-grad-primary)] font-bold text-[10px] text-white'>
                          {item.order}
                        </span>
                        <span className='min-w-0 break-words'>{item.task}</span>
                      </div>
                    ))}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </AtomCard>
  )
}
