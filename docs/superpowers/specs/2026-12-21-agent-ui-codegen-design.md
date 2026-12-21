# Agent builder UI: coding-agent generation (proof of concept)

## Intent

The agent builder's UI step asks Claude for a json-render spec over the A2UI atom catalog
(`lib/app-builder/generate.ts`). The output does not reach the quality we want: the model writes a
custom DSL it was never trained on, guided by ~50 prompt rules, and is boxed in by the atom set.

Replace the generation step (behind a toggle, for a proof of concept) with a real coding agent,
Claude Code headless, that writes a React app in an E2B sandbox, type-checks and builds it until it
passes, and hands back a bundle. The bundle is stored with the agent and rendered inside Sim, on the
same agent app page, in a sandboxed iframe.

## Goals

- Noticeably better-looking, more correct UIs than json-render for the same PRD + workflow curl.
- The generated app calls the agent's deployed workflow endpoints and shows real results.
- Generated and deployed UI renders inside Sim (`/workspace/[id]/agent-builder/[agentId]/app`).
- The json-render path keeps working; the code path is opt-in.

## Non-goals (POC)

- Reusing the A2UI atoms inside the generated app (they depend on `@sim/emcn` and app internals).
- Iterative revisions ("make the header blue") on generated code. One-shot generate, then regenerate.
- Serving from a separate origin, CDN hosting, billing/metering of sandbox time.
- Migrating the routes to the application-operation boundary (mirror the existing agent-builder routes).

## Anti-goals

- Generated code must never run with Sim's origin, cookies, or DOM access.
- API keys for the workflow must never be sent to the model or into the iframe.

## Approaches considered

1. **Claude Code headless in a new E2B template (picked).** Strongest at React UI work; uses the
   Anthropic key the app builder already reads; agent loop stays out of the Next.js process.
2. Reuse the Pi CLI and `withPiSandbox` as-is. Least new infra, but its harness is tuned for PRs and
   quality depends on Pi's configured model.
3. Agent SDK inside the Sim server with our own sandbox tools. Most control, most code.

## Design

### Sandbox template (`sim-ui-agent`)

- `apps/sim/scripts/build-ui-agent-e2b-template.ts`, modeled on `build-pi-e2b-template.ts`:
  `code-interpreter-v1` + Node 22 + global `@anthropic-ai/claude-code`.
- A starter project baked in at `/home/user/starter` with `node_modules` installed: Vite, React 19,
  TypeScript, Tailwind v4, `lucide-react`, `recharts`, `vite-plugin-singlefile` (so `vite build`
  emits one self-contained `dist/index.html`).
- The starter ships `src/sim.ts`, the only way the app talks to Sim:
  `callEndpoint(name, input) => Promise<{ ok, output, error }>` and `useEndpoint(name)` (React Query
  style `{ data, error, isLoading, run }`), plus `getContext()` (signed-in user email, theme). It
  uses `window.parent.postMessage` with request ids.
- A `CLAUDE.md` in the starter: stack, the `sim.ts` API, design guidance (layout, empty/loading/
  error states, no emojis, Lucide icons), and the rule "done means `npm run check` passes"
  (`tsc --noEmit && vite build`).
- Env `E2B_UI_AGENT_TEMPLATE_ID` (template name). A new sandbox kind `ui-agent` resolved like `pi`
  in `lib/execution/remote-sandbox/`, with a `withUiAgentSandbox` helper mirroring `withPiSandbox`.

### Generation route

`POST /api/agent-builder/[agentId]/ui/code` (session + workspace permission, same as `ui/route.ts`).
Body: `workspaceId`, optional `prompt`. The server loads the agent's PRD, deploy curl, and sample
response itself (the client does not send them), and builds endpoint descriptors with credentials
stripped (reusing `parseWorkflowCurls` / `describeEndpoint`).

Inside the sandbox:

1. Copy `/home/user/starter` to `/home/user/app`; write `TASK.md` (PRD, endpoints with input/output
   shape and sample response, user prompt) via `writeFile`.
2. Run `claude -p "<fixed instruction: read TASK.md and CLAUDE.md, build the app>"
   --output-format stream-json --dangerously-skip-permissions --max-turns N` with
   `ANTHROPIC_API_KEY` passed only to that command.
3. Server runs `npm run check` itself. On failure, one repair turn: `claude -p --continue` with the
   errors. Still failing: return the error.
4. Read `dist/index.html` and `src/**` (source kept for debugging/regeneration).

The response is an NDJSON stream: `{type:"progress", text}` lines summarized from Claude's
stream-json (tool use: "Editing src/App.tsx", "Running npm run check"), then
`{type:"done", result}` or `{type:"error", message}`. On done the route saves the result.

Limits: sandbox lifetime 15 min, Claude command timeout 12 min, bundle cap 2 MB.

### Storage

`agent_builder.ui_result` stays one jsonb column; its TS type becomes a union:

- existing spec shape (no `kind`, or `kind: 'spec'`)
- `{ kind: 'code', html: string, files: { path, content }[], prompt?, generatedAt }`

No SQL migration (jsonb); update the schema type and `agentBuilderUiResultSchema` in
`lib/api/contracts/agent-builder.ts`.

### Rendering and the data bridge

- New client component `CodeAppFrame`: `<iframe sandbox="allow-scripts allow-forms allow-popups"
  srcDoc={html}>`. No `allow-same-origin`, so the app runs in an opaque origin with no access to
  Sim cookies, storage, or DOM.
- The host listens for `message` events where `event.source === iframe.contentWindow`, validates the
  payload, checks the endpoint name against the agent's parsed endpoints, runs it with the existing
  browser `runEndpoint` (`lib/app-builder/runtime.ts`, including `X-Sim-Email` handling as in
  `agent-app.tsx`), and posts the result back with the request id. It answers `getContext` too.
- `agent-app.tsx` branches on `kind`: `code` renders `CodeAppFrame`, otherwise the json-render path.

### UI step

`ui-step.tsx` gets a renderer toggle: "Spec" (current) / "Code (beta)". Code mode calls the new
route, shows the progress lines while it runs, previews with `CodeAppFrame`, and links to the saved
app page like today.

### Verification

`apps/sim/scripts/test-agent-ui-codegen-e2e.ts` against the running app: pick an agent with a deploy
result, call the route, assert a `done` result whose `html` loads, and write a report to
`AGENT_UI_CODEGEN_REPORT_PATH`. Then a manual look in the browser at the generated app versus the
json-render one for the same PRD.

## Left to the builder

- Exact `CLAUDE.md` wording and starter styling defaults (aim to match Sim's look).
- Progress-line summarization of Claude's stream-json.
- Whether `--max-turns` is 30 or 50.

## Branching

Work on a new branch `feat/agent-ui-codegen` cut from the current `feat/json-render-poc` tip.
Nothing is committed to `feat/json-render-poc`.
