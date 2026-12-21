'use client'

import { Terminal } from 'lucide-react'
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

const ID_RE = /^[a-zA-Z0-9/_-]{2,128}$/

function resolveStackBlitzUrls(
  urlProp: unknown,
  projectId: string
): { embedSrc?: string; viewUrl?: string } {
  const rawUrl = safeUrl(urlProp)
  if (rawUrl) {
    try {
      const parsed = new URL(rawUrl)
      if (parsed.protocol === 'https:' && parsed.hostname === 'stackblitz.com') {
        const embed = new URL(rawUrl)
        if (!embed.searchParams.has('embed')) embed.searchParams.set('embed', '1')
        return { embedSrc: embed.toString(), viewUrl: rawUrl }
      }
    } catch {
      // Fall through to project_id.
    }
  }
  if (ID_RE.test(projectId) && !projectId.includes('..')) {
    return {
      embedSrc: `https://stackblitz.com/edit/${projectId}?embed=1`,
      viewUrl: `https://stackblitz.com/edit/${projectId}`,
    }
  }
  return {}
}

export default function EmbedStackblitz({ props, emit }: AtomProps<'embed_stackblitz'>) {
  const raw = rec(props)
  const projectId = text(props.project_id).trim()
  const { embedSrc, viewUrl } = resolveStackBlitzUrls(props.url, projectId)
  const title =
    pick(raw, 'title', 'label') ||
    (projectId ? `StackBlitz · ${projectId}` : 'StackBlitz Workspace')

  return (
    <AtomCard
      eyebrow='StackBlitz'
      title={
        <span className='inline-flex items-center gap-2'>
          <Terminal className='size-4 shrink-0 text-[var(--aurora-c2)]' />
          <span className='truncate'>{title}</span>
        </span>
      }
      actions={
        viewUrl ? (
          <ActionLink
            label='Open in StackBlitz'
            href={viewUrl}
            variant='tertiary'
            onClick={() => emit('press')}
          />
        ) : undefined
      }
    >
      {embedSrc ? (
        <SafeIframe src={embedSrc} title={title} height={480} />
      ) : (
        <EmptyNote>Provide a StackBlitz URL or project_id to embed.</EmptyNote>
      )}
    </AtomCard>
  )
}
