'use client'

import { useMemo } from 'react'
import { ChipDropdown, ChipTag, toast } from '@sim/emcn'
import { getErrorMessage } from '@sim/utils/errors'
import { compareStrings } from '@sim/utils/string'
import { useQueries } from '@tanstack/react-query'
import {
  RoleLockTooltip,
  workspaceMemberRemovalLockReason,
  workspaceRoleLockReason,
} from '@/components/permissions'
import { canMutateWorkspaceSettingsSection } from '@/components/settings/navigation'
import { ApiClientError } from '@/lib/api/client/errors'
import { requestJson } from '@/lib/api/client/request'
import {
  getWorkspacePermissionsContract,
  type WorkspacePermission,
  type WorkspacePermissions,
  type WorkspaceUser,
} from '@/lib/api/contracts'
import {
  MemberRow,
  MemberSection,
} from '@/app/workspace/[workspaceId]/settings/components/member-list'
import { RowActionsMenu } from '@/app/workspace/[workspaceId]/settings/components/row-actions-menu'
import { SettingsEmptyState } from '@/app/workspace/[workspaceId]/settings/components/settings-empty-state'
import {
  pendingInvitationsQueryOptions,
  useCancelWorkspaceInvitation,
  useRemoveWorkspaceMember,
  useResendWorkspaceInvitation,
  useUpdateWorkspacePermissions,
  type WorkspaceInvitation,
} from '@/hooks/queries/invitations'
import {
  useWorkspacesQuery,
  WORKSPACE_PERMISSIONS_STALE_TIME,
  workspaceKeys,
} from '@/hooks/queries/workspace'

