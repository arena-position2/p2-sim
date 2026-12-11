'use client'

import { type ReactNode, useMemo, useState } from 'react'
import { ChipDropdown, ChipTag, toast } from '@sim/emcn'
import { createLogger } from '@sim/logger'
import { isOrgAdminRole } from '@sim/platform-authz/predicates'
import { getErrorMessage } from '@sim/utils/errors'
import { formatDate } from '@sim/utils/formatting'
import {
  type OrgRole,
  type PermissionType,
  RoleLockTooltip,
  workspaceRoleLockReason,
} from '@/components/permissions'
import type {
  OrganizationRoster,
  RosterMember,
  RosterPendingInvitation,
  RosterWorkspaceAccess,
} from '@/lib/api/contracts/organization'
import type { Member } from '@/lib/workspaces/organization'
import {
  ManageCreditsModal,
  type ManageCreditsTarget,
} from '@/app/workspace/[workspaceId]/settings/components/manage-credits-modal'
import {
  MemberRow,
  MemberSection,
} from '@/app/workspace/[workspaceId]/settings/components/member-list'
import {
  type RowAction,
  RowActionsMenu,
} from '@/app/workspace/[workspaceId]/settings/components/row-actions-menu'
import { SettingsEmptyState } from '@/app/workspace/[workspaceId]/settings/components/settings-empty-state'
import {
  useRemoveWorkspaceMember,
  useUpdateWorkspacePermissions,
} from '@/hooks/queries/invitations'
import {
  useCancelInvitation,
  useResendInvitation,
  useUpdateInvitation,
  useUpdateOrganizationMemberRole,
} from '@/hooks/queries/organization'

const logger = createLogger('OrganizationMemberLists')

const ORG_ROLE_OPTIONS = [
  { value: 'admin', label: 'Admin' },
  { value: 'member', label: 'Member' },
] as const

const WORKSPACE_ROLE_OPTIONS = [
  { value: 'read', label: 'Read' },
  { value: 'write', label: 'Write' },
  { value: 'admin', label: 'Admin' },
] as const

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function copyToClipboard(text: string) {
  void navigator.clipboard.writeText(text)
}

function buildActionsMenu(actions: RowAction[]) {
  // Arena seam (Access): with Copy email hidden, members often have zero
  // actions — skip the ··· trigger. Keep when merging this helper with upstream.
  if (actions.length === 0) return undefined
  return <RowActionsMenu label='Member actions' actions={actions} />
}

interface OrganizationMemberListsProps {
  canManage: boolean
  organizationId: string
  roster: OrganizationRoster | null | undefined
  isLoadingRoster: boolean
  currentUserId: string
  /**
   * The roster filter, owned by the page so it can live in the URL — this
   * component renders the shared `SettingsPanel` search box's results, it does
   * not own the box.
   */
  query: string
  onRemoveMember: (member: Member) => void
  onTransferOwnership?: () => void
  /**
   * Arena seam (Access — re-apply on upstream sync of this file): omit Copy
   * email. Standalone Members keeps Copy email. See sync-strategy.md
   * "Workspace settings: Access".
   */
  hideCopyEmail?: boolean
  /**
   * Arena seam (Access): `'members'` = Teammates tab (org list only);
   * `'workspaces'` = Workspace tab (per-workspace groups); `'all'` = standalone
   * Members page. Do not drop when taking upstream roster UI.
   */
  rosterSections?: 'all' | 'members' | 'workspaces'
  /**
   * Arena seam (Access → Teammates): omit the `Members (N)` heading — flat list
   * under search. Standalone Members keeps the labeled section.
   */
  hideMembersSectionLabel?: boolean
  /**
   * Arena seam (Access → Workspace): when true (org member, not admin/owner),
   * only workspaces the current user can access. Admins/owners see every org
   * workspace.
   */
  limitWorkspacesToCurrentUser?: boolean
  /**
   * Arena seam (Access → Workspace): hide Joined/pending status (avatar · email
   * · role only). Standalone Members keeps status text.
   */
  hideRowStatus?: boolean
}

