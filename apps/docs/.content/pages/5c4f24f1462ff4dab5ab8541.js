import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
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
      children: ["The ", _jsx(_components.strong, {
        children: "Logs block"
      }), " finds workflow runs in the current workspace and reads their details. Use it to investigate failures or summarize runs without loading every trace at once."]
    }), "\n", _jsx(_components.h2, {
      id: "find-failed-runs",
      children: "Find failed runs"
    }), "\n", _jsxs(_components.p, {
      children: ["Name the query block ", _jsx(_components.strong, {
        children: "Find Runs"
      }), " and the detail block ", _jsx(_components.strong, {
        children: "Details"
      }), " so the references below match."]
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Set ", _jsx(_components.strong, {
          children: "Operation"
        }), " to ", _jsx(_components.strong, {
          children: "Query Logs"
        }), ", ", _jsx(_components.strong, {
          children: "Status"
        }), " to ", _jsx(_components.code, {
          children: "error"
        }), ", and ", _jsx(_components.strong, {
          children: "Time Range"
        }), " to ", _jsx(_components.strong, {
          children: "Past 24 hours"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Pass ", _jsx(_components.code, {
          children: "<findruns.runIds>"
        }), " to a ForEach Loop."]
      }), "\n", _jsxs(_components.li, {
        children: ["Inside the loop, use ", _jsx(_components.strong, {
          children: "Get Run Details"
        }), " with ", _jsx(_components.code, {
          children: "<loop.currentItem>"
        }), " as ", _jsx(_components.strong, {
          children: "Run ID"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Inspect ", _jsx(_components.code, {
          children: "<details.traceSpans>"
        }), " or pass the protected trace to an Agent for diagnosis."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["A ", _jsx(_components.a, {
        href: "/workflows/triggers/sim",
        children: "Sim trigger"
      }), " can supply a ", _jsx(_components.code, {
        children: "runId"
      }), " directly, so you can skip the query when handling a specific run event."]
    }), "\n", _jsx(_components.h2, {
      id: "configuration",
      children: "Configuration"
    }), "\n", _jsx(_components.h3, {
      id: "query-logs",
      children: "Query logs"
    }), "\n", _jsx(_components.p, {
      children: "Returns matching run IDs. Newest first is the default order."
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
              children: "Workflows"
            })
          }), _jsx(_components.td, {
            children: "Select workflows, or leave empty for all. Advanced mode accepts comma-separated IDs."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Status"
            })
          }), _jsxs(_components.td, {
            children: ["Filter by ", _jsx(_components.code, {
              children: "info"
            }), ", ", _jsx(_components.code, {
              children: "error"
            }), ", ", _jsx(_components.code, {
              children: "running"
            }), ", ", _jsx(_components.code, {
              children: "pending"
            }), ", or ", _jsx(_components.code, {
              children: "cancelled"
            }), "; leave empty for all."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Triggers"
            })
          }), _jsxs(_components.td, {
            children: ["Select trigger types, or leave empty for all. Advanced mode accepts comma-separated types such as ", _jsx(_components.code, {
              children: "api"
            }), ", ", _jsx(_components.code, {
              children: "schedule"
            }), ", or ", _jsx(_components.code, {
              children: "slack"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Time Range"
            })
          }), _jsxs(_components.td, {
            children: ["All time or a preset from 30 minutes to 30 days. Advanced ", _jsx(_components.strong, {
              children: "Start Date"
            }), " and ", _jsx(_components.strong, {
              children: "End Date"
            }), " accept ISO timestamps."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Cost"
            })
          }), _jsx(_components.td, {
            children: "Compare cost with a credit threshold, such as at least 10 credits."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Duration"
            })
          }), _jsx(_components.td, {
            children: "Compare duration with a threshold in milliseconds."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Limit"
            })
          }), _jsx(_components.td, {
            children: "Maximum IDs returned: default 100, maximum 200."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Sort By"
            }), " / ", _jsx(_components.strong, {
              children: "Sort Order"
            })]
          }), _jsx(_components.td, {
            children: "Advanced sorting by date, duration, cost, or status, ascending or descending."
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "get-run-details",
      children: "Get run details"
    }), "\n", _jsxs(_components.p, {
      children: ["Enter one ", _jsx(_components.strong, {
        children: "Run ID"
      }), " to fetch its protected trace, final output, and run metadata."]
    }), "\n", _jsx(_components.h2, {
      id: "outputs",
      children: "Outputs"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Operation"
          }), _jsx(_components.th, {
            children: "Outputs"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Query Logs"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "runIds"
            }), ": matching IDs; ", _jsx(_components.code, {
              children: "count"
            }), ": IDs returned"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Get Run Details"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "runId"
            }), ", ", _jsx(_components.code, {
              children: "workflowId"
            }), ", ", _jsx(_components.code, {
              children: "workflowName"
            }), ", ", _jsx(_components.code, {
              children: "status"
            }), ", ", _jsx(_components.code, {
              children: "trigger"
            }), ", ", _jsx(_components.code, {
              children: "startedAt"
            }), ", ", _jsx(_components.code, {
              children: "durationMs"
            }), ", ", _jsx(_components.code, {
              children: "cost"
            }), ", ", _jsx(_components.code, {
              children: "traceSpans"
            }), ", ", _jsx(_components.code, {
              children: "finalOutput"
            })]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Read a block named ", _jsx(_components.strong, {
        children: "Details"
      }), " with references such as ", _jsx(_components.code, {
        children: "<details.traceSpans>"
      }), " and ", _jsx(_components.code, {
        children: "<details.finalOutput>"
      }), ". Costs use credits in both filters and outputs."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "traceSpans"
      }), " and ", _jsx(_components.code, {
        children: "finalOutput"
      }), " use the protected log-facing projection described in ", _jsx(_components.a, {
        href: "/platform/credentials#execution-log-protection",
        children: "execution log protection"
      }), ". They do not expose every internal runtime value or change the workflow's runtime result."]
    }), "\n", _jsx(_components.h2, {
      id: "retention",
      children: "Retention"
    }), "\n", _jsxs(_components.p, {
      children: ["Queries can only return retained logs. On Sim Cloud, Free's default log retention is 30 days; paid plans have no default expiry. Organization and workspace policies can change effective retention. Billing-disabled self-hosted deployments have no plan-based default expiry, but configured retention still applies. See ", _jsx(_components.a, {
        href: "/platform/enterprise/data-retention",
        children: "data retention"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/logs-debugging",
          children: "Logs"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/loop",
          children: "Loop"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/triggers/sim",
          children: "Sim trigger"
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
