#!/usr/bin/env python3
"""Generate the Arena regression workbook from the checklist rows in this file.

One file: manual-regression-checklist.xlsx. Category is Gate, Customized,
Arena-only, Upstream removal, or Stock.
"""

from __future__ import annotations

from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

OUT = Path(__file__).with_name("manual-regression-checklist.xlsx")

SECTION_CATEGORY = {
    "0": "Gate",
    "1": "Customized",
    "2": "Arena-only",
    "3": "Stock",
}

# Sim removed the handler. Arena still calls the tool, so Local runs it.
UPSTREAM_REMOVAL_ITEMS = {
    "Local Copilot creates, lists, edits, and deletes a workspace skill",
    "Local Copilot keeps Start reserved input fields",
    "Local Copilot writes Agent knowledge search as type knowledge",
    "Local Copilot reads and searches a workspace file",
    "Local Copilot discovers run options and runs a workflow",
    "Local Copilot creates and lists a custom tool",
    "Local Copilot lists or adds an MCP connection",
    "Local Copilot creates a table and adds a row",
    "Local Copilot checks whether a workflow is deployed",
    "Local Copilot inspects a finished run",
    "Local Copilot block reference tags",
}

SECTION_NAMES = {
    "0": "0. Post-sync gates (P0)",
    "1": "1. Customized — Sim behavior Arena changed",
    "2": "2. Exclusive — Arena-only",
    "3": "3. Other Sim features — stock regression",
}

