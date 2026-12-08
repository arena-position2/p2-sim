'use client'

import { Package } from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  list,
  MediaImage,
  Pill,
  safeMediaUrl,
  text,
  toneOf,
} from '../shared'

export default function ProductThumbnail({ props }: AtomProps<'product_thumbnail'>) {
  const title = text(props.title, 'Product')
  const vendor = text(props.vendor)
  const sku = text(props.sku)
  const price = text(props.price)
  const compareAt = text(props.compare_at_price)
  const status = text(props.status, 'active')
  const imageUrl = safeMediaUrl(props.image_url)
  const tags = list(props.tags)
    .map((t) => text(t))
    .filter(Boolean)

  const statusLabel = status.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase())
  const statusTone = toneOf(status, 'neutral')

  return (
    <AtomCard className='w-full max-w-[300px]' bodyClassName='flex flex-col gap-3'>
      <div className='relative overflow-hidden rounded-xl border border-[var(--aurora-line)] bg-[var(--aurora-inset)]'>
        {imageUrl ? (
          <MediaImage src={imageUrl} alt={title} className='h-36 w-full' />
        ) : (
          <div className='flex h-36 w-full items-center justify-center text-[var(--aurora-text3)]'>
            <Package className='size-8 opacity-50' aria-hidden />
          </div>
        )}
        {status ? (
          <div className='absolute top-2 right-2'>
            <Pill tone={statusTone} dot>
              {statusLabel}
            </Pill>
          </div>
        ) : null}
      </div>

      <div className='flex min-w-0 flex-col gap-1'>
        {vendor ? (
          <span className='truncate font-semibold text-[11px] text-[var(--aurora-text3)] uppercase tracking-[0.06em]'>
            {vendor}
          </span>
        ) : null}
        <h3 className='truncate font-semibold text-[15px] text-[var(--aurora-text)]'>{title}</h3>
        {sku ? (
          <span className='font-mono text-[11px] text-[var(--aurora-text3)]'>SKU: {sku}</span>
        ) : null}
      </div>

      {price || compareAt ? (
        <div className='flex flex-wrap items-baseline gap-2'>
          {price ? (
            <span className='font-bold text-[20px] text-[var(--aurora-text)] tracking-[-0.02em]'>
              {price}
            </span>
          ) : null}
          {compareAt ? (
            <span className='text-[13px] text-[var(--aurora-text3)] line-through'>{compareAt}</span>
          ) : null}
        </div>
      ) : null}

      {tags.length > 0 ? (
        <div className='flex flex-wrap gap-1.5 pt-1'>
          {tags.map((tag, index) => (
            <Pill key={index} tone='neutral'>
              {tag}
            </Pill>
          ))}
        </div>
      ) : null}
    </AtomCard>
  )
}
