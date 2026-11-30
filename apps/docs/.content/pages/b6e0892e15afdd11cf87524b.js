import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {BlockPreview, WorkflowPreview, VARIABLES_RETRY_WORKFLOW, VARIABLES_CONFIG_WORKFLOW} from '@/components/workflow-preview';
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
    ul: "ul",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsxs(_components.p, {
      children: ["The ", _jsx(_components.strong, {
        children: "Variables block"
      }), " updates variables created in the workflow's ", _jsx(_components.strong, {
        children: "Variables"
      }), " panel. Read their current values with ", _jsx(_components.code, {
        children: "<variable.name>"
      }), ". Each run starts from the panel's initial values."]
    }), "\n", _jsx(BlockPreview, {
      type: "variables"
    }), "\n", _jsx(_components.h2, {
      id: "update-a-counter",
      children: "Update a counter"
    }), "\n", _jsxs(_components.p, {
      children: ["Create a number variable ", _jsx(_components.code, {
        children: "retryCount"
      }), " with initial value ", _jsx(_components.code, {
        children: "0"
      }), ". In the retry pattern below, failed requests increment it until the While condition becomes false; a successful request sets it to ", _jsx(_components.code, {
        children: "3"
      }), " to end retries."]
    }), "\n", _jsxs(_components.p, {
      children: ["Calculate the next value in a Function block named ", _jsx(_components.strong, {
        children: "Increment"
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
        children: _jsx(_components.code, {
          children: _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "return"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " <"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "variable.retryCount"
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
              children: " + 1;"
            })]
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Then select ", _jsx(_components.code, {
        children: "retryCount"
      }), " in a Variables block and set its value to ", _jsx(_components.code, {
        children: "<increment.result>"
      }), "."]
    }), "\n", _jsx(WorkflowPreview, {
      workflow: VARIABLES_RETRY_WORKFLOW,
      height: 440
    }), "\n", _jsx(_components.h2, {
      id: "configuration",
      children: "Configuration"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Variable Assignments"
      }), " contains the variables to update and their new values. Select an existing variable, then enter a literal value or an earlier output, such as ", _jsx(_components.code, {
        children: "<api.data.email>"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "The block converts each value to the selected variable's type. It does not evaluate JavaScript arithmetic. Use a Function for calculations, then assign its result. A row with a value but no selected variable fails the block; empty rows are ignored."
    }), "\n", _jsx(_components.p, {
      children: "Assignments are written in order, but all references are resolved before the assignments run. A later row in the same block does not read a value just written by an earlier row."
    }), "\n", _jsx(_components.h2, {
      id: "outputs-and-scope",
      children: "Outputs and scope"
    }), "\n", _jsxs(_components.p, {
      children: ["Read variables from any block with ", _jsx(_components.code, {
        children: "<variable.name>"
      }), ", such as ", _jsx(_components.code, {
        children: "<variable.retryCount>"
      }), ". Assigned values are also available on the Variables block, for example ", _jsx(_components.code, {
        children: "<update.retryCount>"
      }), " for a block named ", _jsx(_components.strong, {
        children: "Update"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "Variables last for one execution. Multiple Variables blocks share the workflow's variable namespace, and a later assignment can overwrite an earlier value. Parallel branches share that namespace too; avoid concurrent writes to the same variable."
    }), "\n", _jsxs(_components.p, {
      children: ["References ignore case, whitespace, and periods. Avoid names that normalize to the same value, such as ", _jsx(_components.code, {
        children: "retryCount"
      }), " and ", _jsx(_components.code, {
        children: "Retry Count"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "store-configuration-for-later-steps",
      children: "Store configuration for later steps"
    }), "\n", _jsx(WorkflowPreview, {
      workflow: VARIABLES_CONFIG_WORKFLOW
    }), "\n", _jsxs(_components.p, {
      children: ["Create ", _jsx(_components.code, {
        children: "userId"
      }), " and ", _jsx(_components.code, {
        children: "userTier"
      }), " variables in the Variables panel. Assign their values from the API response once, then read them later with ", _jsx(_components.code, {
        children: "<variable.userTier>"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/variables",
          children: "Workflow variables"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/function",
          children: "Function"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/loop",
          children: "Loop"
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