# (section_key, area, priority, item, steps, expected)
# section_key is "0" | "1" | "2" | "3" — written as SECTION_NAMES[key]
ROWS: list[tuple[str, str, str, str, str, str]] = [
    # --- Section 0: post-sync gates only (deduped) ---
    (
        "0",
        "Post-sync gates",
        "P0",
        "Migrations applied cleanly",
        "1. Open the deploy / migrate job for the target environment.\n"
        "2. Confirm the job finished green.\n"
        "3. Scan logs for duplicate migration-number errors.",
        "Migrate job is green. No duplicate migration-number errors. App starts against the migrated DB.",
    ),
    (
        "0",
        "Post-sync gates",
        "P0",
        "Output-contract dump vs pre-sync baseline",
        "1. On version-6.2-main: bun run apps/sim/scripts/diff-block-output-contracts.ts dump --out /tmp/output-contracts-before.json\n"
        "2. On the sync branch: bun run apps/sim/scripts/diff-block-output-contracts.ts diff /tmp/output-contracts-before.json\n"
        "3. Compare removals/type changes to the sync report.",
        "No unexplained removed paths or type changes beyond what the sync report already accepts (aliases or documented N/A).",
    ),
    (
        "0",
        "Post-sync gates",
        "P0",
        "Block-registry subblock ID stability",
        "1. Run: bun run apps/sim/scripts/check-block-registry.ts <previous-product-ref>\n"
        "2. Review any meta coverage failures.",
        "Subblock ID stability check passes. Any meta coverage failures are documented, not silent.",
    ),
    (
        "0",
        "Post-sync gates",
        "P0",
        "Known type-check debt note",
        "1. Note dual Next.js NextRequest identity debt in *.integration.ts.\n"
        "2. Compare the failing file list to the previous sync.",
        "Debt is documented. File list has not grown as a new Arena regression.",
    ),
    (
        "0",
        "Post-sync gates",
        "P0",
        "Usage log Arena attribution (chat + Local Copilot)",
        "1. After payer-prefix / createdAt merge, send one deployed or workspace chat turn.\n"
        "2. Send one Local Copilot turn.\n"
        "3. Open the usage ledger / Usage dashboard.",
        "Both turns appear with Arena attribution columns intact. No missing actor/payer fields from the merge.",
    ),
    (
        "0",
        "Post-sync gates",
        "P0",
        "Integration detail pages for Arena-only ids",
        "1. Open integration detail pages for arena, bing_ads, figma, image_fusion, p2_docs, spyfu.\n"
        "2. For each, note usable meta vs empty state.",
        "Each page shows usable meta or an accepted empty state for this release (no crash / blank error shell).",
    ),
    # --- Section 1: Identity and shell ---
    (
        "1",
        "Identity and shell",
        "P0",
        "Arena branding",
        "1. Load workspace home and a workflow.\n"
        "2. Check logos, favicon, API key labels, and docs title.\n"
        "3. Open the Slack setup wizard and the Slack block auth method.\n"
        "4. Open a deploy-modal API sample and find the billing header.",
        "Arena logos/favicon present. Labels say Arena key (not Sim key). Docs title is P2 Agents Docs. "
        "Slack says Arena Bot, Arena app, and Arena Workflow Bot. The billing header remains X-Sim-Email.",
    ),
    (
        "1",
        "Identity and shell",
        "P0",
        "Usage for every member; Billing admins only; Insights hidden",
        "1. Open workspace settings as a member who cannot manage billing, then as an organization admin.\n"
        "2. Check the left nav for Access, Teammates, Members, Subscription, Usage, Billing, and Insights.\n"
        "3. Open /settings/arena-usage, /settings/arena-billing, /settings/teammates, /settings/organization, and /settings/usage directly.",
        "Left nav shows Access and hides Teammates, Members, Subscription, and Insights. "
        "Usage (/settings/arena-usage) opens for every member and shows remaining credits. "
        "Billing (/settings/arena-billing) shows only when billing is enabled and the viewer can manage workspace billing, and it renders the billing panel. "
        "Direct /settings/teammates, /settings/organization, and /settings/usage still open.",
    ),
    (
        "1",
        "Identity and shell",
        "P0",
        "Access page replaces Teammates and Members",
        "1. Open Settings → Access.\n"
        "2. Open the Teammates tab, then the Workspace tab, as an organization admin and as a member.\n"
        "3. From a workspace, open Invite and inspect Read, Write, and Admin.",
        "Teammates lists organization members. Workspace lists workspaces and their users: an admin sees every organization workspace; a member sees only workspaces they can access. "
        "Read, Write, and Admin each show a short description under the label.",
    ),
    (
        "1",
        "Identity and shell",
        "P1",
        "Active Arena Starter can invite",
        "1. On an organization with an active Arena Starter plan, send a workspace invite.\n"
        "2. Repeat on an expired Starter plan.",
        "The active Starter invite sends. The expired Starter invite is blocked.",
    ),
    (
        "1",
        "Identity and shell",
        "P1",
        "Invitation mail says Arena",
        "1. Send a workspace invitation.\n"
        "2. Read the email subject and sign-off.\n"
        "3. Open the invite link as a new user.",
        "The subject says on Arena. The sign-off is The Arena team. "
        "The new-user invite page says Create an account to join this workspace on Arena.",
    ),
    (
        "1",
        "Identity and shell",
        "P0",
        "Default theme is light; dark editor popovers stay readable",
        "1. Sign in as a user with no saved theme (or clear the saved theme) and reload.\n"
        "2. Switch to dark mode.\n"
        "3. In the workflow editor, open the env-var dropdown, tag dropdown, and messages-input popover.",
        "The first load is light. Dark mode still applies when chosen. Those popovers use dark surfaces and readable text.",
    ),
    (
        "1",
        "Identity and shell",
        "P0",
        "Back to Arena agents",
        "1. From the Sim/Arena agent shell, click Back to Arena agents.",
        "Browser returns to the Arena hub agents URL.",
    ),
    (
        "1",
        "Identity and shell",
        "P0",
        "Help menu stays hidden",
        "1. Inspect workspace sidebar footer / more menu.\n"
        "2. Confirm there is no standalone Help menu entry (help lives under Settings if at all).",
        "No dedicated Help menu chrome in the sidebar. Intentionally-off Arena behaviour holds.",
    ),
    (
        "1",
        "Identity and shell",
        "P0",
        "Home empty state has no CreditsChip",
        "1. Open workspace home with an empty chat surface.\n"
        "2. Look for a CreditsChip on the empty state.",
        "CreditsChip is absent. Billing remains under Usage / org-admin paths only.",
    ),
    # --- Sign-in and OAuth ---
    (
        "1",
        "Sign-in and OAuth",
        "P0",
        "Unauthenticated traffic → Arena SSO resume",
        "1. Open an agent URL while signed out.\n"
        "2. Complete Arena SSO.\n"
        "3. Confirm return into Sim.",
        "Redirect goes to Arena SSO. After login, session resumes back into the original Sim/agent path.",
    ),
    (
        "1",
        "Sign-in and OAuth",
        "P0",
        "Hub origins credentialed APIs; legal → Arena URLs",
        "1. From an allowlisted hub origin, call a credentialed API with cookies.\n"
        "2. Open legal/privacy/terms links from the product.",
        "Hub credentialed calls succeed (CORS/cookies). Legal pages redirect to Arena URLs.",
    ),
    (
        "1",
        "Sign-in and OAuth",
        "P0",
        "Session create supersedes Starter when paid is active",
        "1. Org on Starter upgrades to a paid Arena plan (or already has paid active).\n"
        "2. Trigger session create / refresh billing entitlements.",
        "Paid plan supersedes Starter. Starter is no longer the blocking entitlement.",
    ),
    (
        "1",
        "Sign-in and OAuth",
        "P0",
        "Zoom user app and Zoom admin app connect",
        "1. Connect Zoom user OAuth.\n"
        "2. Connect Zoom admin app (admin scopes).\n"
        "3. Spot-check recordings/transcripts access if credentials allow.",
        "Both apps connect successfully. Admin scopes available for recordings/transcripts.",
    ),
    (
        "1",
        "Sign-in and OAuth",
        "P0",
        "Facebook Ads and Bing Ads OAuth connect",
        "1. Start Facebook Ads OAuth and complete consent.\n"
        "2. Start Bing Ads OAuth and complete consent.",
        "Both OAuth flows complete with expected scopes. Credentials appear as connected.",
    ),
    (
        "1",
        "Sign-in and OAuth",
        "P0",
        "HubSpot shared-portal alias resolves credential",
        "1. Use a HubSpot shared-portal alias in a workflow or credential picker.\n"
        "2. Run a simple HubSpot read.",
        "The alias resolves to the correct credential; the read succeeds against the expected portal.",
    ),
    # --- Deployed chat ---
    (
        "1",
        "Deployed chat",
        "P0",
        "Landing, welcome CTAs, theme, department",
        "1. Open a deployed agent public URL (ArenaDeployedChat).\n"
        "2. Inspect landing, welcome CTAs, theme, department label.",
        "Landing, welcome CTAs, theme, and department label all render correctly.",
    ),
    (
        "1",
        "Deployed chat",
        "P0",
        "Streamed reply with charts, images, thinking/tool segments",
        "1. Send a message that yields a streamed reply.\n"
        "2. If the workflow enables them, confirm thinking / tool-call segments.\n"
        "3. Trigger a chart and a generated image, including a base64 or data-URL image. Reuse the image.\n"
        "4. Refresh deployed chat and the workflow builder chat panel.",
        "Reply streams. Thinking/tool-call segments show when enabled. ECharts charts render. "
        "Images appear and can be reused. Raw base64 is not shown as message text. The image still renders after refresh.",
    ),
    (
        "1",
        "Deployed chat",
        "P0",
        "Visitor without a workspace seat still runs",
        "1. Open a deployed chat as a user who is allowed on the agent but has no seat in that workflow’s workspace.\n"
        "2. Send a message on a workflow that reads workspace secrets.",
        "The visitor gets a reply. The run does not fail on membership or a stale owner.",
    ),
    (
        "1",
        "Deployed chat",
        "P0",
        "Builder panel Launch opens the deployed chat",
        "1. Open a workflow deployed as chat. Confirm the right panel shows Launch (lightning) beside Run.\n"
        "2. Click Launch. Confirm the deployed chat opens with fromControlBar=true.\n"
        "3. Open a workflow that is not deployed as chat or app.\n"
        "4. Click Run on the deployed workflow and run the canvas.\n"
        "5. Narrow the panel until Deploy, Launch, and Run share a short row. On home, select a long Local model name.",
        "Launch is present only for a chat or app deployment and opens that deployment. It is absent otherwise. "
        "Run still executes the workflow in the builder and is not renamed. Deploy, Launch, and Run stay on one row without overlapping. "
        "The model name truncates instead of stretching the composer.",
    ),
    (
        "1",
        "Deployed chat",
        "P0",
        "Threads: create, switch, rename, reload history",
        "1. Create a new thread; send a message.\n"
        "2. Switch threads; rename one; reload the page.\n"
        "3. Confirm history returns without needing webhook/schedule.",
        "Create/switch/rename work. History persists after reload. No webhook or schedule required for history.",
    ),
    (
        "1",
        "Deployed chat",
        "P0",
        "Golden queries load and insert",
        "1. Open a deployed agent configured with golden queries.\n"
        "2. Load the list and insert one into the composer.\n"
        "3. Send it.",
        "Golden queries load and insert into the composer; send works.",
    ),
    (
        "1",
        "Deployed chat",
        "P0",
        "Feedback submit and feedback view",
        "1. Submit prompt/reply feedback from deployed chat.\n"
        "2. Open the feedback view for a reply that includes a chart.",
        "Feedback submits successfully and is visible in the feedback view. The chart renders as a chart, not raw option JSON.",
    ),
    (
        "1",
        "Deployed chat",
        "P0",
        "Knowledge references survive refresh",
        "1. Get a reply that includes knowledge references.\n"
        "2. Refresh the page.",
        "Knowledge references remain on the reply after refresh.",
    ),
    (
        "1",
        "Deployed chat",
        "P0",
        "Inactive or unauthorized chat → error, no junk log",
        "1. Note execution-log / run count for the deployment.\n"
        "2. Open an inactive or unauthorized chat URL and attempt a send.\n"
        "3. Re-check the log count.",
        "Client gets an error (403 for inactive/unauthorized). No new junk execution log row is written.",
    ),
    (
        "1",
        "Deployed chat",
        "P0",
        "Voice controls stay absent",
        "1. Inspect deployed chat chrome for voice/mic controls.",
        "No voice controls are present on deployed chat.",
    ),
    # --- Workspace chat / Local Cloud ---
    (
        "1",
        "Workspace chat and Local/Cloud copilot",
        "P0",
        "Workspace home chat streams",
        "1. On workspace home, send a chat message.\n"
        "2. Watch stream, theme, charts if applicable, and usage attribution.",
        "Reply streams. Theme/charts work when produced. Usage attribution still recorded.",
    ),
    (
        "1",
        "Workspace chat and Local/Cloud copilot",
        "P0",
        "Allowlisted users see Local/Cloud switch",
        "1. Sign in as a user with hasAccess (not localOnly).\n"
        "2. Check workspace home and the workflow Copilot tab.",
        "Local / Cloud switch is visible on home and on the workflow Copilot tab.",
    ),
    (
        "1",
        "Workspace chat and Local/Cloud copilot",
        "P0",
        "Local uses Arena Copilot; Cloud uses Mothership",
        "1. With COPILOT_API_KEY configured, send on Local.\n"
        "2. Switch to Cloud and send.",
        "Local returns an Arena Copilot (local model) reply. Cloud uses Mothership.",
    ),
    (
        "1",
        "Workspace chat and Local/Cloud copilot",
        "P0",
        "Chat sends while credits remain; usage dialog when used up",
        "1. With credits remaining, send on Local, then on Cloud.\n"
        "2. Use up the allowance (or use a workspace already at its limit) and send again on each.",
        "While credits remain, both sends proceed and neither shows “Paid Plan Required”. "
        "No chat text says “Sim”. When the allowance is used up, the dialog title is "
        "“Usage limit reached” and the body still does not say “Sim”.",
    ),
    (
        "1",
        "Workspace chat and Local/Cloud copilot",
        "P0",
        "Local model picker persists; session memory inspector",
        "1. Change the Local model picker; reload.\n"
        "2. On a longer Local thread, open the session memory inspector if shown.\n"
        "3. Confirm Claude Fable 5.1, GPT-6 Astra, GPT-5.5, a Gemini model, and a Bedrock model are listed.\n"
        "4. Send once with a Gemini model and once with a Bedrock model.",
        "Picker selection persists as the user default. Session memory inspector appears on longer Local threads. "
        "Gemini and Bedrock each return a reply.",
    ),
    (
        "1",
        "Workspace chat and Local/Cloud copilot",
        "P0",
        "Second Cloud turn and Local recovery do not show Run not found",
        "1. On Cloud, finish one turn, leave the chat idle, then send again.\n"
        "2. On Local, start a turn that reconnects (refresh mid-thread or send after idle) and confirm the backend stays Local.",
        "Both turns complete. The user does not see “Run not found”. The Local turn is not reattached to the Cloud worker.",
    ),
    (
        "1",
        "Workspace chat and Local/Cloud copilot",
        "P0",
        "Local fork still opens a new chat when the worker has no conversation",
        "1. On Local, finish at least one Copilot reply.\n"
        "2. Use Fork in new chat on that reply.\n"
        "3. Confirm the new chat opens with a title starting Fork | and the messages up to that reply.\n"
        "4. On Cloud, with COPILOT_API_KEY set, fork a finished reply the same way.",
        "Local fork opens the new chat. There is no “Failed to fork chat” toast. "
        "Cloud fork still succeeds and keeps the worker conversation.",
    ),
    (
        "1",
        "Workspace chat and Local/Cloud copilot",
        "P0",
        "Finished Copilot reply does not turn asterisks into bold on scroll",
        "1. Get a Copilot reply that contains ordinary * characters or unfinished markdown.\n"
        "2. Wait until the reply has finished, then scroll the thread away and back.",
        "The finished text stays as it streamed. Scrolling does not turn those characters into bold.",
    ),
    (
        "1",
        "Workspace chat and Local/Cloud copilot",
        "P1",
        "Fetch-and-send sequence is canvas blocks, not Agent tools",
        "1. Ask Copilot: today’s calendar, unread Gmail, Slack messages, then a written briefing.\n"
        "2. Also ask for a daily time trigger.\n"
        "3. Inspect the canvas block types and the Agent tools list.",
        "The canvas has google_calendar_v2, gmail_v2, and slack as their own blocks in that order. "
        "Those integrations are not Agent tools. The daily trigger is a schedule block, not schedule_trigger.",
    ),
    (
        "1",
        "Workspace chat and Local/Cloud copilot",
        "P1",
        "Copilot HTML file opens as a complete page",
        "1. Ask Copilot to create an HTML page.\n"
        "2. Open the saved file.",
        "The file opens as a complete page. The chat does not dump a truncated tag soup in place of the file.",
    ),
    (
        "1",
        "Workspace chat and Local/Cloud copilot",
        "P0",
        "Local-only users stay on Local without the switch",
        "1. Sign in as a localOnly allowlisted user.\n"
        "2. Open home and workflow Copilot.\n"
        "3. Send a message (even if a stale Cloud preference exists).",
        "No Local/Cloud switch. Sends stay on Local.",
    ),
    (
        "1",
        "Workspace chat and Local/Cloud copilot",
        "P0",
        "Copilot images/files land on Arena ledger",
        "1. From Copilot, generate an image and create a file on Local.\n"
        "2. Open Usage / ledger.",
        "Image/file usage appears on the Arena ledger for the Local turns.",
    ),
    (
        "1",
        "Workspace chat and Local/Cloud copilot",
        "P0",
        "Floating workflow chat streams chart/image",
        "1. Open floating workflow chat.\n"
        "2. Run a prompt that produces chart and/or image output.",
        "Run streams; chart and image output render in the floating chat.",
    ),
    (
        "1",
        "Workspace chat and Local/Cloud copilot",
        "P0",
        "Deploy-modal chat preview matches deployed agent",
        "1. Open deploy modal chat preview for an agent.\n"
        "2. Compare theming/welcome behaviour to the live deployed URL.",
        "Preview matches the deployed agent experience (theme, welcome, basic send).",
    ),
    # --- Billing and workspaces (unique §1 items; package walkthrough in §2) ---
    (
        "1",
        "Billing and workspaces",
        "P0",
        "Credits debit matches ledger after one Agent turn",
        "1. Note remaining credits / known balance.\n"
        "2. Run one Agent turn.\n"
        "3. Compare Usage dashboard debit to the ledger entry (credits-per-dollar).",
        "Dashboard debit matches the ledger entry for that turn. No unexplained extra debit.",
    ),
    (
        "1",
        "Billing and workspaces",
        "P0",
        "Cost block amount shows once (no double charge)",
        "1. Run a workflow with an Agent model cost and an explicit Cost block amount.\n"
        "2. Inspect the run’s usage rows.",
        "Explicit Cost block amount appears once. No double charge vs the Agent model cost.",
    ),
    (
        "1",
        "Billing and workspaces",
        "P0",
        "Usage-log multiplier: one scaled ledger row",
        "1. Run a metered tool that uses the usage-log multiplier.\n"
        "2. Inspect ledger rows for that run.",
        "Exactly one scaled ledger row is written — not a raw row plus a scaled duplicate.",
    ),
    (
        "1",
        "Billing and workspaces",
        "P0",
        "Signup personal workspace; /workspace fallback",
        "1. Sign up a new user (or use a fresh account path).\n"
        "2. Visit /workspace with no id.",
        "Signup creates a personal workspace. /workspace fallback lands on a valid workspace.",
    ),
    (
        "1",
        "Billing and workspaces",
        "P0",
        "Daily credit refresh off unless explicitly enabled",
        "1. Confirm env does not enable daily refresh (default Arena).\n"
        "2. Observe that daily refresh does not run.\n"
        "3. If a test env enables it, confirm it then runs.",
        "Daily refresh stays off by default. It only runs when the environment explicitly enables it.",
    ),
    (
        "1",
        "Billing and workspaces",
        "P0",
        "X-Sim-Email bills the named user’s org once",
        "1. Open the deploy-modal API sample and confirm X-Sim-Email is present.\n"
        "2. Execute the workflow API with X-Sim-Email set to a Sim user in another organization.\n"
        "3. Compare Usage for the billed org and the workflow’s owning workspace.\n"
        "4. Repeat with a missing header, a malformed email, and an email that matches no user.",
        "The run bills the named user’s org once. The owning workspace does not also debit it. "
        "The billed org’s Usage shows a By Agent row (workflow, owning org · workspace, Run by) and remaining credits drop by that run. "
        "A missing header or malformed email is 400. An unknown email is 400 with BILLING_EMAIL_NOT_FOUND.",
    ),
    # --- Workflow engine ---
    (
        "1",
        "Workflow engine",
        "P1",
        "Response inside loop continues; outside ends",
        "1. Build a loop with a Response inside; run.\n"
        "2. Build a workflow with a Response outside any loop; run.",
        "Response inside a loop continues the loop. Response outside a loop ends the workflow.",
    ),
    (
        "1",
        "Workflow engine",
        "P1",
        "Empty forEach still runs the block after the loop",
        "1. Build a forEach over an empty collection with a successor block after the loop.\n"
        "2. Run the workflow.",
        "Loop body is skipped. The block after the loop still executes.",
    ),
    (
        "1",
        "Workflow engine",
        "P1",
        "Nested loops and nested subflows save and run",
        "1. Create nested loops / nested subflows (Arena allows; upstream rejects).\n"
        "2. Save and run.",
        "Nested structures save and run successfully.",
    ),
    (
        "1",
        "Workflow engine",
        "P1",
        "Agent model picker: OpenRouter free-only; Azure Anthropic + image models",
        "1. Open Agent model picker.\n"
        "2. Inspect OpenRouter list pricing.\n"
        "3. Confirm Azure Anthropic and Arena-added image models appear where expected.",
        "OpenRouter list is free-only. Azure Anthropic and Arena image models still appear.",
    ),
    (
        "1",
        "Workflow engine",
        "P1",
        "New Agent block seeds from the OpenAI catalog default",
        "1. Add a new Agent block.\n"
        "2. Read the model field before changing it.",
        "The model is the OpenAI catalog default (gpt-6-luna unless that catalog default was changed). It is not a hardcoded gpt-5.",
    ),
    (
        "1",
        "Workflow engine",
        "P1",
        "Run logs/console show charts, images, acting user",
        "1. Run a workflow that produces chart and image payloads.\n"
        "2. Open console and logs for the run.",
        "Chart payloads, image payloads, and the acting user are visible in run logs/console.",
    ),
    # --- Extended integrations ---
    (
        "1",
        "Extended integrations",
        "P1",
        "Slack: Arena Bot and Custom Bot, search, post, and Copilot Connect",
        "1. In the Slack block, select Arena Bot (bot token) and Custom Bot (user token).\n"
        "2. Run Slack search, user-channel lookup, and a normal post.\n"
        "3. Ask Copilot to connect Slack while it is disconnected.",
        "Both auth methods are selectable. Search, lookup, and post each succeed once. "
        "Copilot shows one Connect control (“Connect these, then continue”, button Continue), not a Submit button and not a repeated card.",
    ),
    (
        "1",
        "Extended integrations",
        "P1",
        "HubSpot: Accounts picker, campaign op, list contacts",
        "1. On an admin workspace, open the HubSpot block and load the Accounts picker.\n"
        "2. Select an account and run a read.\n"
        "3. Run hubspot_get_campaign_metrics (or another campaign op) and stock hubspot_list_contacts.",
        "The picker loads real portals and the selected account reads successfully. Campaign op and list contacts both return data.",
    ),
    (
        "1",
        "Extended integrations",
        "P1",
        "Google Slides: template tables + stock slide action",
        "1. Run create-from-template / template tables (Arena path).\n"
        "2. Run one stock slide action.",
        "Template tables path and stock slide action each succeed once.",
    ),
    (
        "1",
        "Extended integrations",
        "P1",
        "Zoom: recordings, transcript download, stock meeting",
        "1. Fetch account recordings and download a transcript.\n"
        "2. Run one stock meeting action.",
        "Recordings/transcript path and stock meeting action succeed.",
    ),
    (
        "1",
        "Extended integrations",
        "P1",
        "Shopify list customers (success) + list products",
        "1. Run shopify_list_customers; assert downstream can read success.\n"
        "2. Run stock shopify_list_products.\n"
        "3. Optionally list/get another resource that previously mapped outputs.",
        "list_customers succeeds and success remains available downstream. list_products succeeds. Output mapping intact.",
    ),
    (
        "1",
        "Extended integrations",
        "P1",
        "Gmail: advanced search, read thread, send/read",
        "1. Run advanced search and read thread.\n"
        "2. Send or read a message.",
        "Advanced search/thread and send/read each succeed once.",
    ),
    (
        "1",
        "Extended integrations",
        "P1",
        "Google Drive: upload, AI query helpers, stock file read",
        "1. Upload a file and run an AI query helper.\n"
        "2. Run a stock file read / search.",
        "Upload, AI query helpers, and stock file read/search succeed.",
    ),
    (
        "1",
        "Extended integrations",
        "P1",
        "Google Ads v26 search: results consumed as array",
        "1. Run Google Ads search (GAQL) and confirm the request uses API v26.\n"
        "2. Wire a downstream block to results (e.g. forEach or Function).",
        "Search succeeds on v26. Downstream consumes results as an array (not a bare object / undefined).",
    ),
    (
        "1",
        "Extended integrations",
        "P1",
        "Image Generator: distinct variations, refs, edit",
        "1. Prompt “Create 3 distinct variations of …” .\n"
        "2. Use a reference image and pick a previously generated image.\n"
        "3. Edit that image.",
        "Three separate images return, not one combined frame. Reference and prior images work. "
        "The edit returns an image preview, not an empty or octet-stream file.",
    ),
    # --- Files ---
    (
        "1",
        "Files",
        "P1",
        "Generated images/docs open from file serve route",
        "1. Generate an image and a compiled document.\n"
        "2. Open each via the file serve route.\n"
        "3. Reuse a chat image in a later run and open that file.",
        "Both open from the file serve route. The reused image is copied onto the run and opens. The path is not a broken or context-query URL.",
    ),
    (
        "1",
        "Files",
        "P1",
        "Org logo upload and display",
        "1. Upload an org logo.\n"
        "2. Confirm it displays in the shell/branding surfaces.",
        "Logo uploads and displays correctly.",
    ),
    (
        "1",
        "Files",
        "P1",
        "Editor file upload can pick chat images",
        "1. Generate or attach an image in chat.\n"
        "2. From the editor file upload, pick an image already in the chat.",
        "Editor can select images already present in the chat.",
    ),
    # --- Section 2: Local copilot runtime ---
    (
        "2",
        "Local copilot runtime",
        "P0",
        "Tool calls, patches, audit history persist across reload",
        "1. On Local, run a turn that performs tool calls / patches.\n"
        "2. Reload the page.\n"
        "3. Inspect tool calls, patches, and audit history.",
        "Tool calls, patches, and audit history persist across reload.",
    ),
    (
        "2",
        "Local copilot runtime",
        "P0",
        "User access and user memory apply to the next turn",
        "1. Configure user access / user memory for Local.\n"
        "2. Send a follow-up turn that should use that memory/access.",
        "Next turn respects user access and user memory.",
    ),
    (
        "2",
        "Local copilot runtime",
        "P0",
        "Local Copilot creates, lists, edits, and deletes a workspace skill",
        "1. On Local, ask Copilot to create a workspace skill with a distinctive name and a short instruction.\n"
        "2. Ask it to list skills and confirm the new skill is in the reply.\n"
        "3. Open the workspace skills page and confirm the same skill is there.\n"
        "4. Ask Copilot to edit the description, then delete the skill.\n"
        "5. Confirm the skills page no longer lists it.",
        "Create, list, edit, and delete each succeed. Copilot does not reply “Tool not found”. "
        "The skills page matches the chat. This is the Local Copilot tool, not the section 3 skills-page check. "
        "Upstream has no manage_skill handler; Cloud uses sim skills.",
    ),
    (
        "2",
        "Local copilot runtime",
        "P0",
        "Local Copilot keeps Start reserved input fields",
        "1. On Local, ask Copilot to add a custom field on the Start block.\n"
        "2. Open the Start block input format.",
        "Start inputFormat still includes the reserved fields input, conversationId, and files (file[]), plus the custom field. Copilot does not drop the reserved three.",
    ),
    (
        "2",
        "Local copilot runtime",
        "P0",
        "Local Copilot writes Agent knowledge search as type knowledge",
        "1. On Local, ask Copilot to make an Agent search or summarize a knowledge base.\n"
        "2. Open that Agent's tools.",
        "The tools entry uses type knowledge, operation search, and the knowledge base id. "
        "It is not type knowledge_base, and Copilot does not add a canvas block named knowledge_base. "
        "The chat tool knowledge_base stays for creating or querying a knowledge base in chat. "
        "This is not the section 3 knowledge-page check.",
    ),
    (
        "2",
        "Local copilot runtime",
        "P0",
        "Local Copilot reads and searches a workspace file",
        "1. On Local, ask Copilot to read a workspace file at files/<name>/content.\n"
        "2. Ask it to search that file for a word you know is in it.",
        "The reply includes text from the file. Copilot does not reply “Tool not found”.",
    ),
    (
        "2",
        "Local copilot runtime",
        "P0",
        "Local Copilot discovers run options and runs a workflow",
        "1. On Local, ask Copilot to run an existing workflow.\n"
        "2. Read the reply and the workflow logs.",
        "Copilot discovers run options, runs the workflow, and summarizes the run. "
        "Copilot does not reply “Tool not found”.",
    ),
    (
        "2",
        "Local copilot runtime",
        "P0",
        "Local Copilot creates and lists a custom tool",
        "1. On Local, ask Copilot to create a small custom code tool.\n"
        "2. Ask it to list custom tools.",
        "The new tool appears in the list and in workspace custom tools. "
        "Copilot does not reply “Tool not found”.",
    ),
    (
        "2",
        "Local copilot runtime",
        "P0",
        "Local Copilot lists or adds an MCP connection",
        "1. On Local, ask Copilot to list MCP connections.\n"
        "2. If a server URL is available, ask it to add that connection.",
        "The list returns. An add succeeds when a URL is available. "
        "Copilot does not reply “Tool not found”.",
    ),
    (
        "2",
        "Local copilot runtime",
        "P0",
        "Local Copilot creates a table and adds a row",
        "1. On Local, ask Copilot to create a table.\n"
        "2. Ask it to add one row.\n"
        "3. Open the table.",
        "The table shows that row. Copilot does not reply “Tool not found”.",
    ),
    (
        "2",
        "Local copilot runtime",
        "P0",
        "Local Copilot checks whether a workflow is deployed",
        "1. On Local, ask Copilot whether a known workflow is deployed.",
        "The reply says deployed or not. Copilot does not reply “Tool not found”.",
    ),
    (
        "2",
        "Local copilot runtime",
        "P0",
        "Local Copilot inspects a finished run",
        "1. Finish a workflow run.\n"
        "2. On Local, ask Copilot to inspect that run.",
        "The reply includes the run and its failing block outputs. “Tool not found” is a fail. query_logs is the local handler.",
    ),
    (
        "2",
        "Local copilot runtime",
        "P1",
        "Local Copilot block reference tags",
        "1. On Local, ask Copilot which outputs a block can reference before wiring an input.\n"
        "2. Ask it to wire a plain Agent into a later block, then a structured Agent.",
        "get_block_upstream_references answering “not available in Arena Local Copilot” is expected. "
        "A plain Agent wires as <Name.content>. A structured Agent uses its response fields, such as <Name.title>. "
        "A bad tag is reported on the next edit.",
    ),
    # --- Arena task block ---
    (
        "2",
        "Arena task block",
        "P0",
        "Create task / with fields / sub-task / with fields",
        "1. In the Arena block, run create task.\n"
        "2. Create task with fields.\n"
        "3. Create sub-task and sub-task with fields.",
        "All four create operations succeed and return task data.",
    ),
    (
        "2",
        "Arena task block",
        "P0",
        "Add comment / add comment by task number",
        "1. Add a comment on a task.\n"
        "2. Add a comment by task number.",
        "Both comment operations succeed.",
    ),
    (
        "2",
        "Arena task block",
        "P0",
        "Fetch searched tasks / search task / simple search",
        "1. Run fetch searched tasks.\n"
        "2. Run search task.\n"
        "3. Run simple search.",
        "Each search/fetch operation returns matching task data.",
    ),
    (
        "2",
        "Arena task block",
        "P0",
        "Save summary / get meetings / get token",
        "1. Run save summary.\n"
        "2. Run get meetings.\n"
        "3. Run get token.",
        "Each operation succeeds and returns expected payload.",
    ),
    (
        "2",
        "Arena task block",
        "P0",
        "Get my tasks / get my overdue tasks",
        "1. Run get my tasks and get my overdue tasks from the builder.\n"
        "2. Start the same workflow from a schedule or a webhook and run both operations again.\n"
        "3. If Arena auth fails, confirm the block returns an error.",
        "Both operations return the user’s tasks from a manual run and from a schedule or webhook run. A failure is an error, not an empty task list.",
    ),
    (
        "2",
        "Arena task block",
        "P0",
        "Client and project selectors load Arena data",
        "1. Open the Arena block panel.\n"
        "2. Open client and project selectors.",
        "Selectors load real Arena client/project data (not empty stubs / errors).",
    ),
    # --- Arena Development ---
    (
        "2",
        "Arena Development and generated apps",
        "P1",
        "Arena Development: edit an Arena app",
        "1. Add Arena Development block.\n"
        "2. Edit an existing Arena app.",
        "Edit succeeds and persists for the Arena app.",
    ),
    (
        "2",
        "Arena Development and generated apps",
        "P1",
        "Development: generate, edit, deploy to Vercel",
        "1. Generate an app with the Development block.\n"
        "2. Edit it.\n"
        "3. Deploy to Vercel.",
        "Generate, edit, and Vercel deploy each succeed.",
    ),
    (
        "2",
        "Arena Development and generated apps",
        "P1",
        "Skill share across workspace/org",
        "1. Publish a skill into the catalog.\n"
        "2. Use/copy it in another workspace or org.",
        "Published skill is usable from the other workspace/org.",
    ),
    # --- Exclusive blocks ---
    (
        "2",
        "Exclusive blocks",
        "P1",
        "Bing Ads, Facebook Ads, Google Ads V1",
        "1. Confirm each block appears in the block menu.\n"
        "2. Run one NL or GAQL/query op per product.",
        "Blocks appear. One operation per product returns data.",
    ),
    (
        "2",
        "Exclusive blocks",
        "P1",
        "Figma file read or design action",
        "1. Confirm Figma is in the block menu.\n"
        "2. Run a file read or design action.",
        "Block visible; operation returns data.",
    ),
    (
        "2",
        "Exclusive blocks",
        "P1",
        "Image Fusion",
        "1. Confirm Image Fusion is in the menu.\n"
        "2. Fuse two or more images into one output.",
        "Fused image is produced from multiple inputs.",
    ),
    (
        "2",
        "Exclusive blocks",
        "P1",
        "P2 Docs",
        "1. Confirm P2 Docs is in the menu.\n"
        "2. Run template schema, icons, or team data once.",
        "Block visible; chosen operation returns data.",
    ),
    (
        "2",
        "Exclusive blocks",
        "P1",
        "Semrush and SpyFu",
        "1. Confirm both appear in the menu.\n"
        "2. Run one SEO query on each.",
        "Each returns SEO query data once.",
    ),
    (
        "2",
        "Exclusive blocks",
        "P1",
        "LinkedIn via Unipile",
        "1. Confirm Unipile/LinkedIn block is available.\n"
        "2. Read company or profile.\n"
        "3. Exercise hosted auth / reconnect if needed.",
        "Read succeeds. Hosted auth / reconnect works when required.",
    ),
    (
        "2",
        "Exclusive blocks",
        "P1",
        "Chart Generator",
        "1. Confirm Chart Generator is in the menu.\n"
        "2. Produce ECharts JSON and render in chat.",
        "Chat renderer draws the chart from the JSON output.",
    ),
    (
        "2",
        "Exclusive blocks",
        "P1",
        "Skyvern create or get run",
        "1. If credentials exist, create or get a Skyvern run.\n"
        "2. Otherwise mark N/A with ticket/env note.",
        "Successful create/get, or explicit N/A with ticket reference when no credential.",
    ),
    (
        "2",
        "Exclusive blocks",
        "P1",
        "Airweave successful run",
        "1. Confirm Airweave visibility for this product build.\n"
        "2. Run once, or N/A with ticket if product does not ship it.",
        "One successful run, or N/A with ticket reference.",
    ),
    # --- Deployed-chat extras ---
    (
        "2",
        "Deployed-chat extras",
        "P0",
        "Departments, assistant assets, banners, prompt feedback, golden queries",
        "1. Configure/verify departments, assistant assets, banner messages.\n"
        "2. Exercise prompt feedback and workflow golden queries on deployed chat.",
        "All Arena-only extras render and function; golden queries work with the extras pack.",
    ),
    (
        "2",
        "Deployed-chat extras",
        "P0",
        "Thread list in left nav; theme sync with Arena shell",
        "1. Open deployed chat left nav thread list.\n"
        "2. Compare theme with the Arena shell.",
        "Thread list works. Theme syncs with the Arena shell.",
    ),
    # --- Admin / identity / ops ---
    (
        "2",
        "Admin, identity, and ops",
        "P1",
        "Arena SSO login, resume, legacy cookie clear",
        "1. Log in via Arena SSO.\n"
        "2. Resume a session into Sim.\n"
        "3. On a user with an old host-only session cookie, sign out/clear and confirm legacy cookies expire.",
        "Login and resume work. Legacy session cookies are cleared (including __Secure- / Domain variants).",
    ),
    (
        "2",
        "Admin, identity, and ops",
        "P1",
        "Custom OAuth apps at org level",
        "1. Open Settings → Custom OAuth Apps.\n"
        "2. Configure an org-level app with allowed workspaces.\n"
        "3. Connect from an allowed workspace; try a disallowed one if applicable.",
        "The section shows the apps form, not a blank page. Allowed workspaces can use the app. Restrictions respect org configuration.",
    ),
    (
        "2",
        "Admin, identity, and ops",
        "P1",
        "Agent access requests",
        "1. As a platform-admin email, open Settings → Agent access requests.\n"
        "2. Approve one request.\n"
        "3. As the requester, open the agents list.",
        "The settings page opens. After approval the requester sees that agent enabled.",
    ),
    (
        "2",
        "Agents list and video builder",
        "P0",
        "Agents list allow-list and undeploy",
        "1. With an email on an agent allow-list, open global, shared-with-me, and my-agents.\n"
        "2. Repeat with an email outside the list.\n"
        "3. Undeploy the chat agent and reload each list. Also confirm an inactive chat is absent.",
        "An allowed email sees the agent enabled. An outside email sees it disabled or absent for that tab. "
        "Undeploy removes it from all three lists. An inactive chat is not listed.",
    ),
    (
        "2",
        "Agents list and video builder",
        "P0",
        "Video builder emailId and Fal usage",
        "1. From the Arena agents list, open the video builder app while signed in.\n"
        "2. Open that same agent detail with emailId omitted, and open a different agent with emailId omitted.\n"
        "3. Make a Fal call from the video app and open the Arena user’s usage ledger.",
        "The video builder URL has the logged-in email as emailId, replacing any saved email. "
        "Omitting emailId still returns the video builder app and rejects every other agent. "
        "The Fal call appears on that user’s usage ledger.",
    ),
    (
        "2",
        "Admin, identity, and ops",
        "P1",
        "Help and support issue filed and stored",
        "1. File a help/support issue via the Arena help path.\n"
        "2. Confirm it is stored (DB / admin view).",
        "Issue is accepted and stored.",
    ),
    (
        "2",
        "Admin, identity, and ops",
        "P1",
        "App banner route and workspace embed page",
        "1. Open the app banner route inside the host frame.\n"
        "2. Open the workspace embed page inside the host frame.",
        "Both render correctly inside the host frame.",
    ),
    (
        "2",
        "Admin, identity, and ops",
        "P1",
        "Default workflows import and deploy for new user",
        "1. Provision or use a new user.\n"
        "2. Confirm default workflows import and can deploy.",
        "Default workflows import and deploy for the new user.",
    ),
    (
        "2",
        "Admin, identity, and ops",
        "P1",
        "User knowledge base populate attaches to user",
        "1. Trigger user knowledge base populate.\n"
        "2. Confirm attachment to the user.",
        "KB populate attaches to the user and is usable afterward.",
    ),
    (
        "2",
        "Admin, identity, and ops",
        "P1",
        "Arena general settings (timezone and events)",
        "1. Open /workspace/arena-general-settings (no workspace id required).\n"
        "2. Save timezone and events.\n"
        "3. Confirm chat/copilot honour the settings.\n"
        "4. Spot-check workspace /settings/general still works.",
        "Page opens without a workspace id. Timezone/events save and apply to chat and copilot. Workspace general settings unchanged.",
    ),
    # --- Billing package only Arena ---
    (
        "2",
        "Billing package (Arena-only)",
        "P0",
        "Starter provisioned for a new client org",
        "1. Provision a new client org through the Arena path.\n"
        "2. Inspect subscription / usage limit.",
        "Starter is provisioned with expected usage limit / metadata.",
    ),
    (
        "2",
        "Billing package (Arena-only)",
        "P0",
        "Pro and Max checkout (team_1950 / team_6500)",
        "1. As org admin, open upgrade.\n"
        "2. Start Pro (team_1950) and/or Max (team_6500) checkout.\n"
        "3. Confirm Starter Stripe id is not used for paid checkout.",
        "Catalog shows Pro/Max flat org pricing. Checkout ignores Starter Stripe id. Paid checkout can proceed from active Starter.",
    ),
    (
        "2",
        "Billing package (Arena-only)",
        "P0",
        "Org-admin upgrade comparison overlay",
        "1. As org admin, open the upgrade comparison overlay.\n"
        "2. Review Starter / Max / Enterprise columns (Pro hidden from comparison table).",
        "Overlay shows Arena comparison with flat org pricing copy. Pro is not a comparison column.",
    ),
    (
        "2",
        "Billing package (Arena-only)",
        "P0",
        "Seat reconcile does not fight flat org pricing",
        "1. With an Arena flat org plan, adjust seats / membership.\n"
        "2. Observe seat reconcile / pricing behaviour.",
        "Seat reconcile does not multiply or fight flat org pricing.",
    ),
    (
        "2",
        "Billing package (Arena-only)",
        "P0",
        "Usage limit blocks when exhausted; allows when not",
        "1. With credits remaining, run a billable action.\n"
        "2. Exhaust credits (or use a test org at limit) and retry.",
        "Run allowed under limit. Run blocked when credits are exhausted.",
    ),
    (
        "2",
        "Billing package (Arena-only)",
        "P0",
        "Paying supersedes Starter; client-org Starter still provisions",
        "1. Confirm a new client org still gets Starter.\n"
        "2. Complete paid checkout and verify Starter is superseded.",
        "Starter provisioning still runs for client orgs. Paying supersedes Starter.",
    ),
    # --- Section 3: Builder core ---
    (
        "3",
        "Builder core",
        "P0",
        "Create, rename, duplicate, delete; undo/redo",
        "1. Create a workflow; rename; duplicate; delete.\n"
        "2. Exercise undo and redo on canvas edits.",
        "CRUD works. Undo/redo restores prior canvas state.",
    ),
    (
        "3",
        "Builder core",
        "P0",
        "Drag blocks, connect edges, editor panel, variables",
        "1. Drag blocks onto the canvas and connect edges.\n"
        "2. Open the editor panel.\n"
        "3. Use a <Block.output> variable reference.",
        "Blocks connect. Panel opens. Variables resolve.",
    ),
    (
        "3",
        "Builder core",
        "P0",
        "Manual run, stop, console; logs page",
        "1. Manual run a workflow; stop mid-run if possible.\n"
        "2. Read the console.\n"
        "3. Open the Logs page for the same run.",
        "Run/stop/console work. Logs page shows the same run.",
    ),
    (
        "3",
        "Builder core",
        "P0",
        "Save/reload; realtime second user",
        "1. Save and reload the workflow.\n"
        "2. Have a second user open the same workflow and make an edit.",
        "State persists after reload. Second user sees realtime updates.",
    ),
    (
        "3",
        "Builder core",
        "P0",
        "Deploy; API trigger and chat trigger",
        "1. Deploy the workflow.\n"
        "2. Fire an API trigger and a chat trigger.",
        "Each trigger starts a run successfully.",
    ),
    (
        "3",
        "Builder core",
        "P0",
        "Schedule trigger and webhook trigger",
        "1. Configure a schedule; wait for one fire (or advance in test env).\n"
        "2. Send one signed webhook request.",
        "Schedule fires once. Webhook accepts the signed request and starts a run.",
    ),
    (
        "3",
        "Builder core",
        "P0",
        "Response body; Condition and Router branches",
        "1. Configure a Response block body and run.\n"
        "2. Configure Condition and Router; take each branch once.",
        "Response returns configured body. Condition and Router take the correct branch.",
    ),
    (
        "3",
        "Builder core",
        "P0",
        "Loop and parallel small inner graph",
        "1. Run a small loop inner graph.\n"
        "2. Run a small parallel inner graph.\n"
        "3. (Nested Arena case already covered in section 1.)",
        "Loop and parallel each run the inner graph correctly.",
    ),
    # --- Workspace surfaces ---
    (
        "3",
        "Workspace surfaces",
        "P2",
        "Home, workflow list, sidebar navigation",
        "1. Open home, workflow list, and navigate the sidebar.",
        "All surfaces load and navigate without errors.",
    ),
    (
        "3",
        "Workspace surfaces",
        "P2",
        "Knowledge: create base, upload, download, retrieve from Agent",
        "1. Create a knowledge base; upload a document.\n"
        "2. Select that document and choose Download. Also try Download with nothing selected.\n"
        "3. As a user who can export knowledge, confirm Export is still present.\n"
        "4. Retrieve the document from an Agent block. Run a search that hits and a search that matches nothing.",
        "Upload succeeds and Download saves the selected document. Download is disabled when nothing is selected. "
        "Export stays available only for a user who can export knowledge. "
        "Agent retrieval returns the document. A hit includes rank. "
        "An empty search returns an empty result the Agent can consume, with no crash on a missing rank.",
    ),
    (
        "3",
        "Workspace surfaces",
        "P2",
        "Tables: create, add row, filter",
        "1. Create a table; add a row; apply a filter.",
        "Row appears and filter returns the expected subset.",
    ),
    (
        "3",
        "Workspace surfaces",
        "P2",
        "Files: upload, preview PDF/image, delete",
        "1. Upload a PDF and an image.\n"
        "2. Preview each; delete one.",
        "Upload/preview/delete succeed for PDF and image.",
    ),
    (
        "3",
        "Workspace surfaces",
        "P2",
        "Skills: create and attach to agent",
        "1. Create a skill.\n"
        "2. Attach it to an agent and run once.",
        "Skill attaches and is used by the agent run.",
    ),
    (
        "3",
        "Workspace surfaces",
        "P2",
        "Logs, tests, dashboards, changelog pages load",
        "1. Open logs, tests, dashboards, and changelog pages.",
        "Each page loads without error.",
    ),
    (
        "3",
        "Workspace surfaces",
        "P2",
        "Integrations catalog and connected credential",
        "1. Open the integrations catalog.\n"
        "2. Open a connected credential detail.",
        "Catalog and credential detail both open.",
    ),
    (
        "3",
        "Workspace surfaces",
        "P2",
        "Recently deleted: restore one workflow",
        "1. Delete a workflow.\n"
        "2. Restore it from Recently deleted.",
        "Workflow restores and opens.",
    ),
    # --- Settings ---
    (
        "3",
        "Settings",
        "P2",
        "Account, Access, secrets, credential groups",
        "1. Open Account, Access, secrets, and credential groups.\n"
        "2. Confirm Teammates and Members are absent from the left nav.\n"
        "3. Open /settings/teammates and /settings/organization directly.",
        "The visible pages load. Teammates and Members stay out of the left nav. The direct routes still load.",
    ),
    (
        "3",
        "Settings",
        "P2",
        "Arena API keys: create, use on API trigger, revoke",
        "1. Create an Arena API key.\n"
        "2. Use it on an API trigger.\n"
        "3. Revoke it and confirm rejection.",
        "Create/use succeed. After revoke, the key is rejected.",
    ),
    (
        "3",
        "Settings",
        "P2",
        "Custom tools, MCP tools, MCP servers, sandboxes",
        "1. Open each settings surface.\n"
        "2. Spot-check one create/connect action if credentials allow.",
        "Surfaces load; spot-check action succeeds or is N/A with reason.",
    ),
    (
        "3",
        "Settings",
        "P2",
        "Permission groups and audit logs (enterprise)",
        "1. If the org has enterprise, open permission groups and audit logs.\n"
        "2. Otherwise mark N/A.",
        "Pages load for enterprise orgs; N/A otherwise.",
    ),
    (
        "3",
        "Settings",
        "P2",
        "Subscription page matches Arena plan",
        "1. Open the subscription page.\n"
        "2. Compare to the Arena plan verified in section 2 billing.",
        "Subscription page matches the Arena plan (Starter/Pro/Max).",
    ),
    # --- Agent and model ---
    (
        "3",
        "Agent and model path",
        "P0",
        "Agent block calls allowed model and returns text",
        "1. Configure an Agent block with one allowed model.\n"
        "2. Run and read the text output.",
        "Agent returns text from the allowed model.",
    ),
    (
        "3",
        "Agent and model path",
        "P0",
        "Tools the agent calls show in the trace",
        "1. Run an Agent that calls at least one tool.\n"
        "2. Inspect the run trace.",
        "Tool calls appear in the trace.",
    ),
    (
        "3",
        "Agent and model path",
        "P0",
        "Memory survives a second run in the same thread",
        "1. Run an Agent with memory in a thread.\n"
        "2. Run a second turn in the same thread that depends on memory.",
        "Second run uses memory from the first.",
    ),
    # --- Stock integrations (retargeted away from §1 overlaps) ---
    (
        "3",
        "Representative stock integrations",
        "P2",
        "Google: Calendar, Sheets, Docs (Gmail/Drive covered in §1)",
        "1. If credentials exist, run one read/write each for Calendar, Sheets, Docs.\n"
        "2. Skip Gmail/Drive here if already passed in section 1 Extended; note in Notes.",
        "Each tested Google service succeeds once, or N/A with credential note. Gmail/Drive may be N/A-if-covered-in-§1.",
    ),
    (
        "3",
        "Representative stock integrations",
        "P2",
        "Microsoft: Outlook, Teams, OneDrive",
        "1. With a test account, run one read or write each.",
        "Each succeeds once, or N/A if no credential.",
    ),
    (
        "3",
        "Representative stock integrations",
        "P2",
        "Atlassian: Jira, Confluence",
        "1. Run one Jira and one Confluence happy path.",
        "Each succeeds once, or N/A if no credential.",
    ),
    (
        "3",
        "Representative stock integrations",
        "P2",
        "Dev: GitHub, Linear (or Jira if Linear unavailable)",
        "1. Run one GitHub action.\n"
        "2. Run one Linear or Jira action.",
        "Each succeeds once, or N/A if no credential.",
    ),
    (
        "3",
        "Representative stock integrations",
        "P2",
        "Comms: Discord and Microsoft Teams (Slack covered in §1)",
        "1. Run Discord and Teams stock ops.\n"
        "2. Mark Slack N/A if already covered by section 1 Extended Slack.",
        "Discord/Teams succeed once, or N/A. Slack noted as covered in §1 when applicable.",
    ),
    (
        "3",
        "Representative stock integrations",
        "P2",
        "CRM: Salesforce stock read (HubSpot covered in §1)",
        "1. Run a Salesforce stock read if credentialed.\n"
        "2. Mark HubSpot N/A if already covered in section 1.",
        "Salesforce succeeds once, or N/A. HubSpot noted as covered in §1 when applicable.",
    ),
    (
        "3",
        "Representative stock integrations",
        "P2",
        "Data: Airtable or Notion; Postgres or built-in table",
        "1. Run one Airtable or Notion op.\n"
        "2. Run one Postgres or built-in table op.",
        "Each chosen path succeeds once, or N/A if no credential.",
    ),
    (
        "3",
        "Representative stock integrations",
        "P2",
        "AI utilities: Search, Function, API block, Evaluator",
        "1. Run one happy path each for Search, Function, API block, Evaluator.",
        "All four succeed once.",
    ),
    # --- Auth and tenancy ---
    (
        "3",
        "Auth and tenancy",
        "P0",
        "Email sign-in and sign-out; invite and accept",
        "1. Sign in with email; sign out.\n"
        "2. Invite a member and accept the invite.",
        "Sign-in/out work. Invite accept grants membership.",
    ),
    (
        "3",
        "Auth and tenancy",
        "P0",
        "Member cannot open another org’s workspace",
        "1. As a member of org A, attempt to open org B’s workspace URL.",
        "Access is denied; workspace from another org is not opened.",
    ),
    (
        "3",
        "Auth and tenancy",
        "P0",
        "Archived workspace is not selectable",
        "1. Archive a workspace (or use a known archived one).\n"
        "2. Try to select it from the workspace picker.",
        "Archived workspace is not selectable.",
    ),
    (
        "3",
        "Auth and tenancy",
        "P0",
        "API key from another workspace is rejected",
        "1. Take an API key from workspace A.\n"
        "2. Call a protected API scoped to workspace B.",
        "Request is rejected (unauthorized / wrong workspace).",
    ),
]

