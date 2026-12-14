import type { ToolConfig } from '@/tools/types'
import type { GetFileNodesParams, GetFileNodesResponse } from './types'
import { type FigmaOutlineNode, formatFigmaDesignContent, resolveFigmaTarget } from './utils'

export const getFileNodesTool: ToolConfig<GetFileNodesParams, GetFileNodesResponse> = {
  id: 'figma_get_file_nodes',
  effect: 'read',
  name: 'Get Figma File Nodes',
  description: 'Retrieve the design tree of specific nodes from a Figma link or file key',
  version: '1.0.0',
  params: {
    figmaUrl: {
      type: 'string',
      description:
        'Figma file, design, prototype, or board link. The file key is read from it, along with the node it points at. A link without a node-id returns the whole file',
      required: false,
      visibility: 'user-or-llm',
    },
    fileKey: {
      type: 'string',
      description: 'Figma file key. Not needed when figmaUrl is provided',
      required: false,
      visibility: 'user-or-llm',
    },
    ids: {
      type: 'array',
      description:
        'Node IDs to retrieve. Overrides the node in figmaUrl. Required when figmaUrl is not provided',
      required: false,
      visibility: 'user-or-llm',
    },
    version: {
      type: 'string',
      description: 'Specific version to retrieve (optional)',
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
  },
  request: {
    url: (params) => {
      const { fileKey, ids, fromUrl } = resolveFigmaTarget(params)
      if (ids.length === 0 && !fromUrl) {
        throw new Error('Node IDs are required. Enter Node IDs or provide a Figma URL instead.')
      }

      const queryParams = new URLSearchParams()
      if (ids.length > 0) queryParams.append('ids', ids.join(','))
      if (params.version) queryParams.append('version', params.version)
      if (params.depth) queryParams.append('depth', params.depth.toString())
      if (params.geometry) queryParams.append('geometry', params.geometry)
      if (params.plugin_data) queryParams.append('plugin_data', params.plugin_data)
      const query = queryParams.toString()

      // A link without a node-id addresses the whole file, which the nodes endpoint cannot return.
      if (ids.length === 0) {
        return `https://api.figma.com/v1/files/${fileKey}${query ? `?${query}` : ''}`
      }
      return `https://api.figma.com/v1/files/${fileKey}/nodes?${query}`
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
    // The whole-file fallback answers with `document` instead of a `nodes` map.
    const nodes =
      data.nodes ?? (data.document ? { [data.document.id]: { document: data.document } } : {})

    const roots: FigmaOutlineNode[] = []
    const missingIds: string[] = []
    for (const [id, entry] of Object.entries<{ document?: FigmaOutlineNode } | null>(nodes)) {
      // Figma returns null for an ID that does not exist in the file.
      if (entry?.document) roots.push(entry.document)
      else missingIds.push(id)
    }

    if (roots.length === 0) {
      const detail = missingIds.length > 0 ? `: ${missingIds.join(', ')}` : ''
      throw new Error(
        `No matching nodes found in the Figma file${detail}. Check that the link or Node IDs point to layers that still exist.`
      )
    }

    const fileName = data.name ? ` "${data.name}"` : ''
    const notFound = missingIds.length > 0 ? `\nNot found: ${missingIds.join(', ')}` : ''

    return {
      success: true,
      output: {
        content: formatFigmaDesignContent(
          `Successfully retrieved ${roots.length} nodes from Figma file${fileName}${notFound}`,
          roots
        ),
        metadata: {
          nodes,
          fileKey: data.file_key || (params ? resolveFigmaTarget(params).fileKey : ''),
        },
      },
    }
  },
  outputs: {
    content: {
      type: 'string',
      description:
        'Summary line followed by a layer outline of the nodes: each layer with its size, text, typography, and colors',
    },
    metadata: {
      type: 'object',
      description: 'Nodes metadata',
      properties: {
        nodes: {
          type: 'object',
          description: 'Object containing node data keyed by node ID',
        },
        fileKey: { type: 'string', description: 'File key' },
      },
    },
  },
}
