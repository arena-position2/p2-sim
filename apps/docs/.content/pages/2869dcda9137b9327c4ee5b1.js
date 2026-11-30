import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Tab, Tabs} from '@/components/ui/tabs';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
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
    children: [_jsxs(_components.p, {
      children: ["Connect an AI app to Sim to manage workspaces, run and deploy workflows, and work with tables, files, knowledge bases, and logs. Sim MCP exposes JSON API operations through the ", _jsx(_components.a, {
        href: "https://modelcontextprotocol.io",
        children: "Model Context Protocol"
      }), ", a standard for connecting AI apps to tools. See ", _jsx(_components.a, {
        href: "/mcp/tools",
        children: "Tools"
      }), " for supported requests and limits."]
    }), "\n", _jsx(_components.h2, {
      id: "choose-the-server-url",
      children: "Choose the server URL"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Deployment"
          }), _jsx(_components.th, {
            children: "Server URL"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Sim Cloud"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "https://mcp.sim.ai/mcp"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Self-hosted"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "https://<your-sim-host>/api/mcp"
            }), ", or your ", _jsx(_components.a, {
              href: "/platform/self-hosting/environment-variables",
              children: _jsx(_components.code, {
                children: "SIM_MCP_URL"
              })
            })]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["The server uses Streamable HTTP. Sign in with OAuth or send an ", _jsx(_components.a, {
        href: "/mcp/authentication#api-keys",
        children: "API key"
      }), ". Replace the Cloud URL in every example below when connecting to a self-hosted deployment."]
    }), "\n", _jsxs(_components.p, {
      children: ["Claude's hosted connectors call from Anthropic's infrastructure, so your server must be reachable from it over the internet. A ", _jsx(_components.code, {
        children: "localhost"
      }), " URL works with clients that connect from your machine, such as Claude Code, Codex, Cursor, and VS Code. See ", _jsx(_components.a, {
        href: "https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp",
        children: "Claude's network requirements"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "connect-an-app",
      children: "Connect an app"
    }), "\n", _jsxs(Tabs, {
      items: ['Claude Code', 'Claude', 'Codex', 'Cursor', 'VS Code'],
      children: [_jsxs(Tab, {
        value: "Claude Code",
        children: [_jsx(_Fragment, {
          children: _jsx(_components.pre, {
            className: "shiki shiki-themes sim-light sim-dark",
            style: {
              "--shiki-light": "#1a1a1a",
              "--shiki-dark": "var(--docs-text)",
              "--shiki-light-bg": "#f3f3f3",
              "--shiki-dark-bg": "var(--docs-surface)"
            },
            tabIndex: "0",
            children: _jsx(_components.code, {
              children: _jsxs(_components.span, {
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
                })]
              })
            })
          })
        }), _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.code, {
            children: "/mcp"
          }), " in Claude Code, select ", _jsx(_components.strong, {
            children: "sim"
          }), ", and sign in to Sim in the\nbrowser."]
        })]
      }), _jsx(Tab, {
        value: "Claude",
        children: _jsxs(_components.p, {
          children: ["Add ", _jsx(_components.code, {
            children: "https://mcp.sim.ai/mcp"
          }), " as a custom connector under ", _jsx(_components.strong, {
            children: "Customize →\nConnectors"
          }), ", then connect it and sign in to Sim. For Team or Enterprise,\nan authorized organization administrator first adds it under ", _jsx(_components.strong, {
            children: "Organization settings → Connectors"
          }), ". If asked for an OAuth client strategy, choose ", _jsx(_components.strong, {
            children: "Register automatically"
          }), ". See\n", _jsx(_components.a, {
            href: "https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp",
            children: "Claude's custom connector instructions"
          }), "."]
        })
      }), _jsxs(Tab, {
        value: "Codex",
        children: [_jsx(_Fragment, {
          children: _jsx(_components.pre, {
            className: "shiki shiki-themes sim-light sim-dark",
            style: {
              "--shiki-light": "#1a1a1a",
              "--shiki-dark": "var(--docs-text)",
              "--shiki-light-bg": "#f3f3f3",
              "--shiki-dark-bg": "var(--docs-surface)"
            },
            tabIndex: "0",
            children: _jsx(_components.code, {
              children: _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "codex"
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
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " sim"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " --url"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " https://mcp.sim.ai/mcp"
                })]
              })
            })
          })
        }), _jsxs(_components.p, {
          children: ["Complete the browser sign-in. To sign in again later, run\n", _jsx(_components.code, {
            children: "codex mcp login sim"
          }), "."]
        })]
      }), _jsxs(Tab, {
        value: "Cursor",
        children: [_jsxs(_components.p, {
          children: ["Add ", _jsx(_components.code, {
            children: "sim"
          }), " to ", _jsx(_components.code, {
            children: "mcpServers"
          }), " in ", _jsx(_components.code, {
            children: "~/.cursor/mcp.json"
          }), ", then enable it in\nCursor and sign in to Sim:"]
        }), _jsx(_Fragment, {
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
                  children: " }"
                })]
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
        })]
      }), _jsxs(Tab, {
        value: "VS Code",
        children: [_jsxs(_components.p, {
          children: ["Add ", _jsx(_components.code, {
            children: "sim"
          }), " to ", _jsx(_components.code, {
            children: ".vscode/mcp.json"
          }), ", then start it and sign in to Sim:"]
        }), _jsx(_Fragment, {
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
                  children: "servers"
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
                  children: "type"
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
                  children: " \"http\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ","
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
                  children: " }"
                })]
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
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["For another app that supports remote MCP servers with OAuth, enter the server URL and choose ", _jsx(_components.strong, {
        children: "Streamable HTTP"
      }), " if asked. Follow that app's connection and sign-in procedure."]
    }), "\n", _jsx(_components.h2, {
      id: "try-it",
      children: "Try it"
    }), "\n", _jsx(_components.p, {
      children: "Ask your app:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"List my Sim workspaces and the tables in each.\""
      }), "\n", _jsxs(_components.li, {
        children: ["\"Run the ", _jsx(_components.code, {
          children: "lead-scoring"
        }), " workflow with this input and show me the result.\""]
      }), "\n", _jsx(_components.li, {
        children: "\"Find failed runs from the last day and explain what went wrong.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Create a table of our open support tickets and add these rows.\""
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["The agent finds the right operation, reads its inputs, and calls it. See\n", _jsx(_components.a, {
        href: "/mcp/tools",
        children: "Tools"
      }), " for how that works."]
    }), "\n", _jsx(_components.h2, {
      id: "access-and-approvals",
      children: "Access and approvals"
    }), "\n", _jsxs(_components.p, {
      children: ["Access follows the connection credential, workspace role, and operation policy. Each call uses the API's authorization, rate limits, validation, and logging. Personal credentials use your current access; workspace API keys are limited to their workspace. See ", _jsx(_components.a, {
        href: "/mcp/authentication",
        children: "Authentication"
      }), " to choose credential scope or read-only OAuth access."]
    }), "\n", _jsx(_components.p, {
      children: "The server separates read and write tools; your app controls whether it asks for confirmation before a change."
    }), "\n", _jsx(_components.h2, {
      id: "other-sim-mcp-surfaces",
      children: "Other Sim MCP surfaces"
    }), "\n", _jsx(_components.p, {
      children: "These features have separate purposes:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/search/mcp",
          children: "Search MCP"
        }), " searches your organization's live provider sources with current access checks."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/workflows/deployment/mcp",
          children: "MCP deployment"
        }), " exposes your own workflows as\ntools, and ", _jsx(_components.a, {
          href: "/agents/mcp",
          children: "MCP tools"
        }), " connect external servers to Sim agents."]
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/mcp/authentication",
          children: "Authentication"
        }), " for scopes, credentials, and revocation"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/mcp/tools",
          children: "Tools"
        }), " for operation discovery, calls, and result limits"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/api-reference/getting-started",
          children: "API getting started"
        }), " and ", _jsx(_components.a, {
          href: "/cli",
          children: "CLI"
        }), " for other ways to operate Sim"]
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
