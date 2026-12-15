'use client'

import type { ReactNode } from 'react'
import { Avatar, OverflowText } from '@sim/emcn'
import { SettingsEmptyState } from '@/app/workspace/[workspaceId]/settings/components/settings-empty-state'
import { SettingsSection } from '@/app/workspace/[workspaceId]/settings/components/settings-section/settings-section'

const ROW_CLASSES = 'flex items-center gap-2.5 p-2'
const ROW_STATUS_CLASSES = 'shrink-0 text-[var(--text-muted)] text-caption'

interface MemberRowProps {
  name: string
  email: string
  image: string | null
  /**
   * Muted trailing text, e.g. "Joined 6/3/2026" or "Invite pending".
   * Arena Access → Workspace omits this (`hideRowStatus`); keep optional on sync.
   */
  status?: string
  /** Role control rendered before the actions menu (e.g. a `ChipDropdown`). */
  roleControl?: ReactNode
  /** Trailing actions menu (e.g. the `...` `DropdownMenu`). */
  menu?: ReactNode
}

/**
 * Single member row: avatar, email, status, an optional role control, and an
 * optional actions menu. Shared by the workspace Teammates page and the
 * Organization page so both render identical chrome.
 */
export function MemberRow({ name, email, image, status, roleControl, menu }: MemberRowProps) {
  return (
    <div className={ROW_CLASSES}>
      <Avatar size='xs' name={name} src={image} />
      <OverflowText label={email} className='flex-1 text-[var(--text-body)] text-sm' />
      {/* Arena: Access Workspace passes no status — omit the caption when unset. */}
      {status ? <span className={ROW_STATUS_CLASSES}>{status}</span> : null}
      {roleControl}
      {menu}
    </div>
  )
}

interface MemberSectionProps {
  /** Section label, e.g. "Teammates (3)" or a workspace name with a count. */
  label: ReactNode
  /**
   * Arena seam (Access → Workspace — re-apply on member-list sync): circular
   * count beside the workspace name instead of `Name (N)`. See sync-strategy.md
   * "Workspace settings: Access". Standalone Members leaves this unset.
   */
  countBadge?: number
  /** Renders the empty state instead of the row group. */
  isEmpty?: boolean
  /** Copy shown when {@link isEmpty} is true. */
  emptyText?: string
  /** Member rows. */
  children: ReactNode
}

/**
 * Labeled section wrapping a group of {@link MemberRow}s. Matches the
 * Teammates section rhythm (label, divider, negative-margin row group).
 */
export function MemberSection({
  label,
  countBadge,
  isEmpty = false,
  emptyText = 'No members yet',
  children,
}: MemberSectionProps) {
  const body = isEmpty ? (
    <SettingsEmptyState variant='inline'>{emptyText}</SettingsEmptyState>
  ) : (
    <div className='-mx-2 flex flex-col gap-y-0.5'>{children}</div>
  )

  /*
   * Arena seam (Access → Workspace): name + circular count, not muted `Name (N)`.
   * Keep this branch when merging member-list with upstream SettingsSection-only UI.
   *
   * Upstream (no countBadge — restore by deleting the branch above the return):
   *   return (
   *     <SettingsSection label={label}>
   *       {isEmpty ? (
   *         <SettingsEmptyState variant='inline'>{emptyText}</SettingsEmptyState>
   *       ) : (
   *         <div className='-mx-2 flex flex-col gap-y-0.5'>{children}</div>
   *       )}
   *     </SettingsSection>
   *   )
   */
  if (countBadge !== undefined) {
    return (
      <section className='flex flex-col'>
        <div className='flex items-center gap-2 pl-0.5'>
          <span className='font-medium text-[var(--text-body)] text-sm'>{label}</span>
          <span className='inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[var(--surface-5)] px-1.5 text-[var(--text-muted)] text-caption tabular-nums'>
            {countBadge}
          </span>
        </div>
        <div className='mt-2.5 mb-2 h-px bg-[var(--border)]' />
        {body}
      </section>
    )
  }

  return <SettingsSection label={label}>{body}</SettingsSection>
}
