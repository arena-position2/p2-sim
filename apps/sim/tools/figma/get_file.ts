import type { ToolConfig } from '@/tools/types'
import type { GetFileParams, GetFileResponse } from './types'
import { formatFigmaDesignContent, normalizeNodeIds, resolveFigmaTarget } from './utils'

export const getFileTool: ToolConfig<GetFileParams, GetFileResponse> = {
  id: 'get_file',
  name: 'Get Figma File',
  description: 'Retrieve a Figma file and its contents from a Figma link or file key',
  version: '1.0.0',
  params: {
    figmaUrl: {
      type: 'string',
      description:
        'Figma file, design, prototype, or board link. The file key is read from it and the whole file is returned',
      required: false,
      visibility: 'user-or-llm',
    },
    fileKey: {
      type: 'string',
      description: 'Figma file key. Not needed when figmaUrl is provided',
      required: false,
      visibility: 'user-or-llm',
    },
    version: {
      type: 'string',
      description: 'Specific version to retrieve (optional)',
      required: false,
      visibility: 'user-or-llm',
    },
    ids: {
      type: 'array',
      description: 'Specific node IDs to retrieve (optional)',
      required: false,
      visibility: 'user-or-llm',
    },
    depth: {
      type: 'number',
      description: 'Depth of the document tree to retrieve (optional)',
      required: false,
      visibility: 'user-or-llm',
    },
    geometry: {
      type: 'string',
      description: 'Geometry format (optional)',
      required: false,
      visibility: 'user-or-llm',
    },
    plugin_data: {
      type: 'string',
      description: 'Plugin data to include (optional)',
      required: false,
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
      const { fileKey } = resolveFigmaTarget(params)
      // Only explicit node IDs narrow the file; the node a link points at does not.
      const ids = normalizeNodeIds(params.ids)

      const queryParams = new URLSearchParams()
      if (params.version) queryParams.append('version', params.version)
      if (ids.length > 0) queryParams.append('ids', ids.join(','))
      if (params.depth) queryParams.append('depth', params.depth.toString())
      if (params.geometry) queryParams.append('geometry', params.geometry)
      if (params.plugin_data) queryParams.append('plugin_data', params.plugin_data)
      if (params.branch_data !== undefined)
        queryParams.append('branch_data', params.branch_data.toString())

      return `https://api.figma.com/v1/files/${fileKey}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`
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
    const fileKey = params ? resolveFigmaTarget(params).fileKey : ''

    // Keep only the layer outline in the tool response. Returning the full
    // Figma document JSON blows past the 10MB workflow payload limit on large files.
    return {
      success: true,
      output: {
        content: formatFigmaDesignContent(
          `Successfully retrieved Figma file "${data.name}"`,
          data.document ? [data.document] : []
        ),
        metadata: {
          file: {
            key: data.key || fileKey,
            name: data.name,
            lastModified: data.lastModified,
            thumbnailUrl: data.thumbnailUrl || '',
            version: data.version || '1',
            role: data.role || 'viewer',
            editorType: data.editorType || 'figma',
            linkAccess: data.linkAccess || 'private',
          },
        },
      },
    }
  },
  outputs: {
    content: {
      type: 'string',
      description:
        'Summary line followed by a layer outline of the file: each layer with its size, text, typography, and colors',
    },
    metadata: {
      type: 'object',
      description: 'File metadata (name, key, version). The full document tree is not returned.',
      properties: {
        file: {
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
    },
  },
}
