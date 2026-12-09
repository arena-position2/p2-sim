import { parseAsStringLiteral } from 'nuqs/server'

/** Access settings tabs: org members vs workspace teammates. */
export const ACCESS_TABS = ['teammates', 'workspace'] as const

export type AccessTab = (typeof ACCESS_TABS)[number]

/**
 * Co-located URL query params for the Access settings page.
 *
 * `tab` selects Teammates (organization members) or Workspace (workspace teammates).
 */
export const accessParsers = {
  tab: parseAsStringLiteral(ACCESS_TABS).withDefault('teammates'),
} as const

/** Tab view-state: clean URLs, no back-stack churn. */
export const accessUrlKeys = {
  history: 'replace',
  clearOnDefault: true,
} as const
