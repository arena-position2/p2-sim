import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {BlockPreview, WorkflowPreview, RESPONSE_API_WORKFLOW, RESPONSE_ERROR_WORKFLOW} from '@/components/workflow-preview';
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
    ul: "ul",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsxs(_components.p, {
      children: ["The ", _jsx(_components.strong, {
        children: "Response block"
      }), " ends a workflow with a response you define. It controls the custom HTTP response on API surfaces that support block-defined responses; the v2 API keeps its own run-result envelope and HTTP contract."]
    }), "\n", _jsx(BlockPreview, {
      type: "response"
    }), "\n", _jsx(_components.h2, {
      id: "return-an-answer",
      children: "Return an answer"
    }), "\n", _jsx(WorkflowPreview, {
      workflow: RESPONSE_API_WORKFLOW
    }), "\n", _jsxs(_components.p, {
      children: ["Set the response body to include ", _jsx(_components.code, {
        children: "<agent.content>"
      }), " and status to ", _jsx(_components.code, {
        children: "200"
      }), ". See ", _jsx(_components.a, {
        href: "/workflows/deployment/api",
        children: "API deployment"
      }), " for the response format of the endpoint you call."]
    }), "\n", _jsx(_components.h2, {
      id: "configuration",
      children: "Configuration"
    }), "\n", _jsx(_components.h3, {
      id: "response-data-mode",
      children: "Response data mode"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Builder"
      }), " defines typed fields in ", _jsx(_components.strong, {
        children: "Response Structure"
      }), ". ", _jsx(_components.strong, {
        children: "Editor"
      }), " uses ", _jsx(_components.strong, {
        children: "Response Data"
      }), ", a JSON editor. Both can reference earlier block outputs and workflow variables:"]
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
              children: "query"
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
              children: " \"<start.input>\""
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
              children: "  \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "answer"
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
              children: " \"<agent.content>\""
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
              children: "  \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "model"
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
              children: " \"<agent.model>\""
            })]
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
    }), "\n", _jsx(_components.p, {
      children: "Nested objects and arrays are supported. Build branch-specific responses from values produced on that branch; a known block that did not run has no output."
    }), "\n", _jsx(_components.h3, {
      id: "status-code-and-headers",
      children: "Status code and headers"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Status Code"
      }), " defaults to ", _jsx(_components.code, {
        children: "200"
      }), ". Use success or error statuses that match the outcome, such as ", _jsx(_components.code, {
        children: "201"
      }), ", ", _jsx(_components.code, {
        children: "400"
      }), ", ", _jsx(_components.code, {
        children: "404"
      }), ", or ", _jsx(_components.code, {
        children: "500"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Response Headers"
      }), " accepts key-value pairs, for example ", _jsx(_components.code, {
        children: "Cache-Control: no-cache"
      }), " or ", _jsx(_components.code, {
        children: "X-API-Version: 1.0"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Custom HTTP responses are serialized as JSON with ", _jsx(_components.code, {
        children: "Content-Type: application/json"
      }), " and ", _jsx(_components.code, {
        children: "X-Content-Type-Options: nosniff"
      }), ". Cookie, redirect, security-policy, CORS, and transport headers are ignored. Ordinary custom headers and cache directives are preserved. The selected API surface can apply additional response rules."]
    }), "\n", _jsx(_components.h2, {
      id: "terminal-behavior",
      children: "Terminal behavior"
    }), "\n", _jsxs(_components.p, {
      children: ["The first Response block to run fixes the final output and ends the workflow. Its ", _jsx(_components.code, {
        children: "data"
      }), ", ", _jsx(_components.code, {
        children: "status"
      }), ", and ", _jsx(_components.code, {
        children: "headers"
      }), " describe the selected response; no downstream block runs after it. Without a Response block, terminal block output determines the final result. Multiple terminal branches can finish in different orders, so use a Response when the API needs an explicit result."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "Avoid Response on a parallel branch alongside important side effects. Other branches may already have run, still be running, or never start when the response ends the run."
      })
    }), "\n", _jsxs(_components.p, {
      children: ["A ", _jsx(_components.a, {
        href: "/workflows/triggers/webhook",
        children: "Webhook trigger"
      }), " acknowledges its request after queueing the run. Configure the trigger's response to change that acknowledgement; a downstream Response block does not change it."]
    }), "\n", _jsx(_components.h2, {
      id: "return-a-status-for-each-outcome",
      children: "Return a status for each outcome"
    }), "\n", _jsx(WorkflowPreview, {
      workflow: RESPONSE_ERROR_WORKFLOW
    }), "\n", _jsxs(_components.p, {
      children: ["Connect a Condition's valid branch to a ", _jsx(_components.code, {
        children: "200"
      }), " response and invalid branch to a ", _jsx(_components.code, {
        children: "400"
      }), " response. Keep a consistent body shape across both outcomes."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/deployment/api",
          children: "API deployment"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/condition",
          children: "Condition"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/router",
          children: "Router"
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
