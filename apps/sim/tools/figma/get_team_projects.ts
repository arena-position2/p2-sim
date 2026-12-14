import type { ToolConfig } from '@/tools/types'
import type { GetTeamProjectsParams, GetTeamProjectsResponse } from './types'

export const getTeamProjectsTool: ToolConfig<GetTeamProjectsParams, GetTeamProjectsResponse> = {
  id: 'figma_get_team_projects',
  effect: 'read',
  name: 'Get Team Projects',
  description:
    'Retrieve top-level folders (formerly projects) from a Figma team. Requires the folders:read token scope.',
  version: '1.0.0',
  params: {
    teamId: {
      type: 'string',
      description: 'Figma team ID',
      required: true,
      visibility: 'user-or-llm',
    },
  },
  request: {
    // Figma renamed projects → folders. v1 /projects needs projects:read;
    // v2 /folders works with folders:read (what current PATs grant).
    url: (params) => `https://api.figma.com/v2/teams/${params.teamId}/folders`,
    method: 'GET',
    headers: () => ({
      'X-Figma-Token': process.env.FIGMA_API_KEY || '',
    }),
  },
  transformResponse: async (response, params) => {
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(
        `Figma API error: ${response.status} ${response.statusText}. ${
          errorData.message || 'Unknown error'
        }`
      )
    }

    const data = await response.json()
    const folders = Array.isArray(data.folders) ? data.folders : []
    // Keep the existing `projects` output shape so workflows that read it still work.
    const projects = folders.map(
      (folder: {
        id?: string
        name?: string
        created_at?: string
        updated_at?: string
        thumbnail_url?: string | null
      }) => ({
        id: folder.id || '',
        name: folder.name || '',
        created_at: folder.created_at || '',
        modified_at: folder.updated_at || '',
        thumbnail_url: folder.thumbnail_url || undefined,
      })
    )

    return {
      success: true,
      output: {
        content: `Retrieved ${projects.length} folders (projects) from team`,
        metadata: {
          projects,
          teamId: params?.teamId || data.team_id || '',
        },
      },
    }
  },
  outputs: {
    content: {
      type: 'string',
      description: 'Folders/projects data and summary',
    },
    metadata: {
      type: 'object',
      description: 'Folders (projects) metadata',
      properties: {
        projects: {
          type: 'array',
          description: 'Array of folder/project objects',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', description: 'Folder/project ID' },
              name: { type: 'string', description: 'Folder/project name' },
              created_at: { type: 'string', description: 'Creation timestamp' },
              modified_at: { type: 'string', description: 'Last modified timestamp' },
              thumbnail_url: { type: 'string', description: 'Thumbnail URL' },
            },
          },
        },
        teamId: { type: 'string', description: 'Team ID' },
      },
    },
  },
}
