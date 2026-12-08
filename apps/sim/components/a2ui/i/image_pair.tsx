'use client'

import { type AtomProps, isRec, pick, type Rec, records, safeMediaUrl, text } from '../shared'

type PairItem = { url: string; alt: string; caption: string }

function readSide(value: unknown): PairItem | null {
  if (!isRec(value)) return null
  const url = safeMediaUrl(value.url ?? value.src)
  if (!url) return null
  return {
    url,
    alt: pick(value, 'alt', 'caption', 'label'),
    caption: text(value.caption),
  }
}

export default function ImagePair({ props }: AtomProps<'image_pair'>) {
  const sides: PairItem[] = []

  const left = readSide(props.left)
  const right = readSide(props.right)
  if (left) sides.push(left)
  if (right) sides.push(right)

  if (!sides.length) {
    const imgs = records(props.images).slice(0, 2)
    for (const img of imgs) {
      const parsed = readSide(img as Rec)
      if (parsed) sides.push(parsed)
    }
  }

  if (!sides.length) {
    const u1 = safeMediaUrl(props.url_1 ?? props.url)
    const u2 = safeMediaUrl(props.url_2)
    if (u1) sides.push({ url: u1, alt: text(props.caption_1), caption: text(props.caption_1) })
    if (u2) sides.push({ url: u2, alt: text(props.caption_2), caption: text(props.caption_2) })
  }

  if (!sides.length) return null

  return (
    <div
      className={`grid min-w-0 gap-3 ${sides.length > 1 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}
    >
      {sides.map((item, idx) => (
        <figure key={idx} className='flex min-w-0 flex-col'>
          <div className='overflow-hidden rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)]'>
            <img
              src={item.url}
              alt={item.alt}
              loading='lazy'
              className='block h-auto w-full object-cover'
            />
          </div>
          {item.caption ? (
            <figcaption className='mt-1.5 text-center text-[12px] text-[var(--aurora-text3)]'>
              {item.caption}
            </figcaption>
          ) : null}
        </figure>
      ))}
    </div>
  )
}
