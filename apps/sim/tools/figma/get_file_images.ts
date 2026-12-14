import type { ToolConfig } from '@/tools/types'
import type { GetFileImagesParams, GetFileImagesResponse } from './types'
import { resolveFigmaTarget } from './utils'

export const getFileImagesTool: ToolConfig<GetFileImagesParams, GetFileImagesResponse> = {
  id: 'figma_get_file_images',
  effect: 'read',
  name: 'Get Figma File Images',
  description: 'Export nodes from a Figma link or file key as images',
  version: '1.0.0',
  params: {
    figmaUrl: {
      type: 'string',
      description:
        'Figma file, design, prototype, or board link. The file key is read from it, along with the node it points at',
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
        'Node IDs to export as images. Overrides the node in figmaUrl. Required when figmaUrl has no node-id',
      required: false,
      visibility: 'user-or-llm',
    },
    format: {
      type: 'string',
      description: 'Image format (optional)',
      required: false,
      visibility: 'user-or-llm',
    },
    scale: {
      type: 'number',
      description: 'Scale factor (optional)',
      required: false,
      visibility: 'user-or-llm',
    },
    svg_include_id: {
      type: 'boolean',
      description: 'Include ID in SVG (optional)',
      required: false,
      visibility: 'user-or-llm',
    },
    svg_simplify_stroke: {
      type: 'boolean',
      description: 'Simplify stroke in SVG (optional)',
      required: false,
      visibility: 'user-or-llm',
    },
    use_absolute_bounds: {
      type: 'boolean',
      description: 'Use absolute bounds (optional)',
      required: false,
      visibility: 'user-or-llm',
    },
    version: {
      type: 'string',
      description: 'Specific version to retrieve (optional)',
      required: false,
      visibility: 'user-or-llm',
    },
  },
  request: {
    url: (params) => {
      const { fileKey, ids } = resolveFigmaTarget(params)
      if (ids.length === 0) {
        throw new Error(
          'Node IDs are required to export images. Enter Node IDs or use a Figma URL that includes a node-id.'
        )
      }

      const queryParams = new URLSearchParams()
      queryParams.append('ids', ids.join(','))
      queryParams.append('format', params.format || 'png')
      queryParams.append('scale', (params.scale || 1).toString())
      queryParams.append('svg_include_id', (params.svg_include_id || false).toString())
      queryParams.append('svg_simplify_stroke', (params.svg_simplify_stroke || false).toString())
      queryParams.append('use_absolute_bounds', (params.use_absolute_bounds || false).toString())
      if (params.version) queryParams.append('version', params.version)

      return `https://api.figma.com/v1/images/${fileKey}?${queryParams.toString()}`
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
    const images = data.images || {}

    return {
      success: true,
      output: {
        content: `Successfully exported ${Object.keys(images).length} images from Figma file`,
        metadata: {
          images,
          fileKey: data.file_key || (params ? resolveFigmaTarget(params).fileKey : ''),
        },
      },
    }
  },
  outputs: {
    content: {
      type: 'string',
      description: 'Images data and summary',
    },
    metadata: {
      type: 'object',
      description: 'Images metadata',
      properties: {
        images: {
          type: 'object',
          description: 'Object containing image data keyed by node ID',
        },
        fileKey: { type: 'string', description: 'File key' },
      },
    },
  },
}
