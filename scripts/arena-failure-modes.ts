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
  {
    id: 'generate-edit-missing-input',
    testFile: 'apps/sim/lib/development/deploy-clients.test.ts',
    title: 'refuses to generate or edit an app without the required input',
  },
  {
    id: 'github-token-rejected',
    testFile: 'apps/sim/lib/development/deploy-clients.test.ts',
    title: 'refuses a GitHub repository when the token is missing or rejected',
  },
  {
    id: 'vercel-deployment-not-ready',
    testFile: 'apps/sim/lib/development/deploy-clients.test.ts',
    title: 'ignores a deployment that is not ready for the pushed commit',
  },
  {
    id: 'neon-missing-credentials',
    testFile: 'apps/sim/lib/development/deploy-clients.test.ts',
    title: 'refuses Neon provisioning without credentials and recognizes a Vercel-managed org',
  },
  {
    id: 'unipile-post-id',
    testFile: 'apps/sim/tools/exclusive-failure-modes.test.ts',
    title: 'turns a LinkedIn activity URL into the post id Unipile accepts',
  },
  {
    id: 'unipile-empty-page',
    testFile: 'apps/sim/tools/exclusive-failure-modes.test.ts',
    title: 'treats a Unipile page without an item list as empty and keeps the paging cursor',
  },
  {
    id: 'skyvern-missing-key',
    testFile: 'apps/sim/tools/exclusive-failure-modes.test.ts',
    title: 'refuses a Skyvern call when no API key is configured',
  },
  {
    id: 'semrush-missing-target',
    testFile: 'apps/sim/tools/exclusive-failure-modes.test.ts',
    title: 'refuses a Semrush report that has no domain or URL',
  },
  {
    id: 'spyfu-rejected',
    testFile: 'apps/sim/tools/exclusive-failure-modes.test.ts',
    title: 'returns the SpyFu error body when the API rejects the request',
  },
  {
    id: 'figma-rejected',
    testFile: 'apps/sim/tools/exclusive-failure-modes.test.ts',
    title: 'surfaces a Figma error status instead of an empty file',
  },
  {
    id: 'bing-ads-rejected',
    testFile: 'apps/sim/tools/exclusive-failure-modes.test.ts',
    title: 'returns a failed Bing Ads result when the query is rejected',
  },
  {
    id: 'facebook-ads-rejected',
    testFile: 'apps/sim/tools/exclusive-failure-modes.test.ts',
    title: 'returns a failed Facebook Ads result when the query is rejected',
  },
  {
    id: 'airweave-rejected',
    testFile: 'apps/sim/tools/exclusive-failure-modes.test.ts',
    title: 'returns the Airweave error detail when search is rejected',
  },
  {
    id: 'p2-docs-empty-filter',
    testFile: 'apps/sim/tools/exclusive-failure-modes.test.ts',
    title: 'returns no team members when the P2 filter matches nobody',
  },
  {
    id: 'copilot-cloud-alias',
    testFile: 'apps/sim/local-copilot/lib/tools/delegated-failure.test.ts',
    title: 'remaps a Cloud file-create name onto the Arena tool that can run',
  },
  {
    id: 'copilot-delegated-stub',
    testFile: 'apps/sim/local-copilot/lib/tools/delegated-failure.test.ts',
    title: 'tells the model a delegated tool has no Arena executor',
  },
  {
    id: 'copilot-sse-error',
    testFile: 'apps/sim/local-copilot/lib/tools/delegated-failure.test.ts',
    title: 'frames a stream error so the client sees one SSE event',
  },
  {
    id: 'copilot-snapshot-delta',
    testFile: 'apps/sim/local-copilot/lib/tools/delegated-failure.test.ts',
    title: 'reports a workflow whose snapshot hash changed',
  },
  {
    id: 'chat-email-access',
    testFile: 'apps/sim/lib/chat/agent-email-access.test.ts',
    title: 'grants chat access by exact email or company domain, not a public mailbox domain',
  },
  {
    id: 'chat-video-redirect',
    testFile: 'apps/sim/lib/chat/agent-email-access.test.ts',
    title: 'adds the viewer email only on the video builder redirect',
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
  'apps/sim/lib/development/nextjs-app-generator.ts',
  'apps/sim/lib/development/push-generated-app-to-github.ts',
  'apps/sim/lib/development/deploy-generated-app-to-vercel.ts',
  'apps/sim/lib/development/provision-neon-via-api.ts',
  'apps/sim/tools/unipile/normalize_post_path_id.ts',
  'apps/sim/tools/unipile/parse_paged_body.ts',
  'apps/sim/tools/skyvern/utils.ts',
  'apps/sim/tools/semrush/query.ts',
  'apps/sim/tools/spyfu/request.ts',
  'apps/sim/tools/figma/get_file.ts',
  'apps/sim/tools/bing_ads/query.ts',
  'apps/sim/tools/facebook_ads/index.ts',
  'apps/sim/tools/airweave/search.ts',
  'apps/sim/tools/p2_docs/get_p2_users.ts',
  'apps/sim/local-copilot/lib/tools/remaining-delegated-stubs.ts',
  'apps/sim/local-copilot/lib/tools/resolve-tool-name-alias.ts',
  'apps/sim/local-copilot/lib/context/snapshot-delta.ts',
  'apps/sim/local-copilot/lib/agent/orchestrator.ts',
  'apps/sim/lib/chat/agent-email-access.ts',
  'apps/sim/lib/chat/video-agent-redirect.ts',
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