DEDUP_LOG: list[tuple[str, str, str]] = [
    (
        "§1 Deployed chat — Inactive/unauthorized → error, no junk log",
        "§0 Sync smoke — Inactive or unauthorized deployed chat returns 403…",
        "Same 403 / no-log behaviour; keep the product UX row.",
    ),
    (
        "§1 Deployed chat — Streamed reply (thinking/tool segments folded into Steps)",
        "§0 Sync smoke — Deployed chat: golden queries / thinking / tool-call / rename…",
        "Split into §1 send-reply + golden queries + threads rows.",
    ),
    (
        "§1 Deployed chat — Golden queries; Threads rename/reload",
        "§2 Deployed-chat extras — partial golden queries / thread list overlap",
        "Extras row keeps departments/assets/banners; query/thread CRUD stays in §1.",
    ),
    (
        "§2 Exclusive — Airweave successful run",
        "§0 Sync smoke — Airweave block visible and one successful run",
        "Single Airweave happy path / N/A.",
    ),
    (
        "§1 Extended — Shopify list customers (success) + list products",
        "§0 Sync smoke — Shopify list/get workflows still map outputs including success",
        "Canonical Shopify output contract in §1 Extended.",
    ),
    (
        "§1 Extended — Google Ads search: results as array",
        "§0 Sync smoke — Google Ads search: downstream blocks consume results as an array",
        "Canonical array-consumption row in §1.",
    ),
    (
        "§1 Billing — Cost block amount shows once",
        "§2 Exclusive — Cost block (explicit cost on a run shows in usage)",
        "One Cost-block usage assertion under §1 Billing.",
    ),
    (
        "§1 Identity — Sidebar Usage; Billing admins only",
        "§1 Billing — Org admin can open billing / non-admin cannot (standalone)",
        "Merged into the Identity/shell billing-visibility row.",
    ),
    (
        "§2 Admin — Arena general settings (timezone and events)",
        "§1 Identity — /workspace/arena-general-settings opens without workspace id",
        "Folded opens-without-workspace-id into §2 Steps.",
    ),
    (
        "§2 Billing package — Pro/Max checkout; Starter provision; supersede",
        "§1 Billing — Arena plans in upgrade; Paying supersedes Starter…",
        "Package walkthrough owns plan catalog/checkout/supersede; §1 keeps debit/multiplier/refresh.",
    ),
    (
        "§1 Local/Cloud switch rows",
        "§2 Local runtime preamble “Covered in section 1 for the chat switch”",
        "Switch behaviour only in §1; §2 keeps persist + memory only.",
    ),
    (
        "§1 Extended Slack / HubSpot / Gmail / Drive / Zoom",
        "§3 stock samples for the same services",
        "§3 retargeted (Discord/Teams/Salesforce/Calendar/Sheets/Docs) or N/A-if-covered.",
    ),
    (
        "§1/§2 product rows for Chart Generator, P2 Docs, Slides, Drive",
        "§0 Sync smoke — In-process tools after directExecution removal…",
        "Product section owns the run-once checks; §0 keeps non-UI gates only.",
    ),
]


