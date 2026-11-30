import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    h3: "h3",
    h4: "h4",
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
      children: "Permission groups restrict what people can use in an organization's workspaces. Set a provider or block allowlist, deny individual models or tool operations, or limit platform actions such as exports and deployments. Workspace membership and roles still determine which resources a person can access; a group does not grant access."
    }), "\n", _jsxs(_components.p, {
      children: ["Organization owners and admins manage groups under ", _jsx(_components.strong, {
        children: "Settings → Organization → Permission groups"
      }), ". Billing-enabled deployments require Enterprise. Billing-disabled deployments use the feature configuration described under ", _jsx(_components.a, {
        href: "#self-hosted-setup",
        children: "Self-hosted setup"
      }), ". Workspaces without an organization have no permission groups."]
    }), "\n", _jsx(_components.h2, {
      id: "create-and-configure-a-group",
      children: "Create and configure a group"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Settings → Organization → Permission groups"
        }), " and click ", _jsx(_components.strong, {
          children: "Create group"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Enter a name and optional description. Select at least one workspace, or make the group the ", _jsx(_components.strong, {
          children: "Default group"
        }), " for the organization."]
      }), "\n", _jsxs(_components.li, {
        children: ["Open the group's row. Configure its ", _jsx(_components.strong, {
          children: "General"
        }), ", ", _jsx(_components.strong, {
          children: "Model Providers"
        }), ", ", _jsx(_components.strong, {
          children: "Blocks"
        }), ", and ", _jsx(_components.strong, {
          children: "Platform"
        }), " tabs."]
      }), "\n", _jsxs(_components.li, {
        children: ["Click ", _jsx(_components.strong, {
          children: "Save"
        }), " to save its name, description, and permission configuration."]
      }), "\n"]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Changes to workspace scope, the default-group switch, and membership take effect immediately. ", _jsx(_components.strong, {
          children: "Discard"
        }), " only discards the buffered name, description, and permission changes."]
      })
    }), "\n", _jsx(_components.p, {
      children: "Choose an access state in the provider, block, and platform permission lists:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "State"
          }), _jsx(_components.th, {
            children: "What members can do"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Allowed"
            })
          }), _jsx(_components.td, {
            children: "Use the item, subject to their workspace role and deployment settings."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Can request"
            })
          }), _jsx(_components.td, {
            children: "Discover the item and ask an administrator for access when their role and deployment settings permit it. Use stays blocked until approved."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Unavailable"
            })
          }), _jsx(_components.td, {
            children: "Cannot use or request the item. It is omitted from normal discovery; direct links remain restricted."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.strong, {
        children: "Unavailable"
      }), " for software your organization has not procured. Existing groups retain their permissions and request behavior until you change them. ", _jsx(_components.strong, {
        children: "Project Issues"
      }), " keeps its separate checklist: checked projects are restricted."]
    }), "\n", _jsxs(_components.p, {
      children: ["Search and the state filter narrow each list. ", _jsx(_components.strong, {
        children: "Set shown to…"
      }), " changes only the visible, editable rows and offers choices supported by all of them. Changes remain a draft until ", _jsx(_components.strong, {
        children: "Save"
      }), "; ", _jsx(_components.strong, {
        children: "Discard"
      }), " restores the saved configuration."]
    }), "\n", _jsx(_components.p, {
      children: "A restricted parent also restricts its children. Expand a provider, integration, or platform feature to inspect its models, tools, connectors, or authentication modes. Allow the parent before editing its children. Child choices are preserved when a parent changes. An unavailable child stays unavailable even if its parent allows requests. Requests cannot bypass an unavailable parent."
    }), "\n", _jsx(_components.p, {
      children: "The info icon beside an item explains its restriction and, for inherited choices, names the parent to change. Hover or focus the icon to read the help, or click or tap to keep it open. Press Escape or click outside to dismiss it."
    }), "\n", _jsxs(_components.p, {
      children: ["These choices configure the group's policy, independently of the deployment's current availability. ", _jsx(_components.strong, {
        children: "Allowed"
      }), " and ", _jsx(_components.strong, {
        children: "Can request"
      }), " cannot enable a deployment-disabled feature or bypass a workspace role. Members only discover and request items available to their deployment and role. Custom blocks, private dynamically discovered models, and other items outside the public request catalog do not offer ", _jsx(_components.strong, {
        children: "Can request"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "general",
      children: "General"
    }), "\n", _jsxs(_components.p, {
      children: ["The ", _jsx(_components.strong, {
        children: "General"
      }), " tab sets the name, description, workspaces, members, and default-group status. Sim selects a single governing group for each person and workspace:"]
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsx(_components.li, {
        children: "A non-default group targeting that workspace with the person as an explicit member."
      }), "\n", _jsx(_components.li, {
        children: "Otherwise, a non-default group targeting that workspace in inheritance membership mode with no named members. It governs all workspace members, including external members."
      }), "\n", _jsx(_components.li, {
        children: "Otherwise, the organization's default group, if configured."
      }), "\n", _jsx(_components.li, {
        children: "Otherwise, no permission-group restrictions."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "The default is a fallback. Its restrictions are not combined with a selected workspace group. Only one group can be the organization default; it applies across the organization's workspaces and ignores a named-member list."
    }), "\n", _jsxs(_components.p, {
      children: ["An ordinary workspace group starts by governing all members of its selected workspaces. Adding named members narrows it to those people. Removing its last member can make it govern everyone again. ", _jsx(_components.strong, {
        children: "SCIM explicit-membership groups behave differently:"
      }), " an empty explicit group governs nobody. See ", _jsx(_components.a, {
        href: "/platform/enterprise/scim",
        children: "SCIM provisioning"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "Assignment checks allow at most one all-members group per workspace and at most one explicit group per person on a shared workspace. Conflicting individual assignments are rejected; conflicting people in bulk additions are skipped. Scope changes or removing the last inheritance-mode member can also be rejected if they would create a conflict. Sim does not silently move memberships between groups."
    }), "\n", _jsx(_components.p, {
      children: "A non-default group needs a workspace when created, but you can later remove all its workspaces. It then governs nobody until you add a workspace. External workspace members cannot be selected as named organization members; the workspace's all-members group or organization default can still govern them."
    }), "\n", _jsx(_components.h3, {
      id: "model-providers",
      children: "Model Providers"
    }), "\n", _jsx(_components.p, {
      children: "All providers are allowed by default. Select a subset to allow only those providers. Expand a provider to deny individual models while leaving its other models available."
    }), "\n", _jsxs(_components.p, {
      children: ["The ", _jsx(_components.strong, {
        children: "Agent default"
      }), " chooses the initial model for new Agent blocks. Choose an allowed model, or ", _jsx(_components.strong, {
        children: "Platform default"
      }), " to use Sim's default. This setting does not itself restrict models or rewrite existing blocks."]
    }), "\n", _jsx(_components.h3, {
      id: "blocks",
      children: "Blocks"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Core Blocks"
      }), " contains blocks such as Agent, API, and Function; ", _jsx(_components.strong, {
        children: "Integrations and Triggers"
      }), " contains integration blocks. All are allowed by default. Select a subset to restrict block types, then expand an integration to deny individual operations—for example, allow reads while refusing deletes."]
    }), "\n", _jsxs(_components.p, {
      children: ["The ", _jsx(_components.code, {
        children: "start_trigger"
      }), " entry block is always allowed. Existing workflows are not rewritten when a restriction changes. A run fails if it reaches a blocked type, provider, model, or tool operation."]
    }), "\n", _jsx(_components.h3, {
      id: "platform",
      children: "Platform"
    }), "\n", _jsxs(_components.p, {
      children: ["Most platform restrictions refuse the protected operation at the server as well as limiting its UI. ", _jsx(_components.strong, {
        children: "Trace Spans"
      }), " and ", _jsx(_components.strong, {
        children: "Execution Cost"
      }), " instead control which fields an otherwise authorized log read or export returns."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Category"
          }), _jsx(_components.th, {
            children: "Permission"
          }), _jsx(_components.th, {
            children: "Effect when restricted"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Modules"
          }), _jsx(_components.td, {
            children: "Chat"
          }), _jsx(_components.td, {
            children: "Prevents using Chat to ask Sim to build or edit."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Modules"
          }), _jsx(_components.td, {
            children: "Sim Mailer"
          }), _jsx(_components.td, {
            children: "Prevents reading or sending through the Sim Mailer inbox."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Modules"
          }), _jsx(_components.td, {
            children: "Sandboxes"
          }), _jsx(_components.td, {
            children: "Prevents viewing, creating, or changing workspace sandboxes."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Knowledge Base"
          }), _jsx(_components.td, {
            children: "Knowledge Base"
          }), _jsx(_components.td, {
            children: "Prevents opening, searching, or querying knowledge bases."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Knowledge Base"
          }), _jsx(_components.td, {
            children: "Knowledge Base Creation"
          }), _jsx(_components.td, {
            children: "Prevents creating bases; existing permitted bases remain usable."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Knowledge Base"
          }), _jsx(_components.td, {
            children: "Knowledge Base Uploads"
          }), _jsx(_components.td, {
            children: "Prevents local document uploads."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Knowledge Base"
          }), _jsx(_components.td, {
            children: "Knowledge Base Export"
          }), _jsx(_components.td, {
            children: "Prevents exporting a knowledge base."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Tables"
          }), _jsx(_components.td, {
            children: "Tables"
          }), _jsx(_components.td, {
            children: "Prevents table reads and writes."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Tables"
          }), _jsx(_components.td, {
            children: "Table Creation"
          }), _jsx(_components.td, {
            children: "Prevents creating tables."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Tables"
          }), _jsx(_components.td, {
            children: "Table Export"
          }), _jsx(_components.td, {
            children: "Prevents whole-table CSV or JSON downloads."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Files"
          }), _jsx(_components.td, {
            children: "Files"
          }), _jsx(_components.td, {
            children: "Prevents listing, uploading, or downloading workspace files."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Files"
          }), _jsx(_components.td, {
            children: "Public Sharing"
          }), _jsx(_components.td, {
            children: "Prevents creating file-share links."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Files"
          }), _jsx(_components.td, {
            children: "Bulk Download"
          }), _jsx(_components.td, {
            children: "Prevents downloading folders as archives."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Deployment"
          }), _jsx(_components.td, {
            children: "Public API"
          }), _jsx(_components.td, {
            children: "Refuses governed public API access to deployed workflows."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Deployment"
          }), _jsx(_components.td, {
            children: "API Deployment"
          }), _jsx(_components.td, {
            children: "Prevents deploying workflows as API endpoints."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Deployment"
          }), _jsx(_components.td, {
            children: "MCP Server"
          }), _jsx(_components.td, {
            children: "Prevents exposing workflows through MCP servers."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Deployment"
          }), _jsx(_components.td, {
            children: "Chat Deployment"
          }), _jsx(_components.td, {
            children: "Prevents deploying workflows as chats."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Deployment"
          }), _jsx(_components.td, {
            children: "Webhook Triggers"
          }), _jsx(_components.td, {
            children: "Prevents exposing workflows through inbound webhooks."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Tools"
          }), _jsx(_components.td, {
            children: "MCP Tools"
          }), _jsx(_components.td, {
            children: "Prevents agents from calling MCP tools."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Tools"
          }), _jsx(_components.td, {
            children: "Custom Tools"
          }), _jsx(_components.td, {
            children: "Prevents agents from calling custom tools."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Tools"
          }), _jsx(_components.td, {
            children: "Skills"
          }), _jsx(_components.td, {
            children: "Prevents agents from loading skills."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Tools"
          }), _jsx(_components.td, {
            children: "Tool Auto-Approval"
          }), _jsx(_components.td, {
            children: "Prevents storing an always-allow preference for tool calls."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Tools"
          }), _jsx(_components.td, {
            children: "Computer Use"
          }), _jsx(_components.td, {
            children: "Prevents Chat from operating apps on a member's Mac, even when the device allows it."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Logs"
          }), _jsx(_components.td, {
            children: "Trace Spans"
          }), _jsx(_components.td, {
            children: "Withholds per-block spans from log reads and API responses."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Logs"
          }), _jsx(_components.td, {
            children: "Log Export"
          }), _jsx(_components.td, {
            children: "Prevents CSV execution-log downloads."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Logs"
          }), _jsx(_components.td, {
            children: "Execution Cost"
          }), _jsx(_components.td, {
            children: "Omits cost and token spend from governed logs and member exports. Organization-admin data drains are not projected this way."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Collaboration"
          }), _jsx(_components.td, {
            children: "Invitations"
          }), _jsx(_components.td, {
            children: "Prevents workspace or organization invitations in the applicable scope."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Collaboration"
          }), _jsx(_components.td, {
            children: "Workspace Creation"
          }), _jsx(_components.td, {
            children: "Prevents creating workspaces."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Collaboration"
          }), _jsx(_components.td, {
            children: "Member Directory"
          }), _jsx(_components.td, {
            children: "Withholds other members' names and emails; organization owners and admins retain roster access."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Credentials & Access"
          }), _jsx(_components.td, {
            children: "Integrations"
          }), _jsx(_components.td, {
            children: "Prevents viewing, adding, or removing integration connections."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Credentials & Access"
          }), _jsx(_components.td, {
            children: "Secrets"
          }), _jsx(_components.td, {
            children: "Prevents reading, adding, or changing workspace environment variables."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Credentials & Access"
          }), _jsx(_components.td, {
            children: "API Keys"
          }), _jsx(_components.td, {
            children: "Prevents listing, creating, or revoking workspace API keys."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Credentials & Access"
          }), _jsx(_components.td, {
            children: "Personal API Keys"
          }), _jsx(_components.td, {
            children: "Prevents using personal API keys against the workspace."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Credentials & Access"
          }), _jsx(_components.td, {
            children: "Personal Credentials"
          }), _jsx(_components.td, {
            children: "Prevents connecting personal credentials, leaving workspace-shared credentials available."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Credentials & Access"
          }), _jsx(_components.td, {
            children: "CLI Access"
          }), _jsx(_components.td, {
            children: "Prevents CLI login approval and use of CLI OAuth tokens for the public API. API keys retain their separate policies."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Credentials & Access"
          }), _jsx(_components.td, {
            children: "OAuth App Access"
          }), _jsx(_components.td, {
            children: "Prevents OAuth apps from accessing governed workspaces."
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Additional lists narrow selected capabilities:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Knowledge Base"
        }), " has a connector allowlist. Leave it unrestricted to allow all connectors, or select permitted sources."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Public Sharing"
        }), " has an auth-mode allowlist: Anyone with link, Password, Email, and SSO."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Chat Deployment"
        }), " has an auth-mode allowlist: Public, Password, Email, and SSO."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Project Issues"
        }), " restricts issue access for the checked projects. Governed teammates must have workspace access to every active environment in a selected project."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Restricting ", _jsx(_components.strong, {
        children: "Tool Auto-Approval"
      }), " prevents remembering approval for future calls. It does not undo approval of the current call or force confirmation for tools that do not require it. Future calls that require confirmation prompt again."]
    }), "\n", _jsx(_components.h4, {
      id: "organization-level-permissions",
      children: "Organization-level permissions"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Workspace Creation"
      }), " and ", _jsx(_components.strong, {
        children: "Member Directory"
      }), " read only the organization default, because those actions have no workspace scope. Other groups show them as inactive with an ", _jsx(_components.strong, {
        children: "Organization"
      }), " tag, and ", _jsx(_components.strong, {
        children: "Set shown to…"
      }), " skips them. A newly created workspace uses the organization default until you add it to a workspace group."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Integrations"
      }), ", ", _jsx(_components.strong, {
        children: "API Keys"
      }), ", ", _jsx(_components.strong, {
        children: "Invitations"
      }), ", ", _jsx(_components.strong, {
        children: "Personal API Keys"
      }), ", ", _jsx(_components.strong, {
        children: "CLI Access"
      }), ", and ", _jsx(_components.strong, {
        children: "OAuth App Access"
      }), " use the selected workspace group for workspace operations. Account-level operations use the organization default: minting a personal key, sending organization invitations, approving CLI login, authorizing or refreshing OAuth, and account-level billing or audit reads."]
    }), "\n", _jsx(_components.h2, {
      id: "how-enforcement-applies",
      children: "How enforcement applies"
    }), "\n", _jsx(_components.p, {
      children: "A human's governing group applies to session, personal API-key, OAuth, and delegated operations. Workflow restrictions are checked during execution, including deployments invoked by API, schedule, or webhook, using the operation's authorized identity. They do not replace workspace roles, credential access, or OAuth scopes."
    }), "\n", _jsxs(_components.p, {
      children: ["A ", _jsx(_components.strong, {
        children: "workspace API key"
      }), " acts as the workspace. It has workspace-role and operation policies but no human user's permission group; Sim does not apply the key creator's group as a substitute. A human's permission to create or manage that key is still governed."]
    }), "\n", _jsx(_components.p, {
      children: "Chat filters restricted blocks from its available block catalog. Generated steps can still reference a restricted MCP tool, custom tool, or skill; execution rejects the restricted operation when reached. After changing a group, verify both the person's available UI and a representative authorized run. For an existing workflow that fails, remove the restricted item or change the governing policy."
    }), "\n", _jsx(_components.h2, {
      id: "access-requests",
      children: "Access requests"
    }), "\n", _jsxs(_components.p, {
      children: ["Members can request items marked ", _jsx(_components.strong, {
        children: "Can request"
      }), " from a locked feature or ", _jsx(_components.strong, {
        children: "Settings → Requests → Browse access"
      }), ". Administrators review the request and its impact before approving. Approval updates the governing permission group, so it affects everyone governed by that group; it is not a personal exception."]
    }), "\n", _jsxs(_components.p, {
      children: ["An organization administrator can pause requests in ", _jsx(_components.strong, {
        children: "Settings → Requests → Review requests"
      }), ". Requestable features remain discoverable, but new requests and approvals are disabled. The group's saved choices, request history, and cancellation remain available. Changing an item to ", _jsx(_components.strong, {
        children: "Unavailable"
      }), " also prevents approval of an older pending request for that item or a dependent child. Administrators can still decline those requests."]
    }), "\n", _jsxs(_components.p, {
      children: ["The API keeps the existing access fields. The optional ", _jsx(_components.code, {
        children: "deniedAccessRequests"
      }), " list stores canonical target keys such as ", _jsx(_components.code, {
        children: "integration:salesforce"
      }), " and ", _jsx(_components.code, {
        children: "feature:hideTablesTab"
      }), ". An absent or empty list preserves the previous request behavior. Partial configuration updates retain unspecified choices. Request approval never changes this list. Member credit-limit requests remain separate from permission-group access settings."]
    }), "\n", _jsx(_components.h2, {
      id: "self-hosted-setup",
      children: "Self-hosted setup"
    }), "\n", _jsx(_components.p, {
      children: "On billing-disabled deployments, enable permission groups through the enterprise feature configuration or explicitly set:"
    }), "\n", _jsx(_Fragment, {
      children: _jsx(_components.pre, {
        className: "shiki shiki-themes sim-light sim-dark",
        style: {
          "--shiki-light": "#1a1a1a",
          "--shiki-dark": "var(--docs-text)",
          "--shiki-light-bg": "#f3f3f3",
          "--shiki-dark-bg": "var(--docs-surface)"
        },
        children: _jsxs(_components.code, {
          children: [_jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "ACCESS_CONTROL_ENABLED"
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
              children: "NEXT_PUBLIC_ACCESS_CONTROL_ENABLED"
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
      children: ["The enterprise master configuration can enable the feature; an explicit feature value takes precedence. Billing-enabled self-hosted deployments still require Enterprise. See ", _jsx(_components.a, {
        href: "/platform/enterprise/self-hosted",
        children: "self-hosted enterprise setup"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "ALLOWED_INTEGRATIONS"
      }), " adds an instance-wide block allowlist. A block must satisfy both that list and the applicable group policy; ", _jsx(_components.code, {
        children: "start_trigger"
      }), " remains available."]
    }), "\n", _jsx(_Fragment, {
      children: _jsx(_components.pre, {
        className: "shiki shiki-themes sim-light sim-dark",
        style: {
          "--shiki-light": "#1a1a1a",
          "--shiki-dark": "var(--docs-text)",
          "--shiki-light-bg": "#f3f3f3",
          "--shiki-dark-bg": "var(--docs-surface)"
        },
        children: _jsx(_components.code, {
          children: _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "ALLOWED_INTEGRATIONS"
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
              children: "slack,gmail,agent,function,condition"
            })]
          })
        })
      })
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/workspaces",
          children: "Workspace permissions"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/scim",
          children: "SCIM provisioning"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/audit-logs",
          children: "Audit logs"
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
