import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {BlockPreview, WorkflowPreview, WORKFLOW_CALL_WORKFLOW} from '@/components/workflow-preview';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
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
        children: "Workflow block"
      }), " calls another workflow in the same workspace and waits for it to finish. Editor runs use the child's draft; deployed parent runs use its active deployment."]
    }), "\n", _jsx(BlockPreview, {
      type: "workflow"
    }), "\n", _jsx(_components.h2, {
      id: "call-a-child-workflow",
      children: "Call a child workflow"
    }), "\n", _jsx(WorkflowPreview, {
      workflow: WORKFLOW_CALL_WORKFLOW
    }), "\n", _jsxs(_components.p, {
      children: ["In the child ", _jsx(_components.code, {
        children: "enrich-lead"
      }), ", define a Start field named ", _jsx(_components.code, {
        children: "input"
      }), ". Select that workflow in the parent and map ", _jsx(_components.strong, {
        children: "Inputs → input"
      }), " to ", _jsx(_components.code, {
        children: "<start.input>"
      }), ". Read the result downstream as ", _jsx(_components.code, {
        children: "<workflow.result>"
      }), "."]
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
              children: "Select Workflow"
            })
          }), _jsx(_components.td, {
            children: "Pick the child. The selector excludes the current workflow."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Workflow ID"
            })
          }), _jsx(_components.td, {
            children: "Advanced alternative for entering an ID or reference. The child still must be authorized in the same workspace."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Inputs"
            })
          }), _jsxs(_components.td, {
            children: ["Map each field defined in the child's Start schema to a literal or parent output. The child reads a field named ", _jsx(_components.code, {
              children: "lead"
            }), " with ", _jsx(_components.code, {
              children: "<start.lead>"
            }), "."]
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "When Workflow is attached as an Agent tool, configure the named child inputs in its tool configuration."
    }), "\n", _jsxs(_components.p, {
      children: ["Older workflows can contain the legacy Workflow block, which shows ", _jsx(_components.strong, {
        children: "Input Variable"
      }), " instead of ", _jsx(_components.strong, {
        children: "Inputs"
      }), ". That value reaches the child as ", _jsx(_components.code, {
        children: "<start.input>"
      }), ". Its separate ", _jsx(_components.strong, {
        children: "Workflow Inputs"
      }), " mapper appears only when that legacy block is attached as an Agent tool. New blocks use the child's named Start schema."]
    }), "\n", _jsx(_components.p, {
      children: "Child workflows use their own configured blocks and tools. Workspace credentials and environment access remain subject to the execution's authorization context; the parent's tool list is not copied into the child."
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
              children: "<workflow.result>"
            })
          }), _jsx(_components.td, {
            children: "Child's final workflow output"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<workflow.success>"
            })
          }), _jsx(_components.td, {
            children: "Whether the child completed successfully"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<workflow.error>"
            })
          }), _jsx(_components.td, {
            children: "Failure information when present"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<workflow.childWorkflowName>"
            })
          }), _jsx(_components.td, {
            children: "Child workflow name"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<workflow.childWorkflowId>"
            })
          }), _jsx(_components.td, {
            children: "Child workflow ID"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "A child failure raises an error in the parent. Connect the Workflow block's error port to recover; a normal downstream step is not a failure handler."
    }), "\n", _jsx(_components.h2, {
      id: "drafts-and-deployments",
      children: "Drafts and deployments"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Badge"
          }), _jsx(_components.th, {
            children: "Meaning"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Deployed"
            })
          }), _jsx(_components.td, {
            children: "The child has an active deployment. A deployed parent uses it; an editor parent still uses the draft."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Undeployed"
            })
          }), _jsx(_components.td, {
            children: "No active deployment. Editor runs can use the draft; deployed parent runs require a deployment."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Redeploy"
            })
          }), _jsx(_components.td, {
            children: "The child's draft changed since deployment. Redeploy to make those changes available to deployed parent runs."
          })]
        })]
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "Deploy the child before deploying its parent. Editing a child draft does not update the version used by deployed parents until the child is redeployed."
      })
    }), "\n", _jsx(_components.h2, {
      id: "nested-calls",
      children: "Nested calls"
    }), "\n", _jsxs(_components.p, {
      children: ["The selector blocks direct self-selection, and Sim tracks nested calls with the internal ", _jsx(_components.code, {
        children: "X-Sim-Via"
      }), " chain. The maximum call-chain depth is 25 hops; a request that exceeds it is rejected with ", _jsx(_components.code, {
        children: "409"
      }), ". Keep reusable child workflows focused and avoid cycles."]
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
          href: "/workflows/connections",
          children: "Connections and error paths"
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
