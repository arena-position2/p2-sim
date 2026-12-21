'use client'

import { Minus, Package, Plus, Trash2 } from 'lucide-react'
import {
  type AtomProps,
  clamp,
  MediaImage,
  num,
  optNum,
  safeMediaUrl,
  text,
  useAtomValue,
} from '../shared'

function money(value: unknown): string {
  const raw = text(value).trim()
  if (!raw) return ''
  if (/[^\d.,]/.test(raw)) return raw
  const amount = num(raw, Number.NaN)
  return Number.isFinite(amount) ? `₹${Math.round(amount)}` : raw
}

const stepButton =
  'inline-flex size-8 cursor-pointer items-center justify-center text-[var(--aurora-text)] hover:bg-[var(--aurora-glass3)] disabled:cursor-not-allowed disabled:opacity-40'

export default function CartLine({ props, emit, bindings }: AtomProps<'cart_line'>) {
  const title = text(props.title, 'Item')
  const variant = text(props.variant)
  const unit = money(props.unit_price)
  const total = money(props.line_total)
  const imageUrl = safeMediaUrl(props.image_url)
  const min = Math.max(1, Math.round(num(props.min, 1)))
  const max = Math.max(min, Math.round(num(props.max, 99)))
  const initial = clamp(Math.round(optNum(props.quantity) ?? 1), min, max)
  const [quantity, setQuantity] = useAtomValue<number>(
    optNum(props.quantity),
    bindings?.quantity,
    initial
  )
  const current = clamp(Math.round(num(quantity, initial)), min, max)

  const set = (next: number) => {
    setQuantity(clamp(next, min, max))
    emit('change')
  }

  return (
    <article className='aurora-g flex min-w-0 flex-wrap items-center gap-3 p-3'>
      <div className='flex size-[72px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[color-mix(in_srgb,var(--aurora-c1)_10%,var(--aurora-glass))]'>
        {imageUrl ? (
          <MediaImage src={imageUrl} alt={title} className='h-full' />
        ) : (
          <Package aria-hidden className='size-6 text-[var(--aurora-text3)]' />
        )}
      </div>
      <div className='min-w-[8rem] flex-1'>
        <div className='font-semibold text-[14px] text-[var(--aurora-text)]'>{title}</div>
        {variant ? (
          <div className='mt-0.5 text-[12px] text-[var(--aurora-text3)]'>{variant}</div>
        ) : null}
        {unit ? <div className='mt-1 text-[13px] text-[var(--aurora-text2)]'>{unit}</div> : null}
      </div>
      <div className='inline-flex h-8 items-stretch overflow-hidden rounded-lg border border-[var(--aurora-line)]'>
        <button
          type='button'
          aria-label='Decrease quantity'
          className={stepButton}
          disabled={current <= min}
          onClick={() => set(current - 1)}
        >
          <Minus aria-hidden className='size-3.5' />
        </button>
        <span className='flex w-8 items-center justify-center font-semibold text-[13px] text-[var(--aurora-text)] tabular-nums'>
          {current}
        </span>
        <button
          type='button'
          aria-label='Increase quantity'
          className={stepButton}
          disabled={current >= max}
          onClick={() => set(current + 1)}
        >
          <Plus aria-hidden className='size-3.5' />
        </button>
      </div>
      {total ? (
        <div className='min-w-[4.5rem] text-right font-bold text-[14px] text-[var(--aurora-text)] tabular-nums'>
          {total}
        </div>
      ) : null}
      <button
        type='button'
        aria-label={`Remove ${title}`}
        onClick={() => emit('press')}
        className='inline-flex size-9 cursor-pointer items-center justify-center rounded-lg text-[var(--aurora-text3)] hover:bg-[var(--aurora-bad-bg)] hover:text-[var(--aurora-bad-text)]'
      >
        <Trash2 aria-hidden className='size-4' />
      </button>
    </article>
  )
}
