import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    li: "li",
    ol: "ol",
    p: "p",
    pre: "pre",
    span: "span",
    strong: "strong",
    ul: "ul",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsxs(_components.p, {
      children: ["Use a ", _jsx(_components.a, {
        href: "/workflows/triggers/sim",
        children: "Sim Workspace Events trigger"
      }), " to run an alert workflow when another workflow fails, slows down, exceeds a cost threshold, or goes quiet. Add delivery blocks for the channel you use, such as Slack, email, or an incident API."]
    }), "\n", _jsx(_components.h2, {
      id: "before-you-start",
      children: "Before you start"
    }), "\n", _jsx(_components.p, {
      children: "You need permission to create and deploy the alert workflow, a credential for its delivery service, and a watched test workflow where you can reproduce the condition."
    }), "\n", _jsx(_components.h2, {
      id: "example-notify-slack-after-repeated-failures",
      children: "Example: notify Slack after repeated failures"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Create a workflow with ", _jsx(_components.strong, {
          children: "Sim Workspace Events"
        }), " as its trigger."]
      }), "\n", _jsxs(_components.li, {
        children: ["Set ", _jsx(_components.strong, {
          children: "Event"
        }), " to ", _jsx(_components.strong, {
          children: "Consecutive Failures"
        }), " and ", _jsx(_components.strong, {
          children: "Consecutive Failures"
        }), " to ", _jsx(_components.code, {
          children: "3"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Select the source ", _jsx(_components.strong, {
          children: "Workflows"
        }), ". Leave the field empty to watch the workspace."]
      }), "\n", _jsx(_components.li, {
        children: "Add a Slack block that sends a message to your incident channel. Choose the intended Slack account and channel."
      }), "\n", _jsxs(_components.li, {
        children: ["Include the trigger's ", _jsx(_components.code, {
          children: "workflowName"
        }), " and ", _jsx(_components.code, {
          children: "triggeringRun.runId"
        }), " in the message using the reference picker. For a trigger named ", _jsx(_components.code, {
          children: "workspaceevent"
        }), ", the message can be:"]
      }), "\n"]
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
              children: "Workflow <workspaceevent.workflowName> has failed repeatedly."
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "Latest run: <workspaceevent.triggeringRun.runId>"
            })
          })]
        })
      })
    }), "\n", _jsxs(_components.ol, {
      start: "6",
      children: ["\n", _jsx(_components.li, {
        children: "Deploy the alert workflow to activate it."
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "verify-the-alert",
      children: "Verify the alert"
    }), "\n", _jsxs(_components.p, {
      children: ["Trigger three consecutive failures in a watched test workflow. Inspect the alert workflow's ", _jsx(_components.a, {
        href: "/logs-debugging",
        children: "run log"
      }), ", confirm its delivery block completed, and check the Slack message for the source workflow and run ID."]
    }), "\n", _jsx(_components.h2, {
      id: "choose-another-condition",
      children: "Choose another condition"
    }), "\n", _jsxs(_components.p, {
      children: ["Choose ", _jsx(_components.strong, {
        children: "Run Error"
      }), " to respond to each failed run. Other conditions include failure rate, error count, latency, cost, and inactivity. Cost thresholds use credits. See the ", _jsx(_components.a, {
        href: "/workflows/triggers/sim",
        children: "event and rule reference"
      }), " for settings, defaults, and event-specific outputs."]
    }), "\n", _jsxs(_components.p, {
      children: ["Run-backed alert rules have a one-hour cooldown after firing. ", _jsx(_components.strong, {
        children: "No Activity"
      }), " has a per-watched-workflow cooldown of at least one hour or the inactivity window, whichever is longer. Plain events such as Run Error have no rule cooldown. Rate-based rules need at least five runs in their window. A subscription does not receive events about its own workflow, and runs started by this trigger do not emit new workspace events."]
    }), "\n", _jsx(_components.h2, {
      id: "if-an-alert-is-missing",
      children: "If an alert is missing"
    }), "\n", _jsx(_components.p, {
      children: "Delivery behavior comes from the action blocks you configure. Check that the alert workflow is deployed, the source workflow matches its filter, the condition and cooldown allow it to fire, and the delivery block completed successfully."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/workflows/triggers/sim",
          children: "Sim Workspace Events"
        }), " for event settings and outputs"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/logs-debugging",
          children: "Logs"
        }), " for tracing a failed alert run"]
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
