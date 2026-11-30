import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {BlockPreview, WorkflowPreview, CONDITION_ROUTE_WORKFLOW, CONDITION_MODERATE_WORKFLOW} from '@/components/workflow-preview';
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
      children: ["The ", _jsx(_components.strong, {
        children: "Condition block"
      }), " checks branches in order and follows the first true expression. It makes no model call. Use a ", _jsx(_components.a, {
        href: "/workflows/blocks/router",
        children: "Router"
      }), " when the decision depends on understanding intent or unstructured text."]
    }), "\n", _jsx(BlockPreview, {
      type: "condition"
    }), "\n", _jsx(_components.h2, {
      id: "route-by-priority",
      children: "Route by priority"
    }), "\n", _jsx(WorkflowPreview, {
      workflow: CONDITION_ROUTE_WORKFLOW
    }), "\n", _jsxs(_components.p, {
      children: ["Check ", _jsx(_components.code, {
        children: "<start.priority> === 'high'"
      }), " in the ", _jsx(_components.strong, {
        children: "if"
      }), " branch. Connect that port to escalation and ", _jsx(_components.strong, {
        children: "else"
      }), " to a standard reply."]
    }), "\n", _jsx(_components.h2, {
      id: "configuration",
      children: "Configuration"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Conditions"
      }), " contains an ", _jsx(_components.strong, {
        children: "if"
      }), " branch, optional ", _jsx(_components.strong, {
        children: "else if"
      }), " branches, and ", _jsx(_components.strong, {
        children: "else"
      }), ". Each expression uses JavaScript operators and methods and connects to its own path. Put specific checks before general ones: the first match wins."]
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
          children: [_jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "<"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "agent.score"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ">"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " > 75"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "<"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "ticket.subject"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ">"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ".toLowerCase().includes('urgent')"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "<"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "user.email"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ">"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ".endsWith('@company.com') && "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "<"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "user.plan"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ">"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " === 'pro'"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Comparisons, logical operators, string/array methods, math, and Date comparisons work in expressions. Move lengthy logic to a ", _jsx(_components.a, {
        href: "/workflows/blocks/function",
        children: "Function"
      }), " and branch on its result."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.a, {
        href: "/workflows/variables#environment-variables",
        children: "Environment variables"
      }), " use ", _jsx(_components.code, {
        children: "{{KEY}}"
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
        tabIndex: "0",
        children: _jsxs(_components.code, {
          children: [_jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "{{"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "MAX_RETRIES"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "}}"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ==="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " 3"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "{{"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "FEATURE_ON"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "}}"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ==="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " true"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "{{"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "TIER"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "}}"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ==="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " 'pro'"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Numbers, booleans, and ", _jsx(_components.code, {
        children: "null"
      }), " compare as literals here. Other environment values are bound as strings, so quotes or newlines inside a secret cannot become expression code. This differs from ", _jsx(_components.a, {
        href: "/workflows/blocks/function#placeholders-are-always-strings",
        children: "Function placeholders"
      }), ", which always remain strings."]
    }), "\n", _jsx(_components.h2, {
      id: "outputs",
      children: "Outputs"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Reference"
          }), _jsx(_components.th, {
            children: "Value"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<condition.conditionResult>"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "true"
            }), " for a matching expression; ", _jsx(_components.code, {
              children: "false"
            }), " when else is selected or no branch matches"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<condition.selectedOption>"
            })
          }), _jsxs(_components.td, {
            children: ["Selected branch ID, or ", _jsx(_components.code, {
              children: "null"
            }), " if none"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<condition.selectedPath>"
            })
          }), _jsxs(_components.td, {
            children: ["Destination object containing ", _jsx(_components.code, {
              children: "blockId"
            }), ", ", _jsx(_components.code, {
              children: "blockType"
            }), ", and ", _jsx(_components.code, {
              children: "blockTitle"
            }), ", or ", _jsx(_components.code, {
              children: "null"
            }), " when no destination is connected"]
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Only the chosen path runs. A reference to a known block on a skipped path has no output."
    }), "\n", _jsx(_components.h2, {
      id: "errors-and-unmatched-input",
      children: "Errors and unmatched input"
    }), "\n", _jsxs(_components.p, {
      children: ["Connect ", _jsx(_components.strong, {
        children: "else"
      }), " to handle input that matches no expression. An unconnected else path ends without an error. A final ", _jsx(_components.code, {
        children: "true"
      }), " expression is another catch-all when you deliberately omit else."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["An expression that throws fails the block. Guard missing values with optional chaining (", _jsx(_components.code, {
          children: "?."
        }), ") or a null check, and connect the error port when the workflow should recover."]
      })
    }), "\n", _jsx(_components.h2, {
      id: "gate-on-a-model-score",
      children: "Gate on a model score"
    }), "\n", _jsx(WorkflowPreview, {
      workflow: CONDITION_MODERATE_WORKFLOW
    }), "\n", _jsxs(_components.p, {
      children: ["Give the Agent a Response Format containing numeric ", _jsx(_components.code, {
        children: "toxicity"
      }), ", then check ", _jsx(_components.code, {
        children: "<moderate.toxicity> > 0.7"
      }), ". The high-score branch blocks the content; else sends it to the publishing endpoint. The same pattern can route accounts by a structured ", _jsx(_components.code, {
        children: "tier"
      }), " field."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/router",
          children: "Router"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/function",
          children: "Function"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/connections",
          children: "Connections"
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
