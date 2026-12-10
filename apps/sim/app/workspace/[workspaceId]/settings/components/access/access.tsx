'use client'

import { cn } from '@sim/emcn'
import { useQueryStates } from 'nuqs'
import {
  type AccessTab,
  accessParsers,
  accessUrlKeys,
} from '@/app/workspace/[workspaceId]/settings/components/access/search-params'
import { TeamManagement } from '@/app/workspace/[workspaceId]/settings/components/team-management/team-management'
import { Teammates } from '@/app/workspace/[workspaceId]/settings/components/teammates/teammates'

const TABS: { id: AccessTab; label: string }[] = [
  { id: 'teammates', label: 'Teammates' },
  { id: 'workspace', label: 'Workspace' },
]

interface AccessProps {
  organizationId: string | null
  billingHref: string
  canInviteMembers?: boolean
}

/**
 * Arena seam (re-apply on upstream sync): settings `/access` with Teammates /
 * Workspace tabs. Teammates embeds {@link TeamManagement} with org Members
 * only; Workspace embeds {@link TeamManagement} with every workspace's access
 * list (owners/admins) or {@link Teammates} for the current workspace otherwise.
 * Children must keep `embedded` / `listSections` so search/CTAs sit under these
 * tabs — Invite to organization is deferred; Workspace CTA is "Add to
 * workspace"; Copy email and Organization membership are suppressed via the
 * embedded props. Do not drop this page, its nav id `access`, or the
 * `embedded` wiring on the child panels when taking upstream settings.
 */
export function Access({ organizationId, billingHref, canInviteMembers }: AccessProps) {
  const [{ tab }, setAccessParams] = useQueryStates(accessParsers, accessUrlKeys)

  return (
    <div className='flex flex-col gap-6'>
      <div
        className='flex gap-4 border-[var(--border)] border-b'
        role='tablist'
        aria-label='Access sections'
      >
        {TABS.map((item) => {
          const active = tab === item.id
          return (
            <button
              key={item.id}
              type='button'
              role='tab'
              aria-selected={active}
              className={cn(
                '-mb-px border-b-2 px-0 pb-2 text-sm transition-colors',
                active
                  ? 'border-[var(--text-body)] text-[var(--text-body)]'
                  : 'border-transparent text-[var(--text-muted)] hover-hover:text-[var(--text-body)]'
              )}
              onClick={() => {
                if (item.id !== tab) void setAccessParams({ tab: item.id })
              }}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      {/* Arena: keep `embedded` + `listSections` — standalone Members/Teammates unchanged. */}
      {tab === 'teammates' && organizationId ? (
        <TeamManagement
          organizationId={organizationId}
          billingHref={billingHref}
          canInviteMembers={canInviteMembers}
          embedded
          listSections='members'
        />
      ) : null}
      {tab === 'teammates' && !organizationId ? (
        <p className='text-[var(--text-muted)] text-sm'>
          Join or create an organization to manage teammates.
        </p>
      ) : null}
      {tab === 'workspace' && organizationId ? (
        <TeamManagement
          organizationId={organizationId}
          billingHref={billingHref}
          canInviteMembers={canInviteMembers}
          embedded
          listSections='workspaces'
        />
      ) : null}
      {tab === 'workspace' && !organizationId ? <Teammates embedded /> : null}
    </div>
  )
}
