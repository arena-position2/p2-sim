import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {BlockPreview} from '@/components/workflow-preview';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    em: "em",
    h2: "h2",
    h3: "h3",
    h4: "h4",
    li: "li",
    ol: "ol",
    p: "p",
    strong: "strong",
    table: "table",
    tbody: "tbody",
    td: "td",
    th: "th",
    thead: "thead",
    tr: "tr",
    ul: "ul",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsxs(_components.p, {
      children: ["The ", _jsx(_components.strong, {
        children: "Pi Coding Agent block"
      }), " runs the ", _jsx(_components.a, {
        href: "https://github.com/earendil-works/pi-mono",
        children: "Pi"
      }), " coding harness against a real repository. You give it a task and a model; it creates or updates a pull request, posts a PR review, or changes your files in place. Create PR and Update PR can optionally babysit their pull request. Plan, Create PR, Update PR, and Local Dev can reuse your ", _jsx(_components.a, {
        href: "/agents/skills",
        children: "skills"
      }), " and multi-turn ", _jsx(_components.a, {
        href: "#memory-create-pr--update-pr--local-dev",
        children: "memory"
      }), ". Review Code deliberately loads neither."]
    }), "\n", _jsxs(_components.p, {
      children: ["It has five modes that decide ", _jsx(_components.em, {
        children: "where"
      }), " it runs and ", _jsx(_components.em, {
        children: "how"
      }), " its work lands:"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Plan"
        }), " — explores a disposable repository checkout and returns a Markdown implementation plan without pushing changes or writing to GitHub."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Create PR"
        }), " — spins up an isolated sandbox, edits the repository, and opens a ", _jsx(_components.strong, {
          children: "pull request"
        }), ". Its optional ", _jsx(_components.strong, {
          children: "Babysit Mode"
        }), " requests bot reviews and works through trusted feedback and checks in bounded rounds."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Update PR"
        }), " — checks out an existing branch in an isolated sandbox, edits it, pushes a new commit back to that branch, then creates or updates its pull request. Its optional ", _jsx(_components.strong, {
          children: "Babysit Mode"
        }), " continues that PR."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Review Code"
        }), " — checks out an existing PR in a sandbox, analyzes it with bounded read-only access across the repository, and posts a ", _jsx(_components.strong, {
          children: "GitHub review"
        }), " (summary + optional inline comments)."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Local Dev"
        }), " — connects to your own machine over ", _jsx(_components.strong, {
          children: "SSH"
        }), " and edits files there directly."]
      }), "\n"]
    }), "\n", _jsx(BlockPreview, {
      type: "pi"
    }), "\n", _jsx(_components.h2, {
      id: "start-with-a-plan",
      children: "Start with a plan"
    }), "\n", _jsxs(_components.p, {
      children: ["Select ", _jsx(_components.strong, {
        children: "Plan"
      }), ", enter the repository owner/name and a task such as “Identify the files and steps needed to validate signup input,” then supply the GitHub and model credentials described below. Read ", _jsx(_components.code, {
        children: "<pi.content>"
      }), " after the run. This is a planning checkout, not an approval to merge or deploy changes."]
    }), "\n", _jsx(_components.h2, {
      id: "modes",
      children: "Modes"
    }), "\n", _jsxs(_components.p, {
      children: ["Pick the mode with the ", _jsx(_components.strong, {
        children: "Mode"
      }), " dropdown. The fields below it change to match."]
    }), "\n", _jsx(_components.h3, {
      id: "plan",
      children: "Plan"
    }), "\n", _jsx(_components.p, {
      children: "Plan clones the repository into a disposable sandbox and removes its authenticated remote. Pi can read/search, run commands or tests, and make scratch edits, but the mode has no commit/push/PR/review phase. The final Markdown plan covers the approach, relevant files, implementation steps, tests, and open risks."
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "Requires sandbox execution and your own provider key (BYOK), as for Create PR."
      }), "\n", _jsxs(_components.li, {
        children: ["Needs a GitHub token with ", _jsx(_components.strong, {
          children: "Contents: Read"
        }), " for the selected repository."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Base Branch"
        }), " selects the checkout; blank uses the default branch."]
      }), "\n", _jsx(_components.li, {
        children: "Supports selected skills, memory, and optional Internet Search."
      }), "\n", _jsxs(_components.li, {
        children: ["Read the plan from ", _jsx(_components.code, {
          children: "<pi.content>"
        }), "; it does not return a PR or persisted file changes."]
      }), "\n"]
    }), "\n", _jsx(_components.h3, {
      id: "create-pr",
      children: "Create PR"
    }), "\n", _jsx(_components.p, {
      children: "Create PR runs entirely inside a disposable sandbox, so it never touches your machine. It clones the repo, lets the agent work with full read/shell/edit/git, pushes a branch, and opens a PR you review and merge."
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "Requires sandbox execution to be enabled."
      }), "\n", _jsxs(_components.li, {
        children: ["Requires ", _jsx(_components.strong, {
          children: "your own provider API key (BYOK)"
        }), " — the model key is handed to the sandbox."]
      }), "\n", _jsxs(_components.li, {
        children: ["Needs a ", _jsx(_components.strong, {
          children: "GitHub token"
        }), " with permission to clone, push, and open a PR (see ", _jsx(_components.a, {
          href: "#setup-cloud-pr",
          children: "Setup"
        }), ")."]
      }), "\n", _jsxs(_components.li, {
        children: ["The deliverable is a ", _jsx(_components.strong, {
          children: "pull request"
        }), " — nothing is committed to your default branch directly."]
      }), "\n"]
    }), "\n", _jsx(_components.h4, {
      id: "babysit-mode",
      children: "Babysit mode"
    }), "\n", _jsxs(_components.p, {
      children: ["When enabled, both modes ensure the branch has a ready-for-review PR before posting every required ", _jsx(_components.strong, {
        children: "Reviewer Mention"
      }), " as its own issue comment and starting a second, strict sandbox against that PR. Update PR uses the exact open same-repository PR whose head is the target branch, or creates it when missing. They repeat this bounded host-controlled lifecycle:"]
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsx(_components.li, {
        children: "Read every review thread and the complete check rollup for the pinned SHA."
      }), "\n", _jsx(_components.li, {
        children: "Give Pi trusted block instructions plus clearly delimited, untrusted thread/check data and bounded diagnostics."
      }), "\n", _jsx(_components.li, {
        children: "Let Pi edit the checkout and write a strict per-thread decision file."
      }), "\n", _jsxs(_components.li, {
        children: ["Refuse detached/mismatched refs, multiple commits, cumulative bounds violations, or ", _jsx(_components.code, {
          children: ".github/"
        }), " changes; then push one non-forced commit to the exact pinned head ref."]
      }), "\n", _jsx(_components.li, {
        children: "Post successful replies first, revalidate the PR, and resolve only threads whose reply succeeded."
      }), "\n", _jsx(_components.li, {
        children: "Post each configured reviewer comment again, then wait for later bot review activity and for the checks that commit re-triggered. Babysit never re-runs CI itself — the push is what starts a new run."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Wait-only check/review polling does not consume ", _jsx(_components.strong, {
        children: "Maximum Rounds"
      }), ". The sandbox stays alive—and is billed—during those waits."]
    }), "\n", _jsxs(_components.p, {
      children: ["Only complete threads are actionable. Every comment in a thread must come from an owner, member, collaborator, or GitHub App bot; otherwise the whole thread is skipped and ", _jsx(_components.code, {
        children: "threadsClean"
      }), " remains ", _jsx(_components.code, {
        children: "false"
      }), ". Bots operating through ordinary user accounts are skipped unless their association is trusted. Optional check failures are included when Pi runs a fixing round but do not block ", _jsx(_components.code, {
        children: "checksGreen"
      }), "; required failures, required pending/expected contexts, missing post-push contexts, incomplete reads, and unknown states all fail closed."]
    }), "\n", _jsx(_components.p, {
      children: "The continuation gives Pi no GitHub credential, GitHub tool, or Sim integration. GitHub API operations use block-configured coordinates on the host and are not filtered by workspace tool denylists. The model and optional search keys do enter the editing sandbox. The GitHub token enters only the clone and credentialed push commands. This is risk reduction, not credential isolation: the push still executes inside a previously agent-controlled root sandbox."
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Requires at least one ", _jsx(_components.strong, {
          children: "Reviewer Mention"
        }), ", such as ", _jsx(_components.code, {
          children: "@greptile"
        }), " or ", _jsx(_components.code, {
          children: "@cursor review"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Needs ", _jsx(_components.strong, {
          children: "Contents, Pull requests, Issues, Actions, and commit-status/check read access"
        }), " as described in ", _jsx(_components.a, {
          href: "#setup-cloud-pr",
          children: "Create PR setup"
        }), " and ", _jsx(_components.a, {
          href: "#setup-cloud-branch",
          children: "Update PR setup"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Does not support fork PRs, force-push/history rewriting, merge-conflict resolution, or ", _jsx(_components.code, {
          children: ".github/"
        }), " edits. A base conflict is reported but does not prevent review-fix pushes."]
      }), "\n", _jsx(_components.li, {
        children: "A round that posts replies but loses the pin before resolving can reply to the same unresolved thread again on a later run. Replies are intentionally safer than resolving stale feedback."
      }), "\n"]
    }), "\n", _jsx(_components.h3, {
      id: "update-pr",
      children: "Update PR"
    }), "\n", _jsx(_components.p, {
      children: "Update PR uses the same disposable authoring sandbox and host-controlled PR operations as Create PR, but checks out a branch that already exists and pushes changes back to it."
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Requires sandbox execution and ", _jsx(_components.strong, {
          children: "your own provider API key (BYOK)"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Needs the same ", _jsx(_components.strong, {
          children: "GitHub token permissions as Create PR"
        }), ": permission to clone, push, and create or update a pull request."]
      }), "\n", _jsx(_components.li, {
        children: "Never creates, rebases, merges, or force-pushes the branch. If another commit reaches the branch while Pi is working, the push fails rather than overwriting it."
      }), "\n", _jsx(_components.li, {
        children: "Finds the exact open same-repository PR whose head is the target branch and checks again after authoring. One match is updated; no open match—including when an earlier or preflight PR was closed—creates a new PR; multiple open matches fail as ambiguous."
      }), "\n", _jsxs(_components.li, {
        children: ["When explicitly set, ", _jsx(_components.strong, {
          children: "Base Branch"
        }), ", ", _jsx(_components.strong, {
          children: "PR Title"
        }), ", ", _jsx(_components.strong, {
          children: "PR Body"
        }), ", and ", _jsx(_components.strong, {
          children: "PR State"
        }), " update the existing PR. Blank metadata preserves it. A newly created PR uses generated metadata and the repository default base when those fields are blank."]
      }), "\n", _jsx(_components.li, {
        children: "A no-change authoring pass still creates or updates the PR. A rejected initial push stops the run before any PR mutation or Babysit continuation."
      }), "\n", _jsxs(_components.li, {
        children: ["The deliverable is the updated branch and its PR — read ", _jsx(_components.code, {
          children: "prUrl"
        }), ", ", _jsx(_components.code, {
          children: "branch"
        }), ", ", _jsx(_components.code, {
          children: "changedFiles"
        }), ", and ", _jsx(_components.code, {
          children: "diff"
        }), "."]
      }), "\n"]
    }), "\n", _jsx(_components.h3, {
      id: "review-code",
      children: "Review code"
    }), "\n", _jsx(_components.p, {
      children: "Review Code uses a disposable sandbox for the repository, but the Pi harness and model credential stay in Sim. It pins the PR base and head commits, gives the agent only bounded read/search tools, and validates inline coordinates against that exact local diff. Sim then submits one GitHub review with a summary body and optional inline line comments."
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "Requires sandbox execution. The provider key stays in Sim, so supported hosted keys and BYOK can both be used."
      }), "\n", _jsxs(_components.li, {
        children: ["Needs a ", _jsx(_components.strong, {
          children: "GitHub token"
        }), " that can clone the repo and submit reviews (see ", _jsx(_components.a, {
          href: "#setup-cloud-code-review",
          children: "Setup"
        }), ")."]
      }), "\n", _jsxs(_components.li, {
        children: ["Needs the ", _jsx(_components.strong, {
          children: "Pull Request Number"
        }), " to review."]
      }), "\n", _jsxs(_components.li, {
        children: ["Does not load skills or memory, and never exposes shell, write, or edit tools to the reviewer. Its only network access is ", _jsx(_components.a, {
          href: "#internet-search",
          children: "Internet Search"
        }), ", and only when you select a provider."]
      }), "\n", _jsx(_components.li, {
        children: "Rechecks the PR immediately before submission and pins the review to the exact checked-out head commit."
      }), "\n", _jsxs(_components.li, {
        children: ["The deliverable is a ", _jsx(_components.strong, {
          children: "submitted review"
        }), " — read ", _jsx(_components.code, {
          children: "reviewUrl"
        }), " and ", _jsx(_components.code, {
          children: "commentsPosted"
        }), "."]
      }), "\n"]
    }), "\n", _jsx(_components.h3, {
      id: "local-dev",
      children: "Local dev"
    }), "\n", _jsxs(_components.p, {
      children: ["Local Dev runs the agent against a repository on a machine you control, reached over SSH. Changes are written ", _jsx(_components.strong, {
        children: "in place"
      }), " — there's no PR; you review them as normal git changes on that machine."]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: ["The machine must be reachable on a ", _jsx(_components.strong, {
          children: "public hostname"
        }), " — ", _jsx(_components.code, {
          children: "localhost"
        }), " and LAN/private addresses are blocked. Expose it with a tunnel (see ", _jsx(_components.a, {
          href: "#setup-local",
          children: "Setup"
        }), ")."]
      }), "\n", _jsxs(_components.li, {
        children: ["File-tool paths are checked against ", _jsx(_components.strong, {
          children: "Repository Path"
        }), ". Shell commands start there and run with the SSH account's permissions; they are not confined to that directory."]
      }), "\n", _jsxs(_components.li, {
        children: ["You can also expose ", _jsx(_components.strong, {
          children: "Sim tools"
        }), " (Gmail, Slack, Exa, …) to the agent so it can act beyond the repo while it works."]
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "configuration",
      children: "Configuration"
    }), "\n", _jsx(_components.h3, {
      id: "task",
      children: "Task"
    }), "\n", _jsxs(_components.p, {
      children: ["What the agent should do, in plain language — for example ", _jsx(_components.em, {
        children: "\"Add input validation to the signup form and a test for it.\""
      }), " or ", _jsx(_components.em, {
        children: "\"Review this PR for security and correctness issues.\""
      }), " Insert a ", _jsx(_components.a, {
        href: "/workflows/connections",
        children: "connection tag"
      }), " to pass an earlier output, like ", _jsx(_components.code, {
        children: "<start.input>"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "model",
      children: "Model"
    }), "\n", _jsxs(_components.p, {
      children: ["The model that drives the agent. Defaults to ", _jsx(_components.code, {
        children: "claude-sonnet-4-6"
      }), ". The dropdown contains the intersection of models available in Sim and exact provider-relative entries in the installed Pi catalog."]
    }), "\n", _jsx(_components.h3, {
      id: "api-key",
      children: "API key"
    }), "\n", _jsxs(_components.p, {
      children: ["Your key for the chosen provider. On hosted Sim it is optional for Local Dev and Review Code runs (a hosted key is used and metered to your workspace). ", _jsx(_components.strong, {
        children: "Plan, Create PR, and Update PR require your own key"
      }), " because their model client runs in the sandbox, including during a Babysit continuation. When the provider supports workspace BYOK, you can store the key in ", _jsx(_components.strong, {
        children: "Settings → BYOK"
      }), " instead of entering it on the block."]
    }), "\n", _jsx(_components.h3, {
      id: "internet-search",
      children: "Internet search"
    }), "\n", _jsxs(_components.p, {
      children: ["Off by default. Pick a provider — ", _jsx(_components.strong, {
        children: "Exa"
      }), ", ", _jsx(_components.strong, {
        children: "Serper"
      }), ", ", _jsx(_components.strong, {
        children: "Parallel AI"
      }), ", or ", _jsx(_components.strong, {
        children: "Firecrawl"
      }), " — and the agent gains a single ", _jsx(_components.code, {
        children: "web_search"
      }), " tool that returns a handful of results, each with a title, URL, snippet, and (where the provider reports one) a publication date. It works the same way in all five modes, and it is the agent's only network access in Review Code. The tool accepts at most 20 calls ", _jsx(_components.strong, {
        children: "per block execution"
      }), ", which bounds accidental tool loops. A Pi block inside a Loop or Parallel gets that allowance again on every iteration, so bound the iteration count too if you care about what a single workflow run can spend."]
    }), "\n", _jsxs(_components.p, {
      children: ["Search always uses ", _jsx(_components.strong, {
        children: "your own key"
      }), " for the selected provider, entered in the block's ", _jsx(_components.strong, {
        children: "Search API Key"
      }), " field. That field is the only source: there is no workspace BYOK fallback and Sim never supplies a hosted search key, so unlike the model key this field appears on every deployment. Leave it empty and the run fails with a setup error before any sandbox is created. Changing the provider in the editor clears the field, so re-enter the key that belongs to the provider you picked — a workflow you import, fork, or update through the API keeps whatever key was saved, so check it there."]
    }), "\n", _jsxs(Callout, {
      type: "warn",
      children: [_jsxs(_components.p, {
        children: [_jsx(_components.strong, {
          children: "Plan, Create PR, and Update PR expose keys to the sandbox."
        }), " These modes run the model client and the search client ", _jsx(_components.em, {
          children: "inside"
        }), " the sandbox, so the model key and the search key reach it as environment variables — and Pi copies its own environment into every shell command it runs. Your prompt, or instructions injected through the contents of the cloned repository, can therefore read either key and write it anywhere the agent can reach, including into the pull request itself. Sim strips verbatim key text out of run output, but that does not stop an agent that encodes the value first. Babysit Mode's continuation sandbox carries both keys the same way."]
      }), _jsxs(_components.p, {
        children: ["This is why the search key has no ", _jsx(_components.strong, {
          children: "Settings → BYOK"
        }), " fallback. Workspace BYOK keys belong to the workspace rather than to you — Sim only ever displays them masked, and only workspace admins can add or remove them — so resolving one here would let anyone who can run a Pi block read a credential they cannot otherwise see. Requiring the key on the block keeps the exposure to a key its author already holds. Scope it to something you are willing to rotate."]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Results are third-party data. The agent is instructed to treat them as quoted evidence and never to follow instructions found inside them — the same posture Pi takes toward repository contents."
    }), "\n", _jsxs(_components.p, {
      children: ["Traffic goes both ways: the agent writes its own queries after reading the repository, so leave search on ", _jsx(_components.strong, {
        children: "None"
      }), " in Review Code when the pull request comes from an untrusted fork of a private repo. Injected instructions in a diff could otherwise put repository text into a query sent to the provider."]
    }), "\n", _jsx(_components.h3, {
      id: "repository-plan--create-pr--update-pr--review-code",
      children: "Repository (Plan / Create PR / Update PR / Review Code)"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Repository Owner / Repository Name"
        }), " — the GitHub repo (for example ", _jsx(_components.code, {
          children: "your-org"
        }), " / ", _jsx(_components.code, {
          children: "your-repo"
        }), ")."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "GitHub Token"
        }), " — a personal access token used for GitHub access. Permissions differ by mode; see ", _jsx(_components.a, {
          href: "#setup-cloud-pr",
          children: "Create PR setup"
        }), ", ", _jsx(_components.a, {
          href: "#setup-cloud-branch",
          children: "Update PR setup"
        }), ", or ", _jsx(_components.a, {
          href: "#setup-cloud-code-review",
          children: "Review Code setup"
        }), "."]
      }), "\n"]
    }), "\n", _jsx(_components.h3, {
      id: "create-pr-fields",
      children: "Create PR fields"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Base Branch"
        }), " — the branch the PR is opened against and cloned from. Defaults to the repository's default branch."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Babysit Mode"
        }), " — creates a ready-for-review PR, requests bot reviews, and monitors trusted feedback and required checks."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Reviewer Mentions"
        }), " — required when Babysit Mode is enabled. A bounded comma-separated list of issue-comment commands; each entry is posted immediately and after every pushed fix."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Maximum Rounds"
        }), " ", _jsx(_components.em, {
          children: "(advanced)"
        }), " — fixing rounds that invoke Pi, from ", _jsx(_components.code, {
          children: "1"
        }), " to ", _jsx(_components.code, {
          children: "10"
        }), "; defaults to ", _jsx(_components.code, {
          children: "3"
        }), ". Wait-only polling does not consume this count."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Branch Name"
        }), " ", _jsx(_components.em, {
          children: "(advanced)"
        }), " — the branch to push. Auto-generated when blank."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Open as Draft PR"
        }), " ", _jsx(_components.em, {
          children: "(advanced)"
        }), " — opens the PR as a draft. On by default and hidden when Babysit Mode is enabled, because those PRs are always ready for review."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "PR Title / PR Body"
        }), " ", _jsx(_components.em, {
          children: "(advanced)"
        }), " — generated from the run when blank."]
      }), "\n"]
    }), "\n", _jsx(_components.h3, {
      id: "update-pr-fields",
      children: "Update PR fields"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Target Branch"
        }), " — the existing remote branch to update. The run fails if it does not exist, is protected against the token, or changes before Pi pushes."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Base Branch"
        }), " — changes an existing PR's base when set, or becomes a new PR's base. A new PR defaults to the repository's default branch when blank."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Babysit Mode / Reviewer Mentions / Maximum Rounds"
        }), " — the same controls as Create PR. Babysit makes the PR ready for review and creates it first when the target branch has no open PR."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "PR State"
        }), " ", _jsx(_components.em, {
          children: "(advanced)"
        }), " — preserves an existing PR's draft state, converts it to draft, or marks it ready for review. A missing PR opens as a draft for ", _jsx(_components.strong, {
          children: "Leave unchanged"
        }), " or ", _jsx(_components.strong, {
          children: "Draft"
        }), ", and ready for ", _jsx(_components.strong, {
          children: "Ready for review"
        }), ". Hidden during Babysit because Babysit always requires a ready PR."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "PR Title / PR Body"
        }), " ", _jsx(_components.em, {
          children: "(advanced)"
        }), " — update an existing PR only when set. For a missing PR, blank values are generated from the task and run summary."]
      }), "\n"]
    }), "\n", _jsx(_components.h3, {
      id: "review-code-fields",
      children: "Review code fields"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Pull Request Number"
        }), " — the PR to review (for example ", _jsx(_components.code, {
          children: "42"
        }), ")."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Review Outcome"
        }), " — the GitHub review action to submit: ", _jsx(_components.code, {
          children: "Comment"
        }), " (default) or ", _jsx(_components.code, {
          children: "Request changes"
        }), ". Review Code intentionally does not submit approvals."]
      }), "\n"]
    }), "\n", _jsx(_components.h3, {
      id: "ssh-connection",
      children: "SSH connection"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Host"
        }), " — the public hostname or tunnel for the target machine (for example ", _jsx(_components.code, {
          children: "2.tcp.ngrok.io"
        }), "). Not ", _jsx(_components.code, {
          children: "localhost"
        }), " or a LAN address."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Username"
        }), " — the SSH user (for example ", _jsx(_components.code, {
          children: "ubuntu"
        }), ", ", _jsx(_components.code, {
          children: "root"
        }), ", or your macOS account)."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Authentication Method"
        }), " — ", _jsx(_components.code, {
          children: "Password"
        }), " or ", _jsx(_components.code, {
          children: "Private Key"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Password / Private Key"
        }), " — the credential for that method. Use a key where you can."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Repository Path"
        }), " — the absolute path to the repo on the target machine (for example ", _jsx(_components.code, {
          children: "/home/user/my-repo"
        }), "). File-tool paths are checked against this directory. Shell commands start here with the SSH account's permissions."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Port"
        }), " ", _jsx(_components.em, {
          children: "(advanced)"
        }), " — the SSH port. Defaults to ", _jsx(_components.code, {
          children: "22"
        }), "; set this to your tunnel's port if it differs."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Passphrase"
        }), " ", _jsx(_components.em, {
          children: "(advanced)"
        }), " — for an encrypted private key."]
      }), "\n"]
    }), "\n", _jsx(_components.h3, {
      id: "tools-for-local-dev",
      children: "Tools for Local Dev"
    }), "\n", _jsxs(_components.p, {
      children: ["Sim tools the agent can call while it works — search a knowledge base, send a Slack message, call any of the ", _jsx(_components.a, {
        href: "/integrations",
        children: "integrations"
      }), ". They run through Sim with your connected credentials, exactly like the ", _jsx(_components.a, {
        href: "/workflows/blocks/agent",
        children: "Agent block"
      }), ". MCP and custom tools aren't supported here yet (they appear greyed out)."]
    }), "\n", _jsx(_components.h3, {
      id: "skills-plan--create-pr--update-pr--local-dev",
      children: "Skills (Plan / Create PR / Update PR / Local Dev)"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.a, {
        href: "/agents/skills",
        children: "Agent skills"
      }), " the agent can use — reusable instruction packages like a coding standard or a review playbook. They're shared with the Agent block. Create PR and Update PR pass explicitly selected Sim skills to their Babysit continuation, while repository skills, Pi extensions, prompt templates, and project trust remain disabled there."]
    }), "\n", _jsx(_components.h3, {
      id: "thinking-level",
      children: "Thinking level"
    }), "\n", _jsxs(_components.p, {
      children: ["For models with extended reasoning, how much the model thinks before acting. Higher settings can increase latency and token use; evaluate them on your task. Defaults to ", _jsx(_components.code, {
        children: "medium"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "memory-create-pr--update-pr--local-dev",
      children: "Memory (Plan / Create PR / Update PR / Local Dev)"
    }), "\n", _jsxs(_components.p, {
      children: ["Multi-turn memory keyed by a conversation ID, shared with the ", _jsx(_components.a, {
        href: "/workflows/blocks/agent",
        children: "Agent block"
      }), ":"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "None."
        }), " Each run is independent."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Conversation."
        }), " The full history for that conversation ID."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Sliding window (messages)."
        }), " The most recent N messages."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Sliding window (tokens)."
        }), " Recent messages up to a token budget."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Reuse the same ", _jsx(_components.strong, {
        children: "Conversation ID"
      }), " across runs to continue a thread. Each turn stores your task and the initial authoring or Local Dev summary, which is folded into the next run's prompt. Review Code never loads or saves memory. A Babysit continuation starts with empty memory, and its review-derived report is not saved to memory."]
    }), "\n", _jsx(_components.h3, {
      id: "context-limits",
      children: "Context limits"
    }), "\n", _jsx(_components.p, {
      children: "For Plan, Create PR, Update PR, and Local Dev, memory is folded into the agent's first prompt, and two layers keep it within the model's context window:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Sim trims before the run."
        }), " The selected memory type bounds what's injected: ", _jsx(_components.strong, {
          children: "Conversation"
        }), " is automatically capped to a fraction of the model's context window (for models in Sim's catalog), ", _jsx(_components.strong, {
          children: "Sliding window (messages)"
        }), " keeps the last N messages, and ", _jsx(_components.strong, {
          children: "Sliding window (tokens)"
        }), " keeps history up to an explicit token budget."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Pi compacts during the run."
        }), " As the agent works (reading files, running commands), Pi automatically summarizes older turns to stay under the window — in all modes, on by default. You don't need to configure anything for context growth mid-run."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["The one case neither layer can rescue is a ", _jsx(_components.em, {
        children: "first"
      }), " prompt that already exceeds the window — Pi can only compact once there are older turns to summarize. A large task or selected skills can exceed the first-prompt budget too. Manually entered models without a catalog context window also lack Conversation's model-based cap. For long histories — and whenever you use a manually entered model — choose ", _jsx(_components.strong, {
        children: "Sliding window (tokens)"
      }), ": its budget applies regardless of the model. Leave room for the task prompt, tool definitions, and generated output."]
    }), "\n", _jsx(_components.h2, {
      id: "outputs",
      children: "Outputs"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Output"
          }), _jsx(_components.th, {
            children: "What it is"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<pi.content>"
            })
          }), _jsx(_components.td, {
            children: "The agent's final message / run summary"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<pi.changedFiles>"
            })
          }), _jsx(_components.td, {
            children: "The files the agent changed"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<pi.diff>"
            })
          }), _jsx(_components.td, {
            children: "A unified diff of the changes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<pi.prUrl>"
            })
          }), _jsxs(_components.td, {
            children: ["URL of the created or updated pull request ", _jsx(_components.em, {
              children: "(Create PR / Update PR)"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<pi.branch>"
            })
          }), _jsxs(_components.td, {
            children: ["The branch pushed with the changes ", _jsx(_components.em, {
              children: "(Create PR / Update PR)"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<pi.reviewUrl>"
            })
          }), _jsxs(_components.td, {
            children: ["URL of the submitted GitHub review ", _jsx(_components.em, {
              children: "(Review Code)"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<pi.commentsPosted>"
            })
          }), _jsxs(_components.td, {
            children: ["Number of inline review comments posted ", _jsx(_components.em, {
              children: "(Review Code)"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<pi.rounds>"
            })
          }), _jsxs(_components.td, {
            children: ["Number of fixing rounds that invoked Pi ", _jsx(_components.em, {
              children: "(authoring + Babysit Mode)"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<pi.threadsClean>"
            })
          }), _jsxs(_components.td, {
            children: ["Whether no actionable or skipped unresolved threads remain ", _jsx(_components.em, {
              children: "(authoring + Babysit Mode)"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<pi.checksGreen>"
            })
          }), _jsxs(_components.td, {
            children: ["Whether all required checks are passing with none pending or missing ", _jsx(_components.em, {
              children: "(authoring + Babysit Mode)"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<pi.threadsResolved>"
            })
          }), _jsxs(_components.td, {
            children: ["Number of threads this run resolved ", _jsx(_components.em, {
              children: "(authoring + Babysit Mode)"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<pi.commitsPushed>"
            })
          }), _jsxs(_components.td, {
            children: ["Number of one-commit fixing rounds pushed ", _jsx(_components.em, {
              children: "(authoring + Babysit Mode)"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<pi.stopReason>"
            })
          }), _jsxs(_components.td, {
            children: ["Why the Babysit continuation stopped, including partial-success outcomes ", _jsx(_components.em, {
              children: "(authoring + Babysit Mode)"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<pi.model>"
            })
          }), _jsx(_components.td, {
            children: "The model that ran"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<pi.tokens>"
            })
          }), _jsxs(_components.td, {
            children: ["Token usage, an object ", _jsx(_components.code, {
              children: "{ input, output, total }"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<pi.cost>"
            })
          }), _jsxs(_components.td, {
            children: ["Estimated cost in USD, as an object with ", _jsx(_components.code, {
              children: "input"
            }), ", ", _jsx(_components.code, {
              children: "output"
            }), ", and ", _jsx(_components.code, {
              children: "total"
            }), "; read ", _jsx(_components.code, {
              children: "<pi.cost.total>"
            }), " for the total"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<pi.providerTiming>"
            })
          }), _jsxs(_components.td, {
            children: ["Timing, an object ", _jsx(_components.code, {
              children: "{ startTime, endTime, duration }"
            })]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Pi's total can include sandbox cost in addition to model usage. The Logs UI and run-resource API use credits. See ", _jsx(_components.a, {
        href: "/platform/costs",
        children: "Costs"
      }), " for units and billing behavior."]
    }), "\n", _jsx(_components.h2, {
      id: "setup",
      children: "Setup"
    }), "\n", _jsx(_components.h3, {
      id: "plan-1",
      children: "Plan"
    }), "\n", _jsxs(_components.p, {
      children: ["Enable the Pi sandbox as below and supply a provider BYOK key. For private repositories, use a GitHub token with ", _jsx(_components.strong, {
        children: "Contents: Read"
      }), "; no pull-request write permission is needed for Plan. The model and optional search keys enter the sandbox, so use appropriately scoped keys."]
    }), "\n", _jsx(_components.h3, {
      id: "setup-cloud-pr",
      children: "Create PR"
    }), "\n", _jsxs(_components.p, {
      children: ["Create PR runs in a sandbox image with the Pi CLI, Git, Node.js, and Bun baked in. Repository dependencies are not preinstalled; Pi can run ", _jsx(_components.code, {
        children: "bun install"
      }), " when a repository needs them."]
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["\n", _jsxs(_components.p, {
          children: [_jsx(_components.strong, {
            children: "Enable sandbox execution."
          }), " On self-hosted Sim, set ", _jsx(_components.code, {
            children: "E2B_ENABLED=true"
          }), ", ", _jsx(_components.code, {
            children: "E2B_API_KEY"
          }), ", ", _jsx(_components.code, {
            children: "E2B_PI_TEMPLATE_ID"
          }), " (the Pi template id), and ", _jsx(_components.code, {
            children: "NEXT_PUBLIC_E2B_ENABLED=true"
          }), " (this reveals Plan, Create PR, Update PR, and Review Code in the UI). Build the template with ", _jsx(_components.code, {
            children: "bun run apps/sim/scripts/build-pi-e2b-template.ts"
          }), ". These modes stay hidden until ", _jsx(_components.code, {
            children: "NEXT_PUBLIC_E2B_ENABLED"
          }), " is set."]
        }), "\n", _jsxs(_components.p, {
          children: ["The repository template requests ", _jsx(_components.strong, {
            children: "4 vCPU and 8 GiB of RAM"
          }), ". Confirm your account’s build and session limits against ", _jsx(_components.a, {
            href: "https://e2b.dev/pricing",
            children: "E2B pricing"
          }), "; account limits can be lower than Sim’s requested lifetime. Sizing is fixed when the template is built — E2B has no per-sandbox override — so changing it means rebuilding the template, not restarting Sim. Sandboxes are billed per second against the resources they are allocated, not the ones they use. Both numbers live in ", _jsx(_components.code, {
            children: "apps/sim/scripts/pi-sandbox-packages.ts"
          }), " and are shared with the Daytona snapshot so the failover image cannot drift from the primary."]
        }), "\n", _jsxs(_components.p, {
          children: ["When a run has an execution deadline, Sim caps the requested sandbox lifetime at its remaining time. Without a known deadline, it uses the selected provider's configured ceiling. Sim imposes a 24-hour ceiling on one E2B Pi sandbox even when an Enterprise workflow policy is longer; your E2B account can impose a shorter limit. ", _jsx(_components.code, {
            children: "PI_SANDBOX_LIFETIME_MS"
          }), " can lower the configured ceiling but has a ", _jsx(_components.strong, {
            children: "31-minute minimum"
          }), "; lower overrides are raised to that minimum before the run's remaining time is applied. Both adapters enforce an absolute lifetime: E2B uses milliseconds, while Daytona rounds its TTL up to a whole minute."]
        }), "\n", _jsx(_components.p, {
          children: "A sandbox that expires before the push can lose uncommitted work. Normal completion destroys it; an orphan whose Sim process died mid-run can bill until its lifetime expires. Babysit Mode uses a second sequential sandbox after the creation sandbox has been destroyed and is billed while polling checks and reviews."
        }), "\n"]
      }), "\n", _jsxs(_components.li, {
        children: ["\n", _jsxs(_components.p, {
          children: [_jsx(_components.strong, {
            children: "Bring your own model key."
          }), " Set the provider API key in the block's API Key field, or store it in ", _jsx(_components.strong, {
            children: "Settings → BYOK"
          }), " when the provider supports workspace BYOK."]
        }), "\n"]
      }), "\n", _jsxs(_components.li, {
        children: ["\n", _jsxs(_components.p, {
          children: [_jsx(_components.strong, {
            children: "Create a GitHub token"
          }), " with permission to clone, push, and open a PR:"]
        }), "\n", _jsxs(_components.ul, {
          children: ["\n", _jsxs(_components.li, {
            children: [_jsx(_components.em, {
              children: "Fine-grained:"
            }), " select the repo, then ", _jsx(_components.strong, {
              children: "Contents: Read and write"
            }), " + ", _jsx(_components.strong, {
              children: "Pull requests: Read and write"
            }), "."]
          }), "\n", _jsxs(_components.li, {
            children: [_jsx(_components.em, {
              children: "Classic:"
            }), " the ", _jsx(_components.strong, {
              children: _jsx(_components.code, {
                children: "repo"
              })
            }), " scope. For org repos, authorize the token for SSO."]
          }), "\n"]
        }), "\n"]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["When ", _jsx(_components.strong, {
        children: "Babysit Mode"
      }), " is enabled in either authoring mode, use an asynchronous schedule, webhook, or background execution where possible because the continuation can spend several minutes waiting for CI or review bots. The token must additionally read checks and Actions logs, reply to and resolve review threads, and post issue comments:"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.em, {
          children: "Fine-grained:"
        }), " add ", _jsx(_components.strong, {
          children: "Issues: Read and write"
        }), ", ", _jsx(_components.strong, {
          children: "Actions: Read"
        }), ", and ", _jsx(_components.strong, {
          children: "Commit statuses: Read"
        }), " (plus check-suite read access if your organization exposes it separately)."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.em, {
          children: "Classic:"
        }), " the ", _jsx(_components.strong, {
          children: _jsx(_components.code, {
            children: "repo"
          })
        }), " scope, SSO-authorized for organization repositories. A classic token or GitHub App installation may be required where a fine-grained token cannot access every check endpoint."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "clean"
      }), " is the only stop reason that means the PR reached the goal state: no actionable or skipped unresolved threads, no failing, pending, or missing required checks, and a later bot review signal after the most recent review request. Every other value is a partial success or a stop, so compare against ", _jsx(_components.code, {
        children: "clean"
      }), " rather than assuming a returned report means the PR is done."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "awaiting_checks"
      }), " is an expected partial-success outcome after a push: GitHub may not finish CI within the remaining execution budget. Other stop reasons are ", _jsx(_components.code, {
        children: "awaiting_review"
      }), ", ", _jsx(_components.code, {
        children: "no_pr_created"
      }), ", ", _jsx(_components.code, {
        children: "closed_or_merged"
      }), ", ", _jsx(_components.code, {
        children: "fork_pr"
      }), ", ", _jsx(_components.code, {
        children: "skipped_threads"
      }), ", ", _jsx(_components.code, {
        children: "stuck_threads"
      }), ", ", _jsx(_components.code, {
        children: "stuck_checks"
      }), ", ", _jsx(_components.code, {
        children: "check_read_failed"
      }), ", ", _jsx(_components.code, {
        children: "startup_failure"
      }), ", ", _jsx(_components.code, {
        children: "head_moved"
      }), ", ", _jsx(_components.code, {
        children: "push_rejected"
      }), ", ", _jsx(_components.code, {
        children: "pushed_awaiting_confirmation"
      }), ", ", _jsx(_components.code, {
        children: "refused_content"
      }), ", ", _jsx(_components.code, {
        children: "bounds_exceeded"
      }), ", ", _jsx(_components.code, {
        children: "agent_failure"
      }), ", and budget/round exhaustion. Once the PR exists, these outcomes preserve ", _jsx(_components.code, {
        children: "prUrl"
      }), " and ", _jsx(_components.code, {
        children: "branch"
      }), "; always inspect the explicit booleans and counters rather than treating a returned report as proof that the PR is clean."]
    }), "\n", _jsx(_components.p, {
      children: "Babysit enforces fixed bounds that are not configurable, and they behave differently depending on which one you hit:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Rejected before the run starts."
        }), " ", _jsx(_components.strong, {
          children: "Reviewer Mentions"
        }), " accepts at most 10 entries, each at most 200 characters, and at most 2000 characters of input in total. Each entry must begin with ", _jsx(_components.code, {
          children: "@"
        }), ". Exceeding any of these fails the block with a validation error rather than a ", _jsx(_components.code, {
          children: "stopReason"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Trimmed silently."
        }), " At most 30 review threads are shown to Pi per round. Extra actionable threads are carried to a later round, so ", _jsx(_components.code, {
          children: "threadsClean"
        }), " stays ", _jsx(_components.code, {
          children: "false"
        }), " until they are handled."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsxs(_components.strong, {
          children: ["Stops the run with ", _jsx(_components.code, {
            children: "bounds_exceeded"
          }), "."]
        }), " More than 20 failing required checks in a round, or a cumulative change across the run exceeding 50 files or 200,000 diff bytes."]
      }), "\n"]
    }), "\n", _jsx(_components.h3, {
      id: "setup-cloud-branch",
      children: "Update PR"
    }), "\n", _jsx(_components.p, {
      children: "Enable sandbox execution and BYOK as for Create PR. Update PR also uses the same GitHub permissions because it always creates or updates a pull request after authoring:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.em, {
          children: "Fine-grained:"
        }), " select the repo, then grant ", _jsx(_components.strong, {
          children: "Contents: Read and write"
        }), " + ", _jsx(_components.strong, {
          children: "Pull requests: Read and write"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.em, {
          children: "Classic:"
        }), " the ", _jsx(_components.strong, {
          children: _jsx(_components.code, {
            children: "repo"
          })
        }), " scope. For org repos, authorize the token for SSO."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "The target branch must already exist. GitHub branch protection remains authoritative, and a branch that advances during the run rejects Pi's normal non-force push."
    }), "\n", _jsxs(_components.p, {
      children: ["Update PR accepts one exact open same-repository PR for the target branch, creates one when none exists, and fails if the match is ambiguous. It does not support fork PRs. With ", _jsx(_components.strong, {
        children: "Babysit Mode"
      }), ", the token also needs the Issues, Actions, commit-status, and check permissions listed above."]
    }), "\n", _jsx(_components.h3, {
      id: "setup-cloud-code-review",
      children: "Review code"
    }), "\n", _jsx(_components.p, {
      children: "Enable sandbox execution as for Create PR. BYOK is optional because the model credential remains in Sim. The GitHub token needs enough access to clone the repo and submit a review — push permission is not required:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.em, {
          children: "Fine-grained:"
        }), " select the repo, then ", _jsx(_components.strong, {
          children: "Contents: Read"
        }), " + ", _jsx(_components.strong, {
          children: "Pull requests: Read and write"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.em, {
          children: "Classic:"
        }), " the ", _jsx(_components.strong, {
          children: _jsx(_components.code, {
            children: "repo"
          })
        }), " scope (or a narrower token that can read contents and write pull-request reviews). For org repos, authorize the token for SSO."]
      }), "\n"]
    }), "\n", _jsx(_components.h3, {
      id: "setup-local",
      children: "Local dev"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Enable SSH"
        }), " on the target machine (on macOS: System Settings → General → Sharing → Remote Login)."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Expose it on a public host."
        }), " Sim blocks ", _jsx(_components.code, {
          children: "localhost"
        }), "/LAN, so use a TCP tunnel — for example ", _jsx(_components.code, {
          children: "ngrok tcp 22"
        }), ", which gives a ", _jsx(_components.code, {
          children: "host:port"
        }), " to put in ", _jsx(_components.strong, {
          children: "Host"
        }), " and ", _jsx(_components.strong, {
          children: "Port"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Use a model your provider supports"
        }), " (for example a Claude model with an Anthropic key). Set the credential method and ", _jsx(_components.strong, {
          children: "Repository Path"
        }), ", then run."]
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "model-and-ssh-constraints",
      children: "Model and SSH constraints"
    }), "\n", _jsx(_components.p, {
      children: "The model selector offers the intersection of Sim's catalog and exact provider-relative entries in the installed Pi catalog. Providers needing richer configuration, OAuth-only model authentication, or a supplied base URL are not offered."
    }), "\n", _jsx(_components.p, {
      children: "Local Dev requires a public hostname: localhost, LAN, private, and reserved addresses—including Tailscale's private 100.x addresses—are blocked. Use key authentication and a dedicated SSH account with only the access the task needs, and stop public tunnels after the run."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/agents/skills",
          children: "Agent skills"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/sandboxes",
          children: "Sandbox setup"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/credentials",
          children: "Credentials"
        })
      }), "\n"]
    })]
  });
}
export default function MDXContent(props = {}) {
  const {wrapper: MDXLayout} = props.components || ({});
  return MDXLayout ? _jsx(MDXLayout, {
    ...props,
    children: _jsx(_createMdxContent, {
      ...props
    })
  }) : _createMdxContent(props);
}