def style_header(ws, col_count: int) -> None:
    fill = PatternFill("solid", fgColor="1F4E79")
    font = Font(color="FFFFFF", bold=True)
    for col in range(1, col_count + 1):
        cell = ws.cell(1, col)
        cell.fill = fill
        cell.font = font
        cell.alignment = Alignment(vertical="center", wrap_text=True)


def autosize(ws, widths: dict[int, int]) -> None:
    for col, width in widths.items():
        ws.column_dimensions[get_column_letter(col)].width = width


def category_for(section_key: str, item: str) -> str:
    if item in UPSTREAM_REMOVAL_ITEMS:
        return "Upstream removal"
    return SECTION_CATEGORY[section_key]


def write_checklist(wb: Workbook) -> None:
    ws = wb.active
    ws.title = "Checklist"
    headers = [
        "#",
        "Section",
        "Area",
        "Category",
        "Priority",
        "Item",
        "Steps to test",
        "Expected behaviour",
        "Result",
        "Notes",
    ]
    ws.append(headers)
    style_header(ws, len(headers))

    for i, (section_key, area, priority, item, steps, expected) in enumerate(ROWS, start=1):
        section = SECTION_NAMES[section_key]
        ws.append(
            [i, section, area, category_for(section_key, item), priority, item, steps, expected, "", ""]
        )

    wrap = Alignment(wrap_text=True, vertical="top")
    for row in ws.iter_rows(min_row=2, max_row=ws.max_row, min_col=1, max_col=9):
        for cell in row:
            cell.alignment = wrap

    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:J{ws.max_row}"
    ws.row_dimensions[1].height = 22
    for r in range(2, ws.max_row + 1):
        ws.row_dimensions[r].height = 90

    autosize(
        ws,
        {
            1: 5,
            2: 36,
            3: 28,
            4: 20,
            5: 10,
            6: 42,
            7: 55,
            8: 50,
            9: 12,
            10: 24,
        },
    )

    dv = DataValidation(type="list", formula1='"Pass,Fail,N/A"', allow_blank=True)
    dv.error = "Choose Pass, Fail, or N/A"
    dv.errorTitle = "Invalid result"
    ws.add_data_validation(dv)
    dv.add(f"I2:I{ws.max_row}")


