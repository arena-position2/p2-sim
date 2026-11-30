import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {COMBINATION_WORKFLOW, CONCURRENCY_WORKFLOW, ERROR_PATH_WORKFLOW, ROUTING_WORKFLOW, WorkflowPreview} from '@/components/workflow-preview';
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
    children: [_jsx(_components.p, {
      children: "Sim orders a run from its connections. A block becomes ready when the active upstream blocks it depends on have finished."
    }), "\n", _jsx(_components.h2, {
      id: "blocks-run-as-soon-as-they-can",
      children: "Blocks run as soon as they can"
    }), "\n", _jsx(_components.p, {
      children: "Independent blocks can execute at the same time:"
    }), "\n", _jsx(WorkflowPreview, {
      workflow: CONCURRENCY_WORKFLOW,
      height: 220
    }), "\n", _jsx(_components.p, {
      children: "Customer Support and Deep Researcher each depend only on Start, so neither waits for the other."
    }), "\n", _jsx(_components.h2, {
      id: "a-block-waits-for-all-its-inputs",
      children: "A block waits for all its inputs"
    }), "\n", _jsx(_components.p, {
      children: "When several blocks feed one block, it waits for every feeder on an active path, then runs once with their outputs available. An unselected branch does not hold up the join."
    }), "\n", _jsx(WorkflowPreview, {
      workflow: COMBINATION_WORKFLOW,
      height: 220
    }), "\n", _jsx(_components.p, {
      children: "Combine runs after both agents finish. It reads each output by name; you do not need a separate merge operation to make those outputs available."
    }), "\n", _jsxs(_components.p, {
      children: ["If several branches end without joining, the last terminal block to finish supplies the default workflow result. Use a final block or ", _jsx(_components.a, {
        href: "/workflows/blocks/response",
        children: "Response"
      }), " to choose the result explicitly."]
    }), "\n", _jsx(_components.h2, {
      id: "branches-follow-one-path",
      children: "Branches follow one path"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.a, {
        href: "/workflows/blocks/condition",
        children: "Condition"
      }), " selects a branch using a rule. ", _jsx(_components.a, {
        href: "/workflows/blocks/router",
        children: "Router"
      }), " lets a model choose a route. Only the selected path runs:"]
    }), "\n", _jsx(WorkflowPreview, {
      workflow: ROUTING_WORKFLOW,
      height: 400
    }), "\n", _jsxs(_components.p, {
      children: ["A skipped block produces no output. A reference to that known block resolves empty; see ", _jsx(_components.a, {
        href: "/workflows/connections",
        children: "connection syntax"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.a, {
        href: "/workflows/blocks/loop",
        children: "Loop"
      }), " repeats its inner blocks over a collection, a count, or a condition. ", _jsx(_components.a, {
        href: "/workflows/blocks/parallel",
        children: "Parallel"
      }), " runs inner blocks for several items at once. Their item/index context and block outputs are scoped to the iteration or branch, but workflow variables are shared across the run. Avoid concurrent writes to the same variable."]
    }), "\n", _jsx(Callout, {
      type: "info",
      children: _jsx(_components.p, {
        children: "Sim tracks calls between workflows through Workflow blocks, MCP tools, and API blocks. It rejects a call chain at the 25-hop limit, preventing unbounded recursion through those paths."
      })
    }), "\n", _jsx(_components.h2, {
      id: "when-a-block-fails",
      children: "When a block fails"
    }), "\n", _jsxs(_components.p, {
      children: ["An unhandled block error fails the run. Already-running blocks may finish, but no new work starts. Connect the block's ", _jsx(_components.strong, {
        children: "error port"
      }), " to handle the failure and continue along an error path:"]
    }), "\n", _jsx(WorkflowPreview, {
      workflow: ERROR_PATH_WORKFLOW,
      height: 260
    }), "\n", _jsx(_components.p, {
      children: "When throwError fails, handleError runs through the red error port; handleSuccess is skipped. A handled error can appear in the trace without failing the whole run."
    }), "\n", _jsx(_components.p, {
      children: "For an API block, non-2xx HTTP responses, network failures, and timeouts follow its error behavior. Do not expect a normal downstream status check to catch an unsuccessful request."
    }), "\n", _jsx(_components.h2, {
      id: "how-long-a-run-can-take",
      children: "How long a run can take"
    }), "\n", _jsx(_components.p, {
      children: "Current billing-enabled defaults are:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Plan"
          }), _jsx(_components.th, {
            children: "Synchronous run"
          }), _jsx(_components.th, {
            children: "Asynchronous run"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Community"
          }), _jsx(_components.td, {
            children: "5 minutes"
          }), _jsx(_components.td, {
            children: "90 minutes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Pro / Max / Team"
          }), _jsx(_components.td, {
            children: "50 minutes"
          }), _jsx(_components.td, {
            children: "90 minutes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Enterprise"
          }), _jsx(_components.td, {
            children: "50 minutes"
          }), _jsx(_components.td, {
            children: "90 minutes; configurable up to 7 days"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["The effective policy and deployment configuration determine the limit. An async API caller can shorten the account policy with ", _jsx(_components.code, {
        children: "executionTimeoutSeconds"
      }), ", but cannot extend it. A timeout fails the run with ", _jsx(_components.code, {
        children: "Execution timed out"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Large loops and slow model or API calls can use up the budget. Batch a large collection or use ", _jsx(_components.a, {
        href: "/workflows/deployment/api#asynchronous",
        children: "async API execution"
      }), " when appropriate. Async runs still have a limit."]
    }), "\n", _jsxs(_components.p, {
      children: ["Billing-disabled self-hosted deployments run without a plan-based timeout by default. Operators can set execution timeout environment variables; see ", _jsx(_components.a, {
        href: "/platform/self-hosting/environment-variables#limits",
        children: "self-hosted limits"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "watching-a-run",
      children: "Watching a run"
    }), "\n", _jsxs(_components.p, {
      children: ["The workflow builder shows live block states while an editor run executes. Open ", _jsx(_components.a, {
        href: "/logs-debugging",
        children: "Logs"
      }), " to inspect recorded inputs, outputs, and errors. Available history depends on access and retention; a request rejected before a run starts may not have an execution log."]
    }), "\n", _jsxs(_components.p, {
      children: ["Editor runs use the draft. API, chat, MCP, and automatic trigger runs normally use a deployed snapshot; ", _jsx(_components.a, {
        href: "/workflows/deployment",
        children: "deployment"
      }), " explains updates and the v2 API's explicit manual draft mode."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/data-flow",
          children: "How blocks pass data"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/deployment",
          children: "Deployment"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/logs-debugging",
          children: "Logs"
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
