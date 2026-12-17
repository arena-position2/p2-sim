# Arena vs Sim manual regression checklist

Use this as a backup pass after a deploy or an upstream merge. Mark each item Pass / Fail / N/A. Priority is **P0** (breaks the product if it fails), **P1** (Arena-specific or a customized integration), **P2** (stock Sim smoke).

Sources: [ARENA-NOTES.md](../../.agents/ARENA-NOTES.md), [version-6.1-main-vs-main.md](./version-6.1-main-vs-main.md), [sync-2026-10-07.md](./sync-2026-10-07.md), [sync-2026-10-14.md](./sync-2026-10-14.md), and the live registry in [registry-maps.ts](../../apps/sim/blocks/registry-maps.ts).

Updated 2026-10-28 for fixes on `upstream-sync/2026-10-14` after the 2026-10-14 checklist: copilot “Run not found” and reply formatting, Usage vs Insights and cross-org API billing, image rendering, Slack connect, Google Ads v26, the video builder app, and the agents list.

Updated 2026-10-29: Local Copilot “Fork in new chat” still opens the new chat when the cloud worker has no conversation for that chat. The 2026-10-14 sync made that worker copy mandatory.

Updated 2026-11-06: One workbook, [manual-regression-checklist.xlsx](manual-regression-checklist.xlsx). Local Copilot rows cover the tools Sim removed and Arena still runs: skills, Start reserved inputs, Agent `knowledge` tools, file read, run options, custom tools, MCP connections, tables, and deployment status. Gemini and Bedrock each return a Local reply.