def write_run_info(wb: Workbook) -> None:
    ws = wb.create_sheet("Run info")
    ws["A1"] = "Arena vs Sim manual regression checklist"
    ws["A1"].font = Font(bold=True, size=14)
    ws["A2"] = (
        "One workbook. Mark Result Pass / Fail / N/A. "
        "Category: Gate, Customized, Arena-only, Upstream removal (Sim deleted the handler; Arena still calls it), or Stock. "
        "Failures in sections 1–2 are Arena regressions; section 3 is stock Sim. "
        "Duplicates from the markdown checklist were collapsed — see Dedup log."
    )
    ws["A2"].alignment = Alignment(wrap_text=True)

    ws["A4"] = "Field"
    ws["B4"] = "Value"
    style_header(ws, 2)
    for i, field in enumerate(
        ["Date", "Environment URL", "Org", "Plan", "User role", "Tester"], start=5
    ):
        ws.cell(i, 1, field)
        ws.cell(i, 2, "")

    ws["A12"] = "Intentionally off in Arena (confirm they stay hidden)"
    ws["A12"].font = Font(bold=True)
    ws["A13"] = (
        "workspace forks, custom blocks, BYOK, chat keys, Sim Mailer, the help menu, "
        "voice on deployed chat, home empty-state CreditsChip, and the Presentation block "
        "(commented out of ARENA_CUSTOM_BLOCK_REGISTRY)."
    )
    ws["A13"].alignment = Alignment(wrap_text=True)

    ws["A15"] = "Suggested pass order"
    ws["A15"].font = Font(bold=True)
    order = [
        "1. Section 0 post-sync gates (when this is a sync candidate).",
        "2. P0 identity, SSO, deployed chat, billing package, builder run, agent model.",
        "3. P0 Local / Cloud copilot and Arena task block.",
        "4. P1 exclusive blocks that this environment has credentials for.",
        "5. P1 customized Slack (Arena Bot and Copilot Connect), HubSpot Accounts, Zoom, Slides, Shopify, Gmail, Drive, distinct image variations, and image edit.",
        "6. P0 video builder emailId, agents-list undeploy, and X-Sim-Email cross-org billing.",
        "7. P2 stock surfaces and a short integration sample (skip services already covered in §1).",
    ]
    for i, line in enumerate(order, start=16):
        ws.cell(i, 1, line)

    ws["A23"] = "Counts"
    ws["A23"].font = Font(bold=True)
    p0 = sum(1 for r in ROWS if r[2] == "P0")
    p1 = sum(1 for r in ROWS if r[2] == "P1")
    p2 = sum(1 for r in ROWS if r[2] == "P2")
    ws["A24"] = f"Kept rows: {len(ROWS)} (P0={p0}, P1={p1}, P2={p2})"
    ws["A25"] = f"Dedup removals logged: {len(DEDUP_LOG)}"
    ws["A26"] = "Source markdown: docs/upstream/manual-regression-checklist.md"

    autosize(ws, {1: 100, 2: 40})
    ws.row_dimensions[2].height = 45
    ws.row_dimensions[13].height = 60