const ROLE_OPTIONS = [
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

function buildInviteLink(invitationId: string, token: string) {
  return `${window.location.origin}/invite/${invitationId}?token=${token}`
}

async function fetchWorkspacePermissions(
  workspaceId: string,
  signal?: AbortSignal
): Promise<WorkspacePermissions> {
  try {
    return await requestJson(getWorkspacePermissionsContract, {
      params: { id: workspaceId },
      signal,
    })
  } catch (error) {
    if (error instanceof ApiClientError && (error.status === 404 || error.status === 403)) {
      return { users: [], total: 0 }
    }
    throw error
  }
}

interface AccessMemberWorkspacesProps {
  organizationId: string
  query: string
}

/**
 * Arena seam (Access → Workspace for org members — re-apply on sync):
 * Org roster redacts workspace grants for non-admins (`workspaces: []`), so the
 * Workspace tab falls back to the caller's org workspaces + each workspace's
 * permissions list (and pending invites). When the viewer is a workspace admin,
 * role changes, Remove, and invite actions match old Teammates. Org admins/owners
 * keep {@link OrganizationMemberLists}.
 */
export function AccessMemberWorkspaces({ organizationId, query }: AccessMemberWorkspacesProps) {
  const { data: workspaces = [], isPending: isLoadingWorkspaces } = useWorkspacesQuery()
  const removeMember = useRemoveWorkspaceMember()
  const updatePermissions = useUpdateWorkspacePermissions()
  const resendInvitation = useResendWorkspaceInvitation()
  const cancelInvitation = useCancelWorkspaceInvitation()

  const orgWorkspaces = useMemo(
    () =>
      workspaces
        .filter((workspace) => workspace.organizationId === organizationId)
        .slice()
        .sort((left, right) => compareStrings(left.name, right.name)),
    [workspaces, organizationId]
  )

  const permissionQueries = useQueries({
    queries: orgWorkspaces.map((workspace) => ({
      queryKey: workspaceKeys.permissions(workspace.id),
      queryFn: ({ signal }: { signal?: AbortSignal }) =>
        fetchWorkspacePermissions(workspace.id, signal),
      staleTime: WORKSPACE_PERMISSIONS_STALE_TIME,
    })),
  })

  const invitationQueries = useQueries({
    queries: orgWorkspaces.map((workspace) => pendingInvitationsQueryOptions(workspace.id)),
  })

  const q = query.trim().toLowerCase()
  const isActiveSearch = q.length > 0
  const isPermissionsLoading = permissionQueries.some((result) => result.isPending)
  const isInvitationsLoading = invitationQueries.some((result) => result.isPending)

  if (isLoadingWorkspaces || isPermissionsLoading || isInvitationsLoading) {
    return <SettingsEmptyState variant='inline'>Loading workspaces…</SettingsEmptyState>
  }

  if (orgWorkspaces.length === 0) {
    return (
      <SettingsEmptyState variant='inline'>
        You do not have access to any workspaces in this organization.
      </SettingsEmptyState>
    )
  }

  const sections = orgWorkspaces.map((workspace, index) => {
    const permissions = permissionQueries[index]?.data
    const users = permissions?.users ?? []
    const invitations = invitationQueries[index]?.data ?? []
    const viewer = permissions?.viewer
    const canManage = canMutateWorkspaceSettingsSection('teammates', {
      canEdit: viewer?.permissionType === 'write' || viewer?.permissionType === 'admin',
      canAdmin: Boolean(viewer?.isAdmin),
    })

    const visibleUsers = isActiveSearch
      ? users.filter(
          (user) =>
            user.email.toLowerCase().includes(q) || (user.name?.toLowerCase().includes(q) ?? false)
        )
      : users
    const visibleInvites = isActiveSearch
      ? invitations.filter((invite) => invite.email.toLowerCase().includes(q))
      : invitations

    const totalCount = users.length + invitations.length
    if (isActiveSearch && visibleUsers.length + visibleInvites.length === 0) return null

    return (
      <MemberSection
        key={workspace.id}
        label={workspace.name}
        countBadge={totalCount}
        isEmpty={visibleUsers.length + visibleInvites.length === 0}
        emptyText={
          isActiveSearch ? `No members matching “${query}”` : 'No members in this workspace'
        }
      >
        {visibleUsers.map((user) =>
          renderWorkspaceUserRow({
            user,
            workspaceId: workspace.id,
            canManage,
            viewerUserId: viewer?.userId,
            updatePending: updatePermissions.isPending,
            removePending: removeMember.isPending,
            onRoleChange: (permission) => {
              if (permission === user.permissionType) return
              updatePermissions.mutate(
                {
                  workspaceId: workspace.id,
                  updates: [{ userId: user.userId, permissions: permission }],
                },
                {
                  onError: (error) => {
                    toast.error("Couldn't update access", {
                      description: getErrorMessage(error, 'Please try again in a moment.'),
                    })
                  },
                }
              )
            },
            onRemove: () => {
              removeMember.mutate(
                { userId: user.userId, workspaceId: workspace.id },
                {
                  onError: (error) => {
                    toast.error("Couldn't remove teammate", {
                      description: getErrorMessage(error, 'Please try again in a moment.'),
                    })
                  },
                }
              )
            },
          })
        )}
        {visibleInvites.map((invite) =>
          renderPendingInviteRow({
            invite,
            workspaceId: workspace.id,
            canManage,
            onResend: () => {
              if (!invite.invitationId) return
              resendInvitation.mutate({
                invitationId: invite.invitationId,
                workspaceId: workspace.id,
              })
            },
            onCancel: () => {
              if (!invite.invitationId) return
              cancelInvitation.mutate({
                invitationId: invite.invitationId,
                workspaceId: workspace.id,
              })
            },
          })
        )}
      </MemberSection>
    )
  })

  const hasVisible = sections.some((section) => section !== null)
  if (!hasVisible) {
    return (
      <SettingsEmptyState variant='inline'>
        {isActiveSearch ? `No members matching “${query}”` : 'No workspaces to show'}
      </SettingsEmptyState>
    )
  }

  return <div className='flex flex-col gap-6'>{sections}</div>
}

function renderWorkspaceUserRow({
  user,
  workspaceId,
  canManage,
  viewerUserId,
  updatePending,
  removePending,
  onRoleChange,
  onRemove,
}: {
  user: WorkspaceUser
  workspaceId: string
  canManage: boolean
  viewerUserId: string | undefined
  updatePending: boolean
  removePending: boolean
  onRoleChange: (permission: WorkspacePermission) => void
  onRemove: () => void
}) {
  const isSelf = user.userId === viewerUserId
  const lockReason = workspaceRoleLockReason(user.roleSource, {
    isBilledAccount: user.isBilledAccount,
  })
  const roleDisabled = !canManage || isSelf || lockReason !== null || updatePending
  const removalLockReason = workspaceMemberRemovalLockReason({
    isOrgAdmin: user.isOrgAdmin,
    isBilledAccount: user.isBilledAccount,
  })
  const canRemove = canManage && !isSelf

  const roleControl = canManage ? (
    <RoleLockTooltip reason={lockReason}>
      <ChipDropdown
        value={user.permissionType}
        onChange={(permission) => onRoleChange(permission as WorkspacePermission)}
        options={ROLE_OPTIONS}
        matchTriggerWidth={false}
        disabled={roleDisabled}
      />
    </RoleLockTooltip>
  ) : (
    <ChipTag variant='mono'>{capitalize(user.permissionType)}</ChipTag>
  )

  const menu = canRemove ? (
    <RowActionsMenu
      label='Member actions'
      actions={[
        {
          label: 'Remove',
          destructive: true,
          disabled: removalLockReason !== null || removePending,
          tooltip: removalLockReason ?? undefined,
          onSelect: onRemove,
        },
      ]}
    />
  ) : undefined

  return (
    <MemberRow
      key={`${workspaceId}-${user.userId}`}
      name={user.name ?? user.email}
      email={user.email}
      image={user.image}
      roleControl={roleControl}
      menu={menu}
    />
  )
}

function renderPendingInviteRow({
  invite,
  workspaceId,
  canManage,
  onResend,
  onCancel,
}: {
  invite: WorkspaceInvitation
  workspaceId: string
  canManage: boolean
  onResend: () => void
  onCancel: () => void
}) {
  const roleControl = canManage ? (
    <ChipDropdown
      value={invite.permissionType}
      onChange={() => {}}
      options={ROLE_OPTIONS}
      matchTriggerWidth={false}
      disabled
    />
  ) : (
    <ChipTag variant='mono'>{capitalize(invite.permissionType)}</ChipTag>
  )

  const menu = canManage ? (
    <RowActionsMenu
      label='Invitation actions'
      actions={[
        {
          label: 'Resend invite',
          onSelect: onResend,
        },
        ...(invite.invitationId && invite.token
          ? [
              {
                label: 'Copy invite link',
                onSelect: () => {
                  if (invite.invitationId && invite.token) {
                    copyToClipboard(buildInviteLink(invite.invitationId, invite.token))
                  }
                },
              },
            ]
          : []),
        {
          label: 'Revoke invite',
          destructive: true,
          onSelect: onCancel,
        },
      ]}
    />
  ) : undefined

  return (
    <MemberRow
      key={`${workspaceId}-invite-${invite.invitationId ?? invite.email}`}
      name={invite.email}
      email={invite.email}
      image={null}
      roleControl={roleControl}
      menu={menu}
    />
  )
}
