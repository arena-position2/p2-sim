'use client'

import {
  AtomCard,
  type AtomProps,
  bool,
  EmptyNote,
  itemsOf,
  Pill,
  pick,
  Rich,
  text,
} from '../shared'

export default function KeyValue({ props }: AtomProps<'key_value'>) {
  const title = text(props.title)
  const items = itemsOf(props, 'items')

  if (!items.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No key-value entries.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard title={title || undefined} bodyClassName='overflow-x-auto'>
      <table className='w-full min-w-[280px] border-collapse text-left text-[13px]'>
        <thead>
          <tr className='border-[var(--aurora-line)] border-b font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
            <th className='py-2 pr-4'>Key</th>
            <th className='py-2'>Description</th>
          </tr>
        </thead>
        <tbody className='divide-y divide-[var(--aurora-line)]'>
          {items.map((item, index) => {
            const keyName = pick(item, 'key', 'name', 'label') || `Item ${index + 1}`
            const description = pick(item, 'description', 'value', 'text')
            const required = bool(item.required, false)
            const defaultVal =
              item.default !== undefined && item.default !== null && item.default !== ''
                ? text(item.default)
                : ''

            return (
              <tr
                key={index}
                className='align-top transition-colors hover:bg-[var(--aurora-glass2)]'
              >
                <td className='py-2.5 pr-4'>
                  <div className='flex flex-wrap items-center gap-1.5'>
                    <code className='font-mono font-semibold text-[12px] text-[var(--aurora-accent)]'>
                      {keyName}
                    </code>
                    {required ? <Pill tone='error'>required</Pill> : null}
                  </div>
                </td>
                <td className='py-2.5 text-[var(--aurora-text2)]'>
                  {description ? (
                    <Rich
                      value={description}
                      className='text-[13px] text-[var(--aurora-text2)] leading-relaxed'
                    />
                  ) : null}
                  {defaultVal ? (
                    <div className='mt-1'>
                      <code className='rounded bg-[var(--aurora-inset)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--aurora-text3)]'>
                        default: {defaultVal}
                      </code>
                    </div>
                  ) : null}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </AtomCard>
  )
}
