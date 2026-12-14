import type { ToolConfig } from '@/tools/types'
import type { GetFileParams, GetFileResponse } from './types'

export const getFileTool: ToolConfig<GetFileParams, GetFileResponse> = {
  id: 'figma_get_file',
  effect: 'read',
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
    // Fetch via an internal route so the large Figma JSON never crosses the
    // tool runner's 10MB response cap. The route returns only the outline.
    url: '/api/tools/figma/get-file',
    method: 'POST',
    headers: () => ({
      'Content-Type': 'application/json',
    }),
    timeout: 300_000,
    body: (params) => ({
      figmaUrl: params.figmaUrl,
      fileKey: params.fileKey,
      version: params.version,
      ids: params.ids,
      depth: params.depth,
      geometry: params.geometry,
      plugin_data: params.plugin_data,
      branch_data: params.branch_data,
    }),
  },
  transformResponse: async (response) => {
    const data = (await response.json().catch(() => ({}))) as {
      error?: string
      content?: string
      metadata?: GetFileResponse['output']['metadata']
    }

    if (!response.ok) {
      throw new Error(
        typeof data.error === 'string' && data.error.trim()
          ? data.error
          : `Figma API error: ${response.status} ${response.statusText}`
      )
    }

    if (!data.content || !data.metadata?.file) {
      throw new Error('Figma get file returned no outline')
    }

    return {
      success: true,
      output: {
        content: data.content,
        metadata: data.metadata,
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
