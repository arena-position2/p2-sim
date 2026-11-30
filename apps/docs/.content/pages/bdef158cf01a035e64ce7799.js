import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import __docsImage0 from "@/public/static/enterprise/forks-create-warning.png";
import __docsImage1 from "@/public/static/enterprise/forks-reconfigure.png";
import {Callout} from '@/components/ui/callout';
import {Image} from '@/components/ui/image';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    h3: "h3",
    li: "li",
    ol: "ol",
    p: "p",
    pre: "pre",
    span: "span",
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
    children: [_jsx(_components.p, {
      children: "A fork creates a child workspace linked to its source. Later, push or pull deployed workflow changes across that direct parent–child relationship. One workspace has at most one parent, and a parent can have many children. Siblings and grandparents cannot sync directly."
    }), "\n", _jsx(_components.p, {
      children: "Only deployed, synced workflows move. Sync replaces eligible target workflows rather than merging their editor changes. Target-native workflows and excluded workflows remain outside the sync."
    }), "\n", _jsx(_components.h2, {
      id: "availability-and-permissions",
      children: "Availability and permissions"
    }), "\n", _jsxs(_components.p, {
      children: ["Billing-enabled deployments require Enterprise, including when self-hosted. Billing-disabled deployments require forking enabled in the deployment feature configuration; see ", _jsx(_components.a, {
        href: "#self-hosted-setup",
        children: "Self-hosted setup"
      }), ". Workspace-creation policies and storage/resource limits still apply."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Action"
          }), _jsx(_components.th, {
            children: "Required access"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "View forks or create a child"
          }), _jsx(_components.td, {
            children: "Admin of the source/current workspace."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Sync or edit mappings"
          }), _jsx(_components.td, {
            children: "Admin of both workspaces on the direct edge."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Change a workflow's sync checkbox"
          }), _jsx(_components.td, {
            children: "Admin of that workflow's workspace."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Change the new-workflow default"
          }), _jsx(_components.td, {
            children: "Admin of any workspace in the lineage."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Roll back"
          }), _jsx(_components.td, {
            children: "Admin of the target that received the sync."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Disconnect"
          }), _jsx(_components.td, {
            children: "Admin of the acting side; other-workspace membership is not required."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Open the other workspace"
          }), _jsx(_components.td, {
            children: "Membership in that workspace."
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "create-a-fork",
      children: "Create a fork"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Settings → Workspace → Workspace forks"
        }), " in the source."]
      }), "\n", _jsxs(_components.li, {
        children: ["Click ", _jsx(_components.strong, {
          children: "Create fork"
        }), " and name the child. The default is ", _jsx(_components.code, {
          children: "{workspace} (fork)"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Review ", _jsx(_components.strong, {
          children: "Copy resources"
        }), ". Resources start selected; deselect only those you intend to reconnect or replace."]
      }), "\n", _jsxs(_components.li, {
        children: ["Review the cleared-reference warning and click ", _jsx(_components.strong, {
          children: "Fork"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Open the child, configure credentials and secrets, and check ", _jsx(_components.strong, {
          children: "Activity"
        }), " for background-copy results. Deploy its workflows when they are ready."]
      }), "\n"]
    }), "\n", _jsx(Image, {
      src: __docsImage0,
      alt: "Fork dialog warning that deselected resources clear references in copied workflows",
      width: 1018,
      height: 1078,
      maxWidth: "md",
      className: "mx-auto h-auto w-full"
    }), "\n", _jsx(_components.p, {
      children: "Deployed workflows arrive as drafts. Undeployed workflows and uncommitted drafts stay in the source. If no eligible workflow is copied, the child receives a blank starter workflow. Deselecting a referenced resource clears the corresponding child fields."
    }), "\n", _jsx(_components.p, {
      children: "The child stays in the source's organization and Project, inherits workspace mode and personal-key policy, and receives a snapshot of workspace memberships and roles, including external members. The creator becomes a child admin. Later membership changes do not sync automatically."
    }), "\n", _jsx(_components.p, {
      children: "Workspace-specific permission-group scopes and retention overrides are not copied onto the new workspace; organization fallback policies still apply. Table rows, knowledge documents, and file contents can continue copying after workspace creation. A created workspace is not proof that every copy finished."
    }), "\n", _jsx(_components.h2, {
      id: "push-or-pull-changes",
      children: "Push or pull changes"
    }), "\n", _jsxs(_components.p, {
      children: ["From the ", _jsx(_components.strong, {
        children: "child"
      }), ", open ", _jsx(_components.strong, {
        children: "Settings → Workspace → Workspace forks"
      }), ", open the ", _jsx(_components.strong, {
        children: "Parent"
      }), " menu, and choose ", _jsx(_components.strong, {
        children: "Edit mappings"
      }), ". Child rows on the parent offer ", _jsx(_components.strong, {
        children: "Open workspace"
      }), " and ", _jsx(_components.strong, {
        children: "Disconnect"
      }), ". Opening is disabled when you lack other-workspace access; disconnecting remains available to an admin on your side."]
    }), "\n", _jsx(_components.h3, {
      id: "1-choose-direction-and-review-workflows",
      children: "1. Choose direction and review workflows"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Push"
        }), " sends this workspace's deployed workflows to the other workspace."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Pull"
        }), " brings the other workspace's deployed workflows into this workspace."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Review which workflows will be created, replaced, or archived and compare the source deployment with the target. Missing counterparts are created. A mapped counterpart is archived when its source was deleted; merely undeploying the source does not archive it. Native target workflows are left alone."
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "Sync overwrites the eligible target workflows, including target draft edits. Review the affected workflow and archive lists before confirming. There is no merge operation."
      })
    }), "\n", _jsx(_components.h3, {
      id: "2-map-or-copy-resources",
      children: "2. Map or copy resources"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Choice"
          }), _jsx(_components.th, {
            children: "Use"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Map"
            })
          }), _jsx(_components.td, {
            children: "Keep each environment's existing resource and rewrite source references to its target counterpart."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Copy"
            })
          }), _jsx(_components.td, {
            children: "Create an independent target clone of a table, file, knowledge base, tool, skill, or supported MCP configuration."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["For example, copy a Leads table into staging for experiments, but map each environment's Slack credential to its own connection. Mappings take precedence over copying. Resources used by the synced workflows default to selected for copy; ", _jsx(_components.strong, {
        children: "Not used by any workflow"
      }), " resources default off."]
    }), "\n", _jsxs(_components.p, {
      children: ["Credentials and environment-variable values are never copied. Map credentials to the same integration kind and secret names to target names such as ", _jsx(_components.code, {
        children: "{{API_KEY}}"
      }), ". Values remain in their own workspace. A secret reference used only inside a Note block does not block sync."]
    }), "\n", _jsx(_components.p, {
      children: "Environment-variable mapping does not sanitize every literal value. Review inline configuration, copied MCP headers, and OAuth client configuration for values that should differ between environments."
    }), "\n", _jsx(_components.h3, {
      id: "3-reconfigure-dependent-fields",
      children: "3. Reconfigure dependent fields"
    }), "\n", _jsxs(_components.p, {
      children: ["Mapping a credential or parent resource can invalidate choices such as Gmail labels, Slack channels, or knowledge documents. Pick those fields again for the target; required fields block ", _jsx(_components.strong, {
        children: "Sync"
      }), " until configured."]
    }), "\n", _jsx(Image, {
      src: __docsImage1,
      alt: "A mapped resource's dependent Document field marked required for sync",
      width: 1662,
      height: 446,
      maxWidth: "xl",
      className: "mx-auto h-auto w-full"
    }), "\n", _jsxs(_components.p, {
      children: ["Resolve ", _jsx(_components.strong, {
        children: "Blocking sync"
      }), " entries by mapping, selecting a supported resource for copy, deploying a referenced source workflow, or fixing its source reference. For a resource deleted at the source, you may explicitly drop its reference. That choice clears every occurrence of that resource in the sync, rather than only the displayed field. Live source resources cannot be dropped this way."]
    }), "\n", _jsxs(_components.p, {
      children: ["Published custom blocks keep invoking their published source environment. Map them to a custom block published in the target; copying a workflow does not turn that invocation into a local implementation. See ", _jsx(_components.a, {
        href: "/platform/enterprise/custom-blocks",
        children: "custom-block authority"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "4-review-trigger-urls-and-save",
      children: "4. Review trigger URLs and save"
    }), "\n", _jsxs(_components.p, {
      children: ["In ", _jsx(_components.strong, {
        children: "Trigger URLs in"
      }), " the target, review preserved URLs and any offered adoption choices for arriving triggers. Existing target trigger slots retain their own URLs. An arriving slot can use an offered retiring target path or request a new one. Retired webhook URLs stop serving; update external callers where needed."]
    }), "\n", _jsxs(_components.p, {
      children: ["Save mapping and dependent-field changes. While they are unsaved, the header offers ", _jsx(_components.strong, {
        children: "Save"
      }), " and ", _jsx(_components.strong, {
        children: "Discard"
      }), "; after saving, it returns to ", _jsx(_components.strong, {
        children: "Sync"
      }), ". Copy selections and trigger choices belong to the current sync review; saving mappings does not persist every review choice."]
    }), "\n", _jsx(_components.h3, {
      id: "5-confirm-and-verify-completion",
      children: "5. Confirm and verify completion"
    }), "\n", _jsxs(_components.p, {
      children: ["Click ", _jsx(_components.strong, {
        children: "Sync"
      }), ", review the overwrite confirmation, and confirm. If the source or reviewed scope changed, reload and review again rather than applying a stale comparison."]
    }), "\n", _jsxs(_components.p, {
      children: ["A push/pull acknowledgement can precede content copying and deployment activation. Open ", _jsx(_components.strong, {
        children: "See activity"
      }), " or ", _jsx(_components.strong, {
        children: "Activity"
      }), ", expand the operation, and inspect copy progress, deployment results, and warnings. If deployment requires configuration or fails, open the affected workflow, fix it, and redeploy. Verify the target's active deployment and trigger/chat endpoints before sending traffic there."]
    }), "\n", _jsx(_components.h3, {
      id: "automated-preview-and-retry-protocol",
      children: "Automated preview and retry protocol"
    }), "\n", _jsxs(_components.p, {
      children: ["The ", _jsx(_components.a, {
        href: "/api-reference/workflow-sync",
        children: "API and CLI sync guide"
      }), " covers preview fingerprints, mappings, dependent values, copy choices, and trigger choices. Apply exactly the reviewed request with its ", _jsx(_components.code, {
        children: "previewFingerprint"
      }), " and a stable ", _jsx(_components.code, {
        children: "requestId"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "After an uncertain response, retry the identical payload with the original request ID or find the original operation by request ID. A fresh ID can repeat the mutation. A changed payload under the same ID or a stale preview is refused; obtain a new preview and ID for a revised request that was not committed."
    }), "\n", _jsxs(_components.p, {
      children: ["An operation receipt with ", _jsx(_components.code, {
        children: "applied: true"
      }), " means the transaction committed, including when follow-up work fails. Poll under the receipt's ", _jsx(_components.code, {
        children: "workspaceId"
      }), " while ", _jsx(_components.code, {
        children: "status"
      }), " is ", _jsx(_components.code, {
        children: "processing"
      }), "; inspect ", _jsx(_components.code, {
        children: "issues"
      }), ", ", _jsx(_components.code, {
        children: "copyProgress"
      }), ", admitted deployment ", _jsx(_components.code, {
        children: "ready"
      }), " values, and ", _jsx(_components.code, {
        children: "pendingComponents"
      }), ". Terminal status alone does not make a copied draft live. Fork-creation receipts belong to the source; push/pull receipts belong to the current workspace named in the request URL."]
    }), "\n", _jsx(_components.h2, {
      id: "synced-workflows",
      children: "Synced workflows"
    }), "\n", _jsxs(_components.p, {
      children: ["The ", _jsx(_components.strong, {
        children: "Synced workflows"
      }), " list shows this workspace's deployed workflows in folder order. Checked workflows participate. Uncheck a workflow or folder to exclude it:"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "It is not sent by push, received when the other side pulls, or copied into new forks."
      }), "\n", _jsx(_components.li, {
        children: "Sync into this workspace does not replace or archive it, even if its counterpart was deleted. It keeps its current deployment."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Each workspace manages its own checkboxes. Unchecking here does not change the counterpart's checkbox. Existing identity mappings remain, so rechecking resumes updates to the same counterpart instead of creating a duplicate. Excluded workflows appear greyed out in the sync review with their workspace named."
    }), "\n", _jsx(_components.p, {
      children: "For example, staging can exclude a scratch experiment while production excludes a local billing hotfix that staging must not overwrite."
    }), "\n", _jsx(_components.h3, {
      id: "sync-new-workflows-by-default",
      children: "Sync new workflows by default"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Setting"
          }), _jsx(_components.th, {
            children: "New workflow behavior"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Sync"
            }), " (default)"]
          }), _jsx(_components.td, {
            children: "Starts checked and can sync after deployment."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Don't sync"
            })
          }), _jsx(_components.td, {
            children: "Starts unchecked until an admin selects it."
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "This setting applies to the whole lineage: root, ancestors, descendants, and siblings. Any workspace admin in that lineage can change it; changed workspaces receive audit entries naming the originating workspace. New forks inherit it."
    }), "\n", _jsx(_components.p, {
      children: "The change is forward-only. It does not alter existing checkboxes. Creating, duplicating, importing, or creating a blank starter workflow uses this default. Workflows arriving through fork, push, or pull are already selected for sync and arrive synced regardless of the default."
    }), "\n", _jsx(_components.h2, {
      id: "resource-behavior",
      children: "Resource behavior"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Resource"
          }), _jsx(_components.th, {
            children: "Fork"
          }), _jsx(_components.th, {
            children: "Sync"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Deployed workflows"
          }), _jsx(_components.td, {
            children: "Eligible workflows become drafts; only their needed workflow folders are copied."
          }), _jsx(_components.td, {
            children: "Create or replace counterparts; archive mapped counterparts deleted at source."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Workspace files"
          }), _jsx(_components.td, {
            children: "Optional copy; references clear when omitted."
          }), _jsx(_components.td, {
            children: "Map or copy."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Tables"
          }), _jsx(_components.td, {
            children: "Optional copy, with rows possibly filled in later."
          }), _jsx(_components.td, {
            children: "Map an existing dataset or copy a new one."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Knowledge bases"
          }), _jsx(_components.td, {
            children: "Optional copy with settings, tags, and uploaded documents."
          }), _jsx(_components.td, {
            children: "Map or copy the base; documents follow it."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Custom tools"
          }), _jsx(_components.td, {
            children: "Optional definition copy."
          }), _jsx(_components.td, {
            children: "Map or copy."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Skills"
          }), _jsx(_components.td, {
            children: "Optional content copy; references to other copied resources are rewritten."
          }), _jsx(_components.td, {
            children: "Map or copy."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "External MCP servers"
          }), _jsx(_components.td, {
            children: "Optional connection-configuration copy; OAuth sign-in cleared."
          }), _jsx(_components.td, {
            children: "Map or copy; copied servers need sign-in."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Workflow MCP servers"
          }), _jsx(_components.td, {
            children: "Optional server shells and attachments to copied workflows."
          }), _jsx(_components.td, {
            children: "Attachments stay aligned automatically."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Published custom blocks"
          }), _jsx(_components.td, {
            children: "Remain invocations of their published source."
          }), _jsx(_components.td, {
            children: "Map to a publication in the target."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Chat deployments"
          }), _jsx(_components.td, {
            children: "Configuration and a new URL; child workflow must be deployed before serving."
          }), _jsx(_components.td, {
            children: "Create only when the target has no existing chat record and is ready to deploy."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Credentials"
          }), _jsx(_components.td, {
            children: "Never copied; workflow fields cleared."
          }), _jsx(_components.td, {
            children: "Map only, with compatible integration kind."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Secrets"
          }), _jsxs(_components.td, {
            children: ["Values never copied; ", _jsx(_components.code, {
              children: "{{KEY}}"
            }), " names retained."]
          }), _jsx(_components.td, {
            children: "Map names only."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Public API"
          }), _jsx(_components.td, {
            children: "Child starts private."
          }), _jsx(_components.td, {
            children: "Source flag follows the workflow."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Schedules, webhooks, triggers"
          }), _jsx(_components.td, {
            children: "Inactive until the child deploys."
          }), _jsx(_components.td, {
            children: "Activation follows target deployment."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Run history, Sim API keys, memory, scheduled jobs, BYOK keys"
          }), _jsx(_components.td, {
            children: "Not copied."
          }), _jsx(_components.td, {
            children: "Not copied."
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "files-and-folder-scopes",
      children: "Files and folder scopes"
    }), "\n", _jsx(_components.p, {
      children: "Copied files keep their containing folder structure. Referenced workspace folder scopes and their ancestors are mirrored even when empty; that does not copy every file within the scope. On sync, map folder scopes by canonical path. Matching paths are suggested; otherwise create or choose the intended target folder."
    }), "\n", _jsxs(_components.p, {
      children: ["For example, copying ", _jsx(_components.code, {
        children: "Brand/brand-guide.pdf"
      }), " and a workflow's empty ", _jsx(_components.code, {
        children: "/Incoming"
      }), " search scope creates both folders without copying unrelated incoming files. An empty ", _jsx(_components.strong, {
        children: "Folder"
      }), " means anywhere in the workspace and does not block sync. ", _jsx(_components.strong, {
        children: "Include Subfolders"
      }), " changes scope expansion only. External-provider folder choices remain credential-dependent values rather than workspace-folder mappings."]
    }), "\n", _jsx(_components.h3, {
      id: "connector-synced-documents-are-not-copied",
      children: "Connector-synced documents are not copied"
    }), "\n", _jsx(_components.p, {
      children: "Knowledge-base copies include active uploaded documents, tag definitions, and settings. Connectors and their managed documents do not cross the edge."
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "A knowledge base containing only connector-managed content arrives with no documents. Add a connector in the child to populate it, or download source documents and upload them as an intentional frozen snapshot."
      })
    }), "\n", _jsx(_components.p, {
      children: "Skipping managed documents avoids stale detached copies alongside the child's later connector ingestion. If a document's connector was deleted at the source, it is no longer connector-managed and can copy like an uploaded document. When mapping to an existing knowledge base, reselect dependent documents from that target base."
    }), "\n", _jsx(_components.h3, {
      id: "mcp-and-chat-configuration",
      children: "MCP and chat configuration"
    }), "\n", _jsx(_components.p, {
      children: "External MCP copies include URL, headers, transport, and supported OAuth client configuration, but never OAuth tokens. Reauthorize copied servers and inspect literal headers before using them. Workflow MCP attachments follow synced workflows rather than appearing as a separate resource-mapping list."
    }), "\n", _jsx(_components.p, {
      children: "Chat copies include authentication configuration, such as password hashes or allowed emails, and block selection, with a new URL. Conversation history is not copied. On sync, any existing target chat record—including an archived one—prevents creating another. Deploy child workflows before testing copied chat URLs."
    }), "\n", _jsx(_components.h2, {
      id: "activity-rollback-and-disconnect",
      children: "Activity, rollback, and disconnect"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "See activity"
      }), " includes forks, pushes, pulls, and rollbacks involving this workspace, including operations recorded from the other side. Expand an event for changed resources, copy progress, and warnings."]
    }), "\n", _jsx(_components.h3, {
      id: "rollback",
      children: "Rollback"
    }), "\n", _jsx(_components.p, {
      children: "Rollback applies only to the last sync into the target. It restores eligible workflows' prior deployed versions, unarchives workflows that sync archived, and archives/undeploys workflows that sync created. It does not restore arbitrary prior drafts or remove copied tables, files, or knowledge bases. Created chats are archived with their workflows."
    }), "\n", _jsx(_components.p, {
      children: "Check restored deployment readiness. Activation can remain pending or fail after the restore commits; the undo point is retained while restored versions are not live so retrying can drive the remaining activations. Hard-deleted workflows or versions cannot be restored and are reported as skipped. A newer sync requires reviewing the newest undo point."
    }), "\n", _jsx(_components.h3, {
      id: "disconnect",
      children: "Disconnect"
    }), "\n", _jsx(_components.p, {
      children: "Disconnect permanently deletes the edge, its mappings and saved dependent choices, workflow identity links, and pair sync history. Both workspaces and their data remain. Disconnecting also separates the fork subtree's Project grouping. The old edge cannot be reconnected; a later fork creates a new child."
    }), "\n", _jsx(_components.h2, {
      id: "troubleshoot-sync",
      children: "Troubleshoot sync"
    }), "\n", _jsxs(_components.p, {
      children: ["If ", _jsx(_components.strong, {
        children: "Sync"
      }), " is disabled, resolve the listed blockers, required credentials or secrets, and required dependent fields. Wait for details to load; reload after a failed load. Save edited mappings before continuing."]
    }), "\n", _jsxs(_components.p, {
      children: ["If a newly deployed workflow is missing from the plan, check its ", _jsx(_components.strong, {
        children: "Synced workflows"
      }), " checkbox. Changing the lineage default affects future creations only. If a copied table or knowledge base looks empty, inspect Activity before repeating the fork or sync. For an OAuth MCP server, reconnect in the target. For a copied chat, check workflow deployment and any existing target chat record."]
    }), "\n", _jsx(_components.h2, {
      id: "self-hosted-setup",
      children: "Self-hosted setup"
    }), "\n", _jsx(_components.p, {
      children: "On billing-disabled deployments, enable forking through enterprise configuration or explicitly set:"
    }), "\n", _jsx(_Fragment, {
      children: _jsx(_components.pre, {
        className: "shiki shiki-themes sim-light sim-dark",
        style: {
          "--shiki-light": "#1a1a1a",
          "--shiki-dark": "var(--docs-text)",
          "--shiki-light-bg": "#f3f3f3",
          "--shiki-dark-bg": "var(--docs-surface)"
        },
        tabIndex: "0",
        children: _jsxs(_components.code, {
          children: [_jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "FORKING_ENABLED"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "true"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "NEXT_PUBLIC_FORKING_ENABLED"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "true"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Explicit feature values take precedence over the master configuration. Billing-enabled self-hosted deployments still require Enterprise. See ", _jsx(_components.a, {
        href: "/platform/enterprise/self-hosted",
        children: "self-hosted enterprise setup"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/api-reference/workflow-sync",
          children: "API and CLI workflow sync"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/deployment",
          children: "Workflow deployment"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/custom-blocks",
          children: "Custom blocks"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/knowledgebase/connectors",
          children: "Knowledge-base connectors"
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
