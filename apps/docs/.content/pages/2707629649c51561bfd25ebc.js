import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import __docsImage0 from "@/public/static/docs-captures/logs.webp";
import {Image} from '@/components/ui/image';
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
      children: ["Use ", _jsx(_components.strong, {
        children: "Logs"
      }), " to find recorded runs in your workspace. Use the workflow builder's console to watch a manual or chat run as it executes. For a debugging procedure, see ", _jsx(_components.a, {
        href: "/logs-debugging",
        children: "Trace a failure"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "find-a-run",
      children: "Find a run"
    }), "\n", _jsx(_components.p, {
      children: "The list shows workflow, date, status, cost in credits, trigger, and duration. Filter by time range, status, trigger, folder, or workflow. Search text matches run IDs; it does not search arbitrary input or output text. Structured filters also support date, duration, and cost. For example:"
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
              children: "status:error workflow:\"Support\" duration:>5s"
            })
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["The list holds a stable snapshot. Select ", _jsx(_components.strong, {
        children: "Refresh"
      }), ", ", _jsx(_components.strong, {
        children: "N new logs"
      }), ", or ", _jsx(_components.strong, {
        children: "Updates available"
      }), " to load new or changed runs. With editing access, select ", _jsx(_components.strong, {
        children: "Export"
      }), " to download a CSV using the current filters."]
    }), "\n", _jsx(Image, {
      src: __docsImage0,
      alt: "Workspace Logs list with workflow, date, status, credits, trigger, and duration columns",
      width: 2400,
      height: 482,
      variant: "overview",
      background: "canyon"
    }), "\n", _jsx(_components.h2, {
      id: "read-log-details",
      children: "Read log details"
    }), "\n", _jsxs(_components.p, {
      children: ["Select an entry to open ", _jsx(_components.strong, {
        children: "Log Details"
      }), ". The run records its execution ID, workflow ID, trigger, start and end timestamps, duration in milliseconds, final output, trace spans, and associated files where available. Use the copy controls to copy identifiers or data."]
    }), "\n", _jsx(_components.h3, {
      id: "overview",
      children: "Overview"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Overview"
      }), " shows run metadata and available ", _jsx(_components.strong, {
        children: "Workflow Input"
      }), ", ", _jsx(_components.strong, {
        children: "Workflow Output"
      }), ", and cost details. Current usage-ledger itemization can include ", _jsx(_components.strong, {
        children: "Base Run"
      }), ", model and tool usage, and token totals. Older runs may have a total without itemized rows."]
    }), "\n", _jsx(_components.h3, {
      id: "trace",
      children: "Trace"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Trace"
      }), " shows the block and child spans with their timing and status. Select a span to inspect stacked, collapsible ", _jsx(_components.strong, {
        children: "Input"
      }), ", ", _jsx(_components.strong, {
        children: "Output"
      }), " or ", _jsx(_components.strong, {
        children: "Error"
      }), ", and any ", _jsx(_components.strong, {
        children: "Thinking"
      }), " or ", _jsx(_components.strong, {
        children: "Error message"
      }), " sections. Inputs contain resolved variable values and referenced outputs. Structured data can be inspected and copied; agent text can render as Markdown."]
    }), "\n", _jsxs(_components.p, {
      children: ["Workspace access settings govern which trace, workflow data, snapshot, and cost details are visible. Protected resolved secret values are masked in the log-facing copy, subject to documented exceptions. See ", _jsx(_components.a, {
        href: "/platform/enterprise/access-control",
        children: "Permission groups"
      }), " and ", _jsx(_components.a, {
        href: "/platform/credentials#execution-log-protection",
        children: "Execution log protection"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "watch-a-manual-run",
      children: "Watch a manual run"
    }), "\n", _jsxs(_components.p, {
      children: ["During manual or chat runs, the workflow builder's console highlights active blocks and shows outputs as they complete, per-block timing, and success or error status. Select a block and use its ", _jsx(_components.strong, {
        children: "Output"
      }), " and ", _jsx(_components.strong, {
        children: "Input"
      }), " tabs to inspect values as a typed tree. These console tabs are separate from the recorded run's trace sections."]
    }), "\n", _jsx(_components.h2, {
      id: "open-the-run-snapshot",
      children: "Open the run snapshot"
    }), "\n", _jsxs(_components.p, {
      children: ["Select ", _jsx(_components.strong, {
        children: "View Snapshot"
      }), " to inspect the saved workflow structure, block configurations, and connections from that run, where available. Inspect its blocks and recorded inputs and outputs to compare the version that ran with your current draft."]
    }), "\n", _jsxs(_components.p, {
      children: ["Some older migrated logs have no saved workflow state and show ", _jsx(_components.strong, {
        children: "Logged State Not Found"
      }), ". A log's existence does not guarantee that a snapshot is available or that your access settings allow it."]
    }), "\n", _jsx(_components.h2, {
      id: "retention",
      children: "Retention"
    }), "\n", _jsxs(_components.p, {
      children: ["Sim Cloud Free defaults to 30 days. Paid plans and billing-disabled deployments have no plan-based default log expiry. Organization or workspace policies can change effective retention; cleanup removes expired data rather than providing a recoverable archive. See ", _jsx(_components.a, {
        href: "/platform/enterprise/data-retention",
        children: "Data retention"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/logs-debugging",
          children: "Debug a run"
        }), " for tracing errors through resolved values"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/logs-debugging/alerts",
          children: "Alerts"
        }), " for notifications on failures and slow runs"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/platform/costs",
          children: "Costs"
        }), " for run charges and credit units"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/api-reference/getting-started",
          children: "API getting started"
        }), " for programmatic log access"]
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
