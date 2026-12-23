# Agent builder: per-user split workflows, APIs, and History (design)

Status: approved direction ("no new database table; use the Table block while building workflows").

## Intent

An agent built from a PRD is split into one workflow per user operation (create, update, list, …),
each deployed as its own API. Every workflow takes the caller's `email`, stores and reads its data by
that email, and records each call (the whole workflow response) in a shared history table. A History
workflow exposes that table as an API, and every generated app has a History tab that reads it.

## Approach (chosen)

History lives in a Sim workspace table, written and read by the Table block (`table_v2`) inside the
generated workflows. No Postgres schema change and no new Sim API route.

Rejected earlier: a dedicated `agent_builder_history` database table with a history route (the user
asked for no new tables), and recording inside Sim's core execute route (upstream file, and it would
log test runs as history).

## Design

### Workflow build (`app/api/agent-builder/[agentId]/workflow/route.ts`)

The build prompt (from `lib/agent-builder/history.ts`, `historyBuildInstructions`) tells the copilot:

- **Split:** one workflow per distinct operation, at most 5. The first runs on the agent's workflow;
  the others are created with `create_workflow` as `"<agent> <Operation>"`. Each ends in its own
  Response block; they are not chained with the `workflow` block.
- **Email:** every Start trigger has a required string `email`; rows are stored and filtered by it.
- **History table:** one workspace table `<agent_snake>_history`, reused if it already exists,
  otherwise created once with `user_table` with columns `email` (string, required), `workflow`,
  `action`, `request` (json), `response` (json), `status`, `created_at` (date).
- **History write:** every operation workflow inserts a row with a Table `insert_row` block before
  each Response, including validation-error branches.
- **History API:** a workflow `"<agent> History"` (Start: `email`, optional `limit`) queries the
  table filtered by email, newest first, and returns `{ success, count, items }`.

Fix runs keep this wiring (`historyFixInstruction`). They cannot create workflows, so they can
restore a missing history insert but not a missing History workflow.

### Guarantees in code (not left to the model)

- `ensureStartEmailField` (`lib/agent-builder/start-execute-input.ts`) adds a string `email` Start
  field to every workflow the build touched, and again to every workflow before deploy. This also
  covers workflows built before this change.
- Deploy and test-case runs send the signed-in user's email in `email`, so their history rows belong
  to a real user instead of a placeholder.
- The host (`CodeAppFrame`) overwrites `email` with the signed-in user on every call from a
  generated app, so a user only writes and reads their own rows.

### Every API reaches the app (`lib/agent-builder/workflow-apis.ts`)

`agentWorkflowApis` lists the main workflow plus each linked workflow that deployed.
`workflowApisCurlText` writes them as one bash block with `# <workflow name>` above each curl, so the
UI step, the generation route and the app page all name the endpoints the same way (for example
`todo`, `todo-update`, `todo-history`). `endpointsFromText` drops a curl repeated later in the text,
such as the one in the test-case document. The app page reads linked workflows from the deploy-result
API, because the saved agent record does not carry them.

### History tab

`TASK.md` requires a top-level History tab in every generated app. When an endpoint named like
`*-history` exists, the tab calls it with the signed-in email and shows each item's time, workflow,
action and status, with the request and the whole response expandable. Without a History API, the tab
lists the calls made in the current session.

## Constraints

- No Postgres schema change; history is a Sim workspace table.
- No edits to upstream execute routes.
- The split, the history inserts and the History workflow depend on the copilot following the prompt.
  The `email` field is enforced in code; the rest is not.

## Not done here (follow-ups)

- Test cases still exercise only the main workflow, so response examples for the other workflows
  come from their deploy sample responses.
- Existing agents get the `email` field on their next deploy, but not the history inserts or the
  History workflow until they are rebuilt.
- Retention and deletion of history rows.
