import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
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
    children: [_jsx(_components.p, {
      children: "Ask Sim to take an action through a connected service or configure the resources a workflow needs. Immediate service calls, recurring workflows, and one-time follow-ups have different execution paths."
    }), "\n", _jsx(_components.h2, {
      id: "taking-direct-action",
      children: "Take an immediate action"
    }), "\n", _jsx(_components.p, {
      children: "For a one-off request, name the service, target, account, and contents. Sim can call the service without building a workflow:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Request"
          }), _jsx(_components.th, {
            children: "Action"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "\"Send a Slack message to #eng saying the deploy finished.\""
          }), _jsx(_components.td, {
            children: "Post through the selected Slack connection"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: ["\"Email q3-report.pdf to ", _jsx(_components.a, {
              href: "mailto:jane@example.com",
              children: "jane@example.com"
            }), ".\""]
          }), _jsx(_components.td, {
            children: "Send through an available Gmail or Outlook connection"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "\"Create a GitHub issue in [repo]: auth tokens do not rotate on logout.\""
          }), _jsx(_components.td, {
            children: "Create the issue in that repository"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: ["\"Add Acme Corp and ", _jsx(_components.a, {
              href: "mailto:ceo@acme.com",
              children: "ceo@acme.com"
            }), " to HubSpot.\""]
          }), _jsx(_components.td, {
            children: "Create the CRM record"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "\"Call the webhook at [URL] with this JSON: [payload].\""
          }), _jsx(_components.td, {
            children: "Make the HTTP request"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Actions use credentials available to the acting member and remain subject to workspace access and organization policy. If the required account is not connected, complete the connection flow before the action can run."
    }), "\n", _jsxs(_components.p, {
      children: ["Review any tool approval card. Choose ", _jsx(_components.strong, {
        children: "Allow"
      }), " to run the action or ", _jsx(_components.strong, {
        children: "Skip"
      }), " to decline it. Reuse choices under ", _jsx(_components.strong, {
        children: "Don't ask again"
      }), " depend on policy. Check the returned result before assuming the external service changed."]
    }), "\n", _jsx(_components.p, {
      children: "An action can finish while Chat withholds its returned result. Check the connected service or affected resource before repeating an action whose result could not be shown."
    }), "\n", _jsx(_components.p, {
      children: "Undo behavior depends on the service. Some records can be edited or deleted afterward; deleting a Chat conversation does not undo a sent email or other external action."
    }), "\n", _jsx(_components.h2, {
      id: "scheduled-jobs",
      children: "Set up recurring work"
    }), "\n", _jsx(_components.p, {
      children: "Recurring execution uses a workflow with a Schedule trigger. Describe the work, cadence, and timezone, then ask Sim to build or update the workflow and deploy it:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Every morning at 8am America/New_York, summarize new leads and post to #sales in Slack. Build and deploy the workflow.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Every Monday at 9am Europe/London, save a report of last week's workflow run counts.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Add an every-six-hours schedule to the data sync workflow and deploy it.\""
      }), "\n", _jsxs(_components.li, {
        children: ["\"On the first of each month at 9am America/Los_Angeles, export the billing table to CSV and email it to ", _jsx(_components.a, {
          href: "mailto:finance@example.com",
          children: "finance@example.com"
        }), ".\""]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "A Schedule trigger stores the timing configuration, including its cron expression and timezone. The deployed workflow defines what each run does; it can include Agent blocks for reasoning."
    }), "\n", _jsx(_components.p, {
      children: "Test the workflow with representative inputs and review its external effects before deployment. Confirm that the intended version is active and its schedule is ready. Scheduled runs use the active deployed version; changing the draft does not change recurring execution until redeployment."
    }), "\n", _jsx(_components.h3, {
      id: "viewing-job-logs",
      children: "Inspect scheduled runs"
    }), "\n", _jsx(_components.p, {
      children: "Ask Sim to read the workflow's logs:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Show the last five scheduled runs of the weekly report workflow.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Did the sync workflow's scheduled run succeed this morning?\""
      }), "\n", _jsx(_components.li, {
        children: "\"What did the Monday digest workflow produce last week?\""
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Logs identify the execution time, status, block outputs, and errors. If nothing ran, ask Sim to check the deployment and Schedule trigger as well as the logs."
    }), "\n", _jsx(_components.h3, {
      id: "managing-jobs",
      children: "Change or stop recurring work"
    }), "\n", _jsx(_components.p, {
      children: "Name the workflow and trigger you want to change:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Change the sync workflow from every six hours to every three hours, then deploy the change.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Remove the morning summary workflow's Schedule trigger and deploy the change.\""
      }), "\n", _jsx(_components.li, {
        children: "\"List workflows with active Schedule triggers.\""
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["To stop all deployed entry points, ask to undeploy the workflow. That affects its other deployment surfaces too; removing one Schedule trigger is more specific. Stopping future scheduled starts does not cancel an execution already running. See ", _jsx(_components.a, {
        href: "/workflows/triggers/schedule",
        children: "Schedule triggers"
      }), " for setup, disabled schedules, and self-hosted scheduler requirements."]
    }), "\n", _jsx(_components.h2, {
      id: "follow-up-later",
      children: "Follow up later"
    }), "\n", _jsx(_components.p, {
      children: "Chat can watch a background workflow execution and continue when it finishes, or set a one-time timer for up to 24 hours:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Run the deployed invoice sync in the background and tell me when it finishes.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Remind me in 45 minutes to check the import results.\""
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Ask about the recorded status or stop a pending follow-up in the same chat. Stopping a watch cancels its notification; it does not cancel the workflow execution. Request workflow cancellation separately when that is what you intend. Timers are one-time follow-ups, not recurring schedules."
    }), "\n", _jsx(_components.h2, {
      id: "connecting-integrations",
      children: "Connect an integration"
    }), "\n", _jsx(_components.p, {
      children: "Ask Sim to start the connection flow for the service you need:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Connect my Google account for Gmail.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Connect the Slack workspace for our team.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Set up GitHub with my personal access token.\""
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Complete OAuth authorization or enter the credential in the provided secure control. A Google connection for one service does not automatically authorize every Google service."
    }), "\n", _jsxs(_components.p, {
      children: ["Select the intended account for each action or workflow block. Available credentials depend on ownership, sharing, and workspace policy. Ask \"Which integrations are connected?\" or inspect ", _jsx(_components.strong, {
        children: "Integrations"
      }), " to identify existing connections."]
    }), "\n", _jsx(_components.h2, {
      id: "environment-variables",
      children: "Manage secrets"
    }), "\n", _jsxs(_components.p, {
      children: ["Save API keys, connection strings, and configuration under ", _jsx(_components.strong, {
        children: "Secrets"
      }), ". Choose personal or workspace scope according to the intended execution and access:"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Add an OPENAI_API_KEY secret for this workspace.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Set a personal DATABASE_URL connection string.\""
      }), "\n", _jsx(_components.li, {
        children: "\"List the configured environment variable names.\""
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Provide secret values through the secure input when requested. Workflows reference environment variables with ", _jsx(_components.code, {
        children: "{{ENV_VAR}}"
      }), "; resolution depends on scope, grants, and execution context. See ", _jsx(_components.a, {
        href: "/workflows/variables#environment-variables",
        children: "workflow variables and secrets"
      }), " for those rules."]
    }), "\n", _jsx(_components.h2, {
      id: "mcp-servers",
      children: "Add an MCP server"
    }), "\n", _jsx(_components.p, {
      children: "An MCP (Model Context Protocol) server exposes tools from another service. Ask Sim to add or manage an external server:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Add the internal tools MCP server at [URL] using its API key.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Update that server's endpoint to [URL].\""
      }), "\n", _jsx(_components.li, {
        children: "\"List the MCP servers connected to this workspace.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Remove the old analytics MCP server.\""
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Available, permitted tools can be selected for Agent blocks in the workflow builder. To use a server's tools directly in Chat, attach the server to the conversation. Server connection, tool discovery, and policy must permit the operation."
    }), "\n", _jsx(_components.h2, {
      id: "custom-tools",
      children: "Create a custom tool"
    }), "\n", _jsx(_components.p, {
      children: "A custom tool combines a JSON parameter schema with a JavaScript function body. Describe its inputs, service call or calculation, and returned value:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Create a tool that POSTs to our scoring API at [URL] and returns the score field.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Create an enrichment tool that takes a domain and returns company size, industry, and funding stage.\""
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Add the resulting tool to an Agent block's tools and configure the credentials it needs. Verify it with an input appropriate for its external effects."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/triggers/schedule",
          children: "Schedule triggers"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/chat/workflows",
          children: "Workflows in Chat"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/credentials",
          children: "Credentials"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/agents/mcp",
          children: "MCP servers for agents"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/agents/custom-tools",
          children: "Custom tools"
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
