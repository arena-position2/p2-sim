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
      children: "Workflow variables hold values during a run, such as a counter or configuration object. Environment variables resolve saved secrets and configuration, such as API keys."
    }), "\n", _jsx(_components.h2, {
      id: "workflow-variables",
      children: "Workflow variables"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "⋯ → Variables"
        }), " in the top-right of the workflow builder."]
      }), "\n", _jsx(_components.li, {
        children: "Add a name, type, and initial value."
      }), "\n", _jsxs(_components.li, {
        children: ["Type ", _jsx(_components.code, {
          children: "<"
        }), " in a supported block input and select the variable, or enter ", _jsx(_components.code, {
          children: "<variable.name>"
        }), "."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["For example, ", _jsx(_components.code, {
        children: "<variable.config.timeout>"
      }), " reads the ", _jsx(_components.code, {
        children: "timeout"
      }), " field of an object variable named ", _jsx(_components.code, {
        children: "config"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "types",
      children: "Types"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Type"
          }), _jsx(_components.th, {
            children: "Initial value example"
          }), _jsx(_components.th, {
            children: "Use"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Plain"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "Hello"
            })
          }), _jsx(_components.td, {
            children: "Text"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Number"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "42"
            })
          }), _jsx(_components.td, {
            children: "Calculations and comparisons"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Boolean"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "true"
            })
          }), _jsx(_components.td, {
            children: "A true/false flag"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Object"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "{ \"timeout\": 30 }"
            })
          }), _jsx(_components.td, {
            children: "Named fields"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Array"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "[1, 2, 3]"
            })
          }), _jsx(_components.td, {
            children: "An ordered collection"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Name matching ignores case and whitespace. ", _jsx(_components.code, {
        children: "My Counter"
      }), " resolves as ", _jsx(_components.code, {
        children: "<variable.mycounter>"
      }), ". Avoid periods in variable names: everything after the variable segment is interpreted as a path into its value."]
    }), "\n", _jsx(_components.h3, {
      id: "scope",
      children: "Scope"
    }), "\n", _jsxs(_components.p, {
      children: ["Each run starts with the saved initial values. The ", _jsx(_components.a, {
        href: "/workflows/blocks/variables",
        children: "Variables block"
      }), " changes values for that run; it does not update the saved values used by later runs."]
    }), "\n", _jsx(_components.p, {
      children: "Workflow variables are shared across all branches, including Parallel instances. Item/index context and block outputs are branch-specific. Avoid writing the same variable concurrently; collect branch outputs and combine them after Parallel instead."
    }), "\n", _jsx(_components.p, {
      children: "Variables assigns typed values and references. To increment a counter or perform another calculation, use Function first, then assign its result in Variables."
    }), "\n", _jsx(_components.h2, {
      id: "one-syntax-named-sources",
      children: "Reference sources"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Syntax"
          }), _jsx(_components.th, {
            children: "Reads"
          }), _jsx(_components.th, {
            children: "Example"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<variable.name>"
            })
          }), _jsx(_components.td, {
            children: "A workflow variable"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<variable.counter>"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<blockname.field>"
            })
          }), _jsx(_components.td, {
            children: "A block's output"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<agent.content>"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<loop.field>"
            })
          }), _jsx(_components.td, {
            children: "Current enclosing Loop context"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<loop.currentItem>"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<parallel.field>"
            })
          }), _jsx(_components.td, {
            children: "Current enclosing Parallel context"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<parallel.index>"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "{{KEY}}"
            })
          }), _jsx(_components.td, {
            children: "A saved environment variable"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "{{OPENAI_API_KEY}}"
            })
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "variable"
      }), ", ", _jsx(_components.code, {
        children: "loop"
      }), ", and ", _jsx(_components.code, {
        children: "parallel"
      }), " are reserved prefixes; a new block cannot use one as its normalized name. Loop and Parallel context resolve before workflow variables and block outputs. Environment variables use a separate syntax and cannot collide with angle-bracket references."]
    }), "\n", _jsxs(_components.p, {
      children: ["An unknown reference can remain unsubstituted. A reference to a known block that did not run resolves empty; see ", _jsx(_components.a, {
        href: "/workflows/connections",
        children: "connection syntax"
      }), " for the distinction."]
    }), "\n", _jsx(_components.h2, {
      id: "environment-variables",
      children: "Environment variables"
    }), "\n", _jsxs(_components.p, {
      children: ["Create key-value pairs under ", _jsx(_components.strong, {
        children: "Settings → Secrets"
      }), ", then type ", _jsx(_components.code, {
        children: "{{"
      }), " in a supported input to choose an available key:"]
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
        children: _jsx(_components.code, {
          children: _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "{{API_KEY}}"
            })
          })
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Names can contain only letters, numbers, and underscores. The Settings editor also requires the first character to be a letter or underscore."
    }), "\n", _jsxs(_components.p, {
      children: ["Most fields resolve secrets before their block runs. Function and Custom Tool code bind secret values separately at execution, preserving their exact string contents without inserting them into saved source code. Inside that code, ", _jsx(_components.code, {
        children: "{{KEY}}"
      }), " evaluates to a ", _jsx(_components.strong, {
        children: "string"
      }), ": use ", _jsx(_components.code, {
        children: "Number()"
      }), ", compare with ", _jsx(_components.code, {
        children: "'true'"
      }), ", or use ", _jsx(_components.code, {
        children: "JSON.parse()"
      }), " when another type is needed. See ", _jsx(_components.a, {
        href: "/workflows/blocks/function#placeholders-are-always-strings",
        children: "secret placeholders in code"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "personal-vs-workspace",
      children: "Personal vs. workspace"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Scope"
          }), _jsx(_components.th, {
            children: "Ownership and access"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Workspace"
            })
          }), _jsx(_components.td, {
            children: "Workspace-owned; available according to secret grants and workspace Admin access"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Personal"
            })
          }), _jsx(_components.td, {
            children: "Owned by a person; workspace Admin access alone does not grant access to another person's personal secret"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Existing explicit personal-secret grants can be honored during workflow resolution. This does not mean the current personal-secret UI offers a sharing action. See ", _jsx(_components.a, {
        href: "/platform/credentials",
        children: "Secrets"
      }), " for current ownership and access controls."]
    }), "\n", _jsx(_components.p, {
      children: "When an accessible workspace key and personal key share a name, the workspace value wins. The acting principal and execution surface determine which values may resolve."
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Protected secrets successfully resolved through ", _jsx(_components.code, {
          children: "{{KEY}}"
        }), " have exact-value masking in live block logs and stored traces, and exact values are projected back to placeholders before model input. Workspace secrets marked ", _jsx(_components.strong, {
          children: "Unredacted"
        }), " opt out of that protection. This is not a general filter for sensitive data or transformed secret values; read ", _jsx(_components.a, {
          href: "/platform/credentials#execution-log-protection",
          children: "execution log protection"
        }), " for its scope."]
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Use a secret for a raw API key or configuration value. Use a ", _jsx(_components.a, {
        href: "/platform/connected-accounts",
        children: "connected account"
      }), " or supported credential for OAuth and managed token refresh."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/variables",
          children: "Variables block"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/credentials",
          children: "Secrets"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/connections",
          children: "Connection syntax"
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
