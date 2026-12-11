'use client'

import { useMemo } from 'react'
import { ChipTag } from '@sim/emcn'
import { useQueries } from '@tanstack/react-query'
import { ApiClientError } from '@/lib/api/client/errors'
import { requestJson } from '@/lib/api/client/request'
import { getWorkspacePermissionsContract, type WorkspacePermissions } from '@/lib/api/contracts'
import {
  MemberRow,
  MemberSection,
} from '@/app/workspace/[workspaceId]/settings/components/member-list'
import { SettingsEmptyState } from '@/app/workspace/[workspaceId]/settings/components/settings-empty-state'
import {
  useWorkspacesQuery,
  WORKSPACE_PERMISSIONS_STALE_TIME,
  workspaceKeys,
} from '@/hooks/queries/workspace'

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1)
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
 * permissions list. Admins keep {@link OrganizationMemberLists} roster groups.
 */
export function AccessMemberWorkspaces({ organizationId, query }: AccessMemberWorkspacesProps) {
  const { data: workspaces = [], isPending: isLoadingWorkspaces } = useWorkspacesQuery()

  const orgWorkspaces = useMemo(
    () => workspaces.filter((workspace) => workspace.organizationId === organizationId),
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

  const q = query.trim().toLowerCase()
  const isActiveSearch = q.length > 0

  if (isLoadingWorkspaces) {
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
    const visible = isActiveSearch
      ? users.filter(
          (user) =>
            user.email.toLowerCase().includes(q) || (user.name?.toLowerCase().includes(q) ?? false)
        )
      : users

    if (isActiveSearch && visible.length === 0) return null

    return (
      <MemberSection
        key={workspace.id}
        label={workspace.name}
        countBadge={users.length}
        isEmpty={visible.length === 0}
        emptyText={
          isActiveSearch ? `No members matching “${query}”` : 'No members in this workspace'
        }
      >
        {visible.map((user) => (
          <MemberRow
            key={`${workspace.id}-${user.userId}`}
            name={user.name ?? user.email}
            email={user.email}
            image={user.image}
            roleControl={<ChipTag variant='mono'>{capitalize(user.permissionType)}</ChipTag>}
          />
        ))}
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
