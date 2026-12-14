import { createLogger } from '@sim/logger'
import { normalizeNodeIds } from '@/tools/figma/utils'
import type { ToolConfig, WorkflowToolExecutionContext } from '@/tools/types'

// Parameters for the tool
export interface FigmaToHTMLAIParams {
  fileKey: string
  nodeId?: string
  includeStyles?: boolean
  responsive?: boolean
  outputFormat?: 'html' | 'react' | 'vue'
  customPrompt?: string
  /** Injected at runtime by the tool executor for billing attribution. */
  _context?: WorkflowToolExecutionContext
}

// Response interface
export interface FigmaToHTMLAIResponse {
  success: boolean
  output: {
    content: string
    /** Public page link where the generated HTML opens in its own browser tab. */
    pageUrl?: string
    metadata: {
      fileKey: string
      nodeId?: string
      processingTime: number
      aiModel: string
      tokensUsed: number
      inputTokens: number
      outputTokens: number
      combinedHtml: string
      pageUrl?: string
      fileId?: string
      fileName?: string
    }
    /** Overall tool price (= LLM cost). */
    cost?: {
      input: number
      output: number
      total: number
    }
    model?: string
    tokens?: {
      input: number
      output: number
      total: number
    }
  }
  error?: string
}

/**
 * Converts Figma designs to HTML via the internal /api/tools/figma/to-html route.
 * All server-side work (Figma API access, asset rehosting to Sim file storage,
 * and the Anthropic call) happens in the route so this module stays client-safe.
 */
const logger = createLogger('FigmaToHTMLAI')

export const figmaToHTMLAITool: ToolConfig<FigmaToHTMLAIParams, FigmaToHTMLAIResponse> = {
  id: 'figma_to_html_ai',
  effect: 'write',
  name: 'Convert Figma to HTML with AI',
  description:
    'Convert a Figma file, or one frame of it, into one HTML document. Takes a file key and an optional node ID. The HTML is saved as a workspace file and published at pageUrl, where it opens as its own page.',
  version: '1.0.0',
  params: {
    fileKey: {
      type: 'string',
      description: 'Figma file key',
      required: true,
      visibility: 'user-or-llm',
    },
    nodeId: {
      type: 'string',
      description: 'Specific node ID to convert. Converts the whole file when not provided',
      required: false,
      visibility: 'user-or-llm',
    },
    includeStyles: {
      type: 'boolean',
      description: 'Whether to include CSS styles (default: true)',
      required: false,
      visibility: 'user-or-llm',
    },
    responsive: {
      type: 'boolean',
      description: 'Whether to make the output responsive (default: true)',
      required: false,
      visibility: 'user-or-llm',
    },
    outputFormat: {
      type: 'string',
      description: 'Output format (html, react, or vue)',
      required: false,
      visibility: 'user-or-llm',
    },
    customPrompt: {
      type: 'string',
      description: 'Custom AI prompt for specific requirements',
      required: false,
      visibility: 'user-or-llm',
    },
  },
  request: {
    url: '/api/tools/figma/to-html',
    method: 'POST',
    headers: () => ({
      'Content-Type': 'application/json',
    }),
    timeout: 900_000,
    body: (params) => {
      const fileKey = typeof params.fileKey === 'string' ? params.fileKey.trim() : ''
      if (!fileKey) {
        throw new Error('A Figma file key is required')
      }
      return {
        fileKey,
        nodeId: normalizeNodeIds(params.nodeId)[0],
        includeStyles: params.includeStyles,
        responsive: params.responsive,
        outputFormat: params.outputFormat,
        customPrompt: params.customPrompt,
        workspaceId: params._context?.workspaceId,
      }
    },
  },
  transformResponse: async (response, params) => {
    if (!params) {
      throw new Error('Missing required parameters')
    }

    const data = (await response.json().catch(() => ({}))) as {
      error?: unknown
      metadata?: FigmaToHTMLAIResponse['output']['metadata']
    }

    if (!response.ok) {
      const message =
        typeof data.error === 'string' && data.error.trim()
          ? data.error
          : `Figma to HTML conversion failed: ${response.status} ${response.statusText}`
      logger.error('Figma to HTML conversion failed', {
        error: message,
        fileKey: params.fileKey,
        nodeId: params.nodeId,
      })
      throw new Error(message)
    }

    const metadata = data.metadata
    if (!metadata || typeof metadata.combinedHtml !== 'string' || !metadata.combinedHtml.trim()) {
      throw new Error('Figma to HTML conversion returned no HTML')
    }

    return {
      success: true,
      output: {
        content: metadata.combinedHtml,
        pageUrl: metadata.pageUrl,
        metadata: {
          fileKey: metadata.fileKey || params.fileKey || '',
          nodeId: metadata.nodeId ?? params.nodeId,
          processingTime: metadata.processingTime ?? 0,
          aiModel: metadata.aiModel ?? '',
          tokensUsed: metadata.tokensUsed ?? 0,
          inputTokens: metadata.inputTokens ?? 0,
          outputTokens: metadata.outputTokens ?? 0,
          combinedHtml: metadata.combinedHtml,
          pageUrl: metadata.pageUrl,
          fileId: metadata.fileId,
          fileName: metadata.fileName,
        },
      },
    }
  },

  outputs: {
    content: {
      type: 'string',
      description: 'HTML document rendered from the Figma frame',
    },
    pageUrl: {
      type: 'string',
      description: 'Public link where the generated HTML opens as its own page in a new tab',
      optional: true,
    },
    metadata: {
      type: 'object',
      description: 'Metadata about the conversion process including combined HTML/CSS',
      properties: {
        fileKey: { type: 'string', description: 'Figma file key' },
        nodeId: { type: 'string', description: 'Figma node ID', optional: true },
        processingTime: { type: 'number', description: 'Processing time in milliseconds' },
        aiModel: { type: 'string', description: 'AI model used for conversion' },
        tokensUsed: { type: 'number', description: 'Number of tokens used' },
        combinedHtml: {
          type: 'string',
          description: 'Generated HTML document with embedded CSS styles',
        },
        pageUrl: {
          type: 'string',
          description: 'Public link to the published HTML page',
          optional: true,
        },
        fileId: {
          type: 'string',
          description: 'Workspace file ID of the saved HTML page',
          optional: true,
        },
        fileName: {
          type: 'string',
          description: 'Workspace file name of the saved HTML page',
          optional: true,
        },
      },
    },
    cost: {
      type: 'object',
      description: 'LLM cost for the conversion (overall tool price)',
      optional: true,
    },
  },
}
