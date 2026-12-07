---
description: Three-layer architecture and anti-pattern guardrails for the A2UI / json-render app-builder (leaves, shells, shape-based recipes)
paths:
  - "apps/sim/components/a2ui/**"
  - "apps/sim/components/app-builder/**"
  - "apps/sim/lib/app-builder/**"
  - "apps/sim/app/app-builder/**"
---

# App-Builder UI Architecture & Anti-Pattern Guardrails

Before creating or modifying any A2UI atom, layout container, recipe, atom selector, or generation rule, verify the change against this architecture. **If a user request or proposed design hits an anti-pattern below, stop and warn the user before writing code**, name the anti-pattern, and propose the three-layer alternative.

## Three-Layer Rule

1. **Layer 1 — Generic Leaf Atoms (`apps/sim/components/a2ui/**`)**
   - Small, single-responsibility primitives (text/markdown, buttons, inputs, chips, lists, headers, message streams, composers, tables, charts).
   - No product knowledge (must not know if it is inside ChatGPT, WhatsApp, Slack, or a CRM).
   - Expose generic display options (`framed`, `compact`, `hide_avatar`, `style`) so leaves compose inside any shell without double borders or forced chrome.
   - Every interactive leaf must bind through `useAtomValue(propValue, bindings?.value, initial)` so `$bindState` works with `filterRows`, `setState`, and `pushState`.

2. **Layer 2 — Generic Container Shells (`columns` + `shared/layout.tsx`, `tab_group`, `modal`)**
   - Own geometry and scroll boundaries. The `columns` atom still implements `layout: "row"`, `cols`, and the older shells (`"master-detail"`, `"sidebar-left"`, `"sidebar-right"`, `"split-left"`, `"split-right"`, `"panel"`, `bento`) so an existing spec can render.
   - Generation does not use those shells. Every new app is one root `columns` (`items: []`) whose children are a header and a `tab_group` bound to `/ui/page`. One section is still one tab. The window scrolls; do not set a fixed height.
   - Take slots and sizing props only — never product names or product state.

3. **Layer 3 — Shape-Based Skeleton Recipes (`apps/sim/lib/app-builder/recipes.ts`, `generate.ts`)**
   - Recipes encode a tabbed page, not a product and not a sidebar. The app name is one bordered `page_header`. Inside a tab, the current item is `page_header` `variant: "pane"` (a one-line label, no card). A section title is a `heading`. `gradient_hero` is a landing-page banner and is removed when the spec has a `tab_group`.
   - Chat, shop, list, calculator, and dashboard all use that shell. The Chats tab stacks `conversation_list` and then the open thread. A storefront stacks filters above the grid, the gallery above the buy box, and the cart summary under the lines.
   - `selectRecipes` routes by structured shape/intent metadata, never raw keyword collisions (e.g., `"chat"` forcing messaging onto an AI assistant).
   - `CUSTOM_RULES` stays product-agnostic (syntax, state wiring, formatting, icons, the tabbed shell).

## Anti-Patterns (Stop and Warn Before Building)

- **Product-monolith atoms:** Do NOT create whole-app atoms like `chat_workspace`, `chat_thread`, `kanban_workspace`, `crm_workspace`, or `inbox_workspace`. Compose from `tab_group` and leaves.
- **Sidebar and split shells:** Do NOT generate `layout` `"master-detail"`, `"sidebar-left"`, `"sidebar-right"`, `"split-left"`, `"split-right"`, `"holy-grail"`, or `"panel"`, and do not pin the page to a fixed height. Stack that content on the active tab.
- **Always-on product rules in `CUSTOM_RULES`:** Do NOT add product-specific paragraphs (e.g., "Chat & Messaging: use Unread/Groups...") to `CUSTOM_RULES` where every prompt sees them.
- **Keyword-collision routing:** Do NOT route recipes or atoms on ambiguous single words like `"chat"` without distinguishing AI assistant vs human messaging.
- **Forced product chrome in leaves:** Do NOT hardcode human avatars/presence dots, unread badges, or narrow chat bubbles when the leaf is shared across AI, messaging, and general lists.
- **Local-only `useState` on filter/selection leaves:** Always support `$bindState` via `useAtomValue` so controls drive `filterRows` and detail panes.
- **Single-reference overfitting:** Never tune for one screenshot/HTML file without checking the golden prompt set (AI assistant, human messaging, CRM/leads, kanban, expense tracker) in `arena-v3` first.

## Workflow & Verification

- Author catalog/atom/recipe changes in `arena-v3` first (source of truth for `scripts/a2ui/generate-schemas.ts` and local runtime screenshots), then mirror verified files into `apps/sim`.
- Canonical detailed reference: `/Users/mayur.c/work/arena/arena-v3/docs/app-builder-architecture.md`.
- After updating this rule file in `p2-sim`, run `bun run skills:sync` so `.cursor/rules/app-builder-architecture.mdc` stays in sync.
