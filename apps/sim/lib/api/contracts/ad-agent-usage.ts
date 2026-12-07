import { z } from 'zod'
import { requiredFieldSchema } from '@/lib/api/contracts/primitives'
import { defineRouteContract } from '@/lib/api/contracts/types'

const requiredUsageField = z.preprocess(
  (value) => (typeof value === 'string' ? value.trim() : value),
  requiredFieldSchema('email, endpointId, and requestId are required.')
)

export const adAgentUsageQueryContract = defineRouteContract({
  method: 'GET',
  path: '/api/usage/ad-agent',
  query: z.object({
    email: z.preprocess(
      (value) => (typeof value === 'string' ? value.trim().toLowerCase() : value),
      requiredFieldSchema('email is required.').refine((value) => value.includes('@'), {
        error: 'email is required.',
      })
    ),
  }),
  response: {
    mode: 'json',
    schema: z.object({
      allowed: z.boolean(),
      found: z.boolean(),
    }),
  },
})

export const adAgentUsageBodyContract = defineRouteContract({
  method: 'POST',
  path: '/api/usage/ad-agent',
  body: z.object({
    email: requiredUsageField.refine((value) => value.toLowerCase().includes('@'), {
      error: 'email, endpointId, and requestId are required.',
    }),
    endpointId: requiredUsageField,
    requestId: requiredUsageField,
    workspaceId: z.string().trim().optional(),
    workflowId: z.string().trim().optional(),
  }),
  response: {
    mode: 'json',
    schema: z.object({
      ok: z.literal(true),
      userId: z.string(),
      rawCost: z.number(),
      cost: z.number(),
      workspaceId: z.string(),
      workflowId: z.string(),
      executionId: z.string(),
    }),
  },
})
