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
 * Access settings: Teammates renders organization members; Workspace renders
 * workspace teammates. Existing panels keep their invite/search behavior.
 *
 * No outer {@link SettingsPanel} — nested panels would overwrite each other's
 * header registration. Title/description come from the Access nav meta; the
 * active child panel owns search and actions.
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

      {tab === 'teammates' && organizationId ? (
        <TeamManagement
          organizationId={organizationId}
          billingHref={billingHref}
          canInviteMembers={canInviteMembers}
        />
      ) : null}
      {tab === 'teammates' && !organizationId ? (
        <p className='text-[var(--text-muted)] text-sm'>
          Join or create an organization to manage teammates.
        </p>
      ) : null}
      {tab === 'workspace' ? <Teammates /> : null}
    </div>
  )
}
