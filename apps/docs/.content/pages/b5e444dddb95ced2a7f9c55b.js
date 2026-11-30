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
    pre: "pre",
    span: "span",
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
      children: "A workflow group runs a deployed workflow for each eligible row and writes selected outputs into columns on that row. Use it for classification, lead scoring, or other work that has the same shape for each record. A group can fill several columns in one run."
    }), "\n", _jsx(_components.h2, {
      id: "choose-an-enrichment-or-workflow",
      children: "Choose an enrichment or workflow"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Group"
          }), _jsx(_components.th, {
            children: "Use it for"
          }), _jsx(_components.th, {
            children: "Setup"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Enrichment"
            })
          }), _jsx(_components.td, {
            children: "A built-in lookup maintained by Sim"
          }), _jsxs(_components.td, {
            children: ["Select it in ", _jsx(_components.strong, {
              children: "Enrichments"
            }), ", map its inputs, and name its output columns."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Workflow"
            })
          }), _jsx(_components.td, {
            children: "Per-row logic you build"
          }), _jsx(_components.td, {
            children: "Create and deploy a workflow, then configure its inputs and outputs on the table."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Enrichments try available data providers in order. ", _jsx(_components.strong, {
        children: "Not found"
      }), " means the lookup completed without a match; it does not mean every provider error is a no-match result."]
    }), "\n", _jsxs(_components.p, {
      children: ["For aggregation across many rows, a one-off transform, or a decision tied to an incoming request, use a ", _jsx(_components.a, {
        href: "/workflows",
        children: "standalone workflow"
      }), ". To read table data during that work, see ", _jsx(_components.a, {
        href: "/tables/using-in-workflows",
        children: "Using tables in workflows"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "configure-a-workflow-group",
      children: "Configure a workflow group"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Build a workflow with the ", _jsx(_components.a, {
          href: "/workflows/triggers/start",
          children: "Start input fields"
        }), " it needs, then deploy it. The picker uses deployed workflows and their output definitions."]
      }), "\n", _jsxs(_components.li, {
        children: ["In the table, select ", _jsx(_components.strong, {
          children: "New column → Workflow"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["In ", _jsx(_components.strong, {
          children: "Configure workflow"
        }), ", select ", _jsx(_components.strong, {
          children: "Workflow"
        }), ", then choose ", _jsx(_components.strong, {
          children: "Output columns"
        }), ". A single group can write several selected outputs."]
      }), "\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Show additional fields → Workflow inputs"
        }), ". Expand each Start field and choose its source ", _jsx(_components.strong, {
          children: "Column"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Leave ", _jsx(_components.strong, {
          children: "Auto-run workflow"
        }), " off for manual runs, or enable it and select at least one ", _jsx(_components.strong, {
          children: "Run after"
        }), " column."]
      }), "\n", _jsxs(_components.li, {
        children: ["Select ", _jsx(_components.strong, {
          children: "Save"
        }), ". Rename the created output columns if needed."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Mapped column values populate the named Start fields. The workflow also receives row context: the row's other non-own-output cells, headers, row ID, table ID/name, and timestamp. When no input mappings are configured, non-own-output columns also supply the input values. Mappings do not restrict which row data the workflow can read."
    }), "\n", _jsx(_components.p, {
      children: "The group writes selected outputs automatically; unselected outputs are not added as group result columns. Table blocks inside the workflow can make additional changes to rows."
    }), "\n", _jsx(_components.h3, {
      id: "dependencies",
      children: "Dependencies"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Run after"
      }), " offers upstream columns to the group's left. It governs automatic runs and manual runs when ", _jsx(_components.strong, {
        children: "Auto-run workflow"
      }), " is enabled. With auto-run off, manual runs bypass dependency checks."]
    }), "\n", _jsxs(_components.p, {
      children: ["When dependencies are enforced, values must be nonempty: ", _jsx(_components.code, {
        children: "null"
      }), ", missing values, empty strings, and empty arrays are unmet. A Boolean dependency must be ", _jsx(_components.code, {
        children: "true"
      }), "; ", _jsx(_components.code, {
        children: "false"
      }), " leaves the group waiting."]
    }), "\n", _jsx(_components.p, {
      children: "Dependencies can be ordinary columns or another group's output. For example:"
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
              children: "Company Domain → domain"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "Company Info waits for domain → employee_count, description"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "Lead Score waits for required company information → lead_score, priority, score_reasoning"
            })
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Each row becomes eligible independently. When dependencies are enforced, an enrichment with no match for a required column leaves its downstream group ", _jsx(_components.strong, {
        children: "Waiting"
      }), " until the required values or dependencies change."]
    }), "\n", _jsx(_components.h2, {
      id: "run-rows",
      children: "Run rows"
    }), "\n", _jsx(_components.p, {
      children: "New groups have auto-run off. With it enabled, eligible rows run without a manual action."
    }), "\n", _jsx(_components.p, {
      children: "For one row, use the row or cell's run control. The group header's run menu offers:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Control"
          }), _jsx(_components.th, {
            children: "Scope"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Run N selected rows"
            })
          }), _jsx(_components.td, {
            children: "The explicitly selected rows."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Run empty rows"
            })
          }), _jsx(_components.td, {
            children: "Unrun or failed/incomplete work eligible for the selected run mode."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Run 10 empty rows"
            }), " / ", _jsx(_components.strong, {
              children: "Run 1,000 empty rows"
            })]
          }), _jsx(_components.td, {
            children: "A smaller batch of eligible incomplete rows."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Run all rows"
            })
          }), _jsx(_components.td, {
            children: "All rows in scope, including completed work."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Table-wide controls honor the active filter and use ", _jsx(_components.strong, {
        children: "filtered rows"
      }), " in their labels when a filter applies. ", _jsx(_components.strong, {
        children: "Run empty rows"
      }), " does not necessarily rerun a completed row just because its result is blank: use ", _jsx(_components.strong, {
        children: "Run all rows"
      }), " or ", _jsx(_components.strong, {
        children: "Re-run cell"
      }), " for completed no-match or no-output work."]
    }), "\n", _jsx(_components.h3, {
      id: "automatic-reruns",
      children: "Automatic reruns"
    }), "\n", _jsx(_components.p, {
      children: "Auto-run initially skips completed, errored, or cancelled attempts; errors do not retry continuously without a change. Changing a satisfied dependency or clearing an output can re-arm automatic work downstream. Changes during execution can cancel or restart dependent work and incur additional run cost."
    }), "\n", _jsx(_components.p, {
      children: "Normal table-run coordination avoids overlapping group work on the same row, but it is not a guarantee against edits, independent workflow writes, or degraded coordination. Do not use the run controls as an atomic row-claim mechanism."
    }), "\n", _jsx(_components.h2, {
      id: "execution-states",
      children: "Execution states"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "State"
          }), _jsx(_components.th, {
            children: "Meaning"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Waiting"
            })
          }), _jsx(_components.td, {
            children: "Required dependencies are unmet."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Pending"
            })
          }), _jsx(_components.td, {
            children: "Waiting for earlier workflow work or paused input."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Queued"
            })
          }), _jsx(_components.td, {
            children: "Eligible and waiting for an execution slot."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Running"
            })
          }), _jsx(_components.td, {
            children: "The current block or group is executing."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Error"
            })
          }), _jsx(_components.td, {
            children: "Execution failed; inspect the run for its error."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Cancelled"
            })
          }), _jsx(_components.td, {
            children: "The run stopped before completing."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Not found"
            })
          }), _jsx(_components.td, {
            children: "An enrichment completed without a match."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "No output"
            })
          }), _jsx(_components.td, {
            children: "Workflow work completed without a value for this output."
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "A produced value replaces its status badge. Completed output cells can remain filled while other steps on the row are still running."
    }), "\n", _jsxs(_components.p, {
      children: ["The running-count control shows active work. Select ", _jsx(_components.strong, {
        children: "Stop all"
      }), " to cancel active table runs, including work outside the current filter; completed values remain."]
    }), "\n", _jsx(_components.h2, {
      id: "inspect-and-retry-a-run",
      children: "Inspect and retry a run"
    }), "\n", _jsxs(_components.p, {
      children: ["Open a cell's menu and select ", _jsx(_components.strong, {
        children: "View execution"
      }), " to inspect available block inputs, outputs, timing, status, and costs in its ", _jsx(_components.a, {
        href: "/logs-debugging",
        children: "run trace"
      }), ". On an error, check the resolved inputs and the failing step, then correct the configuration or data."]
    }), "\n", _jsxs(_components.p, {
      children: ["Select ", _jsx(_components.strong, {
        children: "Re-run cell"
      }), " to run the group again for that row. Its selected outputs update as results arrive. For a wider retry, choose the appropriate group-header action and check its filter and row scope before starting."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/tables/using-in-workflows",
          children: "Using tables in workflows"
        }), " for Table block operations"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/workflows/triggers/start",
          children: "Start trigger"
        }), " for input fields"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/logs-debugging",
          children: "Logs"
        }), " for tracing a failed row run"]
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
