import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    h3: "h3",
    li: "li",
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
      children: "Use OAuth for an app that supports browser sign-in. Use an API key for a client that needs a fixed credential. Both remain subject to the credential's current resource access and operation permissions."
    }), "\n", _jsx(_components.h2, {
      id: "oauth",
      children: "OAuth"
    }), "\n", _jsxs(_components.p, {
      children: ["On first connection, your app opens Sim in the browser. Sign in and review the requested access before approving it. The app stores a one-hour access token, so you do not copy a secret. With ", _jsx(_components.code, {
        children: "offline_access"
      }), ", it can refresh access for up to 30 days from the initial grant; after that, sign in again. Refreshing does not extend that fixed lifetime."]
    }), "\n", _jsx(_components.p, {
      children: "The approval screen names the app and what it can do:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Access"
          }), _jsx(_components.th, {
            children: "Scope"
          }), _jsx(_components.th, {
            children: "Allows"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Read-only"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "api:read"
            })
          }), _jsx(_components.td, {
            children: "Reading workspaces, workflows, runs, tables, files, knowledge bases, and logs"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Full"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "api:write"
            })
          }), _jsx(_components.td, {
            children: "Everything above, plus creating, changing, running, deploying, and deleting"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["For reads only, configure the app to request ", _jsx(_components.code, {
        children: "api:read"
      }), "; changes then fail with an insufficient-scope error. A token's scope does not grant a workspace role or bypass resource permissions."]
    }), "\n", _jsx(_components.p, {
      children: "Tokens are issued for the Sim MCP server itself. An app cannot take one to\nanother service and use it there."
    }), "\n", _jsx(_components.h3, {
      id: "revoke-access",
      children: "Revoke access"
    }), "\n", _jsxs(_components.p, {
      children: ["Open ", _jsx(_components.strong, {
        children: "Settings → General → Authorized apps"
      }), " in Sim, find the app, and revoke\nit. The app's next request fails, and you can reconnect at any time. Revoking\ndoes not undo changes the app already made."]
    }), "\n", _jsx(_components.h2, {
      id: "api-keys",
      children: "API keys"
    }), "\n", _jsxs(_components.p, {
      children: ["Apps that cannot sign in through a browser, such as CI jobs and headless\nagents, can send a Sim ", _jsx(_components.a, {
        href: "/api-reference/authentication",
        children: "API key"
      }), " in the\n", _jsx(_components.code, {
        children: "X-API-Key"
      }), " header, or as ", _jsx(_components.code, {
        children: "Authorization: Bearer <key>"
      }), "."]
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
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "claude"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " mcp"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " add"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --transport"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " http"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " https://mcp.sim.ai/mcp"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " \\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  --header"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \"X-API-Key: "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$SIM_API_KEY"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
            })]
          })]
        })
      })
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
          children: [_jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "{"
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "  \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "mcpServers"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " {"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "    \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " {"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "      \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "url"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \"https://mcp.sim.ai/mcp\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ","
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "      \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "headers"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " {"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "X-API-Key"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \"${env:SIM_API_KEY}\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " }"
            })]
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "    }"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "  }"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "}"
            })
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["A personal key uses your current access in the workspaces you can reach. A workspace key reaches only its own workspace and follows workspace-key operation and role policies rather than its creator's human permission group. Some operations refuse workspace keys; ", _jsx(_components.code, {
        children: "search_operations"
      }), " marks them ", _jsx(_components.code, {
        children: "personalCredentialOnly"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["The Cursor process must receive ", _jsx(_components.code, {
        children: "SIM_API_KEY"
      }), " for its environment interpolation to work. For a self-hosted deployment, replace the Cloud URL in both examples with your server URL."]
    }), "\n", _jsxs(_components.p, {
      children: ["For an agent that only reads, create a ", _jsx(_components.strong, {
        children: "Read only"
      }), " key: it reaches the operations ", _jsx(_components.code, {
        children: "api:read"
      }), " allows, and a tool call that changes something or runs a workflow fails with ", _jsx(_components.code, {
        children: "403"
      }), " and the code ", _jsx(_components.code, {
        children: "READ_ONLY_API_KEY"
      }), ". Search and search chat still use credits. See ", _jsx(_components.a, {
        href: "/api-reference/authentication#key-access",
        children: "key access"
      }), "."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "Keys created in Sim settings never expire unless you choose an expiration. Revoke a key when it is no longer needed. Prefer OAuth for an app that\nsupports browser sign-in, and store keys in your app's secret or environment\nsettings rather than in a shared config file."
      })
    }), "\n", _jsx(_components.h2, {
      id: "organization-policy",
      children: "Organization policy"
    }), "\n", _jsxs(_components.p, {
      children: ["Organization policy can restrict personal credentials in affected workspaces. The ", _jsx(_components.strong, {
        children: "Personal API Keys"
      }), " policy applies to personal API-key and OAuth requests; OAuth requests also require ", _jsx(_components.strong, {
        children: "OAuth App Access"
      }), ". OAuth approval and refresh remain subject to organization policy. See ", _jsx(_components.a, {
        href: "/platform/enterprise/access-control",
        children: "Permission groups"
      }), " for policy resolution."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/mcp/overview",
          children: "Connect an app"
        }), " for server URLs and client configuration"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/api-reference/authentication",
          children: "API authentication"
        }), " for key creation and credential scope"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/mcp/tools",
          children: "Tools"
        }), " for read and write operation behavior"]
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
