/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import { contractUrl } from '@/lib/api/client/request'
import {
  listWorkspaceFilesContract,
  searchWorkspaceFilesContract,
} from '@/lib/api/contracts/workspace-files'
import {
  workspaceFileListParams,
  workspaceFileListQuery,
} from '@/hooks/queries/utils/workspace-file-keys'

const PARAMS = { id: 'ws-1' }

describe('workspace file folder filters on the wire', () => {
  it('sends `root` for the root list, so it never reads as every folder', () => {
    const url = contractUrl(listWorkspaceFilesContract, {
      params: PARAMS,
      query: workspaceFileListQuery(
        workspaceFileListParams({ folderId: null, sortBy: 'updatedAt', sortOrder: 'desc' }),
        null
      ),
    })
    expect(new URL(url, 'http://localhost').searchParams.get('folderId')).toBe('root')
  })

  it('sends no folder for a whole-workspace list', () => {
    const url = contractUrl(listWorkspaceFilesContract, {
      params: PARAMS,
      query: workspaceFileListQuery(
        workspaceFileListParams({ sortBy: 'updatedAt', sortOrder: 'desc' }),
        null
      ),
    })
    expect(new URL(url, 'http://localhost').searchParams.has('folderId')).toBe(false)
  })

  it('sends `root` for a search confined to the root', () => {
    const url = contractUrl(searchWorkspaceFilesContract, {
      params: PARAMS,
      query: { q: 'notes', folderId: 'root', recursive: false, limit: 20 },
    })
    expect(new URL(url, 'http://localhost').searchParams.get('folderId')).toBe('root')
  })
})
