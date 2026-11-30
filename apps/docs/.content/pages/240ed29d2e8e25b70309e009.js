import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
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
      children: "Insights shows credit consumption by source, member, workspace, and model, alongside retained workflow and Chat activity. Use it to find spending drivers, investigate workflow performance, and export credit events for reporting."
    }), "\n", _jsxs(_components.p, {
      children: ["Organization owners and admins open ", _jsx(_components.strong, {
        children: "Settings → Organization → Insights"
      }), ". Regular members cannot view organization usage, including their own contribution. Billing-enabled deployments require Enterprise; billing-disabled deployments use the feature configuration under ", _jsx(_components.a, {
        href: "#self-hosted-setup",
        children: "Self-hosted setup"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "choose-a-period",
      children: "Choose a period"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Period"
          }), _jsx(_components.th, {
            children: "Scope"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Current period"
            })
          }), _jsx(_components.td, {
            children: "Organization's current billing period."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Previous period"
            })
          }), _jsx(_components.td, {
            children: "Immediately preceding billing period."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Last 7 days"
            }), " / ", _jsx(_components.strong, {
              children: "Last 30 days"
            })]
          }), _jsx(_components.td, {
            children: "Rolling window ending now."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Custom range"
            })
          }), _jsx(_components.td, {
            children: "Selected dates, up to 92 days."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["The period applies to every tab's charts and breakdowns. The ", _jsx(_components.strong, {
        children: "Usage heatmap"
      }), " below the credit chart in Overview and workspace details always shows the last 365 days, including today's partial day. Hover, select, or use the arrow keys to inspect a day. A positive charge below one displayed credit reads ", _jsx(_components.strong, {
        children: "<1 credit"
      }), " and remains colored."]
    }), "\n", _jsx(_components.p, {
      children: "Daily bars and heatmap cells use your browser's timezone, while billing periods begin at a fixed UTC instant. The first and last bars can be partial. Different timezones can split the same total differently across days."
    }), "\n", _jsxs(_components.p, {
      children: ["Spend is in ", _jsx(_components.strong, {
        children: "credits"
      }), ", where 1 credit = $0.005; the UI rounds displayed credits. ", _jsx(_components.a, {
        href: "/logs-debugging/logging",
        children: "Logs"
      }), " and Logs API costs are in USD, while Billing and run-resource API amounts use their documented credit units. Check the endpoint contract before comparing amounts. See ", _jsx(_components.a, {
        href: "/platform/costs",
        children: "cost calculation"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "read-the-tabs",
      children: "Read the tabs"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Tab"
          }), _jsx(_components.th, {
            children: "Shows"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Overview"
            })
          }), _jsx(_components.td, {
            children: "Credit consumption, recorded activity, workflow failure rate, and sources."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Activity"
            })
          }), _jsx(_components.td, {
            children: "Run trends and performance by workspace, workflow, chat member, or trigger."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Members"
            })
          }), _jsx(_components.td, {
            children: "Credit consumption attributed to people."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Workspaces"
            })
          }), _jsx(_components.td, {
            children: "Credit consumption by workspace; select one to drill in."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Models"
            })
          }), _jsx(_components.td, {
            children: "Paid model usage."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["A workspace detail splits usage into ", _jsx(_components.strong, {
        children: "Sources"
      }), " and ", _jsx(_components.strong, {
        children: "Workflows"
      }), ". Sources covers all attributed credits; Workflows covers only the workflow-run ledger. For example, 4,274 Chat credits plus 161 Workflow credits totals 4,435, while the workflow list accounts for 161. ", _jsx(_components.strong, {
        children: "Open logs"
      }), ", where available, opens ", _jsx(_components.a, {
        href: "/platform/enterprise/audit-logs",
        children: "audit logs"
      }), " filtered to that workspace."]
    }), "\n", _jsx(_components.h2, {
      id: "activity-and-performance",
      children: "Activity and performance"
    }), "\n", _jsxs(_components.p, {
      children: ["In ", _jsx(_components.strong, {
        children: "Activity"
      }), ", group by ", _jsx(_components.strong, {
        children: "Workspaces"
      }), ", ", _jsx(_components.strong, {
        children: "Workflows"
      }), ", ", _jsx(_components.strong, {
        children: "Members"
      }), ", or ", _jsx(_components.strong, {
        children: "Triggers"
      }), ". Sort by run volume, failure count, or average workflow duration. Members rank recorded Chat runs. Pages limit visible rows; totals and sorting cover the whole selected period. Select a workspace to narrow results and use ", _jsx(_components.strong, {
        children: "All workspaces"
      }), " to clear it."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Metric"
          }), _jsx(_components.th, {
            children: "Definition"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Workflow runs"
          }), _jsx(_components.td, {
            children: "Retained execution records starting in the period, including running, paused, and cancelled runs."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Recorded chat runs"
          }), _jsx(_components.td, {
            children: "Distinct recorded execution IDs across workspace and organization chats. Continuations count once, at the first retained start; calls without a persisted run are excluded."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Members with chat activity"
          }), _jsx(_components.td, {
            children: "Distinct users attributed to those recorded runs. This is not a login or all-active-member count."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Workflow failure rate"
          }), _jsx(_components.td, {
            children: "Failed ÷ (completed + failed). Paused, cancelled, and unfinished runs are excluded; a dash means no completed/failed sample."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Average duration"
          }), _jsx(_components.td, {
            children: "Known nonnegative durations of completed or failed workflows. Missing durations are excluded; a dash means none are available."
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "These metrics follow retained history and current workspace/organization ownership. Deletion or moving a workspace can change historical totals. Outcome and duration reflect the latest recorded state even when a run started earlier. Activity does not read Chat transcripts or workflow trace payloads."
    }), "\n", _jsx(_components.p, {
      children: "Credits come from a separate billing ledger, so activity counts need not match credit-event counts. The credit export does not export activity. This view does not provide exact per-chat cost, connector/skill adoption, or attribution of generated artifacts."
    }), "\n", _jsx(_components.h2, {
      id: "credit-sources",
      children: "Credit sources"
    }), "\n", _jsxs(_components.p, {
      children: ["Each charge has one source. The exact ", _jsx(_components.strong, {
        children: "Agent block"
      }), " label in Insights refers to the ", _jsx(_components.strong, {
        children: "Sim Chat"
      }), " workflow block (", _jsx(_components.code, {
        children: "mothership_block"
      }), "), rather than the ordinary Agent block."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Source"
          }), _jsx(_components.th, {
            children: "Recorded charges"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Workflow"
            })
          }), _jsx(_components.td, {
            children: "Workflow model calls on hosted keys, hosted-key tool calls, and the per-run base charge."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Sim Chat"
            })
          }), _jsx(_components.td, {
            children: "Chat panel, API agent calls, and email Inbox usage, combined."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Agent block"
            })
          }), _jsx(_components.td, {
            children: "Sim Chat workflow-block usage, metered separately from its containing workflow."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Knowledge Base"
            })
          }), _jsx(_components.td, {
            children: "Upload/connector embedding and semantic search."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Wand"
            })
          }), _jsx(_components.td, {
            children: "Inline AI generation in editors."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Enrichment"
            })
          }), _jsx(_components.td, {
            children: "Table enrichment."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Voice input"
            })
          }), _jsx(_components.td, {
            children: "Voice sessions."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Voice output"
            })
          }), _jsx(_components.td, {
            children: "Spoken responses in deployed chats."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "API tool call"
            })
          }), _jsx(_components.td, {
            children: "Direct hosted-key tool calls through the tool API outside a workflow run."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Sim Chat (MCP)"
            })
          }), _jsx(_components.td, {
            children: "Retired source visible in historical periods."
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "An ordinary Agent block's hosted model calls remain under Workflow. The Workflow base charge applies even without model calls. To assess a workflow using the Sim Chat block, read its Workflow charges and the separately metered Agent block source; neither charge is counted twice."
    }), "\n", _jsxs(_components.p, {
      children: ["A hosted-key tool called inside a workflow belongs to Workflow; the same tool called directly belongs to API tool call. Chat panel, API agent, and Inbox charges cannot be separated by source. Dedicated workspace attribution can distinguish them when those surfaces actually name different workspaces. Usage without a workspace link appears under ", _jsx(_components.strong, {
        children: "Unassigned usage"
      }), " and remains part of the organization total. This includes organization-level activity and retained charges from permanently deleted workspaces; the row cannot distinguish between them."]
    }), "\n", _jsx(_components.h3, {
      id: "reconcile-totals",
      children: "Reconcile totals"
    }), "\n", _jsx(_components.p, {
      children: "Members, Workspaces, and Sources are separate groupings of the same ledger. Each covers the period's charges; adding groupings together double-counts. Rounding can obscure small differences."
    }), "\n", _jsx(_components.p, {
      children: "Models covers model charges only. Base charges, hosted tools, and fixed charges explain why it can be lower than the total. The current billing period lets you compare consumption with Billing; rolling windows do not align with invoices, and consumption is not a complete invoice including other fees or taxes."
    }), "\n", _jsx(_components.h2, {
      id: "bring-your-own-keys",
      children: "Bring your own keys"
    }), "\n", _jsx(_components.p, {
      children: "A workflow model call using a workspace or organization provider key has zero model credits while its token usage is still recorded. Those tokens are not broken out in the Insights panel's credit totals. This statement describes verified workflow-model recording; other own-key surfaces do not have an equivalent breakdown here."
    }), "\n", _jsx(_components.p, {
      children: "BYOK does not remove the workflow base charge or separate hosted-tool and sandbox charges. Confirm which key was used when investigating an expected zero-cost model call."
    }), "\n", _jsx(_components.h2, {
      id: "export-credit-events",
      children: "Export credit events"
    }), "\n", _jsxs(_components.p, {
      children: ["Click ", _jsx(_components.strong, {
        children: "Export"
      }), " for the selected period and filters, or ", _jsx(_components.strong, {
        children: "All events"
      }), " for the individual ledger entries and their filters. CSV columns are ", _jsx(_components.code, {
        children: "Date, Source, Description, Workflow, Credits"
      }), "; credits are numeric with four decimal places and can be summed."]
    }), "\n", _jsxs(_components.p, {
      children: ["Exports stop at ", _jsx(_components.strong, {
        children: "100,000 events"
      }), ". A truncated export still downloads and shows a notice; narrow the date range and export the remaining periods. Fractional CSV values can differ from whole-credit UI rounding."]
    }), "\n", _jsxs(_components.p, {
      children: ["For automation, use the organization usage ", _jsx(_components.a, {
        href: "/api-reference/organizations/getOrganizationUsageSummary",
        children: "summary"
      }), ", ", _jsx(_components.a, {
        href: "/api-reference/organizations/getOrganizationUsageBreakdown",
        children: "breakdown"
      }), ", and ", _jsx(_components.a, {
        href: "/api-reference/organizations/listOrganizationUsageEvents",
        children: "events"
      }), " APIs. ", _jsx(_components.a, {
        href: "/cli/billing",
        children: "Billing CLI"
      }), " account reads are a separate view from this organization report."]
    }), "\n", _jsx(_components.h2, {
      id: "self-hosted-setup",
      children: "Self-hosted setup"
    }), "\n", _jsx(_components.p, {
      children: "Enable Insights through enterprise configuration or explicitly set:"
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
          children: [_jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "USAGE_MONITORING_ENABLED"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "true"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "NEXT_PUBLIC_USAGE_MONITORING_ENABLED"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "true"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Explicit values take precedence over the enterprise master configuration. Billing-enabled deployments retain the Enterprise gate. Organization owner/admin access is still required. See ", _jsx(_components.a, {
        href: "/platform/enterprise/self-hosted",
        children: "self-hosted enterprise setup"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/costs",
          children: "Costs and credits"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/audit-logs",
          children: "Audit logs"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/data-retention",
          children: "Data retention"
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
