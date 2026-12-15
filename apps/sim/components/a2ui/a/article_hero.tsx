'use client'

import { AtomCard, type AtomProps, EmptyNote, Eyebrow, MediaImage, pick } from '../shared'

export default function ArticleHero({ props }: AtomProps<'article_hero'>) {
  const raw = props as Record<string, unknown>
  const title = pick(raw, 'title', 'headline', 'name')
  const subtitle = pick(raw, 'subtitle', 'overline', 'eyebrow', 'category')
  const imageUrl = pick(raw, 'image_url', 'image', 'cover', 'src')

  if (!title && !subtitle && !imageUrl) {
    return (
      <AtomCard>
        <EmptyNote>No article hero content provided.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard as='article' className='overflow-hidden p-0 sm:p-0' bodyClassName='flex flex-col'>
      {imageUrl ? (
        <MediaImage
          src={imageUrl}
          alt={title || 'Article cover image'}
          className='h-52 w-full sm:h-64'
        />
      ) : null}
      <div className='flex flex-col gap-1.5 p-5 sm:p-6'>
        {subtitle ? (
          <Eyebrow className='mb-0 text-[var(--aurora-accent)]'>{subtitle}</Eyebrow>
        ) : null}
        {title ? (
          <h1 className='m-0 font-bold text-[24px] text-[var(--aurora-text)] leading-tight tracking-[-0.025em] sm:text-[30px]'>
            {title}
          </h1>
        ) : null}
      </div>
    </AtomCard>
  )
}
