# Agent UI codegen Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Generate the agent builder UI with Claude Code in an E2B sandbox and render the built bundle inside Sim.

**Architecture:** A route runs Claude Code headless in an E2B sandbox over a Vite + React + Tailwind starter, verifies `npm run check`, and stores the single-file `dist/index.html` in `agent_builder.ui_result` as `kind: 'code'`. The agent app page renders it in an opaque-origin iframe; a `postMessage` bridge runs workflow endpoints from the host with `runEndpoint`.

**Tech Stack:** `@e2b/code-interpreter`, `@anthropic-ai/claude-code` CLI, Vite 6, React 19, Tailwind 4, `vite-plugin-singlefile`.

**Spec:** `docs/superpowers/specs/2026-12-21-agent-ui-codegen-design.md`

## Global Constraints

- Branch `feat/agent-ui-codegen`; never commit to `feat/json-render-poc`.
- Credentials never reach the model or the iframe: endpoint descriptors via `describeEndpoint`, text via `redactSecrets`.
- Iframe `sandbox` never includes `allow-same-origin`.
- Sandbox lifetime 15 min, Claude command 12 min, bundle cap 2 MB.
- Without `E2B_UI_AGENT_TEMPLATE_ID`, bootstrap on `code-interpreter-v1` at run start (deviation from the spec: keeps the POC runnable before a template build).
- The client sends `prdText` (as `/api/app-builder` does) instead of the server loading it (deviation: the UI step already assembles PRD + curl + sample response).

## Review Focus

- Claude finishes but `npm run check` fails: one `--continue` repair turn, then a clear error.
- Iframe posts an unknown endpoint name or a non-object input: host replies with an error, never calls anything.
- Messages from any window other than the app iframe are ignored.
- User navigates away mid-generation: request abort kills the sandbox.
- A saved spec-kind UI still renders through json-render.

## Tasks

1. **Starter + task prompt** — `lib/agent-builder/ui-codegen/starter.ts` (`UI_AGENT_STARTER_FILES`, `UI_AGENT_APP_DIR`), `task.ts` (`buildUiTask({ prompt, prdText, notes, endpoints })`).
2. **Progress summarizer** — `progress.ts` (`summarizeClaudeEvent(line): string | null`).
3. **Sandbox runner** — `run.ts` (`generateUiCode(request, onProgress): Promise<UiCodeOutput>`).
4. **Template build script** — `scripts/build-ui-agent-e2b-template.ts`; env `E2B_UI_AGENT_TEMPLATE_ID`.
5. **Storage + contract** — `uiResult` union in `packages/db/schema.ts` and `lib/api/contracts/agent-builder.ts`; `generateAgentBuilderUiCodeContract` (stream).
6. **Route** — `app/api/agent-builder/[agentId]/ui/code/route.ts`, NDJSON `{type:'progress'|'done'|'error'}`.
7. **Host frame + bridge** — `agent-builder/code-app-frame.tsx` (`CodeAppFrame({ html, endpoints })`).
8. **Wire UI** — `agent-app.tsx` branches on `kind`; `ui-step.tsx` gets the Spec / Code (beta) toggle.
9. **Verify** — type-check, lint, real E2B run against the dev server.
