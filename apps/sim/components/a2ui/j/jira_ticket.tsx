'use client'

import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Bug,
  CheckSquare,
  ChevronsDown,
  ChevronsUp,
  GitBranch,
  Minus,
  Tag,
  Zap,
} from 'lucide-react'
import {
  AtomCard,
  type AtomProps,
  Avatar,
  list,
  Pill,
  pick,
  Rich,
  rec,
  TONE,
  type Tone,
  text,
  toneOf,
} from '../shared'

function IssueTypeBadge({ issueType }: { issueType: string }) {
  const kind = issueType.toLowerCase()
  if (kind === 'bug') {
    return (
      <span
        className={`inline-flex size-6 shrink-0 items-center justify-center rounded-md border ${TONE.error.bg} ${TONE.error.border} ${TONE.error.text}`}
        title='Bug'
      >
        <Bug aria-hidden className='size-3.5' />
      </span>
    )
  }
  if (kind === 'story') {
    return (
      <span
        className={`inline-flex size-6 shrink-0 items-center justify-center rounded-md border ${TONE.success.bg} ${TONE.success.border} ${TONE.success.text}`}
        title='Story'
      >
        <BookOpen aria-hidden className='size-3.5' />
      </span>
    )
  }
  if (kind === 'epic') {
    return (
      <span
        className={`inline-flex size-6 shrink-0 items-center justify-center rounded-md border ${TONE.accent.bg} ${TONE.accent.border} ${TONE.accent.text}`}
        title='Epic'
      >
        <Zap aria-hidden className='size-3.5' />
      </span>
    )
  }
  if (kind === 'subtask') {
    return (
      <span
        className={`inline-flex size-6 shrink-0 items-center justify-center rounded-md border ${TONE.info.bg} ${TONE.info.border} ${TONE.info.text}`}
        title='Subtask'
      >
        <GitBranch aria-hidden className='size-3.5' />
      </span>
    )
  }
  return (
    <span
      className={`inline-flex size-6 shrink-0 items-center justify-center rounded-md border ${TONE.info.bg} ${TONE.info.border} ${TONE.info.text}`}
      title='Task'
    >
      <CheckSquare aria-hidden className='size-3.5' />
    </span>
  )
}

function PriorityBadge({ priority }: { priority: string }) {
  const p = priority.toLowerCase()
  const label = priority.charAt(0).toUpperCase() + priority.slice(1).toLowerCase()
  if (p === 'highest') {
    return (
      <span className={`inline-flex items-center gap-1 font-medium text-[12px] ${TONE.error.text}`}>
        <ChevronsUp aria-hidden className='size-3.5' />
        {label}
      </span>
    )
  }
  if (p === 'high') {
    return (
      <span className={`inline-flex items-center gap-1 font-medium text-[12px] ${TONE.error.text}`}>
        <ArrowUp aria-hidden className='size-3.5' />
        {label}
      </span>
    )
  }
  if (p === 'low') {
    return (
      <span className={`inline-flex items-center gap-1 font-medium text-[12px] ${TONE.info.text}`}>
        <ArrowDown aria-hidden className='size-3.5' />
        {label}
      </span>
    )
  }
  if (p === 'lowest') {
    return (
      <span
        className={`inline-flex items-center gap-1 font-medium text-[12px] ${TONE.neutral.text}`}
      >
        <ChevronsDown aria-hidden className='size-3.5' />
        {label}
      </span>
    )
  }
  return (
    <span className={`inline-flex items-center gap-1 font-medium text-[12px] ${TONE.warning.text}`}>
      <Minus aria-hidden className='size-3.5' />
      {label}
    </span>
  )
}

function statusTone(status: string): Tone {
  const s = status.trim().toLowerCase()
  if (s === 'done' || s === 'closed' || s === 'resolved') return 'success'
  if (s === 'in progress' || s === 'in_progress') return 'info'
  if (s === 'blocked') return 'error'
  if (s === 'review' || s === 'in review') return 'warning'
  return toneOf(s, 'neutral')
}

export default function JiraTicket({ props }: AtomProps<'jira_ticket'>) {
  const raw = rec(props)
  const key = text(props.key)
  const summary = pick(raw, 'summary', 'title', 'name')
  const issueType = text(props.issue_type, 'task')
  const status = text(props.status, 'To Do')
  const priority = text(props.priority)
  const assignee = text(props.assignee)
  const description = text(props.description)
  const labels = list(props.labels)
    .map((item) => text(item).trim())
    .filter(Boolean)

  if (!key && !summary && !description) return null

  return (
    <AtomCard bodyClassName='flex flex-col gap-3'>
      <div className='flex flex-wrap items-center gap-2'>
        <IssueTypeBadge issueType={issueType} />
        {key ? (
          <span className='font-mono font-semibold text-[12px] text-[var(--aurora-accent)]'>
            {key}
          </span>
        ) : null}
        <span className='ml-auto'>
          <Pill tone={statusTone(status)}>{status}</Pill>
        </span>
      </div>

      {summary ? (
        <h3 className='font-semibold text-[15px] text-[var(--aurora-text)] leading-snug'>
          {summary}
        </h3>
      ) : null}

      {description ? (
        <Rich
          value={description}
          className='text-[13px] text-[var(--aurora-text2)] leading-relaxed'
        />
      ) : null}

      {priority || assignee || labels.length ? (
        <div className='flex flex-wrap items-center gap-x-4 gap-y-2 border-[var(--aurora-line)] border-t pt-3'>
          {priority ? <PriorityBadge priority={priority} /> : null}
          {assignee ? (
            <div className='inline-flex items-center gap-1.5 text-[12px] text-[var(--aurora-text2)]'>
              <Avatar name={assignee} size={20} />
              <span>{assignee}</span>
            </div>
          ) : null}
          {labels.length ? (
            <div className='flex flex-wrap items-center gap-1.5'>
              {labels.map((lbl, index) => (
                <Pill key={index} tone='neutral'>
                  <Tag aria-hidden className='size-2.5' />
                  {lbl}
                </Pill>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </AtomCard>
  )
}
