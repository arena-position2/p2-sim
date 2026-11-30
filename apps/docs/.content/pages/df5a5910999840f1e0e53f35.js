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
      children: [_jsx(_components.strong, {
        children: "Credential Groups"
      }), " collects people's account connections in one organization pool. Organization administrators configure providers, request connections, and choose which integrations each workspace may use. Workflows find an account by invitation email through the ", _jsx(_components.a, {
        href: "/workflows/blocks/credential",
        children: "Credential block"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "An organization has at most one pool. Its workspace access starts empty."
    }), "\n", _jsx(_components.h2, {
      id: "availability-and-access",
      children: "Availability and access"
    }), "\n", _jsxs(_components.p, {
      children: ["Sim Cloud requires an active Enterprise plan. On self-hosted deployments, enable ", _jsx(_components.code, {
        children: "CREDENTIAL_GROUPS=true"
      }), ", or ", _jsx(_components.code, {
        children: "ENTERPRISE_ENABLED=true"
      }), " for the enterprise suite. Personal workspaces cannot use an organization pool."]
    }), "\n", _jsxs(_components.p, {
      children: ["Organization owners and admins manage ", _jsx(_components.strong, {
        children: "Settings → Credential Groups"
      }), ", subject to permission settings. Workspace Admin access alone does not allow changing the pool or its grants."]
    }), "\n", _jsxs(_components.p, {
      children: ["Credential Groups is available independently of Search. Search administrators configure ", _jsx(_components.strong, {
        children: "Settings → Sources"
      }), "; members connect personal Search accounts under ", _jsx(_components.strong, {
        children: "Integrations"
      }), ". Adding a provider to Credential Groups does not create a Search source or start indexing. Managed MCP connections support live tool calls."]
    }), "\n", _jsx(_components.h2, {
      id: "set-up-the-pool",
      children: "Set up the pool"
    }), "\n", _jsxs(_components.p, {
      children: ["Open the organization's ", _jsx(_components.strong, {
        children: "Settings → Credential Groups"
      }), ". If no pool exists, select ", _jsx(_components.strong, {
        children: "Set up Credential Groups"
      }), "."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Tab"
          }), _jsx(_components.th, {
            children: "Purpose"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Integrations"
            })
          }), _jsx(_components.td, {
            children: "Add providers and manage their shared configuration"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "People"
            })
          }), _jsx(_components.td, {
            children: "Request connections, inspect accounts, resend invitations, and revoke access"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Access"
            })
          }), _jsx(_components.td, {
            children: "Grant a workspace all or selected integrations"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "1-add-integrations",
      children: "1. Add integrations"
    }), "\n", _jsxs(_components.p, {
      children: ["In ", _jsx(_components.strong, {
        children: "Integrations"
      }), ", select ", _jsx(_components.strong, {
        children: "Add integration"
      }), ", search the catalog, and complete any required setup. Use ", _jsx(_components.strong, {
        children: "Configure"
      }), " to change an added provider's settings or ", _jsx(_components.strong, {
        children: "Remove"
      }), " in its menu to remove it."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Provider"
          }), _jsx(_components.th, {
            children: "Required organization setup"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "OAuth providers such as Gmail or Google Drive"
          }), _jsx(_components.td, {
            children: "Add the provider; each invited person authorizes their account"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Slack"
          }), _jsx(_components.td, {
            children: "Supply the Slack App ID, Slack workspace ID, OAuth client ID, and client secret, then verify the app; the organization uses one app and Slack workspace"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Fireflies and Granola"
          }), _jsx(_components.td, {
            children: "Add the provider; Sim supplies the MCP endpoint and handles OAuth client registration"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "HubSpot member access"
          }), _jsxs(_components.td, {
            children: ["The deployment must supply a registered HubSpot MCP OAuth app; people authorize CRM read access; see ", _jsx(_components.a, {
              href: "/search/hubspot",
              children: "HubSpot Search"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Databricks"
          }), _jsx(_components.td, {
            children: "Enter a name, the tenant's HTTPS MCP URL, a registered OAuth client ID, and a client secret if that client requires one"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Existing workspace Slack bots and their triggers remain separate from the organization's personal Slack connections."
    }), "\n", _jsxs(_components.p, {
      children: ["For Databricks, use an official endpoint such as ", _jsx(_components.code, {
        children: "https://your-workspace.cloud.databricks.com/api/2.0/mcp/sql"
      }), " and the OAuth client registered for the deployment. ", _jsx(_components.strong, {
        children: "Add"
      }), " validates and saves the configuration before the provider appears; cancelling adds nothing. Leaving the client secret blank while editing preserves it. Changing the endpoint or OAuth client requires people to reconnect."]
    }), "\n", _jsx(_components.h3, {
      id: "2-request-connections",
      children: "2. Request connections"
    }), "\n", _jsx(_components.p, {
      children: "Configure the providers before inviting people. A Search source does not replace required OAuth or managed MCP setup."
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "People"
        }), " and select ", _jsx(_components.strong, {
          children: "Request connections"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Enter email addresses and select ", _jsx(_components.strong, {
          children: "Send requests"
        }), "."]
      }), "\n", _jsx(_components.li, {
        children: "Each invitee opens the invitation, signs in with its verified Sim email, and authorizes the providers they want to contribute."
      }), "\n", _jsxs(_components.li, {
        children: ["They select ", _jsx(_components.strong, {
          children: "Submit"
        }), " to finish the form."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Invitees can contribute accounts without joining your organization. The invitation gives access to the connection form, not to your workspaces or workflows."
    }), "\n", _jsxs(_components.p, {
      children: ["Use the invitation email for workflow lookups. For example, inviting ", _jsx(_components.code, {
        children: "alex@example.com"
      }), " lets ", _jsx(_components.strong, {
        children: "Find Organization Account"
      }), " look up Alex's active Gmail contribution with that email and ", _jsx(_components.strong, {
        children: "Gmail"
      }), "."]
    }), "\n", _jsx(_components.h4, {
      id: "how-the-email-is-associated-with-a-sim-user",
      children: "How the email is associated with a Sim user"
    }), "\n", _jsx(_components.p, {
      children: "On first use, the invitation email must match the signed-in user's verified Sim email. Sim binds the invitation to that user account. Opening the link as another person cannot take it over, and a later email change does not transfer it to another Sim user. The invitation email remains the workflow lookup key."
    }), "\n", _jsx(_components.p, {
      children: "The verified Sim user who starts authorization must complete it. The provider account may have a different email; its contribution belongs to the bound Sim user. Managed MCP connections use that person's authorization too. Search separately checks current provider identity and source-specific access requirements."
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.strong, {
        children: "Resend"
      }), " in a person's menu when they need the invitation again. ", _jsx(_components.strong, {
        children: "Revoke"
      }), " stops the organization from using their contributions. They cannot undo an administrator's revocation by reconnecting themselves."]
    }), "\n", _jsx(_components.h3, {
      id: "3-grant-workspace-access",
      children: "3. Grant workspace access"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Access"
        }), " and select ", _jsx(_components.strong, {
          children: "Add workspace"
        }), "."]
      }), "\n", _jsx(_components.li, {
        children: "Choose one workspace in this organization."
      }), "\n", _jsxs(_components.li, {
        children: ["Under ", _jsx(_components.strong, {
          children: "Integrations"
        }), ", choose specific integration types or ", _jsx(_components.strong, {
          children: "All integrations"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Select ", _jsx(_components.strong, {
          children: "Add workspace"
        }), " to save the grant."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["A selected grant requires at least one integration. ", _jsx(_components.strong, {
        children: "All integrations"
      }), " also includes integrations added to the pool later. Use ", _jsx(_components.strong, {
        children: "Edit access"
      }), " to change the selection, ", _jsx(_components.strong, {
        children: "Save access"
      }), " to save it, or ", _jsx(_components.strong, {
        children: "Remove access"
      }), " to withdraw the grant."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Every normally authorized workflow in the workspace can use active accounts for its allowed integration types, including scheduled, webhook, and public deployments. There is no separate workflow allowlist or restriction to the running person's own contributions. Choose ", _jsx(_components.strong, {
          children: "All integrations"
        }), " only when this exposure is intended."]
      })
    }), "\n", _jsx(_components.p, {
      children: "For example, allowing Gmail in the Support workspace lets its authorized workflows use Alex's Gmail contribution even when someone else runs them. The grant does not give anyone permission to edit or run a workflow they could not otherwise access."
    }), "\n", _jsx(_components.p, {
      children: "Changes apply to subsequent calls. Removing access cannot recall a provider request already in flight or erase data already received. Standalone Chat continues to use each person's own connections; the workspace grant does not give Chat other people's accounts."
    }), "\n", _jsx(_components.h2, {
      id: "use-account-references-in-workflows",
      children: "Use account references in workflows"
    }), "\n", _jsx(_components.p, {
      children: "In an eligible workspace, use the Credential block's organization operations:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Operation"
          }), _jsx(_components.th, {
            children: "Result"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Find Organization Account"
            })
          }), _jsx(_components.td, {
            children: "One OAuth account matching the invitation email and provider"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "List Organization Accounts"
            })
          }), _jsx(_components.td, {
            children: "A page of OAuth accounts, optionally filtered by email and providers"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Find Organization MCP Connection"
            })
          }), _jsx(_components.td, {
            children: "One managed MCP connection matching the invitation email and MCP provider"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "List Organization MCP Connections"
            })
          }), _jsx(_components.td, {
            children: "A page of managed MCP connections, optionally filtered by email and provider"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "The workflow's workspace determines the organization. You do not enter a credential group or organization ID."
    }), "\n", _jsxs(_components.p, {
      children: ["Outputs contain account references, not tokens. Use an OAuth ", _jsx(_components.code, {
        children: "credentialId"
      }), " in a compatible integration block's credential field. For managed MCP, ", _jsx(_components.code, {
        children: "credentialId"
      }), " selects the person's connection. ", _jsx(_components.code, {
        children: "mcpServerId"
      }), " identifies shared configuration and cannot select that person's authorization by itself."]
    }), "\n", _jsxs(_components.p, {
      children: ["See the ", _jsx(_components.a, {
        href: "/workflows/blocks/credential#organization-accounts",
        children: "Credential block reference"
      }), " for inputs, outputs, pagination, and connection-event triggers."]
    }), "\n", _jsx(_components.h2, {
      id: "reconnect-or-stop-sharing",
      children: "Reconnect or stop sharing"
    }), "\n", _jsxs(_components.p, {
      children: ["Contributors can open ", _jsx(_components.strong, {
        children: "Settings → Account → Connected accounts"
      }), " to inspect their contributions, including contributions to organizations they have not joined. ", _jsx(_components.strong, {
        children: "Reconnect"
      }), " starts authorization again. ", _jsx(_components.strong, {
        children: "Disconnect"
      }), " stops subsequent organization use of that account."]
    }), "\n", _jsx(_components.p, {
      children: "Administrative controls have different scopes:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Action"
          }), _jsx(_components.th, {
            children: "Effect"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Remove an integration"
          }), _jsx(_components.td, {
            children: "Stops use of that provider's contributions in the pool"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Revoke a person"
          }), _jsx(_components.td, {
            children: "Stops use of all their contributions to the organization"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Change a workspace grant"
          }), _jsx(_components.td, {
            children: "Limits it to the selected integration types"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Remove a workspace grant"
          }), _jsx(_components.td, {
            children: "Stops its workflows from using the pool"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "limits-and-troubleshooting",
      children: "Limits and troubleshooting"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Pool and grant limits:"
        }), " one pool per organization and up to 1,000 workspace grants. Grants select integration types, not individual people's accounts. There is no separate per-workflow allowlist."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Databricks:"
        }), " one tenant configuration per pool; multiple endpoints cannot be added as separate Databricks providers."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Missing organization operations:"
        }), " check organization availability, the workspace grant, and its selected integration types."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Rejected sign-in:"
        }), " use the verified Sim account matching the invitation email. The provider account can have a different email."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Failed Find operation:"
        }), " it requires exactly one active match. Check email, provider, connection status, and allowed integration type. Zero or multiple matches cause an error; Sim does not choose an arbitrary account."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Incomplete list:"
        }), " list operations return up to 100 connections per page. Follow ", _jsx(_components.code, {
          children: "nextCursor"
        }), " while ", _jsx(_components.code, {
          children: "hasMore"
        }), " is true."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Migration-review error:"
        }), " an operator must review existing pool policies and Search dependencies before enabling workflow sharing. Setting the feature flag does not migrate old grants; affected people may need to reconnect."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Legacy Credential Group block:"
        }), " replace it with the appropriate Credential operation or trigger, update output references, and redeploy."]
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
