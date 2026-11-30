import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Tab, Tabs} from '@/components/ui/tabs';
import {Step, Steps} from '@/components/ui/steps';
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
      children: "Use the v2 API to run workflows and manage resources you can access. This guide makes a first call to a deployed workflow, then explains asynchronous execution, response envelopes, and pagination."
    }), "\n", _jsx(_components.h2, {
      id: "base-url",
      children: "Base URL"
    }), "\n", _jsxs(_components.p, {
      children: ["Sim Cloud uses ", _jsx(_components.code, {
        children: "https://www.sim.ai"
      }), ", with API paths under ", _jsx(_components.code, {
        children: "/api/v2"
      }), ". There is no ", _jsx(_components.code, {
        children: "api.sim.ai"
      }), " host. For self-hosted Sim, replace the origin with your deployment URL."]
    }), "\n", _jsxs(_components.p, {
      children: ["Download the ", _jsx(_components.a, {
        href: "/openapi.json",
        children: "OpenAPI 3.1 specification"
      }), " for client generation, request validation, and API tooling."]
    }), "\n", _jsxs(_components.p, {
      children: ["The ", _jsx(_components.a, {
        href: "/cli",
        children: "CLI"
      }), " (", _jsx(_components.code, {
        children: "bun add -g sim"
      }), ") runs workflows and manages resources from a terminal."]
    }), "\n", _jsx(_components.h2, {
      id: "quick-start",
      children: "Run a deployed workflow"
    }), "\n", _jsxs(Steps, {
      children: [_jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "create-an-api-key",
          children: "Create an API key"
        }), _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.strong, {
            children: "Account settings → Sim API keys"
          }), " for a personal key, or ", _jsx(_components.strong, {
            children: "Workspace settings → Sim API keys"
          }), " for a workspace key. Set ", _jsx(_components.code, {
            children: "SIM_API_KEY"
          }), " in your server environment. See ", _jsx(_components.a, {
            href: "/api-reference/authentication",
            children: "Authentication"
          }), " for key types, access policies, and OAuth tokens. The CLI also supports browser sign-in with ", _jsx(_components.code, {
            children: "sim login"
          }), "."]
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "find-the-workflow-id",
          children: "Find the workflow ID"
        }), _jsx(_components.p, {
          children: "Open the workflow in the workflow builder. Its URL contains the ID:"
        }), _jsx(_Fragment, {
          children: _jsx(_components.pre, {
            className: "shiki shiki-themes sim-light sim-dark",
            style: {
              "--shiki-light": "#1a1a1a",
              "--shiki-dark": "var(--docs-text)",
              "--shiki-light-bg": "#f3f3f3",
              "--shiki-dark-bg": "var(--docs-surface)"
            },
            children: _jsx(_components.code, {
              children: _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "https://www.sim.ai/workspace/{workspaceId}/w/{workflowId}"
                })
              })
            })
          })
        }), _jsxs(_components.p, {
          children: ["Set ", _jsx(_components.code, {
            children: "WORKFLOW_ID"
          }), " to that value. You can also use ", _jsx(_components.a, {
            href: "/api-reference/workflows/listWorkflows",
            children: "List workflows"
          }), " to find IDs in a workspace."]
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "deploy-the-workflow",
          children: "Deploy the workflow"
        }), _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.strong, {
            children: "Deploy"
          }), " in the workflow builder and deploy the version you want to run. Deployment requires workspace ", _jsx(_components.strong, {
            children: "Admin"
          }), " access and the applicable deployment permission."]
        }), _jsxs(_components.p, {
          children: ["These examples run the active deployment. Draft edits take effect after you deploy an update. V2 also supports explicit manual draft execution for personal-key or OAuth callers with write access; see ", _jsx(_components.a, {
            href: "/api-reference/workflows/executeWorkflowV2",
            children: "Execute workflow"
          }), "."]
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "call-and-inspect-the-result",
          children: "Call and inspect the result"
        }), _jsxs(_components.p, {
          children: ["Place named workflow input fields inside ", _jsx(_components.code, {
            children: "input"
          }), ". Replace the example input with fields your deployed trigger accepts."]
        }), _jsxs(Tabs, {
          items: ['curl', 'TypeScript', 'Python'],
          children: [_jsx(Tab, {
            value: "curl",
            children: _jsx(_Fragment, {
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
            })
          }), _jsx(Tab, {
            value: "TypeScript",
            children: _jsx(_Fragment, {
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
                        "--shiki-light": "#2F55FF",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: "const"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " apiKey "
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "="
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " process"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "."
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "env"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "."
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "SIM_API_KEY"
                    })]
                  }), "\n", _jsxs(_components.span, {
                    className: "line",
                    children: [_jsx(_components.span, {
                      style: {
                        "--shiki-light": "#2F55FF",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: "const"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " workflowId "
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "="
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " process"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "."
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "env"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "."
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "WORKFLOW_ID"
                    })]
                  }), "\n", _jsxs(_components.span, {
                    className: "line",
                    children: [_jsx(_components.span, {
                      style: {
                        "--shiki-light": "#2F55FF",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: "if"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " (!"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "apiKey "
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "||"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " !"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "workflowId"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: ")"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#2F55FF",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: " throw"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " new"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#854D0E",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: " Error"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "("
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "'Set SIM_API_KEY and WORKFLOW_ID'"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: ")"
                    })]
                  }), "\n", _jsx(_components.span, {
                    className: "line"
                  }), "\n", _jsxs(_components.span, {
                    className: "line",
                    children: [_jsx(_components.span, {
                      style: {
                        "--shiki-light": "#2F55FF",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: "const"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " response "
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "="
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#2F55FF",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: " await"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#854D0E",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: " fetch"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "("
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "`https://www.sim.ai/api/v2/workflows/"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "${"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "workflowId"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "}"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "/execute`"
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
                      children: " {"
                    })]
                  }), "\n", _jsxs(_components.span, {
                    className: "line",
                    children: [_jsx(_components.span, {
                      style: {
                        "--shiki-light": "#0E7490",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: "  method"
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
                      children: " 'POST'"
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
                        "--shiki-light": "#0E7490",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: "  headers"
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
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: " 'Content-Type'"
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
                      children: " 'application/json'"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: ","
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: " 'X-API-Key'"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: ":"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " apiKey "
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "},"
                    })]
                  }), "\n", _jsxs(_components.span, {
                    className: "line",
                    children: [_jsx(_components.span, {
                      style: {
                        "--shiki-light": "#0E7490",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: "  body"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: ":"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " JSON"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "."
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#854D0E",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "stringify"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "({"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#0E7490",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: " input"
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
                      children: " {}"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " }),"
                    })]
                  }), "\n", _jsx(_components.span, {
                    className: "line",
                    children: _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "})"
                    })
                  }), "\n", _jsxs(_components.span, {
                    className: "line",
                    children: [_jsx(_components.span, {
                      style: {
                        "--shiki-light": "#2F55FF",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: "if"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " (!"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "response"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "."
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "ok"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: ")"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#2F55FF",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: " throw"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " new"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#854D0E",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: " Error"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "("
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "`HTTP "
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "${"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "response"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "."
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "status"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "}"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: ": "
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "${"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#2F55FF",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: "await"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: " response"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "."
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#854D0E",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "text"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "()"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "}"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "`"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: ")"
                    })]
                  }), "\n", _jsx(_components.span, {
                    className: "line"
                  }), "\n", _jsxs(_components.span, {
                    className: "line",
                    children: [_jsx(_components.span, {
                      style: {
                        "--shiki-light": "#2F55FF",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: "const"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " result "
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "="
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#2F55FF",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: " await"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " response"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "."
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#854D0E",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "json"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "()"
                    })]
                  }), "\n", _jsxs(_components.span, {
                    className: "line",
                    children: [_jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "process"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "."
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "stdout"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "."
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#854D0E",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "write"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "("
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "JSON"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "."
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#854D0E",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "stringify"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "({"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#0E7490",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: " status"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: ":"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " result"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "."
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "data"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "."
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "status"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: ","
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#0E7490",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: " output"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: ":"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " result"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "."
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "data"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "."
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "output "
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "}))"
                    })]
                  })]
                })
              })
            })
          }), _jsx(Tab, {
            value: "Python",
            children: _jsx(_Fragment, {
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
                        "--shiki-light": "#2F55FF",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: "import"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " os"
                    })]
                  }), "\n", _jsxs(_components.span, {
                    className: "line",
                    children: [_jsx(_components.span, {
                      style: {
                        "--shiki-light": "#2F55FF",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: "import"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " requests"
                    })]
                  }), "\n", _jsx(_components.span, {
                    className: "line"
                  }), "\n", _jsxs(_components.span, {
                    className: "line",
                    children: [_jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "workflow_id "
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "="
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " os"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "."
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "environ"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "["
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "\"WORKFLOW_ID\""
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "]"
                    })]
                  }), "\n", _jsxs(_components.span, {
                    className: "line",
                    children: [_jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "response "
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "="
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " requests"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "."
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#854D0E",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "post"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "("
                    })]
                  }), "\n", _jsxs(_components.span, {
                    className: "line",
                    children: [_jsx(_components.span, {
                      style: {
                        "--shiki-light": "#2F55FF",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: "    f"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "\"https://www.sim.ai/api/v2/workflows/"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#15803D",
                        "--shiki-dark": "var(--docs-green)"
                      },
                      children: "{"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "workflow_id"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#15803D",
                        "--shiki-dark": "var(--docs-green)"
                      },
                      children: "}"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "/execute\""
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
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "    headers"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "={"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "\"X-API-Key\""
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: ":"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " os"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "."
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "environ"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "["
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "\"SIM_API_KEY\""
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "]},"
                    })]
                  }), "\n", _jsxs(_components.span, {
                    className: "line",
                    children: [_jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "    json"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "={"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "\"input\""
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
                      children: " {}},"
                    })]
                  }), "\n", _jsxs(_components.span, {
                    className: "line",
                    children: [_jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "    timeout"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "="
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#15803D",
                        "--shiki-dark": "var(--docs-green)"
                      },
                      children: "30"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: ","
                    })]
                  }), "\n", _jsx(_components.span, {
                    className: "line",
                    children: _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: ")"
                    })
                  }), "\n", _jsxs(_components.span, {
                    className: "line",
                    children: [_jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "response"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "."
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#854D0E",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "raise_for_status"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "()"
                    })]
                  }), "\n", _jsxs(_components.span, {
                    className: "line",
                    children: [_jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "result "
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "="
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " response"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "."
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#854D0E",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "json"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "()["
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "\"data\""
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "]"
                    })]
                  }), "\n", _jsxs(_components.span, {
                    className: "line",
                    children: [_jsx(_components.span, {
                      style: {
                        "--shiki-light": "#854D0E",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "print"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "("
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "result"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "["
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "\"status\""
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "],"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " result"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "["
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "\"output\""
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#383838",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "])"
                    })]
                  })]
                })
              })
            })
          })]
        }), _jsxs(_components.p, {
          children: ["A successful HTTP request can contain a failed workflow run. Always inspect ", _jsx(_components.code, {
            children: "data.status"
          }), " and ", _jsx(_components.code, {
            children: "data.error"
          }), ". A client timeout limits how long your application waits; it does not extend the server's execution limit or prove no run started."]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "sync-vs-async-execution",
      children: "Synchronous and asynchronous execution"
    }), "\n", _jsxs(_components.p, {
      children: ["The default waits for the workflow to settle and returns a run resource. For a long-running deployed workflow, set ", _jsx(_components.code, {
        children: "async: true"
      }), " to receive HTTP ", _jsx(_components.code, {
        children: "202"
      }), " with a run ID:"]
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
              children: " '{\"input\": {}, \"async\": true}'"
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
              children: "data"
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
              children: "runId"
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
              children: " \"c7a92e15-3f4b-4d8c-a1e6-9b0d5f2c8e74\""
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
              children: "    \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "statusUrl"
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
              children: " \"https://www.sim.ai/api/v2/workflows/{workflowId}/runs/c7a92e15-3f4b-4d8c-a1e6-9b0d5f2c8e74\""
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
    }), "\n", _jsxs(_components.p, {
      children: ["Async requires an API key or OAuth token. It cannot be combined with streaming, manual draft execution, or output-shaping options. An optional integer ", _jsx(_components.code, {
        children: "executionTimeoutSeconds"
      }), " from ", _jsx(_components.code, {
        children: "1"
      }), " to ", _jsx(_components.code, {
        children: "604800"
      }), " can shorten the account's execution policy, but cannot extend it. See the ", _jsx(_components.a, {
        href: "/api-reference/workflows/executeWorkflowV2",
        children: "execution request"
      }), " for compatible options."]
    }), "\n", _jsxs(_components.p, {
      children: ["Set ", _jsx(_components.code, {
        children: "RUN_ID"
      }), " to the returned ID and poll with a delay:"]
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
              children: "/runs/"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$RUN_ID"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "?includeOutput=true\""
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
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Status"
          }), _jsx(_components.th, {
            children: "Action"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "queued"
            }), ", ", _jsx(_components.code, {
              children: "pending"
            }), ", ", _jsx(_components.code, {
              children: "running"
            }), ", ", _jsx(_components.code, {
              children: "redacting"
            })]
          }), _jsxs(_components.td, {
            children: ["Continue polling; ", _jsx(_components.code, {
              children: "redacting"
            }), " is a transient output-redaction state"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "completed"
            })
          }), _jsxs(_components.td, {
            children: ["Read ", _jsx(_components.code, {
              children: "data.output"
            }), " when ", _jsx(_components.code, {
              children: "includeOutput=true"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "failed"
            })
          }), _jsxs(_components.td, {
            children: ["Inspect ", _jsx(_components.code, {
              children: "data.error"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "cancelled"
            })
          }), _jsx(_components.td, {
            children: "Stop polling"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "paused"
            })
          }), _jsx(_components.td, {
            children: "Inspect pause details and the resume condition; the workflow has not completed"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Runs need not pass through every state. A human pause requires submitted input; a time pause can resume automatically. See ", _jsx(_components.a, {
        href: "/api-reference/workflow-runs/getWorkflowRunV2",
        children: "Get workflow run"
      }), " and the effective ", _jsx(_components.a, {
        href: "/platform/enterprise/data-retention",
        children: "data retention policy"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Authenticated callers can send ", _jsx(_components.code, {
        children: "X-Run-Id"
      }), " to choose a run ID. It is a one-shot claim: reuse returns ", _jsx(_components.code, {
        children: "409"
      }), ", not the original response. After an uncertain enqueue or lost response, reconcile the original run ID before starting another run. A missing record does not by itself prove that no work started."]
    }), "\n", _jsxs(_components.p, {
      children: ["For SSE tokens or a synchronous NDJSON response with heartbeats, see ", _jsx(_components.a, {
        href: "/workflows/deployment/api#streaming",
        children: "API streaming"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "response-format",
      children: "Response format"
    }), "\n", _jsxs(_components.p, {
      children: ["Single-resource v2 JSON responses wrap the resource in ", _jsx(_components.code, {
        children: "data"
      }), ". For example, a synchronous execution returns:"]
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
              children: "data"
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
              children: "runId"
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
              children: " \"c7a92e15-3f4b-4d8c-a1e6-9b0d5f2c8e74\""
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
              children: "    \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "workflowId"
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
              children: " \"{workflowId}\""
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
              children: "    \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "status"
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
              children: " \"completed\""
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
              children: "    \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "output"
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
              children: "result"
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
              children: " \"Hello, world!\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " },"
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
              children: "blockOutputs"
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
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " null"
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
              children: "    \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "error"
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
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " null"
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
              children: "    \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "startedAt"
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
              children: " \"2026-10-13T12:00:00.000Z\""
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
              children: "    \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "endedAt"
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
              children: " \"2026-10-13T12:00:00.842Z\""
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
              children: "    \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "durationMs"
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
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " 842"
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
    }), "\n", _jsxs(_components.p, {
      children: ["List responses use ", _jsx(_components.code, {
        children: "data"
      }), " as an array and include ", _jsx(_components.code, {
        children: "nextCursor"
      }), " when applicable. Streams and binary downloads have their own response formats."]
    }), "\n", _jsx(_components.p, {
      children: "Cost units are endpoint-specific: Logs APIs report USD; Billing and workflow-run resources report credits. Read the field description before combining amounts."
    }), "\n", _jsx(_components.h2, {
      id: "error-handling",
      children: "Handle failed requests"
    }), "\n", _jsx(_components.p, {
      children: "Rejected v2 requests use HTTP error status codes and a stable code/message envelope:"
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
              children: "error"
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
              children: "code"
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
              children: " \"NOT_FOUND\""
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
              children: "    \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "message"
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
              children: " \"Workflow not found\""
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
              children: "    \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "requestId"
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
              children: " \"3f9a1c7e\""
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
    }), "\n", _jsxs(_components.p, {
      children: ["Every response carries an ", _jsx(_components.code, {
        children: "x-request-id"
      }), " header, and an error repeats the same id as ", _jsx(_components.code, {
        children: "error.requestId"
      }), ". Quote it when you contact support about a failed request."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Status"
          }), _jsx(_components.th, {
            children: "Meaning"
          }), _jsx(_components.th, {
            children: "Action"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "400"
            })
          }), _jsx(_components.td, {
            children: "Invalid request"
          }), _jsxs(_components.td, {
            children: ["Check the published schema and ", _jsx(_components.code, {
              children: "error.details"
            }), ", when present"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "401"
            })
          }), _jsx(_components.td, {
            children: "Missing, invalid, or expired credential"
          }), _jsx(_components.td, {
            children: "Check the API key or OAuth token and its header"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "402"
            })
          }), _jsx(_components.td, {
            children: "Usage limit exceeded"
          }), _jsx(_components.td, {
            children: "Inspect billing status and account policy"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "403"
            })
          }), _jsx(_components.td, {
            children: "Access denied"
          }), _jsx(_components.td, {
            children: "Check role, scope, resource access, and permission policies"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "404"
            })
          }), _jsx(_components.td, {
            children: "Resource not found or concealed"
          }), _jsx(_components.td, {
            children: "Check the ID and selected workspace"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "409"
            })
          }), _jsx(_components.td, {
            children: "State, preview, or run-ID conflict"
          }), _jsx(_components.td, {
            children: "Follow the endpoint's conflict/reconciliation procedure"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "429"
            })
          }), _jsx(_components.td, {
            children: "Rate or capacity limit"
          }), _jsxs(_components.td, {
            children: ["Honor ", _jsx(_components.code, {
              children: "Retry-After"
            }), " before retrying an admitted-safe request"]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Other statuses and endpoint-specific recovery are documented in each reference. ", _jsx(_components.code, {
        children: "error.details"
      }), " may be a validation-issue array or an object with additional context. An execution that started and failed instead returns a run resource with ", _jsx(_components.code, {
        children: "status: \"failed\""
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "unrecognized-fields-are-rejected",
      children: "Unrecognized fields are rejected"
    }), "\n", _jsxs(_components.p, {
      children: ["V2 validates path parameters, query strings, and bodies against the published schema. Unknown fields return ", _jsx(_components.code, {
        children: "400"
      }), "; for example, ", _jsx(_components.code, {
        children: "?limt=20"
      }), " is an error. The rule also applies to endpoints with no query parameters: omit tracking tags, cache busters, and other undeclared fields."]
    }), "\n", _jsxs(_components.p, {
      children: ["The message names the first rejected field, prefixed with where it was sent (", _jsx(_components.code, {
        children: "path"
      }), ", ", _jsx(_components.code, {
        children: "query"
      }), ", ", _jsx(_components.code, {
        children: "header"
      }), ", or ", _jsx(_components.code, {
        children: "body"
      }), "); ", _jsx(_components.code, {
        children: "error.details"
      }), " lists every issue. A validation error can look like:"]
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
              children: "error"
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
              children: "code"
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
              children: " \"BAD_REQUEST\""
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
              children: "    \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "message"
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
              children: " \"query: Unrecognized key: "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "limt"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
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
              children: "    \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "details"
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
              children: " ["
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "      {"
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
              children: "code"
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
              children: " \"unrecognized_keys\""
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
              children: "keys"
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
              children: " ["
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\"limt\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "],"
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
              children: "path"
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
              children: " [],"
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
              children: "message"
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
              children: " \"Unrecognized key: "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "limt"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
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
              children: "    ]"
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
    }), "\n", _jsx(_components.h2, {
      id: "pagination",
      children: "Pagination"
    }), "\n", _jsxs(_components.p, {
      children: ["Paginated list endpoints, including workflows, logs, and audit logs, return an opaque ", _jsx(_components.code, {
        children: "nextCursor"
      }), ". Keep the workspace, filters, and sort choices the same when requesting the next page. A missing or ", _jsx(_components.code, {
        children: "null"
      }), " cursor means there is no next page."]
    }), "\n", _jsxs(_components.p, {
      children: ["This example requires ", _jsx(_components.code, {
        children: "WORKSPACE_ID"
      }), ", ", _jsx(_components.code, {
        children: "SIM_API_KEY"
      }), ", and ", _jsx(_components.code, {
        children: "jq"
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
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "PAGE"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "=$("
            }), _jsx(_components.span, {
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
              children: " --silent"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --show-error"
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
              children: " --get"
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
              children: "  'https://www.sim.ai/api/v2/logs'"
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
              children: "  --data-urlencode"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \"workspaceId="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$WORKSPACE_ID"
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
              children: "  --data-urlencode"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " 'limit=20'"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ")"
            })]
          }), "\n", _jsx(_components.span, {
            className: "line"
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "CURSOR"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "=$("
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "printf"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " '%s'"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$PAGE"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " |"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " jq"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -r"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " '.nextCursor // empty'"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ")"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "if"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ["
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " -n"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$CURSOR"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ];"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " then"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "  curl"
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
              children: " --get"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " 'https://www.sim.ai/api/v2/logs'"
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
              children: "    -H"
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
              children: "    --data-urlencode"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \"workspaceId="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$WORKSPACE_ID"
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
              children: "    --data-urlencode"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " 'limit=20'"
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
              children: "    --data-urlencode"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \"cursor="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$CURSOR"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
            })]
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "fi"
            })
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Some endpoints return an unpaginated bounded inventory or a provider-specific partial result. Follow that endpoint's pagination and truncation fields."
    }), "\n", _jsx(_components.h2, {
      id: "rate-limits",
      children: "Rate limits"
    }), "\n", _jsx(_components.p, {
      children: "V2 request limits apply to the credential and its user or workspace. Workflow execution also applies separate synchronous/asynchronous execution buckets, quota, and concurrency policy. Writing workflow source (applying it, or creating a workflow from it) draws on one tighter budget of its own, 20 requests a minute with bursts of up to 40, on every plan. A dry run, which writes nothing, draws on the source plan budget the plan routes use instead, 30 requests a minute with bursts of up to 60. Plan and deployment configuration determine the other limits."
    }), "\n", _jsxs(_components.p, {
      children: ["A rate-limited request returns ", _jsx(_components.code, {
        children: "429"
      }), "; ", _jsx(_components.code, {
        children: "Retry-After"
      }), " gives seconds to wait. Inspect ", _jsx(_components.a, {
        href: "/api-reference/billing/getBillingStatus",
        children: "Billing status"
      }), " for a workspace's current credits and storage. Async mode does not bypass admission or usage limits."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/api-reference/authentication",
          children: "Authentication"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/api-reference/workflows/executeWorkflowV2",
          children: "Execute workflow"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/api-reference/workflow-sync",
          children: "Workflow imports and workspace sync"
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
