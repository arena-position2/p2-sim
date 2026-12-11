import { parseAsStringLiteral } from 'nuqs/server'

/**
 * Arena seam (re-apply on upstream sync — see sync-strategy.md
 * "Workspace settings: Access"): Access settings tabs — Teammates (org members
 * list) vs Workspace (per-workspace access groups). Keep with `/settings/access`.
 */
export const ACCESS_TABS = ['teammates', 'workspace'] as const

export type AccessTab = (typeof ACCESS_TABS)[number]

/**
 * Co-located URL query params for the Access settings page (`?tab=`).
 */
export const accessParsers = {
  tab: parseAsStringLiteral(ACCESS_TABS).withDefault('teammates'),
} as const

/** Tab view-state: clean URLs, no back-stack churn. */
export const accessUrlKeys = {
  history: 'replace',
  clearOnDefault: true,
} as const
