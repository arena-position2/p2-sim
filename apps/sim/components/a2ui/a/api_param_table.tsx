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

export default function ApiParamTable({ props }: AtomProps<'api_param_table'>) {
  const params = itemsOf(props as Record<string, unknown>, 'parameters', 'params')

  if (!params.length) {
    return (
      <AtomCard>
        <EmptyNote>No API parameters documented.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard bodyClassName='p-0'>
      <div className='max-w-full overflow-x-auto rounded-xl border border-[var(--aurora-line)]'>
        <table className='w-full border-collapse text-left text-[13px]'>
          <thead>
            <tr className='border-[var(--aurora-line)] border-b bg-[var(--aurora-glass2)] font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
              <th className='px-3.5 py-2.5'>Parameter</th>
              <th className='px-3.5 py-2.5'>Type</th>
              <th className='px-3.5 py-2.5'>Required</th>
              <th className='px-3.5 py-2.5'>Default</th>
              <th className='px-3.5 py-2.5'>Description</th>
            </tr>
          </thead>
          <tbody className='divide-y divide-[var(--aurora-line)]'>
            {params.map((param, index) => {
              const required = bool(param.required, false)
              const defVal = text(param.default)
              return (
                <tr
                  key={index}
                  className='align-top transition-colors hover:bg-[var(--aurora-glass2)]/50'
                >
                  <td className='whitespace-nowrap px-3.5 py-2.5 font-mono font-semibold text-[12.5px] text-[var(--aurora-accent)]'>
                    {pick(param, 'name', 'param', 'key', 'label') || '—'}
                  </td>
                  <td className='whitespace-nowrap px-3.5 py-2.5 font-mono text-[12px] text-[var(--aurora-c2)]'>
                    {text(param.type, 'any')}
                  </td>
                  <td className='whitespace-nowrap px-3.5 py-2.5'>
                    {required ? (
                      <Pill tone='error'>required</Pill>
                    ) : (
                      <Pill tone='neutral'>optional</Pill>
                    )}
                  </td>
                  <td className='whitespace-nowrap px-3.5 py-2.5 font-mono text-[12px] text-[var(--aurora-text3)]'>
                    {defVal || '—'}
                  </td>
                  <td className='min-w-[180px] px-3.5 py-2.5 text-[var(--aurora-text2)]'>
                    <Rich
                      value={pick(param, 'description', 'desc', 'text', 'body')}
                      className='text-[12.5px] leading-5'
                    />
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
