'use client'

import { useState } from 'react'
import { Award, Lock, Unlock } from 'lucide-react'
import { AtomCard, type AtomProps, color, Pill, text } from '../shared'

export default function CertificationCard({ props, emit }: AtomProps<'certification_card'>) {
  const course = text(props.course, 'Course Title')
  const issuer = text(props.issuer, 'A2UI Learning')
  const earner = text(props.earner, 'Learner')
  const requires = text(props.requires)
  const accent = color(props.accent)
  const dateStr =
    text(props.date) ||
    new Date().toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })

  const [unlocked, setUnlocked] = useState(!requires)

  if (!unlocked) {
    return (
      <AtomCard className='border-dashed text-center'>
        <div className='mx-auto flex max-w-[24rem] flex-col items-center gap-3 py-4'>
          <span className='inline-flex size-12 items-center justify-center rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text3)]'>
            <Lock className='size-5' aria-hidden />
          </span>
          <div className='font-semibold text-[15px] text-[var(--aurora-text)]'>{course}</div>
          <p className='text-[13px] text-[var(--aurora-text2)]'>
            Certificate unlocks upon completing{' '}
            <span className='font-mono font-semibold text-[var(--aurora-text)]'>{requires}</span>.
          </p>
          <button
            type='button'
            onClick={() => {
              setUnlocked(true)
              emit('press')
            }}
            className='mt-1 inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3.5 py-1.5 font-semibold text-[12px] text-[var(--aurora-accent)] transition-colors hover:bg-[var(--aurora-selected)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
          >
            <Unlock className='size-3.5' aria-hidden />
            Preview certificate
          </button>
        </div>
      </AtomCard>
    )
  }

  return (
    <AtomCard
      className='relative overflow-hidden text-center'
      style={{
        background: `linear-gradient(135deg, color-mix(in srgb, ${accent} 10%, var(--aurora-card)), var(--aurora-card))`,
        borderColor: `color-mix(in srgb, ${accent} 32%, var(--aurora-line))`,
      }}
    >
      <div
        aria-hidden
        className='absolute inset-x-0 top-0 h-1'
        style={{ background: `linear-gradient(90deg, ${accent}, var(--aurora-c4))` }}
      />

      <div className='mx-auto flex max-w-[28rem] flex-col items-center py-3'>
        <span
          className='mb-3 inline-flex size-14 items-center justify-center rounded-2xl border'
          style={{
            color: accent,
            background: `color-mix(in srgb, ${accent} 14%, transparent)`,
            borderColor: `color-mix(in srgb, ${accent} 30%, transparent)`,
          }}
        >
          <Award className='size-7' aria-hidden />
        </span>

        <div
          className='font-bold text-[11px] uppercase tracking-[0.14em]'
          style={{ color: accent }}
        >
          {issuer}
        </div>
        <div className='mt-3 text-[12px] text-[var(--aurora-text3)]'>This is to certify that</div>
        <div className='mt-1 font-bold text-[24px] text-[var(--aurora-text)] tracking-[-0.02em]'>
          {earner}
        </div>
        <div className='mt-2 text-[12px] text-[var(--aurora-text3)]'>
          has successfully completed
        </div>
        <div className='mt-1 font-semibold text-[17px] text-[var(--aurora-text)]'>{course}</div>

        <div className='mt-4 flex flex-wrap items-center justify-center gap-2'>
          <Pill tone='neutral'>{dateStr}</Pill>
          {requires ? <Pill tone='success'>Completed: {requires}</Pill> : null}
        </div>
      </div>
    </AtomCard>
  )
}
