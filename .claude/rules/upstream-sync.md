---
description: Upstream sync procedure for the Arena fork of Sim
---

# Upstream sync

This repository is an Arena fork of Sim (`simstudioai/sim`).

## Branches

- `upstream/main` is read-only Sim. Never commit to it.
- `origin/main` is Sim `main` plus branding. It is the intake branch. After `git fetch`, use `origin/main`. The local `main` checkout is stale.
- `version-6.3-main` is the product branch.
- `version-6.2-main` is the previous product line. Do not sync onto it.
- `version-6.1-main` is an older product line. Do not sync onto it.
- Cut `upstream-sync/YYYY-MM-DD` from `version-6.3-main`. Do not sync on `main` or on `version-6.3-main`.

## When the task is an upstream sync

Read [docs/upstream/sync-strategy.md](docs/upstream/sync-strategy.md) and follow it before editing. The seam inventory already on `version-6.3-main` is [docs/upstream/sync-2026-11-24.md](docs/upstream/sync-2026-11-24.md). [docs/upstream/version-6.1-main-vs-main.md](docs/upstream/version-6.1-main-vs-main.md) records the merge that created `version-6.2-main`. The next sync starts from `version-6.3-main`.

Merge `origin/main` into the integration branch only after `origin/main` has taken `upstream/main` and kept branding. If `origin/main` is behind `upstream/main`, update the intake branch first.

Prefer upstream. Re-apply only required Arena behavior, on upstream's structure. Do not take a whole conflicted file from one side unless the strategy says to stop and ask.

Before the sync is done, dump output contracts on `version-6.3-main` and diff them on the sync branch:

```bash
bun run apps/sim/scripts/diff-block-output-contracts.ts dump --out /tmp/output-contracts-before.json
bun run apps/sim/scripts/diff-block-output-contracts.ts diff /tmp/output-contracts-before.json
```

A removed path or a type change blocks the sync until an alias still writes the old key, or the sync report records that no saved workflow references it. Run `bun run apps/sim/scripts/check-block-registry.ts version-6.3-main` for subblock id removals.

Also diff deleted files (`git diff --diff-filter=D --name-only origin/version-6.3-main...HEAD`) against Local Copilot callers: `MOTHERSHIP_DELEGATED_TOOL_NAMES`, the copilot prompt, and `@/lib/mothership` / `@/lib/copilot` imports from `apps/sim/local-copilot` and `apps/sim/ee`. A name Arena still calls whose implementation disappeared blocks the sync until the report records `port`, `wrapper`, or `drop`. That check is step 7 of the strategy.

A clean auto-merge can drop an export Arena still imports. `HelpFormBody` was that case on the 2026-11-09 sync. Run `bun install`, then `bun run type-check`. Restore the export on upstream's file when the pre-sync tip had it and an Arena-only caller remains. Regenerate tool and integration catalogs after taking upstream's generated files. An unclassified missing export blocks the sync.

After those checks, run `bun run test:sanity:suggest` and give the user that command. It names the Arena unit-test batch the diff affects. `bun run test:sanity:affected` runs it. The full `bun run test` suite stays the gate. See [docs/upstream/sanity-batches.md](docs/upstream/sanity-batches.md).

## Settings nav seam

Re-apply this on every sync, including a clean merge of `settings-sidebar.tsx`. General → Subscription (`billing`) stays hidden for every viewer. Subscription → Billing (`arena-billing`) stays visible only when billing is enabled and `canManageWorkspaceBilling` is true (organization admin, or the billed owner of a personal workspace). Keep the same gates in `use-visible-settings-navigation.ts`. Leave the `billing` catalog entry so the route still resolves. Detail is in [docs/upstream/sync-strategy.md](docs/upstream/sync-strategy.md) under "Workspace settings nav: Subscription and Billing".

## Settings Access seam

Re-apply on every sync: left-nav **Access** (`/settings/access`) replaces visible Teammates + Members. Keep catalog entries for `teammates` / `organization` so routes resolve; hide them in both sidebar filters. Keep `settings/components/access/**`, embedded TeamManagement roster props, and invite/email Arena branding. Prefer commenting upstream snippets beside Arena gates (do not delete upstream shape). Detail is in [docs/upstream/sync-strategy.md](docs/upstream/sync-strategy.md) under "Workspace settings: Access".

## Agent platform default seam

Re-apply on every sync: new Agent blocks seed from the LLM catalog (`openai.defaultModel` / `getPlatformDefaultAgentModel()`), not hardcoded `'gpt-5'`. Keep the helper and callers in `agent.ts`, `combobox.tsx`, `use-operation-access.ts`, and `model-access.server.ts`. Prefer commenting upstream `'gpt-5'` snippets beside Arena gates. Detail is in [docs/upstream/sync-strategy.md](docs/upstream/sync-strategy.md) under "Agent platform default (LLM catalog)".

## Any other task

Do not treat `main` as the product branch. Do not overwrite Arena behavior while editing an upstream file.
