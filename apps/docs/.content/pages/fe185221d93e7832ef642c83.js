import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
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
      children: ["Use ", _jsx(_components.code, {
        children: "sim"
      }), " to run workflows, query tables, move files, search knowledge bases, and read logs. Structured results default to JSON for scripts, CI jobs, and coding agents. Select ", _jsx(_components.code, {
        children: "--output table"
      }), " for a readable table."]
    }), "\n", _jsx(_components.h2, {
      id: "install",
      children: "Install"
    }), "\n", _jsx(_components.p, {
      children: "The installed CLI requires Node.js 20 or newer. Install it globally with Bun, then check the version:"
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
              children: "bun"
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
              children: " -g"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " sim"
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
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --version"
            })]
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "To run a command without a global installation:"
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
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "bunx"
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
              children: " --help"
            })]
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["The package also supports npm and pnpm installations. Keep using the package manager that owns your installation when upgrading; another manager may install a second copy on your ", _jsx(_components.code, {
        children: "PATH"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Eligible interactive invocations can show an update notice. Run ", _jsx(_components.code, {
        children: "sim update"
      }), " to update the active global installation. See ", _jsx(_components.a, {
        href: "/cli/configuration#updates",
        children: "Updates"
      }), " for supported managers, release channels, and notice controls."]
    }), "\n", _jsx(_components.h2, {
      id: "your-first-command",
      children: "Your first command"
    }), "\n", _jsx(_components.h3, {
      id: "1-sign-in",
      children: "1. Sign in"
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
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " login"
            })]
          })
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Local sign-in prefers OAuth and opens a browser for approval. SSH sessions and headless Linux terminals select API-key pairing. To choose pairing explicitly without opening a browser:"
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
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " login"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --method"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " api-key"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --no-browser"
            })]
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Approve the code shown in your terminal. See ", _jsx(_components.a, {
        href: "/cli/authentication",
        children: "Authentication"
      }), " for CI credentials, remote terminals, multiple accounts, and self-hosted deployments."]
    }), "\n", _jsx(_components.h3, {
      id: "2-choose-a-workspace",
      children: "2. Choose a workspace"
    }), "\n", _jsx(_components.p, {
      children: "After OAuth login, list your workspaces and set a default:"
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
              children: " list"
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
              children: " configure"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --set-workspace"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " <"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "workspaceI"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "d"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ">"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Pairing sets the default workspace you choose on its approval page. Override that target for one command with ", _jsx(_components.code, {
        children: "--workspace <workspaceId>"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "3-check-the-resolved-settings",
      children: "3. Check the resolved settings"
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
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " whoami"
            })]
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["This shows the endpoint, credential type, workspace, and output format, including the source of each setting. It also checks authentication and access to the selected workspace. Use ", _jsx(_components.code, {
        children: "--no-verify"
      }), " to inspect settings offline."]
    }), "\n", _jsx(_components.h3, {
      id: "4-list-and-run-a-workflow",
      children: "4. List and run a workflow"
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
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " workflows"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " list"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --output"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " table"
            })]
          })
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Example table output; timestamps are UTC:"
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
              children: "ID                                    NAME           FOLDER      DEPLOYED  RUNS  LAST RUN"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "3a9e21d8-5f47-4c0b-b2ea-91d7c6034ef8  Refund triage  /Support    yes       412   2026-08-15 14:02:11"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "b8c0d247-9e13-4a86-97f5-2ad4e1638c09  Weekly digest  /Reporting  no        18    2026-08-11 09:00:04"
            })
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
        children: _jsx(_components.code, {
          children: _jsxs(_components.span, {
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
              children: " workflows"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " run"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " 3a9e21d8-5f47-4c0b-b2ea-91d7c6034ef8"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --input"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " '{\"ticketId\":\"T-4821\"}'"
            })]
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Ordinary execution runs the active deployment. Deploy from the workflow builder or with ", _jsx(_components.code, {
        children: "sim workflows deploy <workflowId>"
      }), ". To execute the current saved workflow state, use ", _jsx(_components.code, {
        children: "sim workflows run <workflowId> --manual"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "how-commands-are-shaped",
      children: "How commands are shaped"
    }), "\n", _jsx(_components.p, {
      children: "Resource commands use this shape:"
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
          children: _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "sim <resource> [sub-resource] <verb> [arguments] [options]"
            })
          })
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
              children: " workflows"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " list"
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
              children: " tables"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " rows"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " query"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " tbl_9f3c1a05d4b7426e8c2f0917ab35de64"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --limit"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " 50"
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
              children: " knowledge"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " documents"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " upload"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " 4c1b7f60-2d55-4a3e-9c18-70b6ea2f9d31"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ./handbook.pdf"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["In the installed CLI, commands such as ", _jsx(_components.code, {
        children: "login"
      }), ", ", _jsx(_components.code, {
        children: "whoami"
      }), ", ", _jsx(_components.code, {
        children: "configure"
      }), ", ", _jsx(_components.code, {
        children: "update"
      }), ", and ", _jsx(_components.code, {
        children: "chat"
      }), " run directly under ", _jsx(_components.code, {
        children: "sim"
      }), ". Local setup and maintenance commands are unavailable when Sim runs commands inside Chat; see ", _jsx(_components.a, {
        href: "/cli/configuration",
        children: "Configuration"
      }), ". Some resource groups have singular aliases: ", _jsx(_components.code, {
        children: "sim workflow get"
      }), " and ", _jsx(_components.code, {
        children: "sim workflows get"
      }), " are equivalent. ", _jsx(_components.code, {
        children: "knowledge"
      }), " also accepts ", _jsx(_components.code, {
        children: "kb"
      }), "; each group reference lists its aliases."]
    }), "\n", _jsx(_components.h2, {
      id: "find-a-command",
      children: "Find a command"
    }), "\n", _jsx(_components.p, {
      children: "Search by the task you want to complete, then inspect the result's arguments and options:"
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
              children: " cli"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " search"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \"cancel a workflow run\""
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
              children: " workflows"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " runs"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " cancel"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --help"
            })]
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Help is available at every depth:"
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
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --help"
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
              children: " tables"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --help"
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
              children: " tables"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " rows"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " query"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --help"
            })]
          })]
        })
      })
    }), "\n", _jsx(_components.h2, {
      id: "what-you-can-do",
      children: "What you can do"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Group"
          }), _jsx(_components.th, {
            children: "Capabilities"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/cli/workflows",
              children: _jsx(_components.code, {
                children: "workflows"
              })
            })
          }), _jsx(_components.td, {
            children: "Build, deploy, run, roll back, import, export, and organize workflows"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/cli/logs",
              children: _jsx(_components.code, {
                children: "logs"
              })
            })
          }), _jsx(_components.td, {
            children: "Inspect runs and recursive traces"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/cli/tables",
              children: _jsx(_components.code, {
                children: "tables"
              })
            })
          }), _jsx(_components.td, {
            children: "Query and change rows; manage columns, views, imports, and exports"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/cli/files",
              children: _jsx(_components.code, {
                children: "files"
              })
            })
          }), _jsx(_components.td, {
            children: "Upload, download, share, version, and organize workspace files"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/cli/knowledge",
              children: _jsx(_components.code, {
                children: "knowledge"
              })
            })
          }), _jsx(_components.td, {
            children: "Search knowledge bases and manage documents, connectors, and tags"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/cli/skills",
              children: _jsx(_components.code, {
                children: "skills"
              })
            })
          }), _jsx(_components.td, {
            children: "Manage skills and their editors"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/cli/sandboxes",
              children: _jsx(_components.code, {
                children: "sandboxes"
              })
            })
          }), _jsx(_components.td, {
            children: "Configure dependencies, managed CLIs, and system packages"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/cli/mcp-servers",
              children: _jsx(_components.code, {
                children: "mcp-servers"
              })
            })
          }), _jsx(_components.td, {
            children: "Connect external Model Context Protocol (MCP) servers and discover tools"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/cli/custom-tools",
              children: _jsx(_components.code, {
                children: "custom-tools"
              })
            })
          }), _jsx(_components.td, {
            children: "Manage custom tool definitions"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/cli/credentials",
              children: _jsx(_components.code, {
                children: "credentials"
              })
            })
          }), _jsx(_components.td, {
            children: "Connect, reconnect, and disconnect integration credentials"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/cli/secrets",
              children: _jsx(_components.code, {
                children: "secrets"
              })
            })
          }), _jsx(_components.td, {
            children: "Manage personal and workspace secrets"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/cli/workspaces",
              children: _jsx(_components.code, {
                children: "workspaces"
              })
            })
          }), _jsx(_components.td, {
            children: "Manage members, invitations, forks, and workspace sync"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/cli/organizations",
              children: _jsx(_components.code, {
                children: "organizations"
              })
            })
          }), _jsx(_components.td, {
            children: "Manage organization access, members, usage, domains, and SSO"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/cli/permission-groups",
              children: _jsx(_components.code, {
                children: "permission-groups"
              })
            })
          }), _jsx(_components.td, {
            children: "Manage restrictions and group membership"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/cli/billing",
              children: _jsx(_components.code, {
                children: "billing"
              })
            })
          }), _jsx(_components.td, {
            children: "Inspect plan status and credit usage"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/cli/audit-logs",
              children: _jsx(_components.code, {
                children: "audit-logs"
              })
            })
          }), _jsx(_components.td, {
            children: "Read organization audit actions"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/cli/blocks",
              children: _jsx(_components.code, {
                children: "blocks"
              })
            })
          }), _jsx(_components.td, {
            children: "Inspect the block catalog and configuration fields"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/cli/tools",
              children: _jsx(_components.code, {
                children: "tools"
              })
            })
          }), _jsx(_components.td, {
            children: "Inspect and execute built-in tools"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/cli/connector-types",
              children: _jsx(_components.code, {
                children: "connector-types"
              })
            })
          }), _jsx(_components.td, {
            children: "Inspect knowledge-base connector types and fields"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/cli/selectors",
              children: _jsx(_components.code, {
                children: "selectors"
              })
            })
          }), _jsx(_components.td, {
            children: "Discover and verify configuration choices"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/cli/chat-deployments",
              children: _jsx(_components.code, {
                children: "chat-deployments"
              })
            })
          }), _jsx(_components.td, {
            children: "List deployed workflow chats"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/cli/workflow-mcp-servers",
              children: _jsx(_components.code, {
                children: "workflow-mcp-servers"
              })
            })
          }), _jsx(_components.td, {
            children: "Expose deployed workflows as MCP tools"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/cli/meta",
              children: _jsx(_components.code, {
                children: "meta"
              })
            })
          }), _jsx(_components.td, {
            children: "Inspect API availability and credential status"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["To edit a workflow as a TypeScript file, or a whole workspace as a directory, use ", _jsx(_components.code, {
        children: "sim workflows source"
      }), " and ", _jsx(_components.code, {
        children: "sim workspaces source"
      }), " (in preview). See ", _jsx(_components.a, {
        href: "/workflows/code",
        children: "Workflows as code"
      }), " and ", _jsx(_components.a, {
        href: "/workflows/workspace-code",
        children: "Workspace as code"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["The ", _jsx(_components.a, {
        href: "/cli/commands",
        children: "command overview"
      }), " lists global options and root commands. The ", _jsx(_components.a, {
        href: "/cli/reference",
        children: "complete reference"
      }), " contains every subcommand, argument, and option on one page. Both are generated from the CLI."]
    }), "\n", _jsx(_components.h2, {
      id: "agent-skills",
      children: "Agent skills"
    }), "\n", _jsxs(_components.p, {
      children: ["The ", _jsx(_components.a, {
        href: "https://github.com/simstudioai/skills",
        children: "Sim skills"
      }), " teach coding agents such as Claude Code and Codex to build and operate Sim through the CLI. Install them with the standard Agent Skills installer:"]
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
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "bunx"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " skills"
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
              children: " simstudioai/skills"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --global"
            })]
          })
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "To install one skill for one agent without prompting:"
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
              children: "bunx"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " skills"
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
              children: " simstudioai/skills"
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
              children: "  --skill"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " build-workflow"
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
              children: "  --agent"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " codex"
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
              children: "  --global"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " \\"
            })]
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  --yes"
            })
          })]
        })
      })
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Skill"
          }), _jsx(_components.th, {
            children: "What it covers"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "build-workflow"
            })
          }), _jsx(_components.td, {
            children: "Discover blocks and author a draft graph with atomic workflow operations"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "run-workflow"
            })
          }), _jsx(_components.td, {
            children: "Test saved state, exercise triggers, resume from a block, and diagnose runs"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "deploy-workflow"
            })
          }), _jsx(_components.td, {
            children: "Publish and manage workflows as APIs, chats, or MCP tools"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "files"
            })
          }), _jsx(_components.td, {
            children: "Organize workspace files and folders, read and search text, and apply targeted edits"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "sync-workspaces"
            })
          }), _jsx(_components.td, {
            children: "Import portable workflows with bindings, fork workspaces, and preview, apply, and reconcile push/pull sync"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "table"
            })
          }), _jsx(_components.td, {
            children: "Design typed tables, load and query rows, import data, and run workflow groups"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "knowledge-base"
            })
          }), _jsx(_components.td, {
            children: "Ingest and index documents, configure connectors and tags, and verify retrieval"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "run-tool"
            })
          }), _jsx(_components.td, {
            children: "Call one integration tool directly with Sim-managed credentials"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["The repository is also a native Claude Code and Codex plugin, which exposes the same skills under the ", _jsx(_components.code, {
        children: "sim"
      }), " namespace (", _jsx(_components.code, {
        children: "sim:build-workflow"
      }), ", ", _jsx(_components.code, {
        children: "sim:run-workflow"
      }), ", and so on)."]
    }), "\n", _jsxs(_components.p, {
      children: ["The skills assume ", _jsx(_components.code, {
        children: "sim"
      }), " is installed and signed in, so complete ", _jsx(_components.a, {
        href: "#your-first-command",
        children: "Your first command"
      }), " first. They never store or print API keys. These agent skills are separate from the workspace skills you manage with ", _jsx(_components.a, {
        href: "/cli/skills",
        children: _jsx(_components.code, {
          children: "sim skills"
        })
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["To have a coding agent edit workflow files directly, see ", _jsx(_components.a, {
        href: "/workflows/code#for-coding-agents",
        children: "Workflows as code for coding agents"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/cli/authentication",
          children: "Authentication"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/cli/configuration",
          children: "Configuration"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/cli/output",
          children: "Output formats"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/cli/scripting",
          children: "Scripting"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/cli/workflow-sync",
          children: "Workflow imports and workspace sync"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/code",
          children: "Workflows as code"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/cli/troubleshooting",
          children: "Troubleshooting"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/api-reference/getting-started",
          children: "HTTP API"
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
