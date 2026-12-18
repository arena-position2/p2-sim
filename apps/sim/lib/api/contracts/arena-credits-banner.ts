import { z } from 'zod'
import { workspaceIdSchema } from '@/lib/api/contracts/primitives'
import { defineRouteContract } from '@/lib/api/contracts/types'

const getArenaCreditsBannerQuerySchema = z.object({
  emailId: z.string().email('Please provide a valid email address'),
})

const arenaCreditsBannerReasonSchema = z.enum([
  'none',
  'credits_exhausted',
  'starter_expired',
  'plan_lapsed',
])

const arenaCreditsBannerActionSchema = z.object({
  label: z.string().min(1),
  href: z.string().url(),
})

const arenaCreditsBannerResponseSchema = z.object({
  showBanner: z.boolean(),
  reason: arenaCreditsBannerReasonSchema,
  message: z.string().min(1).nullable(),
  canManageBilling: z.boolean(),
  action: arenaCreditsBannerActionSchema.nullable(),
  workspaceId: workspaceIdSchema.nullable(),
  organizationId: z.string().min(1).nullable(),
})

export type ArenaCreditsBannerResponse = z.output<typeof arenaCreditsBannerResponseSchema>

export const getArenaCreditsBannerContract = defineRouteContract({
  method: 'GET',
  path: '/api/arena/credits-banner',
  query: getArenaCreditsBannerQuerySchema,
  response: {
    mode: 'json',
    schema: arenaCreditsBannerResponseSchema,
  },
})
