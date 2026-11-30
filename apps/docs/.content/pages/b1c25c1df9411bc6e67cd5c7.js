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
    children: [_jsx(_components.p, {
      children: "Authenticate API requests with a Sim API key, or an OAuth access token when your deployment enables OAuth. The CLI and registered OAuth applications can act with the permissions you approve."
    }), "\n", _jsx(_components.h2, {
      id: "key-types",
      children: "Choose a key"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {}), _jsx(_components.th, {
            children: "Personal key"
          }), _jsx(_components.th, {
            children: "Workspace key"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Identity"
          }), _jsx(_components.td, {
            children: "The key owner"
          }), _jsx(_components.td, {
            children: "The workspace"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Scope"
          }), _jsx(_components.td, {
            children: "Workspaces the owner can currently access"
          }), _jsx(_components.td, {
            children: "One workspace"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Access"
          }), _jsx(_components.td, {
            children: "The owner's current role and applicable permission-group restrictions"
          }), _jsx(_components.td, {
            children: "Only operations that allow workspace keys; no admin access"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Managed by"
          }), _jsx(_components.td, {
            children: "The account owner, subject to key-management policy"
          }), _jsx(_components.td, {
            children: "Workspace Admins, subject to key-management policy"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Hosted usage payer"
          }), _jsx(_components.td, {
            children: "The workspace's billing account"
          }), _jsx(_components.td, {
            children: "The workspace's billing account"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["A personal key identifies the acting member; it does not choose who pays. Hosted workspace usage is billed to the workspace's organization or personal billing account. In an organization, usage attributed to a member counts toward that member's cap. See ", _jsx(_components.a, {
        href: "/platform/costs",
        children: "Credits, billing and limits"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Workspace Admins can turn off ", _jsx(_components.strong, {
        children: "Allow personal API keys"
      }), ". The workspace policy also blocks delegated OAuth access to that workspace. Permission groups can restrict personal-key and OAuth access further. Workspace keys do not inherit their creator's role or permission group; each endpoint's workspace-key policy determines whether they can call it."]
    }), "\n", _jsx(_components.h2, {
      id: "generating-api-keys",
      children: "Create and store a key"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Account settings → Sim API keys"
        }), " to create a personal key, or ", _jsx(_components.strong, {
          children: "Workspace settings → Sim API keys"
        }), " to create a workspace key."]
      }), "\n", _jsxs(_components.li, {
        children: ["Select ", _jsx(_components.strong, {
          children: "Create API key"
        }), " and enter a name. Choose its ", _jsx(_components.strong, {
          children: "Access"
        }), " and when it ", _jsx(_components.strong, {
          children: "Expires"
        }), ", then create it. Workspace-key creation requires workspace ", _jsx(_components.strong, {
          children: "Admin"
        }), " access and the applicable key-management permission."]
      }), "\n", _jsxs(_components.li, {
        children: ["Copy the key and store it in a server-side environment variable such as ", _jsx(_components.code, {
          children: "SIM_API_KEY"
        }), "."]
      }), "\n"]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "Sim shows the complete key once, immediately after creation. Copy it before closing the dialog. If you lose it, create a replacement and delete the old key."
      })
    }), "\n", _jsx(_components.p, {
      children: "Delete a key from the same settings page to revoke it. Update applications that used it with a replacement key."
    }), "\n", _jsx(_components.h3, {
      id: "key-access",
      children: "Access"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Access"
          }), _jsx(_components.th, {
            children: "Allows"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Full access"
            })
          }), _jsx(_components.td, {
            children: "Everything the key's identity can do: reads, changes, deploys, and workflow runs"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Read only"
            })
          }), _jsxs(_components.td, {
            children: ["The operations the ", _jsxs(_components.a, {
              href: "#oauth-access-tokens",
              children: [_jsx(_components.code, {
                children: "api:read"
              }), " scope"]
            }), " allows, including searches sent as POST requests and search chat"]
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "A read-only key cannot change workspace resources or run, resume, or cancel workflows. Reads can still cost credits: searches use embedding credits, and search chat uses model credits and keeps a private conversation history. Selector lookups call third-party services with your connected accounts."
    }), "\n", _jsxs(_components.p, {
      children: ["A refused request fails with ", _jsx(_components.code, {
        children: "403"
      }), " and the message ", _jsx(_components.code, {
        children: "This API key is read-only and cannot perform this operation. Use a full-access API key."
      }), " Where the surface carries a code, it is ", _jsx(_components.code, {
        children: "READ_ONLY_API_KEY"
      }), ": in ", _jsx(_components.code, {
        children: "error.details.code"
      }), " on the v2 API and the Sim MCP server, in ", _jsx(_components.code, {
        children: "details.code"
      }), " on the v1 API and workflow execution, and in ", _jsx(_components.code, {
        children: "error.data.code"
      }), " on a workflow MCP server."]
    }), "\n", _jsx(_components.p, {
      children: "Access narrows a key; it never grants more than the key's identity already has. Access is fixed at creation, so create a new key to change it. Keys created before access levels existed have full access. Keys created from the deploy modal or for a workflow MCP server always have full access, because they exist to run workflows."
    }), "\n", _jsx(_components.h3, {
      id: "key-expiration",
      children: "Expiration"
    }), "\n", _jsxs(_components.p, {
      children: ["A key expires 30 days, 90 days, or 1 year after creation, or never. The settings page defaults to never. After it expires, every request with the key fails with ", _jsx(_components.code, {
        children: "401"
      }), ". The v1 and v2 APIs, both MCP servers, and workflow execution answer with the message ", _jsx(_components.code, {
        children: "API key has expired"
      }), ". Create a replacement before then. The key list shows each key's expiration date. ", _jsx(_components.code, {
        children: "GET /api/v2/meta"
      }), " reports the calling key's ", _jsx(_components.code, {
        children: "expiresAt"
      }), " and ", _jsx(_components.code, {
        children: "scopes"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "using-api-keys",
      children: "Send an API key"
    }), "\n", _jsxs(_components.p, {
      children: ["Send the key in ", _jsx(_components.code, {
        children: "X-API-Key"
      }), ". The v2 API accepts ", _jsx(_components.code, {
        children: "Authorization: Bearer"
      }), " only for ", _jsx(_components.a, {
        href: "#oauth-access-tokens",
        children: "OAuth access tokens"
      }), ", not API keys. For example, with ", _jsx(_components.code, {
        children: "SIM_API_KEY"
      }), " and ", _jsx(_components.code, {
        children: "WORKFLOW_ID"
      }), " set:"]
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
              children: "curl"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --fail-with-body"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -X"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " POST"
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
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "  \"https://www.sim.ai/api/v2/workflows/"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$WORKFLOW_ID"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "/execute\""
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
              children: "  -H"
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
              children: "  -H"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " 'Content-Type: application/json'"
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
              children: "  -d"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " '{\"input\": {}}'"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["This runs the active deployment. Use your deployment's origin for self-hosted requests. ", _jsx(_components.a, {
        href: "/api-reference/getting-started",
        children: "Getting started"
      }), " includes complete HTTP examples and response handling."]
    }), "\n", _jsx(_components.p, {
      children: "Keys authenticate workflow execution, logs, deployed MCP servers, and other API resources that accept their key type. See each endpoint for its required access."
    }), "\n", _jsx(_components.h2, {
      id: "oauth-access-tokens",
      children: "OAuth access tokens"
    }), "\n", _jsxs(_components.p, {
      children: ["Run ", _jsx(_components.code, {
        children: "sim login"
      }), " to authorize the CLI in your browser, or ", _jsx(_components.code, {
        children: "sim login --read-only"
      }), " to request read access. The CLI stores the login locally and refreshes its access token. See ", _jsx(_components.a, {
        href: "/cli/authentication",
        children: "CLI authentication"
      }), " for profiles, sign-in, and sign-out."]
    }), "\n", _jsxs(_components.p, {
      children: ["Registered applications obtain tokens through the authorization-code flow with PKCE (S256). Send the access token in ", _jsx(_components.code, {
        children: "Authorization: Bearer"
      }), ":"]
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
              children: "curl"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --fail-with-body"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " 'https://www.sim.ai/api/v2/workspaces'"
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
              children: "  -H"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \"Authorization: Bearer "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$SIM_ACCESS_TOKEN"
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
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.code, {
        children: "X-API-Key"
      }), " for API keys and the Bearer header for OAuth access tokens. Send one credential scheme per request."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Scope"
          }), _jsx(_components.th, {
            children: "Access"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "api:read"
            })
          }), _jsx(_components.td, {
            children: "Read operations, including searches sent as POST requests"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "api:write"
            })
          }), _jsx(_components.td, {
            children: "Includes read access, mutations, and execution, including operations that start external work"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "offline_access"
            })
          }), _jsx(_components.td, {
            children: "Refresh tokens for continued access after the access token expires"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Scopes limit the application's actions; your current workspace membership, role, credential access, and permission policies still apply. Each endpoint declares its required scope. Some GET endpoints that perform external discovery require ", _jsx(_components.code, {
        children: "api:write"
      }), ", so HTTP method alone does not determine access."]
    }), "\n", _jsxs(_components.p, {
      children: ["Manage grants in ", _jsx(_components.strong, {
        children: "Settings → General → Authorized apps"
      }), ". Revoking an application revokes all its logins for your account. For an OAuth login, ", _jsx(_components.code, {
        children: "sim logout"
      }), " revokes the current login and removes it locally; the CLI reports if server revocation fails. Removing a locally stored API key does not revoke that key on the server."]
    }), "\n", _jsx(_components.h2, {
      id: "security",
      children: "Protect credentials"
    }), "\n", _jsx(_components.p, {
      children: "Keep API keys and OAuth tokens on your server. A browser application should call an authenticated backend that checks which resources the caller may use before sending a Sim request. Do not put keys in client-side code or source control."
    }), "\n", _jsxs(_components.p, {
      children: ["Sim supports modern ", _jsx(_components.code, {
        children: "sk-sim-"
      }), " and legacy ", _jsx(_components.code, {
        children: "sim_"
      }), " API keys. On self-hosted deployments, stored API keys are encrypted when ", _jsx(_components.code, {
        children: "API_ENCRYPTION_KEY"
      }), " is configured; deployments without it retain the legacy plaintext storage behavior. Configure it using the ", _jsx(_components.a, {
        href: "/platform/self-hosting/environment-variables",
        children: "environment-variable reference"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/api-reference/getting-started",
          children: "API getting started"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/cli/authentication",
          children: "CLI authentication"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/permissions",
          children: "Permissions"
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
