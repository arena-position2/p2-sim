'use client'

import { cn } from '@sim/emcn'
import { useQueryStates } from 'nuqs'
import {
  type AccessTab,
  accessParsers,
  accessUrlKeys,
} from '@/app/workspace/[workspaceId]/settings/components/access/search-params'
import { TeamManagement } from '@/app/workspace/[workspaceId]/settings/components/team-management/team-management'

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
 * Arena seam (re-apply on upstream sync — see docs/upstream/sync-strategy.md
 * "Workspace settings: Access"): `/settings/access` replaces left-nav Teammates
 * + Members with one Access page and two tabs.
 *
 * Mapping (old → new):
 * - Teammates tab = old Members — org member list only (no section label, no Copy
 *   email; owner/admin/member role behavior unchanged; org Invite deferred)
 * - Workspace tab = old Teammates scope, grouped by workspace —
 *   owner/admin: every org workspace + its users
 *   member: only workspaces they can access + those users
 *
 * Left-nav Teammates/Members stay catalog-only (sidebar filters them out). Do not
 * drop this page, nav id `access`, or the embedded wiring on sync.
 *
 * Upstream has no Access page — Teammates and Members are separate settings
 * sections. On sync, keep this module; if Access is retired, restore left-nav
 * visibility from the commented upstream snippets in settings-sidebar /
 * use-visible-settings-navigation.
 */
export function Access({ organizationId, billingHref, canInviteMembers }: AccessProps) {
  const [{ tab }, setAccessParams] = useQueryStates(accessParsers, accessUrlKeys)

  return (
    <div className='flex flex-col gap-6'>
      {/* Arena: Access tablist — keep under the settings header on sync. */}
      <div
        className='flex gap-6 border-[var(--border)] border-b'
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
                '-mb-px border-b-2 px-0.5 pb-2.5 text-sm transition-colors',
                active
                  ? 'border-[var(--text-body)] font-medium text-[var(--text-body)]'
                  : 'border-transparent text-[var(--text-muted)] hover-hover:text-[var(--text-secondary)]'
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

      {/*
        Arena seam: both tabs use TeamManagement `embedded` + `embeddedRoster`.
        Standalone `/settings/organization` (Members) and `/settings/teammates`
        stay unchanged — do not replace them with this page on sync.
      */}
      {organizationId ? (
        tab === 'teammates' || tab === 'workspace' ? (
          <TeamManagement
            organizationId={organizationId}
            billingHref={billingHref}
            canInviteMembers={canInviteMembers}
            embedded
            embeddedRoster={tab === 'workspace' ? 'workspaces' : 'members'}
          />
        ) : null
      ) : (
        <p className='text-[var(--text-muted)] text-sm'>
          Join or create an organization to manage access.
        </p>
      )}
    </div>
  )
}
