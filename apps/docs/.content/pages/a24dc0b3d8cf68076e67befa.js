import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import __docsImage0 from "@/public/static/docs-captures/log-trace.webp";
import {Image} from '@/components/ui/image';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    h2: "h2",
    h3: "h3",
    li: "li",
    ol: "ol",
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
      children: ["Open ", _jsx(_components.strong, {
        children: "Logs"
      }), " to inspect a recorded workflow run. Start with its error, then follow the resolved inputs back to the block that supplied an unexpected value. The ", _jsx(_components.a, {
        href: "/logs-debugging/logging",
        children: "Run logs reference"
      }), " explains filters, refresh, the editor console, and snapshots."]
    }), "\n", _jsx(_components.h2, {
      id: "read-a-run-trace",
      children: "Read a run trace"
    }), "\n", _jsxs(_components.p, {
      children: ["Each run has a unique execution ID, a trigger, status, duration, and recorded cost in credits. Triggers include manual, API, schedule, webhook, MCP, and ", _jsx(_components.strong, {
        children: "Sim agent"
      }), " for runs started through Chat."]
    }), "\n", _jsxs(_components.p, {
      children: ["Select a run to open ", _jsx(_components.strong, {
        children: "Log Details"
      }), ". ", _jsx(_components.strong, {
        children: "Overview"
      }), " contains run metadata and available workflow input, output, cost, and files. ", _jsx(_components.strong, {
        children: "Trace"
      }), " shows timed spans for blocks, nested workflows, model requests, and tool calls. Access settings can hide trace, snapshot, or cost details."]
    }), "\n", _jsx(Image, {
      variant: "detail",
      background: "canyon",
      src: __docsImage0,
      alt: "Trace for the summarizer workflow, showing Start and Summarize update with their durations",
      width: 1036,
      height: 650
    }), "\n", _jsxs(_components.p, {
      children: ["Select a span to read its collapsible ", _jsx(_components.strong, {
        children: "Input"
      }), ", ", _jsx(_components.strong, {
        children: "Output"
      }), " or ", _jsx(_components.strong, {
        children: "Error"
      }), ", and any ", _jsx(_components.strong, {
        children: "Thinking"
      }), " or ", _jsx(_components.strong, {
        children: "Error message"
      }), " sections. Input shows the values after references resolve; output shows what that step returned. Compare these values with the ", _jsx(_components.a, {
        href: "/workflows/data-flow",
        children: "data references"
      }), " in your workflow."]
    }), "\n", _jsxs(_components.p, {
      children: ["Protected resolved secret values are masked in the log-facing copy. Workspace ", _jsx(_components.strong, {
        children: "Unredacted"
      }), " exceptions and transformed values have different boundaries; see ", _jsx(_components.a, {
        href: "/platform/credentials#execution-log-protection",
        children: "Execution log protection"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "A handled block error can appear in a successful run. For a failed run, find the unhandled error rather than assuming every error span caused the final status."
    }), "\n", _jsx(_components.h2, {
      id: "trace-a-failure-backward",
      children: "Trace a failure backward"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open the failed run and select its failed span in ", _jsx(_components.strong, {
          children: "Trace"
        }), ". Read the error message."]
      }), "\n", _jsxs(_components.li, {
        children: ["Expand ", _jsx(_components.strong, {
          children: "Input"
        }), " to see what the step received after references resolved."]
      }), "\n", _jsx(_components.li, {
        children: "Check required fields, types, and nested keys against the block's expected input."
      }), "\n", _jsx(_components.li, {
        children: "Find the upstream block referenced by the incorrect input. Inspect its output and confirm that it ran."
      }), "\n", _jsx(_components.li, {
        children: "Correct the reference, configuration, or upstream behavior, then run the workflow again."
      }), "\n", _jsx(_components.li, {
        children: "Compare the new trace with the failed run. Confirm that the input is correct and the step completes successfully."
      }), "\n"]
    }), "\n", _jsx(_components.h3, {
      id: "common-failures",
      children: "Common failures"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Failure"
          }), _jsx(_components.th, {
            children: "What to check"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Missing input"
          }), _jsx(_components.td, {
            children: "A required field is empty or its reference resolves to no value."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Wrong reference"
          }), _jsx(_components.td, {
            children: "The block or output field named in the reference does not exist."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Type mismatch"
          }), _jsx(_components.td, {
            children: "A step receives a string where it expects an object, or another incompatible type."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Missing nested key"
          }), _jsx(_components.td, {
            children: "The object exists, but the requested field does not."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Empty agent message"
          }), _jsxs(_components.td, {
            children: ["An ", _jsx(_components.a, {
              href: "/workflows/blocks/agent",
              children: "Agent"
            }), " returns no content for the next step to read."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "External error"
          }), _jsx(_components.td, {
            children: "A tool or API returns an error; inspect its message and request inputs."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Use a ", _jsx(_components.a, {
        href: "/workflows/blocks/function",
        children: "Function"
      }), " block to reshape a value when the next step expects a different structure."]
    }), "\n", _jsx(_components.h2, {
      id: "troubleshoot-in-chat",
      children: "Troubleshoot in Chat"
    }), "\n", _jsxs(_components.p, {
      children: ["When available on a failed run, select ", _jsx(_components.strong, {
        children: "Troubleshoot in Chat"
      }), " to give Sim its debugging context. This action depends on Chat being enabled and the run supporting troubleshooting. Verify any proposed fix by rerunning the workflow and comparing traces."]
    }), "\n", _jsx(_components.h2, {
      id: "retention",
      children: "Retention"
    }), "\n", _jsxs(_components.p, {
      children: ["Sim Cloud Free defaults to 30 days of log retention. Paid plans and billing-disabled deployments have no plan-based default expiry; configured policies can still remove older logs. See ", _jsx(_components.a, {
        href: "/platform/enterprise/data-retention",
        children: "Data retention"
      }), " for the effective policy and cleanup behavior."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/logs-debugging/logging",
          children: "Run logs"
        }), " for filters, details, console, and snapshots"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/logs-debugging/alerts",
          children: "Alerts"
        }), " for failure and operational notifications"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/workflows/data-flow",
          children: "Data flow"
        }), " for resolving block references"]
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