def write_dedup_log(wb: Workbook) -> None:
    ws = wb.create_sheet("Dedup log")
    headers = ["Kept location", "Removed duplicate", "Reason"]
    ws.append(headers)
    style_header(ws, 3)
    for row in DEDUP_LOG:
        ws.append(list(row))
    wrap = Alignment(wrap_text=True, vertical="top")
    for row in ws.iter_rows(min_row=2, max_row=ws.max_row, min_col=1, max_col=3):
        for cell in row:
            cell.alignment = wrap
            ws.row_dimensions[cell.row].height = 48
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:C{ws.max_row}"
    autosize(ws, {1: 55, 2: 55, 3: 50})


def write_summary(wb: Workbook) -> None:
    ws = wb.create_sheet("Summary", 1)
    ws.append(["Category", "Item count"])
    style_header(ws, 2)
    counts: dict[str, int] = {}
    priorities: dict[str, int] = {}
    for section_key, _area, priority, item, _steps, _expected in ROWS:
        category = category_for(section_key, item)
        counts[category] = counts.get(category, 0) + 1
        priorities[priority] = priorities.get(priority, 0) + 1
    for label in ("Gate", "Customized", "Arena-only", "Upstream removal", "Stock"):
        ws.append([label, counts.get(label, 0)])
    ws.append([])
    ws.append(["Priority", "Item count"])
    for label in ("P0", "P1", "P2"):
        ws.append([label, priorities.get(label, 0)])
    ws.append([])
    ws.append(["Total", len(ROWS)])
    autosize(ws, {1: 22, 2: 14})


def main() -> None:
    wb = Workbook()
    write_checklist(wb)
    write_summary(wb)
    write_run_info(wb)
    write_dedup_log(wb)
    wb.save(OUT)
    print(f"Wrote {OUT} with {len(ROWS)} checklist rows and {len(DEDUP_LOG)} dedup entries")


if __name__ == "__main__":
    main()
