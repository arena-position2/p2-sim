'use client'

import { BookMarked, ExternalLink, GitFork, Scale, Star } from 'lucide-react'
import { AtomCard, type AtomProps, EmptyNote, list, optNum, Pill, safeUrl, text } from '../shared'

const LANG_COLORS: Record<string, string> = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  Go: '#00ADD8',
  Rust: '#dea584',
  Java: '#b07219',
  CSS: '#563d7c',
  HTML: '#e34c26',
  Swift: '#F05138',
  Ruby: '#701516',
}

const REPO_SLUG = /^[A-Za-z0-9._-]{1,100}\/[A-Za-z0-9._-]{1,100}$/

export default function GithubRepoCard({ props, emit }: AtomProps<'github_repo_card'>) {
  const rec = props as Record<string, unknown>
  const repo = text(props.repo).trim()
  const label = text(props.label).trim() || repo
  const description = text(props.description)
  const language = text(rec.language)
  const visibility = text(rec.visibility)
  const license = text(rec.license)
  const updated = text(rec.updated)
  const stars = optNum(rec.stars)
  const forks = optNum(rec.forks)
  const topics = list(rec.topics)
    .map((t) => text(t))
    .filter(Boolean)
    .slice(0, 8)

  if (!label && !description) {
    return (
      <AtomCard>
        <EmptyNote>No GitHub repository specified.</EmptyNote>
      </AtomCard>
    )
  }

  const href = safeUrl(rec.url) ?? (REPO_SLUG.test(repo) ? `https://github.com/${repo}` : undefined)
  const langColor = LANG_COLORS[language] ?? 'var(--aurora-accent)'

  const titleNode = (
    <span className='inline-flex min-w-0 items-center gap-2'>
      <BookMarked aria-hidden className='size-4 shrink-0 text-[var(--aurora-text3)]' />
      {href ? (
        <a
          href={href}
          target='_blank'
          rel='noopener noreferrer'
          onClick={() => emit('press')}
          className='inline-flex min-w-0 items-center gap-1.5 truncate rounded font-semibold text-[var(--aurora-accent)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--aurora-accent)]'
        >
          <span className='truncate'>{label}</span>
          <ExternalLink aria-hidden className='size-3.5 shrink-0 opacity-75' />
        </a>
      ) : (
        <span className='truncate font-semibold text-[var(--aurora-text)]'>{label}</span>
      )}
    </span>
  )

  return (
    <AtomCard
      title={titleNode}
      actions={visibility ? <Pill tone='neutral'>{visibility}</Pill> : undefined}
      bodyClassName='flex flex-col gap-3'
    >
      {description ? (
        <p className='text-[13px] text-[var(--aurora-text2)] leading-relaxed'>{description}</p>
      ) : null}

      {topics.length > 0 ? (
        <div className='flex flex-wrap gap-1.5'>
          {topics.map((topic) => (
            <Pill key={topic} tone='info'>
              {topic}
            </Pill>
          ))}
        </div>
      ) : null}

      <div className='flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-[var(--aurora-text3)]'>
        {language ? (
          <span className='inline-flex items-center gap-1.5'>
            <span aria-hidden className='size-2.5 rounded-full' style={{ background: langColor }} />
            <span>{language}</span>
          </span>
        ) : null}
        {stars !== undefined ? (
          <span className='inline-flex items-center gap-1 font-mono'>
            <Star aria-hidden className='size-3.5' />
            {stars.toLocaleString()}
          </span>
        ) : null}
        {forks !== undefined ? (
          <span className='inline-flex items-center gap-1 font-mono'>
            <GitFork aria-hidden className='size-3.5' />
            {forks.toLocaleString()}
          </span>
        ) : null}
        {license ? (
          <span className='inline-flex items-center gap-1'>
            <Scale aria-hidden className='size-3.5' />
            {license}
          </span>
        ) : null}
        {updated ? <span>{updated}</span> : null}
      </div>
    </AtomCard>
  )
}
