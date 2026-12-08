'use client'

import { type AtomProps, itemsOf, rec, records, text, useAtomValue } from '../shared'

export default function SiteFooter({ props, bindings }: AtomProps<'site_footer'>) {
  const brand = text(props.brand)
  const note = text(props.note)
  const columns = itemsOf(rec(props), 'columns').slice(0, 4)
  const [, setPage] = useAtomValue<string>(
    text(props.value) || undefined,
    bindings?.value,
    text(props.value)
  )

  return (
    <footer className='aurora-g px-5 py-6'>
      {brand || note ? (
        <div className='mb-5'>
          {brand ? (
            <div className='font-bold text-[15px] text-[var(--aurora-text)]'>{brand}</div>
          ) : null}
          {note ? (
            <p className='mt-1 max-w-[28rem] text-[13px] text-[var(--aurora-text3)]'>{note}</p>
          ) : null}
        </div>
      ) : null}
      <div className='grid grid-cols-2 gap-6 sm:grid-cols-4'>
        {columns.map((column, index) => {
          const title = text(column.title ?? column.label, `Column ${index + 1}`)
          const links = records(column.links)
          return (
            <div key={index} className='min-w-0'>
              <div className='font-semibold text-[12px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
                {title}
              </div>
              <ul className='mt-2 flex flex-col gap-1.5'>
                {links.map((link, linkIndex) => {
                  const label = text(link.label ?? link.title, `Link ${linkIndex + 1}`)
                  const page = text(link.page ?? link.value)
                  return (
                    <li key={linkIndex}>
                      <button
                        type='button'
                        onClick={() => {
                          if (page) setPage(page)
                        }}
                        className='cursor-pointer text-left text-[13px] text-[var(--aurora-text2)] hover:text-[var(--aurora-text)]'
                      >
                        {label}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </div>
    </footer>
  )
}
