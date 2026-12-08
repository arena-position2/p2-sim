'use client'

import { AURORA_UI } from '@/app/app-builder/aurora-ui'
import { type AtomProps, brandColorFor, text } from '../shared'

export default function CouponCard({ props, emit }: AtomProps<'coupon_card'>) {
  const code = text(props.code, 'CODE')
  const discount = text(props.discount)
  const minimum = text(props.minimum)
  const maximum = text(props.maximum)
  const action = text(props.action_label, 'Apply')
  const detail = [minimum, maximum].filter(Boolean).join(' · ')
  const tone = brandColorFor(code)

  return (
    <article
      className='aurora-g flex h-full w-full min-w-0 flex-col gap-2 border-t-2 p-4'
      style={{ borderTopColor: tone }}
    >
      <div className='font-bold font-mono text-[13px] tracking-[0.04em]' style={{ color: tone }}>
        {code}
      </div>
      {discount ? (
        <div className='font-semibold text-[16px] text-[var(--aurora-text)]'>{discount}</div>
      ) : null}
      {detail ? <div className='text-[12px] text-[var(--aurora-text3)]'>{detail}</div> : null}
      <button
        type='button'
        onClick={() => emit('press')}
        className={`${AURORA_UI.buttonSecondary} mt-auto`}
      >
        {action}
      </button>
    </article>
  )
}
