import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {BlockPreview, WorkflowPreview, CREDENTIAL_SHARE_WORKFLOW, CREDENTIAL_ROUTE_WORKFLOW} from '@/components/workflow-preview';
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
      children: ["The ", _jsx(_components.strong, {
        children: "Credential block"
      }), " returns account references without exposing tokens. Select workspace OAuth credentials, or discover organization OAuth contributions and managed Model Context Protocol (MCP) connections shared with the workspace."]
    }), "\n", _jsx(BlockPreview, {
      type: "credential"
    }), "\n", _jsx(_components.h2, {
      id: "reuse-a-credential",
      children: "Reuse a credential"
    }), "\n", _jsx(WorkflowPreview, {
      workflow: CREDENTIAL_SHARE_WORKFLOW
    }), "\n", _jsxs(_components.p, {
      children: ["Select a Slack credential once. In each downstream Slack block, switch its credential field to advanced mode and enter ", _jsx(_components.code, {
        children: "<credential.credentialId>"
      }), ". Changing the selection updates those bindings in one place."]
    }), "\n", _jsx(Callout, {
      type: "info",
      children: _jsx(_components.p, {
        children: "A credential ID is a reference, not a token. The downstream block resolves and authorizes the credential when it runs. It still needs a compatible service and the required scopes; the same Google email address does not make one Gmail OAuth credential usable for Drive or Calendar."
      })
    }), "\n", _jsx(_components.h2, {
      id: "operations",
      children: "Operations"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Operation"
          }), _jsx(_components.th, {
            children: "Behavior"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Select Credential"
            })
          }), _jsx(_components.td, {
            children: "Return one workspace OAuth credential reference."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "List Credentials"
            })
          }), _jsx(_components.td, {
            children: "Return workspace OAuth credential references, optionally filtered by providers."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Find Organization Account"
            })
          }), _jsx(_components.td, {
            children: "Find exactly one active OAuth contribution by invitation email and provider."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "List Organization Accounts"
            })
          }), _jsx(_components.td, {
            children: "Page through active OAuth contributions, optionally filtered by email and providers."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Find Organization MCP Connection"
            })
          }), _jsx(_components.td, {
            children: "Find exactly one active managed MCP connection by invitation email and MCP provider."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "List Organization MCP Connections"
            })
          }), _jsx(_components.td, {
            children: "Page through active managed MCP connections, optionally filtered by email and provider."
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "These operations do not select secrets or service accounts. Function can read a returned ID string, but does not automatically resolve it to a token."
    }), "\n", _jsx(_components.h2, {
      id: "configuration",
      children: "Configuration"
    }), "\n", _jsx(_components.h3, {
      id: "workspace-credentials",
      children: "Workspace credentials"
    }), "\n", _jsxs(_components.p, {
      children: ["For ", _jsx(_components.strong, {
        children: "Select Credential"
      }), ", choose ", _jsx(_components.strong, {
        children: "Credential"
      }), " from the workspace's connected OAuth accounts. Advanced mode accepts a ", _jsx(_components.strong, {
        children: "Credential ID"
      }), " copied from Credentials settings or resolved from an earlier output."]
    }), "\n", _jsxs(_components.p, {
      children: ["For ", _jsx(_components.strong, {
        children: "List Credentials"
      }), ", optionally select one or more ", _jsx(_components.strong, {
        children: "Provider"
      }), " values. The picker shows providers with connected credentials; leave it empty for all workspace OAuth credentials."]
    }), "\n", _jsx(_components.h3, {
      id: "organization-accounts",
      children: "Organization accounts"
    }), "\n", _jsxs(_components.p, {
      children: ["An organization owner or admin must enable ", _jsx(_components.a, {
        href: "/platform/connected-accounts",
        children: "connected accounts"
      }), " and allow the workflow's workspace. Personal workspaces cannot use an organization pool. The block uses the organization owning the workspace; there is no organization or credential-group selector."]
    }), "\n", _jsx(_components.p, {
      children: "Authorized workflows in an allowed workspace can discover active contributions for its allowed integrations. Results are not limited to the acting person's own accounts, and there is no separate per-workflow discovery grant. Workspace/integration access is checked on each page; normal workflow permissions still apply."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Operation"
          }), _jsx(_components.th, {
            children: "Required"
          }), _jsx(_components.th, {
            children: "Optional"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Find Organization Account"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Email"
            }), ", ", _jsx(_components.strong, {
              children: "Provider"
            })]
          }), _jsx(_components.td, {
            children: "—"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "List Organization Accounts"
          }), _jsx(_components.td, {
            children: "—"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Email"
            }), ", ", _jsx(_components.strong, {
              children: "Providers"
            }), ", ", _jsx(_components.strong, {
              children: "Limit"
            }), ", ", _jsx(_components.strong, {
              children: "Cursor"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Find Organization MCP Connection"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Email"
            }), ", ", _jsx(_components.strong, {
              children: "MCP provider"
            })]
          }), _jsx(_components.td, {
            children: "—"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "List Organization MCP Connections"
          }), _jsx(_components.td, {
            children: "—"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Email"
            }), ", ", _jsx(_components.strong, {
              children: "MCP provider"
            }), ", ", _jsx(_components.strong, {
              children: "Limit"
            }), ", ", _jsx(_components.strong, {
              children: "Cursor"
            })]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Email"
      }), " means the invitation address associated with the person's verified Sim account. It can differ from the OAuth provider's account email. See ", _jsx(_components.a, {
        href: "/platform/connected-accounts#how-the-email-is-associated-with-a-sim-user",
        children: "email association"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["List ", _jsx(_components.strong, {
        children: "Limit"
      }), " defaults to 100 and accepts 1–100. ", _jsx(_components.strong, {
        children: "Cursor"
      }), " accepts the previous page's ", _jsx(_components.code, {
        children: "nextCursor"
      }), " with the same filters. The block does not fetch all pages automatically."]
    }), "\n", _jsx(_components.p, {
      children: "Find fails unless exactly one active connection matches. List returns empty results when none match. Disconnected accounts, revoked invitations, and accounts needing reconnection are excluded; multiple accounts contributed by one person stay separate."
    }), "\n", _jsx(_components.h2, {
      id: "outputs",
      children: "Outputs"
    }), "\n", _jsx(_components.h3, {
      id: "workspace-oauth",
      children: "Workspace OAuth"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Operation"
          }), _jsx(_components.th, {
            children: "Outputs"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Select Credential"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "credentialId"
            }), ", ", _jsx(_components.code, {
              children: "displayName"
            }), ", ", _jsx(_components.code, {
              children: "providerId"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "List Credentials"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "credentials"
            }), ": array of those objects; ", _jsx(_components.code, {
              children: "count"
            }), ": number returned"]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Pass ", _jsx(_components.code, {
        children: "<credential.credentialId>"
      }), " to compatible credential fields. A deleted credential causes Select to fail; List omits it. Update the selection before rerunning."]
    }), "\n", _jsx(_components.h3, {
      id: "organization-oauth",
      children: "Organization OAuth"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Find Organization Account"
      }), " returns ", _jsx(_components.code, {
        children: "credentialId"
      }), ", ", _jsx(_components.code, {
        children: "displayName"
      }), ", ", _jsx(_components.code, {
        children: "providerId"
      }), ", and invitation ", _jsx(_components.code, {
        children: "email"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "List Organization Accounts"
      }), " returns ", _jsx(_components.code, {
        children: "credentials"
      }), " with those fields plus ", _jsx(_components.code, {
        children: "accountEmail"
      }), " verified by the OAuth provider. It also returns:"]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Output"
          }), _jsx(_components.th, {
            children: "Meaning"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "emails"
            })
          }), _jsx(_components.td, {
            children: "Provider account addresses on this page, in credential order; duplicates are preserved"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "count"
            })
          }), _jsx(_components.td, {
            children: "Accounts on this page"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "hasMore"
            })
          }), _jsx(_components.td, {
            children: "Whether another page is available"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "nextCursor"
            })
          }), _jsxs(_components.td, {
            children: ["Cursor for the next page, or ", _jsx(_components.code, {
              children: "null"
            }), " on the last page"]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["For example, name the block ", _jsx(_components.strong, {
        children: "Account"
      }), ", choose Find Organization Account, set Email to ", _jsx(_components.code, {
        children: "alex@example.com"
      }), ", and select Gmail. Use ", _jsx(_components.code, {
        children: "<account.credentialId>"
      }), " in a Gmail block to act with that contribution."]
    }), "\n", _jsx(_components.h3, {
      id: "managed-mcp",
      children: "Managed MCP"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Field"
          }), _jsx(_components.th, {
            children: "Meaning"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "credentialId"
            })
          }), _jsx(_components.td, {
            children: "Person's managed MCP connection ID"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "email"
            })
          }), _jsx(_components.td, {
            children: "Invitation email"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "displayName"
            })
          }), _jsx(_components.td, {
            children: "Connection display name"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "mcpServerId"
            })
          }), _jsx(_components.td, {
            children: "Shared MCP configuration ID"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "mcpServerName"
            })
          }), _jsx(_components.td, {
            children: "Configured server name"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "toolNames"
            })
          }), _jsx(_components.td, {
            children: "Tools available through that connection"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Find returns one object. List returns objects in ", _jsx(_components.code, {
        children: "mcpConnections"
      }), " plus ", _jsx(_components.code, {
        children: "count"
      }), ", ", _jsx(_components.code, {
        children: "hasMore"
      }), ", and ", _jsx(_components.code, {
        children: "nextCursor"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.code, {
        children: "credentialId"
      }), " to select the person's connection in an MCP Tool block. ", _jsx(_components.code, {
        children: "mcpServerId"
      }), " identifies shared configuration, not the person's authorization. No OAuth token or client secret is returned."]
    }), "\n", _jsx(_components.h2, {
      id: "list-accounts-and-process-each-one",
      children: "List accounts and process each one"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Name the Credential block ", _jsx(_components.strong, {
          children: "Accounts"
        }), ". Select ", _jsx(_components.strong, {
          children: "List Credentials"
        }), " and filter ", _jsx(_components.strong, {
          children: "Provider"
        }), " to Gmail, or use ", _jsx(_components.strong, {
          children: "List Organization Accounts"
        }), " and filter ", _jsx(_components.strong, {
          children: "Providers"
        }), " to Gmail."]
      }), "\n", _jsxs(_components.li, {
        children: ["Pass ", _jsx(_components.code, {
          children: "<accounts.credentials>"
        }), " into a For Each loop."]
      }), "\n", _jsxs(_components.li, {
        children: ["Inside the loop, set the Gmail credential to ", _jsx(_components.code, {
          children: "<loop.currentItem.credentialId>"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["For organization lists, repeat with ", _jsx(_components.code, {
          children: "nextCursor"
        }), " while ", _jsx(_components.code, {
          children: "hasMore"
        }), " is true, preserving filters."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Leave organization Email blank to discover accounts without knowing invitation addresses. Listing does not select a downstream account automatically."
    }), "\n", _jsx(_components.h2, {
      id: "choose-an-account-by-a-rule",
      children: "Choose an account by a rule"
    }), "\n", _jsx(WorkflowPreview, {
      workflow: CREDENTIAL_ROUTE_WORKFLOW
    }), "\n", _jsxs(_components.p, {
      children: ["A Condition reads ", _jsx(_components.code, {
        children: "<variable.env>"
      }), " and selects a production or staging Slack credential. Each chosen branch passes its credential reference to a compatible Slack action."]
    }), "\n", _jsx(_components.h2, {
      id: "connection-event-triggers",
      children: "Connection-event triggers"
    }), "\n", _jsxs(_components.p, {
      children: ["Switch the block to trigger mode, select an ", _jsx(_components.strong, {
        children: "Event"
      }), ", and deploy in an allowed workspace:"]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Event"
          }), _jsx(_components.th, {
            children: "Trigger"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Credential Added"
          }), _jsx(_components.td, {
            children: "New account contribution"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Credential Reconnected"
          }), _jsx(_components.td, {
            children: "Existing contribution reconnected"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Account Connections Submitted"
          }), _jsx(_components.td, {
            children: "Connection form submitted"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Events include ", _jsx(_components.code, {
        children: "event"
      }), ", ", _jsx(_components.code, {
        children: "timestamp"
      }), ", ", _jsx(_components.code, {
        children: "email"
      }), ", ", _jsx(_components.code, {
        children: "enrollmentId"
      }), ", ", _jsx(_components.code, {
        children: "enrollmentStatus"
      }), ", ", _jsx(_components.code, {
        children: "credentialGroupId"
      }), ", and ", _jsx(_components.code, {
        children: "credentialGroupName"
      }), ". Added/reconnected events also include account details such as ", _jsx(_components.code, {
        children: "credentialId"
      }), ", ", _jsx(_components.code, {
        children: "provider"
      }), ", and ", _jsx(_components.code, {
        children: "displayName"
      }), "; ", _jsx(_components.code, {
        children: "mcpServerId"
      }), " identifies shared MCP configuration and is null for OAuth accounts."]
    }), "\n", _jsx(_components.p, {
      children: "Every deployed workflow selecting that event in an allowed workspace can receive it. Removing workspace access stops later delivery. Replace legacy Credential Group blocks with Credential; they are not automatically converted."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/connected-accounts",
          children: "Connected accounts"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/credentials",
          children: "Credentials"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/loop",
          children: "Loop"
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
