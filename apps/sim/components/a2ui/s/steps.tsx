'use client'

import { AtomCard, type AtomProps, itemsOf, pick, Rich, rec, statusLabel } from '../shared'

export default function Steps({ props }: AtomProps<'steps'>) {
  const raw = rec(props)
  const items = itemsOf(raw, 'items', 'steps')
  if (!items.length) return null

  return (
    <AtomCard>
      <ol className='flex flex-col gap-2'>
        {items.map((item, index) => {
          const label = pick(item, 'label', 'title', 'name')
          const body = pick(item, 'text', 'body', 'content')
          const detail =
            pick(item, 'detail', 'description', 'message', 'summary') ||
            (label || body ? statusLabel(pick(item, 'status')) : '')
          const status = statusLabel(pick(item, 'status'))
          const primaryText = label && body ? body : !label ? body : ''
          const showStatus =
            Boolean(status) && status !== detail && status !== primaryText && Boolean(detail)

          return (
            <li key={index} className='flex items-start gap-3.5'>
              <span
                aria-hidden
                className='flex size-7 shrink-0 items-center justify-center rounded-full bg-[image:var(--aurora-grad-primary)] font-bold text-[12px] text-white'
              >
                {index + 1}
              </span>
              <div className='min-w-0 flex-1 pt-0.5'>
                {label || showStatus ? (
                  <div className='flex items-baseline justify-between gap-3'>
                    {label ? (
                      <div className='font-semibold text-[14px] text-[var(--aurora-text)]'>
                        {label}
                      </div>
                    ) : null}
                    {showStatus ? (
                      <span className='ml-auto shrink-0 text-[12px] text-[var(--aurora-text3)]'>
                        {status}
                      </span>
                    ) : null}
                  </div>
                ) : null}
                {primaryText ? (
                  <Rich
                    value={primaryText}
                    className={
                      label
                        ? 'mt-0.5 text-[13px] text-[var(--aurora-text2)]'
                        : 'text-[14px] text-[var(--aurora-text)]'
                    }
                  />
                ) : null}
                {detail ? (
                  <Rich value={detail} className='mt-1 text-[12px] text-[var(--aurora-text3)]' />
                ) : null}
              </div>
            </li>
          )
        })}
      </ol>
    </AtomCard>
  )
}
