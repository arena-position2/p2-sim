import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {BlockPreview, WorkflowPreview, ROUTER_TRIAGE_WORKFLOW, ROUTER_CLASSIFY_WORKFLOW} from '@/components/workflow-preview';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    h3: "h3",
    li: "li",
    p: "p",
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
        children: "Router block"
      }), " selects a path by matching context to route descriptions. Use it for intent or unstructured text. Use ", _jsx(_components.a, {
        href: "/workflows/blocks/condition",
        children: "Condition"
      }), " for an exact boolean rule that needs no model tokens."]
    }), "\n", _jsx(BlockPreview, {
      type: "router"
    }), "\n", _jsx(_components.h2, {
      id: "triage-a-request",
      children: "Triage a request"
    }), "\n", _jsx(WorkflowPreview, {
      workflow: ROUTER_TRIAGE_WORKFLOW
    }), "\n", _jsxs(_components.p, {
      children: ["Pass ", _jsx(_components.code, {
        children: "<start.input>"
      }), " as Context, describe Sales, Support, and Billing routes, and connect each port to its handler. Also connect the error port for requests that fit no route."]
    }), "\n", _jsx(_components.h2, {
      id: "configuration",
      children: "Configuration"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Field"
          }), _jsx(_components.th, {
            children: "Behavior"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Context"
            })
          }), _jsxs(_components.td, {
            children: ["Text to analyze, often ", _jsx(_components.code, {
              children: "<start.input>"
            }), " or ", _jsx(_components.code, {
              children: "<agent.content>"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Routes"
            })
          }), _jsx(_components.td, {
            children: "Each route has a title and a description of when to choose it. It adds a separate output port."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Model"
            })
          }), _jsxs(_components.td, {
            children: ["Defaults to ", _jsx(_components.code, {
              children: "claude-sonnet-5-5"
            }), ". Select a supported model, including a compatible local Ollama or vLLM model."]
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Make descriptions specific and distinguishable. For example, “Payments, invoices, and refunds” separates Billing from general product support. Test the routes on representative requests rather than assuming a larger model always routes more accurately."
    }), "\n", _jsx(_components.p, {
      children: "Sim Cloud supplies credentials for supported hosted models. Other models and self-hosted deployments can require your own credentials."
    }), "\n", _jsx(_components.h3, {
      id: "fallback-models",
      children: "Fallback models"
    }), "\n", _jsxs(_components.p, {
      children: ["Under ", _jsx(_components.strong, {
        children: "Additional fields"
      }), ", add up to five fallbacks. ", _jsx(_components.strong, {
        children: "Retry on fail"
      }), " exhausts the selected model's attempts first; each fallback is then tried once using the same context and routes. This behavior also applies to legacy Router blocks."]
    }), "\n", _jsxs(_components.p, {
      children: ["Hosted models use workspace BYOK or platform credentials where available. Same-provider fallbacks reuse the selected model's key; a different provider can need a secret selected on its row. Auto cannot be a fallback. A completed ", _jsx(_components.code, {
        children: "NO_MATCH"
      }), " decision does not trigger another model request."]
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
              children: "<router.selectedRoute>"
            })
          }), _jsx(_components.td, {
            children: "Selected route ID"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<router.reasoning>"
            })
          }), _jsx(_components.td, {
            children: "Explanation of the decision"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<router.context>"
            })
          }), _jsx(_components.td, {
            children: "Analyzed context"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<router.model>"
            })
          }), _jsx(_components.td, {
            children: "Model that answered"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<router.tokens>"
            })
          }), _jsx(_components.td, {
            children: "Token usage"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<router.cost>"
            })
          }), _jsxs(_components.td, {
            children: ["Estimated cost in USD, as an object with ", _jsx(_components.code, {
              children: "input"
            }), ", ", _jsx(_components.code, {
              children: "output"
            }), ", and ", _jsx(_components.code, {
              children: "total"
            }), "; read ", _jsx(_components.code, {
              children: "<router.cost.total>"
            }), " for the total"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<router.selectedPath>"
            })
          }), _jsxs(_components.td, {
            children: ["Destination object with ", _jsx(_components.code, {
              children: "blockId"
            }), ", ", _jsx(_components.code, {
              children: "blockType"
            }), ", and ", _jsx(_components.code, {
              children: "blockTitle"
            })]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["An unconnected route returns ", _jsx(_components.code, {
        children: "selectedPath"
      }), " with ", _jsx(_components.code, {
        children: "blockId: \"\""
      }), ", ", _jsx(_components.code, {
        children: "blockType: \"unknown\""
      }), ", and ", _jsx(_components.code, {
        children: "blockTitle"
      }), " set to the chosen route's title."]
    }), "\n", _jsxs(_components.p, {
      children: ["The Logs UI and run-resource API use credits. See ", _jsx(_components.a, {
        href: "/platform/costs",
        children: "Costs"
      }), " for units and billing behavior."]
    }), "\n", _jsx(_components.p, {
      children: "Only the selected path runs. There is no fixed route-count limit, but overlapping descriptions become harder to distinguish as routes grow."
    }), "\n", _jsx(_components.h2, {
      id: "handle-unmatched-requests",
      children: "Handle unmatched requests"
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["If no route fits, the model's ", _jsx(_components.code, {
          children: "NO_MATCH"
        }), " decision raises a routing error. Connect the error port to a fallback handler; it is not a normal successful route output."]
      })
    }), "\n", _jsx(_components.p, {
      children: "The model is instructed to prefer a fitting route and use NO_MATCH when all routes are unrelated. This remains a model judgment, so validate routes before using them for consequential actions."
    }), "\n", _jsx(_components.h2, {
      id: "route-to-child-workflows",
      children: "Route to child workflows"
    }), "\n", _jsx(WorkflowPreview, {
      workflow: ROUTER_CLASSIFY_WORKFLOW
    }), "\n", _jsx(_components.p, {
      children: "A Product route can call a product-intake workflow while Bug report calls bug triage. The same structure can separate enterprise leads from self-service onboarding."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/condition",
          children: "Condition"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/workflow",
          children: "Workflow"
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
