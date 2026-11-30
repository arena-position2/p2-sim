import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    h3: "h3",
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
      children: ["Secrets store API keys, tokens, passwords, and other values by name. Reference a saved value with ", _jsx(_components.code, {
        children: "{{KEY}}"
      }), " instead of placing a literal secret in a workflow field. Saved secret values are encrypted before storage."]
    }), "\n", _jsx(_components.h2, {
      id: "scope-and-access",
      children: "Scope and access"
    }), "\n", _jsxs(_components.p, {
      children: ["Open ", _jsx(_components.strong, {
        children: "Settings → Secrets"
      }), " in your workspace. The editor has ", _jsx(_components.strong, {
        children: "Workspace"
      }), " and ", _jsx(_components.strong, {
        children: "Personal"
      }), " sections."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Scope"
          }), _jsx(_components.th, {
            children: "Storage and management"
          }), _jsx(_components.th, {
            children: "Runtime access"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Workspace"
            })
          }), _jsx(_components.td, {
            children: "Stored for this workspace; workspace Admins and that secret's Credential Admins can manage and reveal it"
          }), _jsx(_components.td, {
            children: "Workspace Admins and members with an active Credential Member or Admin grant can use it"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Personal"
            })
          }), _jsx(_components.td, {
            children: "Stored once for its owner across their workspaces; the editor manages your own values"
          }), _jsx(_components.td, {
            children: "Resolves under the authorized personal identity and current credential grants"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Workspace members, including external collaborators, can see workspace secret names. Seeing a name or having Write workspace access does not automatically grant use or reveal access. Creating a workspace secret requires ", _jsx(_components.strong, {
        children: "Write"
      }), " or ", _jsx(_components.strong, {
        children: "Admin"
      }), ". Managing an existing one requires Admin authority on the secret or workspace."]
    }), "\n", _jsx(_components.p, {
      children: "Personal secrets belong to their owner. Workspace and organization Admin roles do not grant access to them. Existing explicit personal credential grants can participate in runtime resolution, but the current Secrets editor and membership API do not create new personal-secret shares."
    }), "\n", _jsxs(_components.p, {
      children: ["Credential Members can reveal a workspace secret only when its Admin enables ", _jsx(_components.a, {
        href: "#visibility",
        children: "Show value in logs and Chat"
      }), ". See ", _jsx(_components.a, {
        href: "/platform/permissions#credential-access",
        children: "Roles and permissions"
      }), " for credential grants."]
    }), "\n", _jsx(_components.h2, {
      id: "add-import-edit-or-delete-a-secret",
      children: "Add, import, edit, or delete a secret"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["In the last empty row of the appropriate section, enter a ", _jsx(_components.strong, {
          children: "Key"
        }), " such as ", _jsx(_components.code, {
          children: "OPENAI_API_KEY"
        }), " and its ", _jsx(_components.strong, {
          children: "Value"
        }), "."]
      }), "\n", _jsx(_components.li, {
        children: "Use only letters, numbers, and underscores in the key. A new empty row appears as you type; saved values are masked by default."
      }), "\n", _jsxs(_components.li, {
        children: ["Select ", _jsx(_components.strong, {
          children: "Save"
        }), " to persist the changes."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["To import several values, paste ", _jsx(_components.code, {
        children: ".env"
      }), " content into a key or value field. The parser supports ", _jsx(_components.code, {
        children: "KEY=VALUE"
      }), ", ", _jsx(_components.code, {
        children: "export KEY=VALUE"
      }), ", quoted values, and inline comments."]
    }), "\n", _jsx(_components.p, {
      children: "Edit cells directly. To delete a secret, select its row's trash icon and save. Update workflow references before deleting it: blocks that require the deleted value cannot resolve it."
    }), "\n", _jsx(_components.h2, {
      id: "use-a-secret",
      children: "Use a secret"
    }), "\n", _jsxs(_components.p, {
      children: ["Type ", _jsx(_components.code, {
        children: "{{"
      }), " in an input to open the variable picker. Available secrets are grouped by scope. Selecting one inserts a reference such as ", _jsx(_components.code, {
        children: "{{OPENAI_API_KEY}}"
      }), "; Sim resolves it to the real authorized value at runtime."]
    }), "\n", _jsxs(_components.p, {
      children: ["Among secrets the execution actor may use, the ", _jsx(_components.strong, {
        children: "workspace value takes precedence"
      }), " over a personal value with the same name. An inaccessible workspace secret does not shadow an authorized personal value."]
    }), "\n", _jsx(_components.h3, {
      id: "resolution-identity",
      children: "Resolution identity"
    }), "\n", _jsx(_components.p, {
      children: "Workspace secrets authorize against the execution actor: an identifiable caller, or the workspace's configured billing account for background execution. The run sees only the workspace secrets that identity may use."
    }), "\n", _jsx(_components.p, {
      children: "The personal namespace depends on the trigger:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Run started by"
          }), _jsx(_components.th, {
            children: "Personal namespace"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: ["Clicking ", _jsx(_components.strong, {
              children: "Run"
            }), " or using a personal API key"]
          }), _jsx(_components.td, {
            children: "The person running it"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "A workspace API key, schedule, webhook, or deployed chat"
          }), _jsx(_components.td, {
            children: "The workflow owner"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "An unauthenticated public API URL"
          }), _jsx(_components.td, {
            children: "None"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "The workflow-owner fallback supports background workflows authored against that owner's keys; it is not a grant to borrow any person's secrets. An owner who has left the workspace or is suspended cannot supply that personal namespace. A stale workspace execution identity can also lose its secret access."
    }), "\n", _jsx(_components.p, {
      children: "Use workspace secrets with appropriate grants for production and public deployments. If an owner leaves, blocks requiring their personal values may fail even though workspace-backed blocks can continue. A public API caller receives no personal namespace."
    }), "\n", _jsx(_components.h2, {
      id: "secret-details",
      children: "Secret details"
    }), "\n", _jsxs(_components.p, {
      children: ["Select ", _jsx(_components.strong, {
        children: "Details"
      }), " on a row to open its detail page. You can inspect the key and, when authorized, reveal or edit the value. Return to ", _jsx(_components.strong, {
        children: "Secrets"
      }), " or save changes from the detail page."]
    }), "\n", _jsx(_components.p, {
      children: "Workspace secrets also have:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Description"
        }), " for an optional purpose or rotation note."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Members"
        }), " and ", _jsx(_components.strong, {
          children: "Share"
        }), " to grant teammates Credential ", _jsx(_components.strong, {
          children: "Member"
        }), " or ", _jsx(_components.strong, {
          children: "Admin"
        }), " access."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Visibility"
        }), " to control ", _jsx(_components.strong, {
          children: "Show value in logs and Chat"
        }), "."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Description, member-sharing, and visibility controls do not apply to personal secrets."
    }), "\n", _jsx(_components.h3, {
      id: "visibility",
      children: "Visibility"
    }), "\n", _jsxs(_components.p, {
      children: ["By default, Sim protects recognized secret values in log-facing and model-bound content. ", _jsx(_components.strong, {
        children: "Show value in logs and Chat"
      }), " opts one workspace secret out of that protection. With it enabled:"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Run logs, Chat, and code output can show its real value instead of ", _jsx(_components.code, {
          children: "{{KEY}}"
        }), "."]
      }), "\n", _jsx(_components.li, {
        children: "Files written with the value can remain readable and attachable."
      }), "\n", _jsx(_components.li, {
        children: "The Secrets API list can include its value when the caller has the required access."
      }), "\n", _jsxs(_components.li, {
        children: ["Credential Members can reveal it under ", _jsx(_components.strong, {
          children: "Settings → Secrets"
        }), ", without gaining edit permission."]
      }), "\n"]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "The value can become visible to anyone who can see the workspace's runs, including public shared-log links and exports, regardless of the secret's member restrictions. Enable this only for values safe to print, such as a non-sensitive base URL."
      })
    }), "\n", _jsx(_components.p, {
      children: "Only a workspace or Credential Admin can change this workspace-only setting. It affects future runs: already masked logs stay masked, and previously written plaintext remains even after protection is restored. If another protected secret has the same value, protection wins."
    }), "\n", _jsx(_components.h3, {
      id: "see-usage",
      children: "See usage"
    }), "\n", _jsxs(_components.p, {
      children: ["Select ", _jsx(_components.strong, {
        children: "See usage"
      }), " to open its ", _jsx(_components.strong, {
        children: "Logs"
      }), " and ", _jsx(_components.strong, {
        children: "References"
      }), " views:"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Logs"
        }), " lists runs that resolved the secret: source workflow, Sim agent or MCP server; trigger; resolution identity; last use; and a link to the most recent run. Rows are grouped by day, so repeated scheduled runs can share one row."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "References"
        }), " shows saved workflow fields, custom tools, and MCP configuration that name the secret. A saved reference can exist before anything has run; it is different from recorded use."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Only Admins of a workspace secret, or the owner of a personal secret, can inspect its usage. Other members see a disabled action because the trail identifies workflows, people, and run IDs. Two owners with the same personal key name see their own records independently."
    }), "\n", _jsx(_components.p, {
      children: "Usage is recorded separately from execution logs, so log expiry does not delete the usage record. It records recognized resolution, subject to the limits below. An empty trail means no use was recognized; it does not prove the secret was never used. Check both usage and references before rotating or deleting a key."
    }), "\n", _jsx(_components.h2, {
      id: "execution-log-protection",
      children: "Execution log protection"
    }), "\n", _jsxs(_components.p, {
      children: ["After a saved secret is successfully substituted through ", _jsx(_components.code, {
        children: "{{KEY}}"
      }), ", Sim masks exact, case-sensitive occurrences of its resolved value in log-facing content, unless it is exempt under ", _jsx(_components.strong, {
        children: "Show value in logs and Chat"
      }), ". The replacement is normally ", _jsx(_components.code, {
        children: "{{KEY}}"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "Protected content includes:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: ["The editor's live block logs and Logs ", _jsx(_components.strong, {
          children: "Overview"
        }), " workflow input and output."]
      }), "\n", _jsxs(_components.li, {
        children: ["Stored execution traces, log-read API responses, and the Logs block's ", _jsx(_components.strong, {
          children: "Get Run Details"
        }), " output."]
      }), "\n", _jsx(_components.li, {
        children: "Function and Agent span inputs, outputs, and errors."
      }), "\n", _jsx(_components.li, {
        children: "Agent thinking and tool-call arguments, results, and errors."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Blocks, tools, and downstream steps still receive the real runtime value. Sim protects a separate copy for logs; it does not rewrite stored functional execution data, execution responses, streams, callbacks, block state, or snapshots. A workflow that returns a secret can therefore put it in its functional response even when the corresponding Logs view is masked."
    }), "\n", _jsx(_components.p, {
      children: "Model requests receive a separate protected projection. Exact recognized secret values are replaced before model-visible messages, prompts, tool arguments, or tool continuations leave Sim. This follows the same visibility exception and exact-value limitations; it does not remove secrets from the runtime operations that need them."
    }), "\n", _jsx(_components.h3, {
      id: "direct-environment-reads-in-workflow-code",
      children: "Direct environment reads in workflow code"
    }), "\n", _jsx(_components.p, {
      children: "Sim also activates protection when it recognizes a direct secret read in workflow code before execution:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Language"
          }), _jsx(_components.th, {
            children: "Recognized forms"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "JavaScript"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "environmentVariables['KEY']"
            }), ", ", _jsx(_components.code, {
              children: "environmentVariables.KEY"
            }), ", ", _jsx(_components.code, {
              children: "const { KEY } = environmentVariables"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Python"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "environmentVariables['KEY']"
            }), ", ", _jsx(_components.code, {
              children: "environmentVariables.get('KEY')"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Shell"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "$KEY"
            }), ", ", _jsx(_components.code, {
              children: "${KEY}"
            })]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["The scanner reads code rather than executing it. It can report a named key even if code shadows the environment binding with its own object, overwrites a variable before reading it, or assigns to the name rather than reading it. ", _jsx(_components.strong, {
        children: "See usage"
      }), " can therefore include a secret that the run had available but did not read."]
    }), "\n", _jsxs(_components.p, {
      children: ["Assigning to the injected environment object does not change the stored secret. The object is built for the run and discarded afterward. Edit stored values under ", _jsx(_components.strong, {
        children: "Settings → Secrets"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "The scanner does not recognize a secret read when:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Its name is built at runtime, as in ", _jsx(_components.code, {
          children: "environmentVariables[keyName]"
        }), ", ", _jsx(_components.code, {
          children: "${!indirect}"
        }), ", or ", _jsx(_components.code, {
          children: "$@"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.code, {
          children: "eval"
        }), ", ", _jsx(_components.code, {
          children: "printenv"
        }), ", or a sourced file hides which key is read."]
      }), "\n", _jsxs(_components.li, {
        children: ["The code reads another object, such as ", _jsx(_components.code, {
          children: "other.environmentVariables['KEY']"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["It cannot distinguish executable expansion from text. A shell ", _jsx(_components.code, {
          children: "$KEY"
        }), " inside single quotes or a quoted heredoc such as ", _jsx(_components.code, {
          children: "<<'EOF'"
        }), " does not expand."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["An unrecognized read does not activate masking or appear under ", _jsx(_components.strong, {
        children: "See usage"
      }), ". A hardcoded literal by itself does not activate secret protection."]
    }), "\n", _jsx(_components.h3, {
      id: "protection-limits",
      children: "Protection limits"
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "Masking and model projection match exact values. Encoded, URL-encoded, hashed, transformed, fragmented, or piece-by-piece values are outside that protection. Do not deliberately return, print, or transmit a secret to an unintended destination. Protection is a safety net, not a boundary for arbitrary code."
      })
    }), "\n", _jsx(_components.h2, {
      id: "secrets-in-chat-code-execution",
      children: "Secrets in Chat code execution"
    }), "\n", _jsxs(_components.p, {
      children: ["Sim's Function and code-execution tools in Chat mount a saved secret only when their code explicitly includes a valid ", _jsx(_components.code, {
        children: "{{KEY}}"
      }), " reference. Direct ", _jsx(_components.code, {
        children: "environmentVariables.KEY"
      }), " reads, shell ", _jsx(_components.code, {
        children: "$KEY"
      }), ", dynamic names, hardcoded literals, and configured-but-unused secrets do not mount values through this path."]
    }), "\n", _jsxs(_components.p, {
      children: ["Code execution requires workspace ", _jsx(_components.strong, {
        children: "Write"
      }), " access. The execution actor must be allowed to use every requested secret: their personal namespace and active credential grants, or workspace Admin access to workspace secrets. Pending, revoked, or absent grants do not mount a value. This is use authority, separate from the authority to reveal a value in Settings or inspect its usage."]
    }), "\n", _jsxs(_components.p, {
      children: ["Code receives the real authorized value. Before a tool result returns to Sim, exact occurrences of activated protected values are replaced with ", _jsx(_components.code, {
        children: "{{KEY}}"
      }), ". Local side effects and functional runtime results are unchanged. Protection does not prevent code from sending a real value over the network; the same transformation and transmission limits apply."]
    }), "\n", _jsx(_components.h3, {
      id: "headless-secret-selection",
      children: "Headless secret selection"
    }), "\n", _jsxs(_components.p, {
      children: ["The ", _jsx(_components.strong, {
        children: "Sim Chat"
      }), " block exposes ", _jsx(_components.strong, {
        children: "Secret access"
      }), " under ", _jsx(_components.strong, {
        children: "Show additional fields"
      }), ". Inbox exposes it under ", _jsx(_components.strong, {
        children: "Settings → Inbox → Secrets"
      }), ". Choose ", _jsx(_components.strong, {
        children: "All secrets"
      }), " or ", _jsx(_components.strong, {
        children: "Selected secrets"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Existing configurations default to ", _jsx(_components.strong, {
        children: "All secrets"
      }), " for compatibility. This means explicitly referenced secrets that the execution actor may use; it does not inject the full environment. ", _jsx(_components.strong, {
        children: "Selected secrets"
      }), " narrows that set. A reference outside the selected set rejects the code request rather than running it with a partial environment."]
    }), "\n", _jsxs(_components.p, {
      children: ["Inbox messages from allowed external senders do not receive raw-secret access. If Sim cannot match the sender to a workspace member, it runs without a secret actor, so ", _jsx(_components.code, {
        children: "{{KEY}}"
      }), " cannot resolve through this path. Allowing an email sender is not a credential grant."]
    }), "\n", _jsxs(_components.p, {
      children: ["Recurring work uses deployed workflow ", _jsx(_components.a, {
        href: "/workflows/triggers/schedule",
        children: "Schedule triggers"
      }), ". Configure secret access on the blocks that execute it; see ", _jsx(_components.a, {
        href: "/chat/tasks",
        children: "Chat actions and configuration"
      }), " for the current setup flow."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/permissions",
          children: "Roles and permissions"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/variables",
          children: "Workflow variables"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/logs-debugging/logging",
          children: "Logs"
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
