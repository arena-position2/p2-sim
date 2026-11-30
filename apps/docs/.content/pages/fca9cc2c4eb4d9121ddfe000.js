import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    li: "li",
    p: "p",
    pre: "pre",
    span: "span",
    ul: "ul",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsxs(_components.p, {
      children: ["A whole workspace can be read and written as a directory: one folder per kind of resource, with each workflow written exactly as ", _jsx(_components.a, {
        href: "/workflows/code",
        children: "workflows as code"
      }), " writes it. One apply creates the resources before the workflows that use them, so a coding agent can build a working setup from scratch."]
    }), "\n", _jsx(Callout, {
      type: "info",
      children: _jsxs(_components.p, {
        children: ["Workspace as code is in preview, behind the ", _jsx(_components.a, {
          href: "/platform/self-hosting/environment-variables#preview-features",
          children: "same setting"
        }), " as workflows as code. It adds the ", _jsx(_components.code, {
          children: "sim workspaces source"
        }), " commands to the ", _jsx(_components.a, {
          href: "/cli/workspaces",
          children: "CLI"
        }), "."]
      })
    }), "\n", _jsx(_components.h2, {
      id: "the-directory",
      children: "The directory"
    }), "\n", _jsx(_components.pre, {
      "data-language": "text",
      "data-code": "secrets.ts                        the env variable names workflows read (never a value)\ncredentials.ts                    the saved credentials workflows use, by provider\ntables/orders.ts                  a table: name, description, columns\ntables/plans.rows.jsonl           a table's rows, one JSON object per line (only when the table opts in)\nknowledge/policies/knowledge.ts   a knowledge base: name, chunking\nknowledge/policies/docs/*.md      one file per document\nfiles/templates/reply.md          a workspace file, at its folder path\ntools/lookup-order.ts             a custom tool: title and schema\ntools/lookup-order.js             the tool's code\nskills/tone.md                    a skill: name and description, then its content\nmcp/docs.ts                       an MCP server: url, headers\nworkflows/support/workflow.ts     a workflow source directory\ndeployments/support.ts            how workflows/support is deployed",
      children: _jsx(_components.code, {
        children: "secrets.ts                        the env variable names workflows read (never a value)\ncredentials.ts                    the saved credentials workflows use, by provider\ntables/orders.ts                  a table: name, description, columns\ntables/plans.rows.jsonl           a table's rows, one JSON object per line (only when the table opts in)\nknowledge/policies/knowledge.ts   a knowledge base: name, chunking\nknowledge/policies/docs/*.md      one file per document\nfiles/templates/reply.md          a workspace file, at its folder path\ntools/lookup-order.ts             a custom tool: title and schema\ntools/lookup-order.js             the tool's code\nskills/tone.md                    a skill: name and description, then its content\nmcp/docs.ts                       an MCP server: url, headers\nworkflows/support/workflow.ts     a workflow source directory\ndeployments/support.ts            how workflows/support is deployed\n"
      })
    }), "\n", _jsx(_components.p, {
      children: "A resource's key is its file or folder name, and a workflow names it by that key:"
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
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "const"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " policy "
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
              children: " knowledge"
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
              children: "search"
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
              children: "'Policy Search'"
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
              children: "  knowledgeBaseId"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " knowledgeBase"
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
              children: "'policies'"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "),"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  query"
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
              children: " start"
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
              children: "question"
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
              children: "})"
            })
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
              children: " answer "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " agent"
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
              children: "'Answer'"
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
              children: "  model"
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
              children: " 'claude-sonnet-4-6'"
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
              children: "  messages"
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
              children: " [{"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " role"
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
              children: " 'user'"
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
              children: " content"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " t"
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
              children: "${"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "policy"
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
              children: "results"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "}"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\n\\n"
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
              children: "start"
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
              children: "question"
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
              children: " }],"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  tools"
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
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "customTool"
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
              children: "'lookup-order'"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ")],"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  skills"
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
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "skill"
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
              children: "'tone'"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ")],"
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
              children: "const"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " log "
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
              children: " table"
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
              children: "insertRow"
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
              children: "'Log Question'"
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
              children: "  tableId"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " table"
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
              children: "'orders'"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "),"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  data"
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
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " orderId"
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
              children: " start"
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
              children: "orderId"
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
              children: " status"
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
              children: " 'answered'"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " },"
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
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "get"
      }), " prints a short primer for coding agents (in JSON output, its ", _jsx(_components.code, {
        children: "primer"
      }), " field) and writes it atop ", _jsx(_components.code, {
        children: ".sim/AGENTS.md"
      }), ", the guide, with deletes in depth, Git and CI, and promoting to another workspace in ", _jsx(_components.code, {
        children: ".sim/GUIDE-advanced.md"
      }), ". It also writes ", _jsx(_components.code, {
        children: ".sim/examples/workspace/"
      }), ", a complete example of every kind and the workflow that uses them."]
    }), "\n", _jsx(_components.h2, {
      id: "edit-a-workspace-from-the-cli",
      children: "Edit a workspace from the CLI"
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
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " workspaces"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " source"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " get"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --dir"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ./my-workspace"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " workspaces"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " source"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " check"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --dir"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ./my-workspace"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " workspaces"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " source"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " status"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --dir"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ./my-workspace"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " workspaces"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " source"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " apply"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --dir"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ./my-workspace"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --dry-run"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " workspaces"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " source"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " apply"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --dir"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ./my-workspace"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --yes"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "check"
      }), " compiles every workflow on your machine, without a request, against what the directory declares: an unknown table, credential, knowledge base, skill, custom tool, MCP server or workflow key, a table row write naming a column the table does not declare, and a child workflow call whose ", _jsx(_components.code, {
        children: "inputMapping"
      }), " names an input the child's Start trigger does not declare, are reported, and an env name ", _jsx(_components.code, {
        children: "secrets.ts"
      }), " lacks is a warning. It checks each ", _jsx(_components.code, {
        children: "tables/<key>.rows.jsonl"
      }), " line against its table the way an apply writes it (a required cell, a unique value, a column's type and select options), so the dry run's ", _jsx(_components.code, {
        children: "E_TABLE_ROWS"
      }), " shows up offline at its line. It exits 1 on errors and, as ", _jsx(_components.code, {
        children: "sim workflows source check"
      }), " does, on a broken block you added. It also regenerates ", _jsx(_components.code, {
        children: ".sim/sdk/workspace.d.ts"
      }), " from the declarations, so run ", _jsx(_components.code, {
        children: "bunx -p typescript@7.0.2 tsc -p ./my-workspace"
      }), " after it to type-check every file, keys added since the get included. Run in a ", _jsx(_components.code, {
        children: "workflows/<key>"
      }), " folder, ", _jsx(_components.code, {
        children: "sim workflows source check --dir ."
      }), " checks that one workflow the same way."]
    }), "\n", _jsxs(_components.p, {
      children: ["The dry run prints the plan (", _jsx(_components.code, {
        children: "+"
      }), " create, ", _jsx(_components.code, {
        children: "~"
      }), " update, ", _jsx(_components.code, {
        children: "="
      }), " adopt an existing resource with the same name, ", _jsx(_components.code, {
        children: "-"
      }), " delete) and every error with its file and line. ", _jsx(_components.code, {
        children: "--only tables,workflows"
      }), " limits a get or an apply to some kinds."]
    }), "\n", _jsxs(_components.p, {
      children: ["An apply adopts a resource it never read (one made in Sim under the name a new declaration gives) only when the declaration matches it, or only adds to it: a column, rows into an empty table, a document. An adopt that would change or remove anything the resource holds is refused with ", _jsx(_components.code, {
        children: "E_APPLY_NO_BASE"
      }), ", even with ", _jsx(_components.code, {
        children: "--allow-delete"
      }), ". Run ", _jsx(_components.code, {
        children: "get"
      }), " into a new directory to read the resource, then make your edit there, or give the declaration another name."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "status"
      }), " shows what would happen if you applied, without writing anything: the files you created, edited, or deleted, grouped by resource; what changed in Sim since the ", _jsx(_components.code, {
        children: "get"
      }), " (a resource edited, added, or deleted there, a workflow edited in the editor included); the conflicts, where a resource changed on both sides; and the one command to run next. It exits ", _jsx(_components.code, {
        children: "0"
      }), " when nothing changed, ", _jsx(_components.code, {
        children: "11"
      }), " when only your edits are unapplied, and ", _jsx(_components.code, {
        children: "12"
      }), " when something changed in Sim since the ", _jsx(_components.code, {
        children: "get"
      }), ", so a script or an agent can branch on it. Its JSON ", _jsx(_components.code, {
        children: "plan"
      }), " counts errors and warnings as the dry run of the apply it names next would, a conflict as an error. Without a connection it shows your edits only and says so; ", _jsx(_components.code, {
        children: "--offline"
      }), " skips the server. ", _jsx(_components.code, {
        children: "diff [paths or kind:key…]"
      }), " prints the edits as unified diffs (a binary file by its sizes), and ", _jsx(_components.code, {
        children: "diff --server"
      }), " compares the directory with what Sim holds now. Both take ", _jsx(_components.code, {
        children: "--json"
      }), " (or ", _jsx(_components.code, {
        children: "--output json"
      }), ")."]
    }), "\n", _jsx(_components.h2, {
      id: "workspace-api-keys",
      children: "Workspace API keys"
    }), "\n", _jsxs(_components.p, {
      children: ["A personal API key or an OAuth login can apply every kind its workspace role allows. A workspace API key cannot create or change workflows, skills, secrets or deployments. An apply with one that would is refused with ", _jsx(_components.code, {
        children: "E_APPLY_FORBIDDEN"
      }), ", naming each resource, before anything is written. A ", _jsx(_components.code, {
        children: "get"
      }), " with a workspace key leaves out the kinds it cannot read, such as ", _jsx(_components.code, {
        children: "secrets.ts"
      }), ", and names them with the same code."]
    }), "\n", _jsxs(_components.p, {
      children: ["To apply the rest with a workspace key, such as in CI, narrow the apply to the kinds it can write: ", _jsx(_components.code, {
        children: "sim workspaces source apply --dir ./my-workspace --only tables,knowledge,files,tools,mcp --yes"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "deletes",
      children: "Deletes"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: ["A kind is managed only when its folder exists. A directory without ", _jsx(_components.code, {
          children: "skills/"
        }), " never touches a skill."]
      }), "\n", _jsxs(_components.li, {
        children: ["Removing the file of a resource the directory manages deletes it only with ", _jsx(_components.code, {
          children: "--allow-delete"
        }), "; without the flag the apply is refused. The flag also covers a removed table column, managed table row, knowledge base document, workspace file, workflow block or workflow variable."]
      }), "\n", _jsx(_components.li, {
        children: "A resource the directory never managed is kept, and the apply names it in a warning."
      }), "\n", _jsx(_components.li, {
        children: "Something deleted in Sim is not re-created by an unchanged directory, and an edit to it is refused as stale."
      }), "\n", _jsxs(_components.li, {
        children: ["Table rows are part of the directory only when the table's ", _jsx(_components.code, {
          children: "rows"
        }), " opts in (", _jsx(_components.code, {
          children: "tables/<key>.rows.jsonl"
        }), "). Connector-synced documents and run history never are."]
      }), "\n", _jsxs(_components.li, {
        children: ["Seed rows (", _jsx(_components.code, {
          children: "rows: { mode: 'seed' }"
        }), ") belong to the directory: ", _jsx(_components.code, {
          children: "get"
        }), " keeps the declaration and the rows file beside it, but Sim does not store them, so a get into a new directory has the declaration without the file."]
      }), "\n", _jsxs(_components.li, {
        children: ["A delete cannot be undone by applying an older copy of the directory, such as a reverted commit. The resource stays deleted, and its rows, documents, run history, webhook URLs and schedules are gone. The dry run marks each change that deletes data and counts them as ", _jsx(_components.code, {
          children: "destructive"
        }), ", a workflow update that removes blocks or variables included."]
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "promote-to-another-workspace",
      children: "Promote to another workspace"
    }), "\n", _jsxs(_components.p, {
      children: ["Apply a directory read from one workspace (dev) to another (prod) with ", _jsx(_components.code, {
        children: "--to"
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
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " workspaces"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " source"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " apply"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --dir"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ./my-workspace"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --to"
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
              children: "$PROD_WORKSPACE_ID"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --dry-run"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " workspaces"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " source"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " apply"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --dir"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ./my-workspace"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --to"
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
              children: "$PROD_WORKSPACE_ID"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --yes"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Each resource binds by key to the target's own. One the target holds under the same key is updated in place, so a workflow keeps its id and its webhook URLs. A key the target lacks is created. Secrets and credentials bind by name to the target's own, and no value is copied. A resource you deleted from the directory since the last promotion is deleted in the target too, and like any delete it needs ", _jsx(_components.code, {
        children: "--allow-delete"
      }), ". Resources only the target holds, such as a table created in prod and the rows its runs wrote, are kept, with or without ", _jsx(_components.code, {
        children: "--allow-delete"
      }), ": the plan names each with a ", _jsx(_components.code, {
        children: "W_UNDECLARED"
      }), " warning. To delete them as well, pass ", _jsx(_components.code, {
        children: "--delete-target-only"
      }), " beside ", _jsx(_components.code, {
        children: "--allow-delete"
      }), "; the plan then names each with a ", _jsx(_components.code, {
        children: "W_PROMOTE_DELETES_TARGET_ONLY"
      }), " warning, so run it with ", _jsx(_components.code, {
        children: "--dry-run"
      }), " first. The directory stays bound to the workspace it was read from. Without ", _jsx(_components.code, {
        children: "--to"
      }), ", ", _jsx(_components.code, {
        children: "check"
      }), ", ", _jsx(_components.code, {
        children: "status"
      }), ", ", _jsx(_components.code, {
        children: "diff"
      }), " and ", _jsx(_components.code, {
        children: "apply"
      }), " act on the workspace the directory was read from, whatever your default workspace; a ", _jsx(_components.code, {
        children: "--workspace"
      }), " naming another one is refused."]
    }), "\n", _jsxs(_components.p, {
      children: ["Each promotion records what it left in the target in ", _jsx(_components.code, {
        children: ".sim/targets/<workspaceId>.json"
      }), ", and the next promotion compares with that record:"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "A resource changed in the target since the last promotion, such as a hotfix made in Sim, is kept when the directory left it alone."
      }), "\n", _jsxs(_components.li, {
        children: ["When the directory changed it too, the promotion is refused as stale and exits ", _jsx(_components.code, {
          children: "5"
        }), ". Carry the target's change into the source workspace, or undo it in the target, then promote again."]
      }), "\n", _jsxs(_components.li, {
        children: ["A resource deleted in the target since the last promotion stays deleted, with a ", _jsx(_components.code, {
          children: "W_PROMOTE_TARGET_DELETED"
        }), " warning. Remove its entry from the record to create it again."]
      }), "\n", _jsx(_components.li, {
        children: "The first promotion, and any resource the record does not hold (one created in the target since), updates the target to match the directory. Review the dry run first."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Commit the record with the rest of the directory, so a promotion from CI or another clone compares with it. Don't delete it to get past a stale refusal: without it, the next promotion overwrites every change made in the target since, including rows its workflows wrote."
    }), "\n", _jsx(_components.h2, {
      id: "git-and-ci",
      children: "Git and CI"
    }), "\n", _jsxs(_components.p, {
      children: ["Commit the whole directory, including ", _jsx(_components.code, {
        children: ".sim/"
      }), ": its base files are what an apply compares with, from any clone. The generated ", _jsx(_components.code, {
        children: ".gitignore"
      }), " leaves out only temporary files. A fresh clone can run ", _jsx(_components.code, {
        children: "check"
      }), ", ", _jsx(_components.code, {
        children: "apply --dry-run"
      }), " and ", _jsx(_components.code, {
        children: "apply"
      }), " with nothing else. See ", _jsx(_components.a, {
        href: "/cli/scripting#workspace-source-in-ci",
        children: "Workspace source in CI"
      }), " for a GitHub Actions setup."]
    }), "\n", _jsxs(_components.p, {
      children: ["In a git repository, ", _jsx(_components.code, {
        children: "apply"
      }), " sends the commit checked out (", _jsx(_components.code, {
        children: "HEAD"
      }), ") and the ", _jsx(_components.code, {
        children: "origin"
      }), " remote URL, with any credentials, query or fragment removed, as ", _jsx(_components.code, {
        children: "provenance.gitSha"
      }), " and ", _jsx(_components.code, {
        children: "provenance.repo"
      }), ", each only when ", _jsx(_components.code, {
        children: "git"
      }), " can read it (a repository with no ", _jsx(_components.code, {
        children: "origin"
      }), " sends only the commit). An apply that writes records what was sent in its ", _jsx(_components.code, {
        children: "workspace.updated"
      }), " ", _jsx(_components.a, {
        href: "/platform/enterprise/audit-logs",
        children: "audit log"
      }), " entry. A directory outside a repository sends neither."]
    }), "\n", _jsx(_components.h2, {
      id: "good-to-know",
      children: "Good to know"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Secret values never appear. Workflows read environment variables as ", _jsx(_components.code, {
          children: "env.NAME"
        }), ", tool code as ", _jsx(_components.code, {
          children: "$env.NAME"
        }), ", and credentials by key."]
      }), "\n", _jsx(_components.li, {
        children: "Renaming a skill does not rewrite the workflows that use it: each agent keeps the name it stored until its skills list is next edited."
      }), "\n", _jsxs(_components.li, {
        children: ["One apply sends at most 100 edited workflows and makes at most 1,000 changes; a directory holds at most 500 resources of a kind, and a ", _jsx(_components.code, {
          children: "tables/<key>.rows.jsonl"
        }), " at most 10,000 rows. An apply over a limit is refused before anything is written."]
      }), "\n", _jsxs(_components.li, {
        children: ["A document or file over 10 MB, or whose name a directory cannot hold, is left out of ", _jsx(_components.code, {
          children: "get"
        }), " and listed in ", _jsx(_components.code, {
          children: ".sim/skipped.json"
        }), ". An apply never writes or deletes it."]
      }), "\n", _jsxs(_components.li, {
        children: ["Hidden files (a name starting with a dot, such as ", _jsx(_components.code, {
          children: "files/.env"
        }), ") and names with a character no workspace path holds (such as ", _jsx(_components.code, {
          children: ":"
        }), " or ", _jsx(_components.code, {
          children: "?"
        }), ") are never sent. An apply names each one in a ", _jsx(_components.code, {
          children: "W_PATH_NOT_SENT"
        }), " warning."]
      }), "\n", _jsxs(_components.li, {
        children: ["A knowledge base's ", _jsx(_components.code, {
          children: "embeddingModel"
        }), " is fixed when it is created. An apply that changes it is refused."]
      }), "\n", _jsxs(_components.li, {
        children: ["An apply that stops part-way exits ", _jsx(_components.code, {
          children: "8"
        }), ", prints the plan again with each change marked written or not written (", _jsx(_components.code, {
          children: "notWritten"
        }), " in JSON), and saves what it wrote into the directory. Run the same apply again until it exits ", _jsx(_components.code, {
          children: "0"
        }), ". The dry run checks an MCP server's URL as the write does, so an unresolvable host is refused before anything is written."]
      }), "\n", _jsxs(_components.li, {
        children: ["An apply exits ", _jsx(_components.code, {
          children: "5"
        }), " when a resource changed in Sim after you read it. Run ", _jsx(_components.code, {
          children: "get"
        }), " into a new directory and reapply your edit."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["See ", _jsx(_components.a, {
        href: "/cli/workspaces",
        children: "CLI workspace commands"
      }), " for every flag."]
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
