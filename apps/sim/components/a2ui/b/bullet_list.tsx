'use client'

import { type AtomProps, itemsOf, pick, Rich, rec } from '../shared'

export default function BulletList({ props }: AtomProps<'bullet_list'>) {
  const raw = rec(props)
  const items = itemsOf(raw, 'items', 'bullets', 'points')
  if (!items.length) return null

  return (
    <ul className='space-y-2 pl-0 text-[14px] text-[var(--aurora-text)] leading-6'>
      {items.map((item, index) => {
        const label = pick(item, 'label', 'title', 'name')
        const body = pick(item, 'text', 'body', 'description')
        const onlyLabel = Boolean(label && !body)

        return (
          <li key={index} className='flex items-start gap-2.5'>
            <span
              aria-hidden
              className='mt-2.5 size-1.5 shrink-0 rounded-full bg-[var(--aurora-accent)]'
            />
            <div className='min-w-0 flex-1'>
              {onlyLabel ? (
                <Rich value={label} className='text-[14px] text-[var(--aurora-text)] leading-6' />
              ) : (
                <>
                  {label ? (
                    <strong className='font-semibold text-[var(--aurora-text)]'>{label}: </strong>
                  ) : null}
                  {body ? (
                    <Rich
                      value={body}
                      className='inline text-[14px] text-[var(--aurora-text2)] leading-6 [&>p]:inline'
                    />
                  ) : null}
                </>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