/**
 * Renders the organization roster as Teammates-style sections: an org-level
 * "Members" section followed by one section per workspace, each listing that
 * workspace's members and pending grants. A single search box filters every
 * section; sections with no matches collapse while a search is active.
 *
 * Arena Access (`/settings/access`) passes the optional props above; default
 * args preserve upstream standalone Members behavior on sync.
 */
export function OrganizationMemberLists({
  canManage,
  organizationId,
  roster,
  isLoadingRoster,
  currentUserId,
  query,
  onRemoveMember,
  onTransferOwnership,
  hideCopyEmail = false,
  rosterSections = 'all',
  hideMembersSectionLabel = false,
  limitWorkspacesToCurrentUser = false,
  hideRowStatus = false,
}: OrganizationMemberListsProps) {
  const [creditsTarget, setCreditsTarget] = useState<ManageCreditsTarget | null>(null)

  const updateMemberRole = useUpdateOrganizationMemberRole()
  const updateInvitation = useUpdateInvitation()
  const updatePermissions = useUpdateWorkspacePermissions()
  const removeWorkspaceMember = useRemoveWorkspaceMember()
  const cancelInvitation = useCancelInvitation()
  const resendInvitation = useResendInvitation()

  const members = useMemo(() => roster?.members ?? [], [roster])
  const pendingInvitations = useMemo(() => roster?.pendingInvitations ?? [], [roster])
  const workspaces = useMemo(() => roster?.workspaces ?? [], [roster])

  const q = query.trim().toLowerCase()
  const matches = (name: string, email: string) =>
    !q || name.toLowerCase().includes(q) || email.toLowerCase().includes(q)

  const isActiveSearch = q.length > 0

  const renderOrgMemberRow = (member: RosterMember) => {
    const isSelf = member.userId === currentUserId
    const isOwner = member.role === 'owner'
    const isExternal = member.role === 'external'
    const editable = canManage && !isSelf && !isOwner && !isExternal
    const canRemove = canManage && !isSelf && !isOwner

    return (
      <MemberRow
        key={`org-member-${member.memberId}`}
        name={member.name}
        email={member.email}
        image={member.image}
        status={
          hideRowStatus
            ? undefined
            : member.suspendedAt
              ? 'Deactivated by your directory'
              : `Joined ${formatDate(new Date(member.createdAt))}`
        }
        roleControl={
          editable ? (
            <ChipDropdown
              value={member.role}
              onChange={(role) =>
                updateMemberRole
                  .mutateAsync({
                    orgId: organizationId,
                    userId: member.userId,
                    role: role as OrgRole,
                  })
                  .catch((error) => logger.error('Failed to update member role', { error }))
              }
              options={ORG_ROLE_OPTIONS}
              matchTriggerWidth={false}
              disabled={updateMemberRole.isPending}
            />
          ) : (
            <ChipTag variant='mono'>{capitalize(member.role)}</ChipTag>
          )
        }
        menu={buildActionsMenu([
          // Arena Access: omit Copy email when `hideCopyEmail`.
          // Upstream always included: { label: 'Copy email', onSelect: () => copyToClipboard(member.email) },
          ...(!hideCopyEmail
            ? [{ label: 'Copy email', onSelect: () => copyToClipboard(member.email) }]
            : []),
          ...(canManage && !isOwner
            ? [
                {
                  label: 'Manage credits',
                  onSelect: () =>
                    setCreditsTarget({
                      userId: member.userId,
                      name: member.name,
                      email: member.email,
                    }),
                },
              ]
            : []),
          ...(canRemove
            ? [
                {
                  label: 'Remove',
                  destructive: true,
                  onSelect: () =>
                    onRemoveMember({
                      id: member.memberId,
                      role: member.role,
                      user: {
                        id: member.userId,
                        name: member.name,
                        email: member.email,
                        image: member.image,
                      },
                    }),
                },
              ]
            : []),
          ...(isSelf && isOwner && onTransferOwnership
            ? [{ label: 'Transfer ownership', onSelect: () => onTransferOwnership() }]
            : []),
        ])}
      />
    )
  }

  const renderInviteRow = (
    invitation: RosterPendingInvitation,
    keyPrefix: string,
    roleControl: ReactNode
  ) => (
    <MemberRow
      key={`${keyPrefix}-${invitation.id}`}
      name={invitation.inviteeName ?? invitation.email}
      email={invitation.email}
      image={invitation.inviteeImage}
      status={hideRowStatus ? undefined : 'Invite pending'}
      roleControl={roleControl}
      menu={buildActionsMenu([
        ...(!hideCopyEmail
          ? [{ label: 'Copy email', onSelect: () => copyToClipboard(invitation.email) }]
          : []),
        ...(canManage
          ? [
              {
                label: 'Resend invite',
                onSelect: () =>
                  resendInvitation
                    .mutateAsync({ invitationId: invitation.id, orgId: organizationId })
                    .catch((error) => logger.error('Failed to resend invitation', { error })),
              },
              {
                label: 'Revoke invite',
                destructive: true,
                onSelect: () =>
                  cancelInvitation
                    .mutateAsync({ invitationId: invitation.id, orgId: organizationId })
                    .catch((error) => logger.error('Failed to revoke invitation', { error })),
              },
            ]
          : []),
      ])}
    />
  )

  const renderOrgInviteRow = (invitation: RosterPendingInvitation) => {
    const isExternal = invitation.membershipIntent === 'external'
    const roleControl =
      isExternal || !canManage ? (
        <ChipTag variant='mono'>
          {isExternal ? 'External' : invitation.role === 'admin' ? 'Admin' : 'Member'}
        </ChipTag>
      ) : (
        <ChipDropdown
          value={invitation.role === 'admin' ? 'admin' : 'member'}
          onChange={(role) =>
            updateInvitation
              .mutateAsync({
                orgId: organizationId,
                invitationId: invitation.id,
                role: role as OrgRole,
              })
              .catch((error) => logger.error('Failed to update invitation role', { error }))
          }
          options={ORG_ROLE_OPTIONS}
          matchTriggerWidth={false}
          disabled={updateInvitation.isPending}
        />
      )
    return renderInviteRow(invitation, 'org-invite', roleControl)
  }

  const renderWorkspaceMemberRow = (
    member: RosterMember,
    workspaceId: string,
    access: RosterWorkspaceAccess
  ) => {
    const isSelf = member.userId === currentUserId
    const wouldDemoteSelf = isSelf && access.permission === 'admin'
    /**
     * Every reason here has a matching server guard, so a locked control is one
     * the route would have refused. Derived from the roster payload rather than
     * from the org role alone, which missed the workspace owner and the billing
     * account.
     */
    const lockReason = workspaceRoleLockReason(access.roleSource, {
      isBilledAccount: access.isBilledAccount,
    })
    const disabled =
      !canManage || lockReason !== null || wouldDemoteSelf || updatePermissions.isPending
    const canRemoveFromWorkspace = canManage && !isOrgAdminRole(member.role) && !isSelf

    return (
      <MemberRow
        key={`ws-${workspaceId}-member-${member.memberId}`}
        name={member.name}
        email={member.email}
        image={member.image}
        status={
          hideRowStatus
            ? undefined
            : member.suspendedAt
              ? 'Deactivated by your directory'
              : `Joined ${formatDate(new Date(member.createdAt))}`
        }
        roleControl={
          <RoleLockTooltip reason={lockReason}>
            <ChipDropdown
              value={access.permission}
              onChange={(permission) =>
                updatePermissions
                  .mutateAsync({
                    workspaceId,
                    organizationId,
                    updates: [{ userId: member.userId, permissions: permission as PermissionType }],
                  })
                  .catch((error) =>
                    logger.error('Failed to update workspace permission', { error })
                  )
              }
              options={WORKSPACE_ROLE_OPTIONS}
              matchTriggerWidth={false}
              disabled={disabled}
            />
          </RoleLockTooltip>
        }
        menu={buildActionsMenu([
          ...(!hideCopyEmail
            ? [{ label: 'Copy email', onSelect: () => copyToClipboard(member.email) }]
            : []),
          ...(canRemoveFromWorkspace
            ? [
                {
                  label: 'Remove from workspace',
                  destructive: true,
                  onSelect: () =>
                    removeWorkspaceMember
                      .mutateAsync({ userId: member.userId, workspaceId, organizationId })
                      .catch((error) => {
                        logger.error('Failed to remove workspace member', { error })
                        toast.error("Couldn't remove member", {
                          description: getErrorMessage(error, 'Please try again in a moment.'),
                        })
                      }),
                },
              ]
            : []),
        ])}
      />
    )
  }

  const renderWorkspaceInviteRow = (
    invitation: RosterPendingInvitation,
    workspaceId: string,
    access: RosterWorkspaceAccess
  ) => {
    const roleControl = (
      <ChipDropdown
        value={access.permission}
        onChange={(permission) =>
          updateInvitation
            .mutateAsync({
              orgId: organizationId,
              invitationId: invitation.id,
              grants: [{ workspaceId, permission: permission as PermissionType }],
            })
            .catch((error) => logger.error('Failed to update invitation grant', { error }))
        }
        options={WORKSPACE_ROLE_OPTIONS}
        matchTriggerWidth={false}
        disabled={!canManage || updateInvitation.isPending}
      />
    )
    return renderInviteRow(invitation, `ws-${workspaceId}-invite`, roleControl)
  }

  const filteredOrgMembers = members.filter((m) => matches(m.name, m.email))
  const orgPending = pendingInvitations.filter((inv) => inv.kind === 'organization')
  const filteredOrgPending = orgPending.filter((inv) =>
    matches(inv.inviteeName ?? inv.email, inv.email)
  )
  const orgRowCount = members.length + orgPending.length
  const hasOrgMatches = filteredOrgMembers.length + filteredOrgPending.length > 0
  const showMembersSection = !isActiveSearch || hasOrgMatches

  /**
   * Group each workspace's members and pending invites once per roster change.
   * Indexed by a single pass over the roster rather than a `.find` per
   * workspace × member — that inner scan made this O(workspaces × members ×
   * access-entries). Members are appended in roster order, so each group keeps
   * the same ordering the per-workspace scan produced.
   */
  const workspaceGroups = useMemo(() => {
    const membersByWorkspace = new Map<
      string,
      { member: RosterMember; access: RosterWorkspaceAccess }[]
    >()
    for (const member of members) {
      const seen = new Set<string>()
      for (const access of member.workspaces) {
        if (seen.has(access.workspaceId)) continue
        seen.add(access.workspaceId)
        const entries = membersByWorkspace.get(access.workspaceId)
        if (entries) entries.push({ member, access })
        else membersByWorkspace.set(access.workspaceId, [{ member, access }])
      }
    }

    const invitesByWorkspace = new Map<
      string,
      { invitation: RosterPendingInvitation; access: RosterWorkspaceAccess }[]
    >()
    for (const invitation of pendingInvitations) {
      const seen = new Set<string>()
      for (const access of invitation.workspaces) {
        if (seen.has(access.workspaceId)) continue
        seen.add(access.workspaceId)
        const entries = invitesByWorkspace.get(access.workspaceId)
        if (entries) entries.push({ invitation, access })
        else invitesByWorkspace.set(access.workspaceId, [{ invitation, access }])
      }
    }

    return workspaces.map((workspace) => ({
      workspace,
      workspaceMembers: membersByWorkspace.get(workspace.id) ?? [],
      workspaceInvites: invitesByWorkspace.get(workspace.id) ?? [],
    }))
  }, [workspaces, members, pendingInvitations])

  // Arena: Access tabs drive section visibility via `rosterSections` (defaults = all).
  const showOrgMembers = rosterSections === 'all' || rosterSections === 'members'
  const showWorkspaceSections = rosterSections === 'all' || rosterSections === 'workspaces'
  // Arena: Access → Workspace uses name + circular count badge (MemberSection.countBadge).
  const useWorkspaceCountBadge = rosterSections === 'workspaces'

  // Arena: Access → Workspace member view — only workspaces the caller can access.
  const visibleWorkspaceGroups = useMemo(() => {
    if (!limitWorkspacesToCurrentUser) return workspaceGroups
    return workspaceGroups.filter(({ workspaceMembers }) =>
      workspaceMembers.some(({ member }) => member.userId === currentUserId)
    )
  }, [workspaceGroups, limitWorkspacesToCurrentUser, currentUserId])

  const membersEmpty =
    !isLoadingRoster && filteredOrgMembers.length + filteredOrgPending.length === 0
  const membersEmptyText = isActiveSearch ? `No members matching “${query}”` : 'No members yet'
  const memberRows = (
    <>
      {filteredOrgMembers.map(renderOrgMemberRow)}
      {filteredOrgPending.map(renderOrgInviteRow)}
    </>
  )

  return (
    <>
      {/* Arena: Access → Teammates — flat list, no `Members (N)` heading. */}
      {showOrgMembers && showMembersSection && hideMembersSectionLabel ? (
        membersEmpty ? (
          <SettingsEmptyState variant='inline'>{membersEmptyText}</SettingsEmptyState>
        ) : (
          <div className='-mx-2 flex flex-col gap-y-0.5'>{memberRows}</div>
        )
      ) : null}

      {/* Upstream / standalone Members keeps the labeled section. */}
      {showOrgMembers && showMembersSection && !hideMembersSectionLabel ? (
        <MemberSection
          label={`Members (${orgRowCount})`}
          isEmpty={membersEmpty}
          emptyText={membersEmptyText}
        >
          {memberRows}
        </MemberSection>
      ) : null}

      {/* Arena: Access → Workspace groups; admin sees all, member sees accessible only. */}
      {showWorkspaceSections &&
        visibleWorkspaceGroups.map(({ workspace, workspaceMembers, workspaceInvites }) => {
          const visibleMembers = workspaceMembers.filter(({ member }) =>
            matches(member.name, member.email)
          )
          const visibleInvites = workspaceInvites.filter(({ invitation }) =>
            matches(invitation.inviteeName ?? invitation.email, invitation.email)
          )
          const totalCount = workspaceMembers.length + workspaceInvites.length
          const hasMatches = visibleMembers.length + visibleInvites.length > 0

          if (isActiveSearch && !hasMatches) return null

          return (
            <MemberSection
              key={`workspace-${workspace.id}`}
              label={useWorkspaceCountBadge ? workspace.name : `${workspace.name} (${totalCount})`}
              countBadge={useWorkspaceCountBadge ? totalCount : undefined}
              isEmpty={visibleMembers.length + visibleInvites.length === 0}
              emptyText={
                isActiveSearch ? `No members matching “${query}”` : 'No members in this workspace'
              }
            >
              {visibleMembers.map(({ member, access }) =>
                renderWorkspaceMemberRow(member, workspace.id, access)
              )}
              {visibleInvites.map(({ invitation, access }) =>
                renderWorkspaceInviteRow(invitation, workspace.id, access)
              )}
            </MemberSection>
          )
        })}

      {canManage && (
        <ManageCreditsModal
          key={creditsTarget?.userId ?? 'none'}
          open={creditsTarget !== null}
          onOpenChange={(open) => {
            if (!open) setCreditsTarget(null)
          }}
          organizationId={organizationId}
          member={creditsTarget}
        />
      )}
    </>
  )
}
