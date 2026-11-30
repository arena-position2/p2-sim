import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {CommandTable} from '@/components/ui/command-table';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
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
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsx(_components.p, {
      children: "The catalog reflects the workspace’s allowed integrations, revealed preview blocks, and deployed custom blocks."
    }), "\n", _jsxs(_components.p, {
      children: ["These commands accept the ", _jsx(_components.a, {
        href: "/cli/commands#global-options",
        children: "global options"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "list-blocks",
      children: "List blocks"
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
              children: " blocks"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " list"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " [options]"
            })]
          })
        })
      })
    }), "\n", _jsx(_components.p, {
      children: _jsx(_components.strong, {
        children: "Options"
      })
    }), "\n", _jsx(CommandTable, {
      children: _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Option"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "--search <value>"
              })
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Case-insensitive substring match against the block id, name, and description."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "--category <value>"
              })
            }), _jsx(_components.td, {
              children: "No"
            }), _jsxs(_components.td, {
              children: ["Restrict to one toolbar category. Accepted values: ", _jsx(_components.code, {
                children: "blocks"
              }), ", ", _jsx(_components.code, {
                children: "tools"
              }), ", ", _jsx(_components.code, {
                children: "triggers"
              }), "."]
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "--capability <value>"
              })
            }), _jsx(_components.td, {
              children: "No"
            }), _jsxs(_components.td, {
              children: ["Restrict to blocks that can start a workflow — the ", _jsx(_components.code, {
                children: "triggers"
              }), " category, blocks declaring ", _jsx(_components.code, {
                children: "triggerAllowed"
              }), ", and blocks with trigger-mode fields. Accepted values: ", _jsx(_components.code, {
                children: "trigger"
              }), "."]
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "--source <value>"
              })
            }), _jsx(_components.td, {
              children: "No"
            }), _jsxs(_components.td, {
              children: ["Restrict to shipped blocks or to this workspace’s deployed custom blocks. Accepted values: ", _jsx(_components.code, {
                children: "builtin"
              }), ", ", _jsx(_components.code, {
                children: "custom"
              }), "."]
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "--include-sunset"
              })
            }), _jsx(_components.td, {
              children: "No"
            }), _jsxs(_components.td, {
              children: ["Include ", _jsx(_components.code, {
                children: "legacy"
              }), " and ", _jsx(_components.code, {
                children: "deprecated"
              }), " blocks. Off by default: a sunset block keeps executing where it is already placed, but it is not offered for new authoring. Each returned entry carries ", _jsx(_components.code, {
                children: "sunset.replacedBy"
              }), ", the block to build with instead."]
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "--no-include-sunset"
              })
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Send --include-sunset as false."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "--sort-by <value>"
              })
            }), _jsx(_components.td, {
              children: "No"
            }), _jsxs(_components.td, {
              children: ["Field used to sort the result. Do not rely on case-insensitive ordering when sorting by ", _jsx(_components.code, {
                children: "name"
              }), ". Defaults to \"id\". Accepted values: ", _jsx(_components.code, {
                children: "id"
              }), ", ", _jsx(_components.code, {
                children: "name"
              }), ", ", _jsx(_components.code, {
                children: "category"
              }), "."]
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "--sort-order <value>"
              })
            }), _jsx(_components.td, {
              children: "No"
            }), _jsxs(_components.td, {
              children: ["Sort direction. Defaults to \"asc\". Accepted values: ", _jsx(_components.code, {
                children: "asc"
              }), ", ", _jsx(_components.code, {
                children: "desc"
              }), "."]
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "--limit <n>"
              })
            }), _jsx(_components.td, {
              children: "No"
            }), _jsxs(_components.td, {
              children: ["Maximum items to return (0 for everything). Defaults to ", _jsx(_components.code, {
                children: "0"
              }), "."]
            })]
          })]
        })]
      })
    }), "\n", _jsxs(_components.p, {
      children: ["API request and response schemas: ", _jsx(_components.a, {
        href: "/api-reference/catalog/listBlocks",
        children: "listBlocks"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "get-block",
      children: "Get block"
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
              children: " blocks"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " get"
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
              children: "blockI"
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
          })
        })
      })
    }), "\n", _jsx(_components.p, {
      children: _jsx(_components.strong, {
        children: "Arguments"
      })
    }), "\n", _jsx(CommandTable, {
      children: _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Argument"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "blockId"
              })
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsxs(_components.td, {
              children: ["Block type identifier. An unversioned base type resolves to the newest visible version. The response echoes the resolved ID. A legacy or deprecated block (such as ", _jsx(_components.code, {
                children: "starter"
              }), ") is readable by its exact ID, and its description opens with the block that replaces it."]
            })]
          })
        })]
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
              children: "Reading it for `sim workflows operations apply`:"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "  id                    the type to add: `blocks get table` answers table_v2 (an add of legacy"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "                        table is refused)"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "  inputSchema           the field ids inputs takes; operationInputSchema, an operation's own"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "  inputDefinitions      the block's inputs by name; one a pair of fields shares (tableId for"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "                        tableSelector and manualTableId) is accepted in place of the pair"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "  outputs               what it outputs on success; a failed block outputs {\"error\":\"…\"}"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "                        instead, read on its error path as <name.error>"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "Block settings such as retry are not fields: `sim workflows operations apply --help`."
            })
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["API request and response schemas: ", _jsx(_components.a, {
        href: "/api-reference/catalog/getBlock",
        children: "getBlock"
      }), "."]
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
