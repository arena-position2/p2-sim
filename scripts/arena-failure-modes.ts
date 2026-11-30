/**
 * Core Arena failure modes. A mode counts as covered only when its test title
 * exists. Prompt bodies, design-guideline strings, and type-only modules are
 * not modes. Line coverage of these source files is ratcheted separately.
 */
export interface ArenaFailureMode {
  id: string
  testFile: string
  title: string
}

export const ARENA_FAILURE_MODES: ArenaFailureMode[] = [
  {
    id: 'development-timeout-keeps-sync-without-block',
    testFile: 'apps/sim/lib/development/execution-timeout.test.ts',
    title: 'keeps the sync timeout when no Development block is enabled',
  },
  {
    id: 'development-timeout-raises-and-caps',
    testFile: 'apps/sim/lib/development/execution-timeout.test.ts',
    title: 'raises the sync timeout to the async ceiling and never past the max',
  },
  {
    id: 'structure-missing-import',
    testFile: 'apps/sim/lib/development/validate-generated-app-structure.test.ts',
    title: 'rejects an alias import whose file is not in the bundle',
  },
  {
    id: 'prisma-required-column',
    testFile: 'apps/sim/lib/development/validate-generated-app-structure.test.ts',
    title: 'rejects a new required Prisma column without a default on a live table',
  },
  {
    id: 'prisma-dropped-column',
    testFile: 'apps/sim/lib/development/validate-generated-app-structure.test.ts',
    title: 'rejects dropping a Prisma column that already exists on a live table',
  },
  {
    id: 'prisma-type-change',
    testFile: 'apps/sim/lib/development/validate-generated-app-structure.test.ts',
    title: 'rejects changing a Prisma column type against existing rows',
  },
  {
    id: 'build-errors-prefer-structure-issues',
    testFile: 'apps/sim/lib/development/format-generated-app-build-errors.test.ts',
    title: 'reports structure issues instead of a raw build log',
  },
  {
    id: 'build-errors-extract-tsc',
    testFile: 'apps/sim/lib/development/format-generated-app-build-errors.test.ts',
    title: 'extracts TypeScript errors from a noisy build log',
  },
  {
    id: 'email-gate-rewrite-and-cookie',
    testFile: 'apps/sim/lib/development/arena/scaffold.test.ts',
    title: 'rewrites a missing emailId to access-denied and stores a valid id',
  },
  {
    id: 'automation-headers-require-service-key',
    testFile: 'apps/sim/lib/arena/auth.test.ts',
    title: 'refuses automation headers when the service key or acting user is missing',
  },
  {
    id: 'automation-query-ignores-non-arena',
    testFile: 'apps/sim/lib/arena/auth.test.ts',
    title: 'leaves manual, API, and non-Arena URLs unchanged',
  },
  {
    id: 'caller-rejects-foreign-email',
    testFile: 'apps/sim/lib/arena/resolve-caller.test.ts',
    title: 'rejects a session user whose email is not position2.com',
  },
  {
    id: 'caller-rejects-mismatched-user',
    testFile: 'apps/sim/lib/arena/resolve-caller.test.ts',
    title: 'rejects a userId query that does not match the session',
  },
  {
    id: 'caller-automation-requires-owner',
    testFile: 'apps/sim/lib/arena/resolve-caller.test.ts',
    title: 'rejects schedule runs whose workflow has no owner',
  },
  {
    id: 'caller-human-resolves-position2',
    testFile: 'apps/sim/lib/arena/resolve-caller.test.ts',
    title: 'resolves a position2 session user as the human caller',
  },
  {
    id: 'billing-off-disables-arena-billing',
    testFile: 'apps/sim/lib/billing/arena/env.test.ts',
    title: 'stays off when billing is disabled',
  },
  {
    id: 'billing-explicit-flag',
    testFile: 'apps/sim/lib/billing/arena/env.test.ts',
    title: 'follows an explicit Arena billing flag when billing is on',
  },
  {
    id: 'subscription-policy-arena-off',
    testFile: 'apps/sim/lib/billing/arena/subscription-resolution.test.ts',
    title: 'leaves subscriptions unchanged when Arena billing is off',
  },
  {
    id: 'subscription-policy-hides-expired-starter',
    testFile: 'apps/sim/lib/billing/arena/subscription-resolution.test.ts',
    title: 'hides an expired Starter and keeps every other plan',
  },
  {
    id: 'starter-usage-zero-when-inactive',
    testFile: 'apps/sim/lib/billing/arena/usage-limit.test.ts',
    title: 'returns a zero limit when Starter is missing or expired',
  },
  {
    id: 'starter-usage-falls-back',
    testFile: 'apps/sim/lib/billing/arena/usage-limit.test.ts',
    title: 'uses the Starter cap when the stored org limit is missing or zero',
  },
  {
    id: 'starter-usage-ignores-other-plans',
    testFile: 'apps/sim/lib/billing/arena/usage-limit.test.ts',
    title: 'does not apply the Starter cap to other plans or when Arena billing is off',
  },
  {
    id: 'token-rejects-foreign-email',
    testFile: 'apps/sim/app/api/tools/arena/get-token/route.test.ts',
    title: 'rejects a user whose email is not position2.com',
  },
  {
    id: 'token-missing',
    testFile: 'apps/sim/app/api/tools/arena/get-token/route.test.ts',
    title: 'reports a missing Arena token',
  },
  {
    id: 'token-found',
    testFile: 'apps/sim/app/api/tools/arena/get-token/route.test.ts',
    title: 'returns the Arena token for a position2 user',
  },
  {
    id: 'sol-caller-missing',
    testFile: 'apps/sim/app/api/tools/arena/sol-routes.test.ts',
    title: 'returns the caller reason when Arena cannot resolve who is acting',
  },
  {
    id: 'sol-upstream-error',
    testFile: 'apps/sim/app/api/tools/arena/sol-routes.test.ts',
    title: 'forwards an Arena error status instead of reporting success',
  },
  {
    id: 'sol-auth-error',
    testFile: 'apps/sim/app/api/tools/arena/sol-routes.test.ts',
    title: 'returns 401 when Arena authentication fails',
  },
  {
    id: 'sol-success',
    testFile: 'apps/sim/app/api/tools/arena/sol-routes.test.ts',
    title: 'returns the Arena payload on success',
  },
  {
    id: 'task-redirect',
    testFile: 'apps/sim/app/api/tools/arena/sol-routes.test.ts',
    title: 'adds the Arena home redirect when a task is created',
  },
  {
    id: 'client-summary-empty',
    testFile: 'apps/sim/app/api/tools/arena/overall-client-summary/route.test.ts',
    title: 'returns an empty summary when the client has no stored run',
  },
]

