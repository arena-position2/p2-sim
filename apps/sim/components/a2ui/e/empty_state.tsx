'use client'

import { Inbox } from 'lucide-react'
import {
  ActionLink,
  AtomCard,
  type AtomProps,
  MediaImage,
  pick,
  Rich,
  rec,
  safeMediaUrl,
  text,
} from '../shared'
import { AtomIcon } from '../shared/icon'

export default function EmptyState({ props, emit }: AtomProps<'empty_state'>) {
  const raw = rec(props)
  const title = text(props.title) || pick(raw, 'heading', 'label') || 'Nothing here yet'
  const description = text(props.description) || pick(raw, 'message', 'text', 'body')
  const actionLabel = text(props.action_label)
  const imageUrl = safeMediaUrl(props.image_url)
  const icon = text(raw.icon)

  return (
    <AtomCard bodyClassName='flex flex-col items-center justify-center px-4 py-8 text-center'>
      {imageUrl ? (
        <MediaImage
          src={imageUrl}
          alt={title}
          fit='contain'
          className='mb-4 max-h-40 max-w-[240px] rounded-xl'
        />
      ) : icon ? (
        <div className='mb-3 inline-flex size-12 items-center justify-center rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-accent)]'>
          <AtomIcon name={icon} size={24} />
        </div>
      ) : (
        <div className='mb-3 inline-flex size-12 items-center justify-center rounded-2xl border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] text-[var(--aurora-text3)]'>
          <Inbox className='size-6' />
        </div>
      )}

      <h3 className='font-semibold text-[16px] text-[var(--aurora-text)] tracking-[-0.01em]'>
        {title}
      </h3>
      {description ? (
        <div className='mt-1.5 max-w-[28rem] text-[13px] text-[var(--aurora-text2)]'>
          <Rich value={description} className='text-[13px] text-[var(--aurora-text2)]' />
        </div>
      ) : null}

      {actionLabel ? (
        <div className='mt-5'>
          <ActionLink
            label={actionLabel}
            href={props.action_url}
            variant='primary'
            onClick={() => emit('press')}
          />
        </div>
      ) : null}
    </AtomCard>
  )
}
