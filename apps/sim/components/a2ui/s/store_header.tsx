'use client'

import { cn } from '@sim/emcn'
import { ShoppingCart, User } from 'lucide-react'
import { AURORA_UI } from '@/app/app-builder/aurora-ui'
import { type AtomProps, itemsOf, num, rec, text, useAtomValue } from '../shared'
import { AtomIcon } from '../shared/icon'

const iconButton =
  'relative inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text)] hover:bg-[var(--aurora-glass3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-c1)]'

export default function StoreHeader({ props, emit, bindings }: AtomProps<'store_header'>) {
  const brand = text(props.brand, 'Shop')
  const links = itemsOf(rec(props), 'links')
  const cartCount = Math.max(0, Math.round(num(props.cart_count, 0)))
  const cartPage = text(props.cart_page, 'cart')
  const accountPage = text(props.account_page, 'account')
  const homePage = text(props.home_page, 'home')

  const [page, setPage] = useAtomValue<string>(
    text(props.value) || undefined,
    bindings?.value,
    text(props.value, homePage)
  )
  const [query, setQuery] = useAtomValue<string>(
    text(props.query) || undefined,
    bindings?.query,
    text(props.query)
  )

  const go = (next: string) => {
    if (!next) return
    setPage(next)
    emit('select')
  }

  return (
    <header className='aurora-g !rounded-full flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2 sm:px-4'>
      <button
        type='button'
        onClick={() => go(homePage)}
        className='shrink-0 cursor-pointer font-bold text-[16px] text-[var(--aurora-text)] tracking-[-0.02em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
      >
        {brand}
      </button>
      <div
        className={cn(
          AURORA_UI.searchShell,
          'h-9 min-w-[12rem] flex-1 focus-within:border-[var(--aurora-c1)]'
        )}
      >
        <input
          type='search'
          value={query}
          placeholder='Search products'
          aria-label='Search products'
          onChange={(event) => {
            setQuery(event.target.value)
            emit('change')
          }}
          className={AURORA_UI.searchInput}
        />
      </div>
      <nav className='flex flex-wrap items-center gap-1' aria-label='Shop'>
        {links.map((link, index) => {
          const label = text(link.label ?? link.title, `Link ${index + 1}`)
          const value = text(link.value ?? link.page, label)
          const icon = text(link.icon)
          const active = page === value
          return (
            <button
              key={`${value}-${index}`}
              type='button'
              aria-current={active ? 'page' : undefined}
              onClick={() => go(value)}
              className={cn(
                'inline-flex h-9 cursor-pointer items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-c1)]',
                AURORA_UI.tab,
                active && AURORA_UI.tabOn
              )}
            >
              {icon ? <AtomIcon name={icon} size={14} /> : null}
              {label}
            </button>
          )
        })}
      </nav>
      <div className='ml-auto flex items-center gap-2'>
        <button
          type='button'
          aria-label='Account'
          className={iconButton}
          onClick={() => go(accountPage)}
        >
          <User aria-hidden className='size-4' />
        </button>
        <button
          type='button'
          aria-label={`Cart, ${cartCount} items`}
          className={iconButton}
          onClick={() => go(cartPage)}
        >
          <ShoppingCart aria-hidden className='size-4' />
          {cartCount > 0 ? (
            <span className='-top-1 -right-1 absolute flex h-4 min-w-4 items-center justify-center rounded-full bg-[image:var(--aurora-grad-primary)] px-1 font-bold text-[10px] text-white'>
              {cartCount > 99 ? '99+' : cartCount}
            </span>
          ) : null}
        </button>
      </div>
    </header>
  )
}