Updated 2026-12-17: [PR 790](https://github.com/arena-position2/p2-sim/pull/790) is on `upstream-sync/2026-12-14`. Left nav shows Access (Teammates and Workspace tabs) and hides Teammates, Members, and Insights. A selected knowledge document can be downloaded. Invite roles show Read, Write, and Admin descriptions. New Agent blocks seed from the OpenAI catalog default (`gpt-6-luna` unless ops changed it). Active Arena Starter can still invite. Invitation mail says Arena. Local `query_logs` lists runs and failing blocks. `get_block_upstream_references` still answers “not available”.

Updated 2026-11-08: `upstream-sync/2026-11-06` keeps the general-settings embed, `user_memory` on the Arena tool registry, and image-generator reference fields. New workspace chats take the upstream Mothership default model.

Updated 2026-11-09: Circleback, Cloudflare, and Tailscale output type changes are accepted. No saved Arena workflow uses those blocks.

Updated 2026-11-18: [sync-2026-11-18.md](./sync-2026-11-18.md). OAuth refresh moved to `refresh.server.ts`; Arena tool requests go through `outboundFetch`; Arena block mappers read the operation from the tool-call context.

Updated 2026-11-24: [sync-2026-11-24.md](./sync-2026-11-24.md). Upstream removed whitelabeling (Arena kept); Redis required; mothership go→worker; workflows-as-code / Pierre editor; migrations `0460`–`0469`.

Updated 2026-11-30: Chat stays available while included credits remain. The paid-plan dialog opens only when that allowance is used up, and chat copy does not say “Sim”.

Updated 2026-12-14: [sync-2026-12-14.md](./sync-2026-12-14.md). v0.9.76–v0.9.80 on `upstream-sync/2026-12-14`. Settings nav gates, chat-plan copy, Local Copilot “Run not found” / fork / delegated tools, image-generator reference images, and migrations `0491`–`0499` stay. Arena client meeting summaries moved to `client_meeting_summary` so upstream meetings can own `meeting_summary`.

| Field | Value |
| --- | --- |
| Date | |
| Environment URL | |
| Org | |
| Plan | |
| User role | |
| Tester | |

Intentionally off in Arena (confirm they stay hidden): workspace forks, custom blocks, BYOK, chat keys, Sim Mailer, the help menu, voice on deployed chat, home empty-state CreditsChip, and the Presentation block (commented out of `ARENA_CUSTOM_BLOCK_REGISTRY`).

Failures in section 1 or 2 are Arena regressions. Failures in section 3 are base Sim regressions.

---

## 0. Post-sync gates (P0)

Run these before manual product QA when the build is an upstream sync candidate. Record the command output or CI link.

- [ ] Target environment applied migrations cleanly (deploy / migrate job green; no duplicate migration-number errors).
- [ ] Output-contract dump vs pre-sync baseline: no unexplained removed paths or type changes beyond the sync report.
- [ ] `bun run apps/sim/scripts/check-block-registry.ts <previous-product-ref>` passes subblock ID stability (meta coverage failures documented if any).
- [ ] Known type-check debt noted: dual Next.js `NextRequest` identity in `*.integration.ts` (not a new Arena regression unless the file list grows).

### Sync-specific smoke (update per sync report)

From [sync-2026-10-07.md](./sync-2026-10-07.md) and [sync-2026-10-14.md](./sync-2026-10-14.md):

- [ ] Deployed chat: golden queries insert; reply can show thinking / tool-call segments when the workflow enables them; thread rename persists after reload.
- [ ] Inactive or unauthorized deployed chat returns 403 and does not write a new execution log row (count logs before and after).
- [ ] Usage log still carries Arena attribution after the payer-prefix / `createdAt` merge; one chat and one Local Copilot turn both appear on the ledger.
- [ ] Airweave: block visible and one successful run, or N/A with ticket reference if product does not ship it.
- [ ] In-process tools after `directExecution` removal: Chart Generator, P2 Docs, Google Slides create-from-template, Google Drive search each run once.
- [ ] Google Ads search on API v26: downstream blocks consume `results` as an array.
- [ ] Shopify list/get workflows still map outputs, including restored `success` where used.
- [ ] Integration detail pages for `arena`, `bing_ads`, `figma`, `image_fusion`, `p2_docs`, `spyfu` either show usable meta or an accepted empty state for this release.
- [ ] `/workspace/arena-general-settings` is full width, hides Profile, and follows `?theme=`. Workspace `/settings/general` still shows the profile.
- [ ] Local Copilot `user_memory` still reads and writes. `manage_skill` still runs through the local wrapper.
- [ ] An existing Image Generator workflow still accepts reference images on `image_generator_v2` and `<Image Generator.images>` still resolves.
- [ ] A new Mothership chat uses the upstream default model (`claude-opus-4-6`), not the previous local default (`claude-sonnet-4-6`).

From [sync-2026-11-18.md](./sync-2026-11-18.md):

- [ ] An expired Google Ads, Facebook Ads, HubSpot alias, Zoom admin, and Microsoft credential each refresh on the next run. A provider that needs a custom OAuth app and has none configured shows the `custom_app_not_configured` message.
- [ ] As an Agent tool: Gmail read thread and advanced search, Google Slides create-from-template, P2 Docs, Chart Generator validate, Development edit, Skyvern, Unipile, and Semrush each run the selected operation.
- [ ] Shopify analytics, HubSpot campaigns, Zoom account recordings, and Slack list users / user channels still return data. In an organization with a dedicated egress gateway, the request leaves from its static IP.
- [ ] Slack list channels with DMs on returns DMs; a limit outside 1–200 is rejected. Agent-session tools still post with the bot token.
- [ ] Zoom: a normal workspace hides account-recording operations and Delete Recording; a Zoom-admin workspace shows account recordings.
- [ ] Google Drive search by prompt still reranks content; setting a shared drive narrows results.
- [ ] A workflow using SAP S/4HANA, incident.io escalation paths, Pipedrive pipelines, Mistral parse images, Resend `replyTo`, or Hex outputs, if any exists, still resolves its references.

From [sync-2026-11-24.md](./sync-2026-11-24.md):

- [ ] Redis is up for sim and realtime; the app does not start without `REDIS_URL`.
- [ ] Organization → Whitelabeling still loads, saves brand colors/logo, and applies on workspace chrome. Intake logos and P2 Agents Docs title still show.
- [ ] `/workspace/arena-general-settings` remains full width with `hideProfile` and `?theme=`. Account settings includes the new Desktop section without dropping Arena skill-share / Docs.
- [ ] Local Copilot “Fork in new chat” still works when the worker has no conversation (`fetchWorker` path).
- [ ] Workflow Code / Pierre editor opens for a workspace with the feature on; an existing canvas workflow still runs.
- [ ] A workflow using Tavily map `results.url`, or Arxiv/Ketch typed outputs, if any exists, still resolves its references (or confirm none).

From [sync-2026-12-14.md](./sync-2026-12-14.md):

- [ ] General does not show Subscription for any viewer. Billing under Subscription shows only when billing is enabled and the viewer can manage workspace billing.
- [ ] Chat plan copy says the usage limit was reached. It does not say “Sim” or “Paid plan required”. A workspace on Arena billing can still open chat while included credits remain.
- [ ] Local Copilot: a missing worker run shows “Run not found”. Fork in a new chat still opens the new chat. Delegated tools that the 2026-12-07 branch ran still resolve.
- [ ] An existing Image Generator workflow still accepts reference images, including the older `inputImage` fields, and `<Image Generator.images>` still resolves.
- [ ] Migrations `0491`–`0499` apply. An existing Arena client meeting-summary table is renamed to `client_meeting_summary` before the new meetings `meeting_summary` is created. Organization whitelabel settings are still present.
- [ ] `SIM_AGENT_API_URL`, when set, is an http(s) URL. A malformed value falls back to the default instead of being sent as-is.

---

## 1. Customized — Sim behavior Arena changed

These exist upstream. Verify the Arena change still works, and that the original Sim path still works beside it.

### Identity and shell (P0)

- [ ] Product shows Arena branding (logos, favicon, “Arena key” instead of “Sim key”, docs title P2 Agents Docs). Slack setup says Arena Bot, Arena app, and Arena Workflow Bot (not Sim Bot, Sim app, or Sim Workflow Bot). The workflow API billing header stays `X-Sim-Email`.
- [ ] General does not show Subscription for any user, including an organization admin. Left nav shows Access and does not show Teammates, Members, or Insights. Subscription → Usage (`/settings/arena-usage`) opens for every member and shows remaining credits. Subscription → Billing (`/settings/arena-billing`) is visible only when billing is enabled and the viewer can manage workspace billing (organization admin, or the billed owner of a personal workspace), and it renders the billing panel. Direct `/settings/teammates`, `/settings/organization`, and `/settings/usage` still open.
- [ ] Settings → Access has Teammates and Workspace tabs. Teammates lists organization members. Workspace lists workspaces and their users: an owner or admin sees every organization workspace; a member sees only workspaces they can access. Invite from a workspace offers Read, Write, and Admin, each with a short description under the label (view only, can make changes, admin can deploy).
- [ ] On an organization with an active Arena Starter plan, a workspace invite sends. On an expired Starter plan, the invite is blocked.
- [ ] A workspace invitation email subject says “on Arena”, and the sign-off is “The Arena team”. The invite page for a new user says “Create an account to join this workspace on Arena”.
- [ ] A user with no saved theme loads light mode. Dark mode still applies when chosen. In dark mode, the workflow editor env-var dropdown, tag dropdown, and messages-input popover use dark surfaces and readable text.
- [ ] “Back to Arena agents” returns to the Arena hub.
- [ ] Help menu stays hidden.
- [ ] `/workspace/arena-general-settings` opens user preferences without a workspace id. The column is centered, with the General title, Home page / Sign out / Reset password in the header, and Privacy and Account at the bottom. Profile stays hidden on this route. Workspace `/settings/general` still shows the profile and is otherwise unchanged.
- [ ] Home empty state does not show the CreditsChip (billing remains under Usage / org admin paths).

### Sign-in and OAuth (P0)

- [ ] Unauthenticated agent traffic redirects to Arena SSO and resumes back into Sim.
- [ ] Hub origins can call credentialed APIs. Legal pages redirect to Arena URLs.
- [ ] Session create still supersedes a Starter subscription when a paid plan is active.
- [ ] Zoom user app and Zoom admin app both connect (admin scopes, recordings, transcripts).
- [ ] Facebook Ads and Bing Ads OAuth scopes connect.
- [ ] HubSpot shared-portal alias still resolves the right credential.

### Deployed chat (P0)

The public chat page uses `ArenaDeployedChat`, not upstream `ChatClient`.

- [ ] Open a deployed agent: landing, welcome CTAs, theme, and department label render.
- [ ] Send a message and receive a streamed reply. Charts render (ECharts). Generated images appear, including a base64 or data-URL image, and can be reused. The raw base64 string is not shown as message text. The same image still renders after refresh in deployed chat and in the workflow builder chat panel.
- [ ] Threads: create, switch, rename, and reload history. History does not require a webhook or schedule.
- [ ] Golden queries load and can be inserted.
- [ ] Feedback submit and the feedback view work. A chart in a feedback reply renders as a chart, not raw option JSON.
- [ ] Knowledge references stay on the reply after refresh.
- [ ] Inactive or unauthorized chat returns an error and does not write a junk execution log.
- [ ] Voice controls stay absent.
- [ ] Workflow builder right panel: a chat or app deployment shows **Launch** (lightning) beside **Run**. Launch opens that deployment (`/chat/{identifier}?fromControlBar=true`, or the app redirect in a new tab). A workflow with no chat deployment does not show Launch. **Run** still executes the workflow in the builder. On a narrow panel, Deploy, Launch, and Run stay on one row without overlapping. The home composer Local model name truncates instead of stretching the input.
- [ ] A visitor who can open the deployed chat but has no seat in the workflow’s workspace still gets a reply when the workflow reads workspace secrets. The run does not fail on membership or a stale owner.

### Workspace chat and Local / Cloud copilot (P0)

- [ ] Workspace home chat streams a reply (theme, charts, and usage attribution still present).
- [ ] Allowlisted users see the Local / Cloud switch on workspace home and on the workflow Copilot tab.
- [ ] Local send uses Arena Copilot (local model reply). Cloud send uses Mothership when `COPILOT_API_KEY` is configured.
- [ ] With credits remaining, Local and Cloud both send. Neither shows “Paid Plan Required”, and no chat text says “Sim”. With the allowance used up, the dialog title is “Usage limit reached” and the body still does not say “Sim”.
- [ ] Local model picker selection persists as the user default; session memory inspector appears on longer Local threads. The picker includes Claude Fable 5.1, GPT-6 Astra, GPT-5.5, a Gemini model, and a Bedrock model. One Gemini model and one Bedrock model each return a reply.
- [ ] Cloud: finish one turn, then send another after the chat has been idle. The second turn completes. The user does not see “Run not found”. A Local turn that reconnects stays on Local and also does not show “Run not found”.
- [ ] On Local, fork a finished reply (“Fork in new chat”). The new chat opens, its title starts with `Fork |`, and it contains the messages up to that reply. There is no “Failed to fork chat” toast. On Cloud, with `COPILOT_API_KEY` set, the same action still succeeds.
- [ ] After a Copilot reply finishes, scrolling the thread does not turn ordinary `*` characters or unfinished markdown into bold.
- [ ] Ask Copilot for a fixed sequence: today’s calendar, unread Gmail, Slack messages, then a written briefing. The canvas gets `google_calendar_v2`, `gmail_v2`, and `slack` as their own blocks in that order. Those integrations are not attached as Agent tools. A daily time trigger is a `schedule` block, not `schedule_trigger`.
- [ ] Ask Copilot to create an HTML page. The saved file opens as a complete page, not a truncated tag dump in the chat.
- [ ] Local-only users stay on Local without the switch.
- [ ] Copilot can generate images and create files; Local image/file usage lands on the Arena ledger.
- [ ] Floating workflow chat streams a run, including chart and image output.
- [ ] Deploy-modal chat preview matches the deployed agent.

### Billing and workspaces (P0)

- [ ] Arena plans show in upgrade: Starter, Pro, Max (flat org pricing). Checkout ignores the Starter Stripe id.
- [ ] Paying supersedes Starter. Client-org Starter provisioning still runs.
- [ ] Credits-per-dollar and remaining credits: start from a known balance, run one Agent turn, confirm the usage dashboard debit matches the ledger entry.
- [ ] Cost block: an explicit Cost block amount shows once on the run’s usage (no double charge vs the Agent model cost).
- [ ] Usage-log multiplier: a metered tool run writes one scaled ledger row, not a raw plus scaled duplicate.
- [ ] Org admin can open billing. A non-admin cannot.
- [ ] Deploy-modal API samples include `X-Sim-Email`. Execute the workflow API with that header set to a Sim user in another organization: the run bills that user’s org, the owning workspace does not also debit it, and Usage for the billed org shows a By Agent row (workflow, owning org · workspace, Run by). A missing header or malformed email is rejected with 400. An email that matches no user is rejected with 400 and `BILLING_EMAIL_NOT_FOUND`. Remaining credits for the billed org drop by that run.
- [ ] Signup still creates a personal workspace. `/workspace` fallback still lands somewhere valid.
- [ ] Daily credit refresh stays off unless the environment explicitly enables it.

### Workflow engine (P1)

- [ ] A Response block inside a loop continues the loop. A Response outside a loop ends the workflow.
- [ ] An empty `forEach` still runs the block after the loop.
- [ ] Nested loops and nested subflows save and run (upstream rejects these; Arena allows them).
- [ ] Agent model picker: OpenRouter list is free-only; Azure Anthropic and Arena-added image models still appear where expected.
- [ ] A new Agent block’s model is the OpenAI catalog default (`gpt-6-luna` unless that catalog default was changed). It is not a hardcoded `gpt-5`.
- [ ] Run logs and the console show chart payloads, image payloads, and the acting user.

### Extended integrations (P1)

Upstream blocks with extra Arena operations. Spot-check one extra op and one stock op on each.

- [ ] Slack: Arena Bot (bot token) and Custom Bot (user token) are both selectable. Search, user-channel lookup, and a normal post each succeed. Asking Copilot to connect Slack shows one Connect control (“Connect these, then continue”, button Continue), not a Submit button and not a repeated connect card.
- [ ] HubSpot: on an admin workspace the Accounts picker loads real portals, and a selected account runs a read. `hubspot_get_campaign_metrics` (or another campaign op) plus stock `hubspot_list_contacts` both return data.
- [ ] Google Slides: template tables, plus a stock slide action.
- [ ] Zoom: account recordings and transcript download, plus a stock meeting action.
- [ ] Shopify: `shopify_list_customers` (assert `success` still available downstream), plus stock `shopify_list_products`.
- [ ] Gmail: advanced search and read thread, plus send or read.
- [ ] Google Drive: upload and AI query helpers, plus a stock file read.
- [ ] Image Generator: “Create 3 distinct variations of …” returns three separate images, not one combined frame. Reference images work, and a previously generated image can be picked. Editing that image returns an image preview, not an empty or octet-stream file.

### Files (P1)

- [ ] Generated images and compiled documents open from the file serve route. Reusing a chat image in a later run copies it onto the run and that file opens (the path is not a broken or context-query URL).
- [ ] Org logo upload and display work.
- [ ] Editor file upload can pick images already in the chat.

---

## 2. Exclusive — Arena-only

These do not exist in upstream Sim. A missing entry here is a dropped Arena feature.

### Local copilot runtime (P0)

Covered in section 1 for the chat switch. Also verify:

- [ ] Tool calls, patches, and audit history persist across reload.
- [ ] User access and user memory apply to the next turn.
- [ ] On Local, ask Copilot to create a workspace skill, then list it. The skill appears in that reply and on the workspace skills page. Ask Copilot to edit it, then delete it. Copilot does not reply “Tool not found”. This is not the skills-page check in section 3: upstream dropped the `manage_skill` handler, and Local runs it here. Cloud uses `sim skills`.
- [ ] On Local, ask Copilot to add a custom field on the Start block. The Start `inputFormat` still includes the reserved fields `input`, `conversationId`, and `files` (`file[]`), plus the custom field. Copilot does not drop the reserved three.
- [ ] On Local, ask Copilot to make an Agent search or summarize a knowledge base. The Agent `tools` entry uses type `knowledge` (operation search) and the knowledge base id. It is not type `knowledge_base`, and Copilot does not add a canvas block named `knowledge_base`. The chat tool `knowledge_base` is only for creating or querying a knowledge base in chat. This is not the section 3 knowledge-page check.
- [ ] On Local, ask Copilot to read a workspace file (`files/.../content`) and search it. The reply includes text from that file. Copilot does not reply “Tool not found”.
- [ ] On Local, ask Copilot to run an existing workflow. It discovers run options, runs the workflow, and the reply summarizes the run. Copilot does not reply “Tool not found”.
- [ ] On Local, ask Copilot to create a custom code tool and then list custom tools. The new tool appears. Copilot does not reply “Tool not found”.
- [ ] On Local, ask Copilot to list MCP connections. Copilot does not reply “Tool not found”. Adding a connection succeeds when a URL is available.
- [ ] On Local, ask Copilot to create a table and add a row. The table shows that row. Copilot does not reply “Tool not found”.
- [ ] On Local, ask Copilot whether a workflow is deployed. The reply says deployed or not. Copilot does not reply “Tool not found”.
- [ ] On Local, finish a workflow run, then ask Copilot to inspect that run. The reply includes the run and its failing block outputs. “Tool not found” is a fail. `query_logs` is the local handler for this.
- [ ] On Local, ask Copilot which outputs a block can reference before wiring an input. `get_block_upstream_references` answering “not available in Arena Local Copilot” is expected. A plain Agent still wires as `<Name.content>`. A structured Agent uses the response fields (for example `<Name.title>`), and a bad tag is reported on the next edit.

### Arena task block (P0)

Block name **Arena**. One happy path per operation:

- [ ] Create task, create task with fields, create sub-task, create sub-task with fields.
- [ ] Add comment, add comment by task number.
- [ ] Fetch searched tasks, search task, simple search.
- [ ] Save summary, get meetings, get token.
- [ ] Get my tasks and get my overdue tasks, from the builder and from a schedule or webhook run. A failure returns an error, not an empty task list.
- [ ] Client and project selectors in the block panel load real Arena data.

### Arena Development and generated apps (P1)

- [ ] **Arena Development** block: edit an Arena app.
- [ ] **Development** block: generate an app, edit it, and deploy to Vercel.
- [ ] Skill share: publish a skill into the catalog and use the copy in another workspace or org.

### Exclusive blocks (P1)

Confirm each appears in the block menu and one operation returns data.

- [ ] Bing Ads, Facebook Ads, Google Ads V1 (natural-language or GAQL query).
- [ ] Figma (file read or design action).
- [ ] Image Fusion (two or more images in, one fused image out).
- [ ] P2 Docs (template schema, icons, or team data).
- [ ] Semrush and SpyFu (one SEO query each).
- [ ] LinkedIn via Unipile (company or profile read, plus hosted auth / reconnect).
- [ ] Chart Generator (ECharts JSON that the chat renderer draws).
- [ ] Cost block (explicit cost on a run shows in usage).
- [ ] Skyvern (create or get a run; N/A if this env has no credential).
- [ ] Airweave: one successful run, or N/A with ticket reference (see Section 0).

### Agents list and video builder (P0)

- [ ] Global, shared-with-me, and my-agents lists follow email and domain allow-lists. An allowed email sees the agent enabled. An email outside the list sees it disabled or absent for that tab. Undeploying a chat agent removes it from all three lists. An inactive chat does not stay listed.
- [ ] Video builder: opening it from the Arena agents list puts the logged-in email on `emailId` and replaces any saved email. Opening that agent when the Arena page omits `emailId` still returns the deployed video builder app. Any other agent without `emailId` is rejected. A Fal call from the video app appears on that Arena user’s usage ledger.

### Deployed-chat extras that have no upstream equivalent (P0)

- [ ] Departments, assistant assets, banner messages, prompt feedback, and workflow golden queries.
- [ ] Thread list in the left nav and theme sync with the Arena shell.

### Admin, identity, and ops (P1)

- [ ] Arena SSO modules: login, resume, and legacy cookie clear on a user who still has an old session cookie.
- [ ] Settings → Custom OAuth Apps opens and shows the apps form, not a blank section. An org-level app limited to allowed workspaces connects from an allowed workspace.
- [ ] Platform-admin email can open Settings → Agent access requests, approve one request, and the requester then sees that agent enabled on the agents list.
- [ ] Help and support issue can be filed and is stored.
- [ ] App banner route and workspace embed page render inside the host frame.
- [ ] Default workflows import and deploy for a new user.
- [ ] User knowledge base populate still attaches to the user.
- [ ] Arena general settings (timezone and events) save and apply to chat and copilot.

### Billing package only Arena has (P0)

Walk [apps/sim/lib/billing/arena](../../apps/sim/lib/billing/arena) through the UI, not the code:

- [ ] Starter provisioned for a new client org.
- [ ] Pro and Max checkout (`team_1950` / `team_6500` catalog).
- [ ] Org-admin upgrade comparison overlay.
- [ ] Seat reconcile does not fight flat org pricing.
- [ ] Usage limit blocks a run when credits are exhausted and allows it when they are not.

---

## 3. Other Sim features — stock regression

Smoke these so an Arena change did not break the base product. One happy path each unless noted. **P2** except the builder core, which is **P0**.

### Builder core (P0)

- [ ] Create, rename, duplicate, and delete a workflow. Undo and redo.
- [ ] Drag blocks, connect edges, and open the editor panel. Variables resolve (`<Block.output>`).
- [ ] Manual run, stop, and read the console. Logs page shows the same run.
- [ ] Save and reload. A second user in the same workflow sees realtime updates.
- [ ] Deploy the workflow. API trigger and chat trigger each start a run.
- [ ] Schedule trigger fires once. Webhook trigger accepts one signed request.
- [ ] Response block returns the configured body. Condition and router take the right branch.
- [ ] Loop and parallel run a small inner graph (in addition to the Arena nested-loop case above).

### Workspace surfaces (P2)

- [ ] Home, workflow list, and sidebar navigation.
- [ ] Knowledge: create a base, upload a document, and retrieve it from an Agent block. A hit includes rank. An empty search returns an empty result the Agent can consume, with no crash on a missing rank. Select that document and choose Download: the file saves. Download stays disabled when nothing is selected. Export remains available only for a user who can export knowledge.
- [ ] Tables: create a table, add a row, filter it.
- [ ] Files: upload, preview (PDF and image), and delete.
- [ ] Skills: create and attach one to an agent.
- [ ] Logs, tests, dashboards, and changelog pages load.
- [ ] Integrations catalog and a connected credential both open.
- [ ] Recently deleted: restore one workflow.

### Settings that stay on (P2)

- [ ] Account, Access, secrets, and credential groups. Teammates and Members are not in the left nav; opening `/settings/teammates` and `/settings/organization` directly still loads those pages.
- [ ] Arena API keys (create, use on an API trigger, revoke).
- [ ] Custom tools, MCP tools, MCP servers, sandboxes.
- [ ] Permission groups and audit logs, if the org has enterprise.
- [ ] Subscription page matches the Arena plan from section 1.

### Agent and model path (P0)

- [ ] Agent block calls one allowed model and returns text.
- [ ] Tools the agent calls show in the trace.
- [ ] Memory on an agent survives a second run in the same thread.

### Representative stock integrations (P2)

One read or one write each, using a test account. Skip any integration this environment has no credential for.

- [ ] Google: Gmail, Calendar, Drive, Sheets, Docs.
- [ ] Microsoft: Outlook, Teams, OneDrive.
- [ ] Atlassian: Jira, Confluence.
- [ ] Dev: GitHub, Linear or Jira.
- [ ] Comms: Slack (stock post), Discord, Microsoft Teams.
- [ ] CRM: HubSpot or Salesforce (stock read).
- [ ] Data: Airtable or Notion, Postgres or the built-in table.
- [ ] AI utilities already in Sim: Search, Function, API block, Evaluator.

### Auth and tenancy (P0)

- [ ] Email sign-in and sign-out. Invite a member and accept.
- [ ] A member cannot open another org’s workspace.
- [ ] An archived workspace is not selectable.
- [ ] API key from another workspace is rejected.

---

## Suggested pass order

1. Section 0 post-sync gates (when this is a sync candidate).
2. P0 identity, SSO, deployed chat, billing, builder run, agent model.
3. P0 Local / Cloud copilot and Arena task block.
4. P1 exclusive blocks that this environment has credentials for.
5. P1 customized Slack (Arena Bot and Copilot Connect), HubSpot Accounts, Zoom, Slides, Shopify, Gmail, Drive, distinct image variations, and image edit.
6. P0 video builder `emailId`, agents-list undeploy, and `X-Sim-Email` cross-org billing.
7. P2 stock surfaces and a short integration sample.
