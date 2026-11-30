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
    children: [_jsxs(_components.p, {
      children: ["MCP, the ", _jsx(_components.a, {
        href: "https://modelcontextprotocol.io/docs/getting-started/intro",
        children: "Model Context Protocol"
      }), ", connects AI applications to external tools. Register a remote server in your workspace, authorize its connection, and give its operations to an ", _jsx(_components.strong, {
        children: "Agent"
      }), " block or run them through an ", _jsx(_components.strong, {
        children: "MCP"
      }), " block."]
    }), "\n", _jsxs(_components.p, {
      children: ["Registrations are workspace-scoped. Add a separate registration in each workspace that needs the server. To connect an external app to Sim itself, use the ", _jsx(_components.a, {
        href: "/mcp/overview",
        children: "Sim MCP server"
      }), ", ", _jsx(_components.a, {
        href: "/workflows/deployment/mcp",
        children: "workflow deployment MCP"
      }), ", or ", _jsx(_components.a, {
        href: "/search/mcp",
        children: "Search MCP"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "add-a-server",
      children: "Add a server"
    }), "\n", _jsxs(_components.p, {
      children: ["You need ", _jsx(_components.strong, {
        children: "Write"
      }), " or ", _jsx(_components.strong, {
        children: "Admin"
      }), " access. Sim supports remote ", _jsx(_components.strong, {
        children: "Streamable HTTP"
      }), " servers; a local stdio command is not a supported registration."]
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Settings → MCP tools"
        }), " and select ", _jsx(_components.strong, {
          children: "Add server"
        }), ". You can also select ", _jsx(_components.strong, {
          children: "Add MCP Server"
        }), " in an Agent's ", _jsx(_components.strong, {
          children: "Tools"
        }), " menu."]
      }), "\n", _jsxs(_components.li, {
        children: ["Enter the ", _jsx(_components.strong, {
          children: "Server Name"
        }), " and ", _jsx(_components.strong, {
          children: "Server URL"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Add authentication ", _jsx(_components.strong, {
          children: "Headers"
        }), " if the provider requires them. Use saved secret references for sensitive values."]
      }), "\n", _jsxs(_components.li, {
        children: ["If the provider requires an OAuth client that cannot be registered automatically, open ", _jsx(_components.strong, {
          children: "Advanced settings"
        }), " and enter its ", _jsx(_components.strong, {
          children: "Client ID"
        }), " and ", _jsx(_components.strong, {
          children: "Client Secret"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Select ", _jsx(_components.strong, {
          children: "Add server"
        }), ". Sim tests the connection before saving."]
      }), "\n", _jsxs(_components.li, {
        children: ["For OAuth authentication, select ", _jsx(_components.strong, {
          children: "Authorize"
        }), " on the saved server and complete browser sign-in."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Open the server detail to inspect ", _jsx(_components.strong, {
        children: "Tools"
      }), ", including parameter names, types, and required flags. A successful connection can expose no tools. When editing a registration, use ", _jsx(_components.strong, {
        children: "Test connection"
      }), " to check connectivity."]
    }), "\n", _jsxs(_components.p, {
      children: ["The registration uses ", _jsx(_components.code, {
        children: "streamable-http"
      }), " and defaults to a 30,000 ms connection timeout. These are configuration values rather than selectable controls in the form. Each connection attempt is capped at 60,000 ms. OAuth requires HTTPS outside loopback development."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Edit JSON"
      }), " accepts a remote configuration with a named ", _jsx(_components.code, {
        children: "mcpServers"
      }), " entry containing ", _jsx(_components.code, {
        children: "url"
      }), " and optional ", _jsx(_components.code, {
        children: "headers"
      }), ", or a configuration containing ", _jsx(_components.code, {
        children: "url"
      }), " directly. If several entries are present, it reads the first. It does not import a desktop client's executable command configuration."]
    }), "\n", _jsx(_components.h3, {
      id: "secrets-in-urls-and-headers",
      children: "Secrets in URLs and headers"
    }), "\n", _jsxs(_components.p, {
      children: ["URLs and headers support ", _jsx(_components.code, {
        children: "{{VAR_NAME}}"
      }), " substitution from available saved secrets. Type ", _jsx(_components.code, {
        children: "{{"
      }), " in either field to open the secret picker:"]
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
          children: [_jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "URL: https://api.example.com/mcp"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "Authorization: Bearer {{MCP_API_TOKEN}}"
            })
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["When a secret is successfully substituted, Sim masks exact recognized values in stored MCP tool-call traces unless the secret's visibility setting exempts them. The real credentials are used for the provider request. See ", _jsx(_components.a, {
        href: "/platform/credentials#execution-log-protection",
        children: "Execution log protection"
      }), " for model projection, visibility exceptions, and encoded or transformed values."]
    }), "\n", _jsx(_components.h3, {
      id: "connection-identity",
      children: "Connection identity"
    }), "\n", _jsx(_components.p, {
      children: "Ordinary OAuth registrations use the acting user's OAuth connection. Unattended workflow runs use the run's trusted execution actor. Each member who needs an ordinary OAuth connection may need to authorize their own account."
    }), "\n", _jsxs(_components.p, {
      children: ["A managed connection uses the explicitly selected ", _jsx(_components.a, {
        href: "/platform/connected-accounts",
        children: "Credential Group connection"
      }), " and its access grants. Servers managed by Connected accounts are configured there."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["MCP calls use the authorized connection's headers or OAuth credential. Review its operations before giving them to an Agent, and restrict access where needed. Allowing a generic operation such as ", _jsx(_components.code, {
          children: "execute_sql"
        }), " does not restrict the SQL it can run."]
      })
    }), "\n", _jsx(_components.h2, {
      id: "add-tools-to-an-agent",
      children: "Add tools to an Agent"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open an ", _jsx(_components.strong, {
          children: "Agent"
        }), " block with a model that supports tools."]
      }), "\n", _jsxs(_components.li, {
        children: ["Under ", _jsx(_components.strong, {
          children: "Tools"
        }), ", select ", _jsx(_components.strong, {
          children: "Add tool..."
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["In ", _jsx(_components.strong, {
          children: "MCP Servers"
        }), ", open the configured server."]
      }), "\n", _jsxs(_components.li, {
        children: ["Select individual tools, or select ", _jsx(_components.strong, {
          children: "Configure operations access"
        }), " to attach the server with an access policy."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Individual tools expose their argument fields. The Agent chooses when to call the tools and supplies model-controlled inputs. Per-tool ", _jsx(_components.strong, {
        children: "Permission Mode"
      }), " and current workspace, credential, and organization authorization still apply."]
    }), "\n", _jsx(_components.h3, {
      id: "dynamic-server-attachment",
      children: "Dynamic server attachment"
    }), "\n", _jsxs(_components.p, {
      children: ["Select ", _jsx(_components.strong, {
        children: "MCP Server (Advanced)"
      }), " to supply a server or managed-connection ID directly, or reference an upstream value. The ", _jsx(_components.strong, {
        children: "Tool IDs"
      }), " field accepts literal exact operation names, such as ", _jsx(_components.code, {
        children: "search_docs"
      }), ", without a Sim server prefix. These fields use plain inputs rather than server or operation catalog pickers."]
    }), "\n", _jsxs(_components.p, {
      children: ["Operation names in ", _jsx(_components.strong, {
        children: "Tool IDs"
      }), " are configuration, not model arguments or upstream references. The policy applies to whichever authorized connection the server reference resolves to at runtime."]
    }), "\n", _jsx(_components.h3, {
      id: "operations-access",
      children: "Operations access"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Mode"
          }), _jsx(_components.th, {
            children: "Behavior"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Only selected"
            })
          }), _jsx(_components.td, {
            children: "Allows the selected exact operation names. An empty selection allows nothing; newly discovered names stay excluded."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "All except selected"
            })
          }), _jsx(_components.td, {
            children: "Denies the selected exact names. An empty selection allows everything otherwise permitted. Denied names remain saved if they temporarily disappear."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "All permitted"
            })
          }), _jsx(_components.td, {
            children: "Allows every operation available to the authorized credential."
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "New restricted attachments start with an empty explicit selection. Existing saved configurations retain their prior access through normalization, subject to current authorization."
    }), "\n", _jsx(_components.p, {
      children: "The policy is saved on the Agent attachment. Discovery filters the tools offered to the model, and execution checks the resolved server, connection, and policy again before calling the provider. Names are case-sensitive. The policy can narrow credential access; it cannot grant access the credential lacks."
    }), "\n", _jsx(_components.p, {
      children: "Missing or forbidden operations, invalid connection scopes, unverifiable schemas, and malformed arguments fail the call. An Agent attachment with no permitted operations fails clearly. Operation restrictions match names; they do not inspect arguments."
    }), "\n", _jsx(_components.h2, {
      id: "run-or-list-operations-with-an-mcp-block",
      children: "Run or list operations with an MCP block"
    }), "\n", _jsxs(_components.p, {
      children: ["Use an ", _jsx(_components.strong, {
        children: "MCP"
      }), " block for explicit execution or authorized operation discovery. Select its ", _jsx(_components.strong, {
        children: "Action"
      }), ":"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Run operation"
        }), " executes one exact operation name. Configured operations show generated argument fields. If the name resolves at runtime, supply a JSON arguments object; Sim validates it against the discovered schema before execution."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "List operations"
        }), " returns authorized operation names, descriptions, and input schemas without executing provider operations. ", _jsx(_components.strong, {
          children: "Search operations"
        }), " filters names and descriptions. ", _jsx(_components.strong, {
          children: "Page size"
        }), " accepts 1–100 and defaults to 100; it and ", _jsx(_components.strong, {
          children: "Cursor"
        }), " are advanced fields."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["In Basic mode, select a configured connection under ", _jsx(_components.strong, {
        children: "MCP Server"
      }), " and a discovered ", _jsx(_components.strong, {
        children: "Operation"
      }), ". In Advanced mode, enter literal IDs/names or references. A runtime server reference requires JSON arguments. Listing hides the operation and argument fields."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "MCP Server"
      }), " accepts one shared-server ID or managed-connection ID. Sim resolves a managed connection's parent server and verifies workspace and credential access. Both actions use the same identifier. The standalone block runs its specified operation and has no separate Agent attachment policy."]
    }), "\n", _jsx(_components.h3, {
      id: "outputs-and-pagination",
      children: "Outputs and pagination"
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
              children: "serverId"
            })
          }), _jsx(_components.td, {
            children: "The supplied server or managed-connection ID"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "operations"
            })
          }), _jsxs(_components.td, {
            children: ["Listed operations with ", _jsx(_components.code, {
              children: "name"
            }), ", ", _jsx(_components.code, {
              children: "description"
            }), ", and ", _jsx(_components.code, {
              children: "inputSchema"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "nextCursor"
            })
          }), _jsxs(_components.td, {
            children: ["Cursor for the next list page, or ", _jsx(_components.code, {
              children: "null"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "hasMore"
            })
          }), _jsx(_components.td, {
            children: "Whether more authorized operations remain in the discovered inventory"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "content"
            })
          }), _jsx(_components.td, {
            children: "The MCP content array returned by a run operation"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["While ", _jsx(_components.code, {
        children: "hasMore"
      }), " is true, pass ", _jsx(_components.code, {
        children: "nextCursor"
      }), " into ", _jsx(_components.strong, {
        children: "Cursor"
      }), " on the next list request. An authorized list can be empty. This pagination does not bypass the discovery limits below."]
    }), "\n", _jsx(_components.h2, {
      id: "refresh-and-troubleshoot",
      children: "Refresh and troubleshoot"
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.strong, {
        children: "Refresh"
      }), " on the server detail to fetch current schemas. Matching individual MCP bindings in draft Agent blocks receive updated schemas and server metadata. Removed operations remain referenced and can fail; review validation badges to see affected workflows. Deploy an updated draft when the deployed version needs those changes. Dynamic attachments discover authorized tools when they run."]
    }), "\n", _jsx(_components.p, {
      children: "Discovery normally uses a five-minute cache. Failed server probes can be cached for two minutes; Refresh forces a retry. A cached or partially discovered inventory does not prove the provider has no other operations."
    }), "\n", _jsx(_components.h3, {
      id: "discovery-limits",
      children: "Discovery limits"
    }), "\n", _jsxs(_components.p, {
      children: ["Client discovery follows the provider's ", _jsx(_components.code, {
        children: "tools/list"
      }), " pages within these bounds:"]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Budget"
          }), _jsx(_components.th, {
            children: "Hard limit"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Pages"
          }), _jsx(_components.td, {
            children: "50"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Aggregated tools"
          }), _jsx(_components.td, {
            children: "1,000"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Combined tool payload"
          }), _jsx(_components.td, {
            children: "5 MiB"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Aggregate discovery time"
          }), _jsx(_components.td, {
            children: "60 seconds"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Repeated provider cursors also stop discovery. Settings discovery may return a partial inventory after a bound or later-page failure. Runtime discovery requires completion and fails if the inventory is truncated. The standalone block's page size applies after this discovery and authorization."
    }), "\n", _jsx(_components.p, {
      children: "If a call fails, check the server's connectivity, authorization, current schema, and saved access policy. An Agent can receive the tool error and respond or try another action; a standalone block uses the workflow's configured error handling. Verify the provider's state before repeating an operation that may have side effects."
    }), "\n", _jsx(_components.h2, {
      id: "permissions",
      children: "Permissions"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Action"
          }), _jsx(_components.th, {
            children: "Required workspace role"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "View, discover, or execute available MCP operations"
          }), _jsx(_components.td, {
            children: "Read, Write, or Admin"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Register, edit, refresh, or delete external servers"
          }), _jsx(_components.td, {
            children: "Write or Admin"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Change a registered server's destination host or path"
          }), _jsx(_components.td, {
            children: "Admin"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Adding or changing a workflow's tools also requires workflow edit access. Credential grants and organization permission-group restrictions apply separately. On Enterprise-entitled workspaces, a workspace Admin can configure ", _jsx(_components.code, {
        children: "disableMcpTools"
      }), " through ", _jsx(_components.a, {
        href: "/platform/enterprise/access-control",
        children: "permission groups"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["These permissions govern external server registrations. ", _jsx(_components.a, {
        href: "/workflows/deployment/mcp",
        children: "Workflow MCP deployment"
      }), " has its own management and invocation requirements."]
    }), "\n", _jsx(_components.h2, {
      id: "self-hosted-network-policy",
      children: "Self-hosted network policy"
    }), "\n", _jsxs(_components.p, {
      children: ["Set ", _jsx(_components.code, {
        children: "ALLOWED_MCP_DOMAINS"
      }), " to a comma-separated list of exact approved hostnames to restrict server domains. When unset, there is no domain allowlist restriction."]
    }), "\n", _jsxs(_components.p, {
      children: ["Domain approval and network reachability are separate checks. Private-address servers also need ", _jsx(_components.code, {
        children: "EGRESS_ALLOWED_HOSTS"
      }), " or ", _jsx(_components.code, {
        children: "EGRESS_ALLOWED_IP_RANGES"
      }), "; see ", _jsx(_components.a, {
        href: "/platform/self-hosting/security#the-ssrf-boundary",
        children: "the SSRF boundary"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "The domain allowlist applies to the configured server URL. For OAuth, an endpoint on that server's origin retains its reachability. An endpoint named by metadata on a different origin is treated as fetched content and must be publicly routable under the egress policy."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/agents/choosing",
          children: "Choosing what to use"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/connected-accounts",
          children: "Connected accounts"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/mcp/overview",
          children: "Sim MCP server"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/deployment/mcp",
          children: "Workflow deployment MCP"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/search/mcp",
          children: "Search MCP"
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
