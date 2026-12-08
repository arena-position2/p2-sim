'use client'

import { AtomCard, type AtomProps, EmptyNote, itemsOf, pick, text } from '../shared'

export default function ProductSpecTable({ props }: AtomProps<'product_spec_table'>) {
  const title = pick(props, 'product_name', 'title', 'name')
  const specs = itemsOf(props, 'specs')

  if (!specs.length) {
    return (
      <AtomCard title={title || undefined}>
        <EmptyNote>No specifications listed.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard title={title || undefined} bodyClassName='overflow-x-auto'>
      <table className='w-full min-w-0 border-collapse text-left text-[13px]'>
        <tbody className='divide-y divide-[var(--aurora-line)]'>
          {specs.map((spec, index) => {
            const label = pick(spec, 'label', 'name', 'key')
            const value = text(spec.value, '—')
            const note = text(spec.note)
            return (
              <tr key={index} className={index % 2 === 1 ? 'bg-[var(--aurora-glass2)]' : undefined}>
                <th
                  scope='row'
                  className='w-2/5 py-2.5 pr-4 pl-2.5 align-top font-semibold text-[var(--aurora-text3)]'
                >
                  {label || `Spec ${index + 1}`}
                </th>
                <td className='py-2.5 pr-2.5 align-top text-[var(--aurora-text)]'>
                  <span className='font-medium'>{value}</span>
                  {note ? (
                    <span className='ml-1.5 text-[12px] text-[var(--aurora-text3)]'>— {note}</span>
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
