import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {BlockPreview, WorkflowPreview, WAIT_RATELIMIT_WORKFLOW, WAIT_FOLLOWUP_WORKFLOW} from '@/components/workflow-preview';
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
        children: "Wait block"
      }), " delays the next step. Choose an inline wait for seconds or a few minutes, or enable ", _jsx(_components.strong, {
        children: "Async"
      }), " to suspend the run and resume later."]
    }), "\n", _jsx(BlockPreview, {
      type: "wait"
    }), "\n", _jsx(_components.h2, {
      id: "space-out-requests",
      children: "Space out requests"
    }), "\n", _jsx(WorkflowPreview, {
      workflow: WAIT_RATELIMIT_WORKFLOW
    }), "\n", _jsx(_components.p, {
      children: "A two-second wait spaces the two API requests apart. It can also sit between polling attempts. Account for other branches and workflow runs when calculating an API's rate limit."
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
              children: "Wait Amount"
            })
          }), _jsxs(_components.td, {
            children: ["Positive duration. Defaults to ", _jsx(_components.code, {
              children: "10"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Unit"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Seconds"
            }), " or ", _jsx(_components.strong, {
              children: "Minutes"
            }), " with Async off; ", _jsx(_components.strong, {
              children: "Minutes"
            }), ", ", _jsx(_components.strong, {
              children: "Hours"
            }), ", or ", _jsx(_components.strong, {
              children: "Days"
            }), " with Async on."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Async"
            })
          }), _jsx(_components.td, {
            children: "Off: wait in the running execution, up to 5 minutes. On: suspend and schedule resumption, up to 30 days."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Async always suspends the run, even for a short duration. The resume poller picks it up after the scheduled time, so ", _jsx(_components.code, {
        children: "resumeAt"
      }), " is not an exact execution-time guarantee. Self-hosted deployments need their ", _jsx(_components.a, {
        href: "/platform/self-hosting/background-jobs",
        children: "resume scheduler"
      }), " configured for automatic resumption."]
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
              children: "<wait.status>"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "waiting"
            }), " for a suspended wait, ", _jsx(_components.code, {
              children: "completed"
            }), " for a finished inline wait, or ", _jsx(_components.code, {
              children: "cancelled"
            }), " when an inline wait is interrupted"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<wait.waitDuration>"
            })
          }), _jsx(_components.td, {
            children: "Requested duration in milliseconds"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<wait.resumeAt>"
            })
          }), _jsx(_components.td, {
            children: "Scheduled ISO resume timestamp for an async wait"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Stopping a run cancels an active wait. A delay extends the workflow's wall-clock completion time; log duration and resumed execution records describe execution separately."
    }), "\n", _jsx(_components.h2, {
      id: "send-a-delayed-follow-up",
      children: "Send a delayed follow-up"
    }), "\n", _jsx(WorkflowPreview, {
      workflow: WAIT_FOLLOWUP_WORKFLOW
    }), "\n", _jsx(_components.p, {
      children: "Enable Async and select two days to suspend the run before the follow-up step. Configure that step's messaging tool to send the notification."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/api",
          children: "API"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/human-in-the-loop",
          children: "Human in the loop"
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
