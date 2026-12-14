import { z } from 'zod'
import { toolBooleanSchema } from '@/lib/api/contracts/tools/media/shared'
import { defineRouteContract } from '@/lib/api/contracts/types'

/**
 * Optional fields tolerate null because block subBlocks (switches, dropdowns)
 * emit null for untouched inputs; nulls are normalized to undefined on parse.
 */
export const figmaToHtmlBodySchema = z.object({
  fileKey: z.string({ error: 'fileKey is required' }).min(1, 'fileKey cannot be empty').max(200),
  nodeId: z
    .string()
    .max(200)
    .nullish()
    .transform((value) => value ?? undefined),
  includeStyles: toolBooleanSchema.nullish().transform((value) => value ?? undefined),
  responsive: toolBooleanSchema.nullish().transform((value) => value ?? undefined),
  outputFormat: z
    .string()
    .max(50)
    .nullish()
    .transform((value) => value ?? undefined),
  customPrompt: z
    .string()
    .max(20_000)
    .nullish()
    .transform((value) => value ?? undefined),
  workspaceId: z.string().optional(),
})

export const figmaToHtmlResponseSchema = z.object({
  metadata: z.object({
    fileKey: z.string(),
    nodeId: z.string().optional(),
    processingTime: z.number(),
    aiModel: z.string(),
    tokensUsed: z.number(),
    inputTokens: z.number(),
    outputTokens: z.number(),
    combinedHtml: z.string(),
    /** Public page link (`/f/<token>`) where the generated HTML opens in its own tab. */
    pageUrl: z.string().optional(),
    /** Workspace file the generated HTML was saved as. */
    fileId: z.string().optional(),
    fileName: z.string().optional(),
  }),
})

export const figmaToHtmlContract = defineRouteContract({
  method: 'POST',
  path: '/api/tools/figma/to-html',
  body: figmaToHtmlBodySchema,
  response: { mode: 'json', schema: figmaToHtmlResponseSchema },
})

export type FigmaToHtmlBody = z.input<typeof figmaToHtmlBodySchema>
export type FigmaToHtmlResponse = z.output<typeof figmaToHtmlResponseSchema>

const optionalString = z
  .string()
  .nullish()
  .transform((value) => value ?? undefined)

export const figmaGenerateDesignToolBodySchema = z.object({
  projectId: z
    .string()
    .min(1, 'Missing required fields: projectId, fileName, and prompt are required'),
  fileName: z
    .string()
    .min(1, 'Missing required fields: projectId, fileName, and prompt are required'),
  prompt: z
    .string()
    .min(1, 'Missing required fields: projectId, fileName, and prompt are required'),
  brandGuidelinesFile: optionalString,
  wireframesFile: optionalString,
  additionalDataFile: optionalString,
  additionalInfo: optionalString,
  description: optionalString,
  designTargets: z.union([z.string(), z.array(z.string())]).nullish(),
})

export const figmaGenerateDesignToolContract = defineRouteContract({
  method: 'POST',
  path: '/api/tools/figma/generate-design',
  body: figmaGenerateDesignToolBodySchema,
  response: {
    mode: 'json',
    // untyped-response: generateFigmaDesign returns its own success payload
    schema: z.record(z.string(), z.unknown()),
  },
})

export const figmaGetFileToolBodySchema = z.object({
  figmaUrl: optionalString,
  fileKey: optionalString,
  ids: z.union([z.string(), z.array(z.string())]).nullish(),
  version: optionalString,
  depth: z.union([z.number(), z.string()]).nullish(),
  geometry: optionalString,
  plugin_data: optionalString,
  branch_data: z.union([z.boolean(), z.string()]).nullish(),
})

export const figmaGetFileToolContract = defineRouteContract({
  method: 'POST',
  path: '/api/tools/figma/get-file',
  body: figmaGetFileToolBodySchema,
  response: {
    mode: 'json',
    // untyped-response: the Figma file outline is passed through after server-side trimming
    schema: z.record(z.string(), z.unknown()),
  },
})