/** Source files whose added lines are ratcheted. Prompt and type-only files stay out. */
export const ARENA_CORE_COVERAGE_FILES = [
  'apps/sim/lib/development/execution-timeout.ts',
  'apps/sim/lib/development/format-generated-app-build-errors.ts',
  'apps/sim/lib/development/validate-generated-app-structure.ts',
  'apps/sim/lib/development/arena/scaffold.ts',
  'apps/sim/lib/arena/auth.ts',
  'apps/sim/lib/arena/resolve-caller.ts',
  'apps/sim/lib/billing/arena/env.ts',
  'apps/sim/lib/billing/arena/subscription-resolution.ts',
  'apps/sim/lib/billing/arena/usage-limit.ts',
  'apps/sim/app/api/tools/arena/tasks/route.ts',
  'apps/sim/app/api/tools/arena/tasks-updated/route.ts',
  'apps/sim/app/api/tools/arena/comments/route.ts',
  'apps/sim/app/api/tools/arena/comments-updated/route.ts',
  'apps/sim/app/api/tools/arena/get-my-tasks/route.ts',
  'apps/sim/app/api/tools/arena/get-my-overdue-tasks/route.ts',
  'apps/sim/app/api/tools/arena/get-meetings/route.ts',
  'apps/sim/app/api/tools/arena/get-searched-tasks/route.ts',
  'apps/sim/app/api/tools/arena/client-updated-tasks/route.ts',
  'apps/sim/app/api/tools/arena/save-summary/route.ts',
  'apps/sim/app/api/tools/arena/project-summary/route.ts',
  'apps/sim/app/api/tools/arena/conversation-summary/route.ts',
  'apps/sim/app/api/tools/arena/get-token/route.ts',
  'apps/sim/app/api/tools/arena/overall-client-summary/route.ts',
] as const

export const ARENA_COVERAGE_EXCLUDES = [
  'apps/sim/lib/development/arena/design-guidelines.ts',
  'apps/sim/lib/development/arena/branch-guidelines.ts',
  'apps/sim/lib/development/arena/ds-tokens-css.ts',
  'apps/sim/lib/development/arena/prompts.ts',
] as const

export function missingFailureModes(
  readTest: (relativePath: string) => string | undefined
): string[] {
  const missing: string[] = []
  for (const mode of ARENA_FAILURE_MODES) {
    const source = readTest(mode.testFile)
    if (!source) {
      missing.push(`${mode.id} (${mode.testFile} is missing)`)
      continue
    }
    if (!source.includes(`it('${mode.title}'`) && !source.includes(`it("${mode.title}"`)) {
      missing.push(`${mode.id} ("${mode.title}" is not in ${mode.testFile})`)
    }
  }
  return missing
}
