import type { ToolConfig } from '@/tools/types'
import type { GetProjectFilesParams, GetProjectFilesResponse } from './types'

export const getProjectFilesTool: ToolConfig<GetProjectFilesParams, GetProjectFilesResponse> = {
  id: 'figma_get_project_files',
  effect: 'read',
  name: 'Get Project Files',
  description:
    'Retrieve files from a Figma folder (formerly project). Requires the folders:read token scope.',
  version: '1.0.0',
  params: {
    projectId: {
      type: 'string',
      description: 'Figma folder/project ID',
      required: true,
      visibility: 'user-or-llm',
    },
    branch_data: {
      type: 'boolean',
      description: 'Include branch data (optional)',
      required: false,
      visibility: 'user-or-llm',
    },
  },
  request: {
    url: (params) => {
      const queryParams = new URLSearchParams()
      if (params.branch_data !== undefined)
        queryParams.append('branch_data', params.branch_data.toString())

      // v2 folders API replaces deprecated GET /v1/projects/{id}/files.
      return `https://api.figma.com/v2/folders/${params.projectId}/files${
        queryParams.toString() ? `?${queryParams.toString()}` : ''
      }`
    },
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
    const rawFiles = Array.isArray(data.files) ? data.files : []
    const files = rawFiles.map(
      (file: {
        key?: string
        name?: string
        last_modified?: string
        lastModified?: string
        thumbnail_url?: string
        thumbnailUrl?: string
      }) => ({
        key: file.key || '',
        name: file.name || '',
        lastModified: file.last_modified || file.lastModified || '',
        thumbnailUrl: file.thumbnail_url || file.thumbnailUrl || '',
        version: '1',
        role: 'viewer',
        editorType: 'figma',
        linkAccess: 'private',
      })
    )

    return {
      success: true,
      output: {
        content: `Successfully retrieved ${files.length} files from folder`,
        metadata: {
          files,
          projectId: params?.projectId || data.folder_id || data.project_id || '',
        },
      },
    }
  },
  outputs: {
    content: {
      type: 'string',
      description: 'Files data and summary',
    },
    metadata: {
      type: 'object',
      description: 'Files metadata',
      properties: {
        files: {
          type: 'array',
          description: 'Array of file objects',
          items: {
            type: 'object',
            properties: {
              key: { type: 'string', description: 'File key' },
              name: { type: 'string', description: 'File name' },
              lastModified: { type: 'string', description: 'Last modified timestamp' },
              thumbnailUrl: { type: 'string', description: 'Thumbnail URL' },
              version: { type: 'string', description: 'File version' },
              role: { type: 'string', description: 'User role' },
              editorType: { type: 'string', description: 'Editor type' },
              linkAccess: { type: 'string', description: 'Link access level' },
            },
          },
        },
        projectId: { type: 'string', description: 'Folder/project ID' },
      },
    },
  },
}
