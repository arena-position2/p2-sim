'use client'

import { Code2 } from 'lucide-react'
import {
  ActionLink,
  AtomCard,
  type AtomProps,
  EmptyNote,
  pick,
  rec,
  safeUrl,
  text,
} from '../shared'
import { SafeIframe } from '../shared/embed'

const ID_RE = /^[a-zA-Z0-9_-]{1,64}$/

function resolveCodePenUrls(
  urlProp: unknown,
  userHandle: string,
  penId: string
): { embedSrc?: string; viewUrl?: string } {
  const rawUrl = safeUrl(urlProp)
  if (rawUrl) {
    try {
      const parsed = new URL(rawUrl)
      if (parsed.protocol === 'https:' && parsed.hostname === 'codepen.io') {
        const cleanPath = parsed.pathname.replace(/\/+$/, '')
        const embedPath = cleanPath.includes('/embed')
          ? cleanPath
          : cleanPath.includes('/pen/')
            ? cleanPath.replace('/pen/', '/embed/')
            : `${cleanPath}/embed/result`
        const embed = new URL(`https://codepen.io${embedPath}`)
        if (!embed.searchParams.has('default-tab')) embed.searchParams.set('default-tab', 'result')
        return { embedSrc: embed.toString(), viewUrl: rawUrl }
      }
    } catch {
      // Fall through to pen_id resolution.
    }
  }
  if (ID_RE.test(penId)) {
    const user = ID_RE.test(userHandle) ? userHandle : 'anon'
    return {
      embedSrc: `https://codepen.io/${encodeURIComponent(user)}/embed/${encodeURIComponent(penId)}?default-tab=result`,
      viewUrl: `https://codepen.io/${encodeURIComponent(user)}/pen/${encodeURIComponent(penId)}`,
    }
  }
  return {}
}

export default function EmbedCodepen({ props, emit }: AtomProps<'embed_codepen'>) {
  const raw = rec(props)
  const penId = text(props.pen_id).trim()
  const userHandle = text(props.user_handle).trim()
  const { embedSrc, viewUrl } = resolveCodePenUrls(props.url, userHandle, penId)
  const title =
    pick(raw, 'title', 'label') ||
    (userHandle && penId ? `${userHandle} / ${penId}` : 'CodePen Sandbox')

  return (
    <AtomCard
      eyebrow='CodePen'
      title={
        <span className='inline-flex items-center gap-2'>
          <Code2 className='size-4 shrink-0 text-[var(--aurora-accent)]' />
          <span className='truncate'>{title}</span>
        </span>
      }
      actions={
        viewUrl ? (
          <ActionLink
            label='Open on CodePen'
            href={viewUrl}
            variant='tertiary'
            onClick={() => emit('press')}
          />
        ) : undefined
      }
    >
      {embedSrc ? (
        <SafeIframe src={embedSrc} title={title} height={460} />
      ) : (
        <EmptyNote>Provide a CodePen URL or pen_id to embed.</EmptyNote>
      )}
    </AtomCard>
  )
}
