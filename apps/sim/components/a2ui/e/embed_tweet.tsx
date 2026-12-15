'use client'

import { ExternalLink, Heart, Repeat2 } from 'lucide-react'
import {
  ActionLink,
  AtomCard,
  type AtomProps,
  Avatar,
  EmptyNote,
  pick,
  Rich,
  rec,
  safeUrl,
  text,
} from '../shared'

const SNOWFLAKE_RE = /^\d{5,25}$/

function resolveTweetUrl(urlProp: unknown, tweetId: string): string | undefined {
  const rawUrl = safeUrl(urlProp)
  if (rawUrl) {
    try {
      const parsed = new URL(rawUrl)
      if (
        parsed.protocol === 'https:' &&
        /^(www\.)?(twitter\.com|x\.com)$/i.test(parsed.hostname)
      ) {
        return rawUrl
      }
    } catch {
      // Fall through to tweet_id.
    }
  }
  if (SNOWFLAKE_RE.test(tweetId)) {
    return `https://x.com/i/status/${tweetId}`
  }
  return undefined
}

export default function EmbedTweet({ props, emit }: AtomProps<'embed_tweet'>) {
  const raw = rec(props)
  const tweetId = text(props.tweet_id).trim()
  const tweetUrl = resolveTweetUrl(props.url, tweetId)
  const body = pick(raw, 'text', 'body', 'content', 'quote')
  const author = pick(raw, 'author', 'author_name', 'name')
  const handle = pick(raw, 'handle', 'username', 'author_handle')
  const timestamp = pick(raw, 'timestamp', 'date', 'created_at')
  const likes = text(raw.likes)
  const retweets = text(raw.retweets ?? raw.reposts)

  if (!tweetUrl && !body && !tweetId) {
    return (
      <AtomCard eyebrow='Post'>
        <EmptyNote>No post content or tweet_id provided.</EmptyNote>
      </AtomCard>
    )
  }

  const displayName = author || (handle ? handle.replace(/^@/, '') : 'X Post')
  const displayHandle = handle ? (handle.startsWith('@') ? handle : `@${handle}`) : ''

  return (
    <AtomCard as='article' className='border-l-[#1da1f2] border-l-[3px]'>
      <div className='flex items-start justify-between gap-3'>
        <div className='flex min-w-0 items-center gap-2.5'>
          <Avatar name={displayName} src={raw.avatar_url ?? raw.avatar} size={38} />
          <div className='min-w-0'>
            <div className='truncate font-semibold text-[14px] text-[var(--aurora-text)]'>
              {displayName}
            </div>
            {displayHandle ? (
              tweetUrl ? (
                <a
                  href={tweetUrl}
                  target='_blank'
                  rel='noopener noreferrer'
                  onClick={() => emit('press')}
                  className='block truncate text-[12px] text-[var(--aurora-text3)] hover:text-[var(--aurora-accent)]'
                >
                  {displayHandle}
                </a>
              ) : (
                <div className='truncate text-[12px] text-[var(--aurora-text3)]'>
                  {displayHandle}
                </div>
              )
            ) : tweetId ? (
              <div className='truncate font-mono text-[11px] text-[var(--aurora-text3)]'>
                #{tweetId}
              </div>
            ) : null}
          </div>
        </div>
        <span
          aria-hidden
          className='inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--aurora-glass2)] font-bold text-[13px] text-[var(--aurora-text)]'
        >
          𝕏
        </span>
      </div>

      {body ? (
        <div className='mt-3 text-[14px] text-[var(--aurora-text)] leading-relaxed'>
          <Rich value={body} />
        </div>
      ) : (
        <p className='mt-3 text-[13px] text-[var(--aurora-text2)]'>
          Embedded post {tweetId ? `#${tweetId}` : 'preview'}.
        </p>
      )}

      <div className='mt-3 flex flex-wrap items-center justify-between gap-2 border-[var(--aurora-line)] border-t pt-2.5 text-[12px] text-[var(--aurora-text3)]'>
        <div className='flex flex-wrap items-center gap-3'>
          {timestamp ? <span>{timestamp}</span> : null}
          {retweets ? (
            <span className='inline-flex items-center gap-1'>
              <Repeat2 className='size-3.5' />
              {retweets}
            </span>
          ) : null}
          {likes ? (
            <span className='inline-flex items-center gap-1'>
              <Heart className='size-3.5' />
              {likes}
            </span>
          ) : null}
        </div>
        {tweetUrl ? (
          <ActionLink
            label={
              <span className='inline-flex items-center gap-1'>
                View on X
                <ExternalLink className='size-3' />
              </span>
            }
            href={tweetUrl}
            variant='tertiary'
            onClick={() => emit('press')}
          />
        ) : null}
      </div>
    </AtomCard>
  )
}
