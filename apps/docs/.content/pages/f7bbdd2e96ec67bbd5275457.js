import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {WorkflowPreview, CLASSIFY_WORKFLOW} from '@/components/workflow-preview';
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
      children: "A workflow connects blocks into a reusable procedure. A trigger supplies the input, blocks perform the work, and connections determine when each block runs."
    }), "\n", _jsxs(_components.p, {
      children: ["Ask Sim to build or refine a workflow in ", _jsx(_components.a, {
        href: "/chat/workflows",
        children: "Chat"
      }), ", then inspect it in the side panel. You can also add and configure blocks directly in the workflow builder."]
    }), "\n", _jsxs(_components.p, {
      children: ["This example classifies a customer message by category and urgency. Its Agent requests structured output through ", _jsx(_components.strong, {
        children: "Response Format"
      }), ":"]
    }), "\n", _jsx(WorkflowPreview, {
      workflow: CLASSIFY_WORKFLOW
    }), "\n", _jsx(_components.h2, {
      id: "the-parts-of-a-workflow",
      children: "The parts of a workflow"
    }), "\n", _jsx(_components.h3, {
      id: "trigger",
      children: "Trigger"
    }), "\n", _jsxs(_components.p, {
      children: ["A ", _jsx(_components.strong, {
        children: "trigger"
      }), " starts a run and supplies its input. A workflow can have several triggers, but each run enters through one."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.a, {
        href: "/workflows/triggers/start",
        children: "Start"
      }), " accepts editor, API, and chat input. Event and timer triggers start runs automatically after deployment."]
    }), "\n", _jsx(_components.h3, {
      id: "block",
      children: "Block"
    }), "\n", _jsxs(_components.p, {
      children: ["A ", _jsx(_components.strong, {
        children: "block"
      }), " performs a step. An ", _jsx(_components.a, {
        href: "/workflows/blocks/agent",
        children: "Agent"
      }), " calls a model and can use tools; a ", _jsx(_components.a, {
        href: "/workflows/blocks/function",
        children: "Function"
      }), " runs code; a ", _jsx(_components.a, {
        href: "/workflows/blocks/condition",
        children: "Condition"
      }), " chooses a branch."]
    }), "\n", _jsxs(_components.p, {
      children: ["A ", _jsx(_components.strong, {
        children: "tool"
      }), " is an action an Agent can call within its step, such as searching a knowledge base or sending a Slack message. The block fixes that step's place in the workflow; the Agent chooses when to call its configured tools."]
    }), "\n", _jsx(_components.p, {
      children: "Function and Condition behavior is determined by the code or rule you supply. Model-driven blocks can produce different answers across runs."
    }), "\n", _jsx(_components.h3, {
      id: "connection",
      children: "Connection"
    }), "\n", _jsxs(_components.p, {
      children: ["A ", _jsx(_components.strong, {
        children: "connection"
      }), " sets execution order. A block becomes ready when its active upstream dependencies have finished; independent branches can run at the same time."]
    }), "\n", _jsxs(_components.p, {
      children: ["Read an earlier output with a ", _jsx(_components.strong, {
        children: "connection tag"
      }), ", such as ", _jsx(_components.code, {
        children: "<start.input>"
      }), " or ", _jsx(_components.code, {
        children: "<agent.content>"
      }), ". The tag's first segment is the block's name, not its type. See ", _jsx(_components.a, {
        href: "/workflows/data-flow",
        children: "how blocks pass data"
      }), " and ", _jsx(_components.a, {
        href: "/workflows/connections",
        children: "connection syntax"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "output",
      children: "Output"
    }), "\n", _jsxs(_components.p, {
      children: ["Each block produces its own output. A successful structured response in this example exposes ", _jsx(_components.code, {
        children: "<agent.category>"
      }), " and ", _jsx(_components.code, {
        children: "<agent.urgency>"
      }), "; ordinary Agent text appears in ", _jsx(_components.code, {
        children: "content"
      }), ". Check the output panel to confirm the actual shape."]
    }), "\n", _jsxs(_components.p, {
      children: ["In a simple chain, the workflow returns its last block's output. If several branches end independently, the last terminal block to finish supplies the default result. Join the branches into a final block or use ", _jsx(_components.a, {
        href: "/workflows/blocks/response",
        children: "Response"
      }), " to choose a deliberate result."]
    }), "\n", _jsxs(_components.p, {
      children: ["Callers can select individual block fields for chat responses, table workflow columns, or API output projection. The v2 API keeps its run-resource envelope: a Response block's result appears inside ", _jsx(_components.code, {
        children: "data.output"
      }), ", without changing the endpoint's HTTP status or headers."]
    }), "\n", _jsx(_components.h2, {
      id: "blocks",
      children: "Kinds of blocks"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Work:"
        }), " ", _jsx(_components.a, {
          href: "/workflows/blocks/agent",
          children: "Agent"
        }), ", ", _jsx(_components.a, {
          href: "/workflows/blocks/function",
          children: "Function"
        }), ", ", _jsx(_components.a, {
          href: "/workflows/blocks/api",
          children: "API"
        }), ", and ", _jsx(_components.a, {
          href: "/integrations",
          children: "integrations"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Control flow:"
        }), " ", _jsx(_components.a, {
          href: "/workflows/blocks/condition",
          children: "Condition"
        }), ", ", _jsx(_components.a, {
          href: "/workflows/blocks/router",
          children: "Router"
        }), ", ", _jsx(_components.a, {
          href: "/workflows/blocks/loop",
          children: "Loop"
        }), ", and ", _jsx(_components.a, {
          href: "/workflows/blocks/parallel",
          children: "Parallel"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Run behavior:"
        }), " ", _jsx(_components.a, {
          href: "/workflows/blocks/response",
          children: "Response"
        }), ", ", _jsx(_components.a, {
          href: "/workflows/blocks/guardrails",
          children: "Guardrails"
        }), ", ", _jsx(_components.a, {
          href: "/workflows/blocks/wait",
          children: "Wait"
        }), ", and other core blocks."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "An output can feed several downstream blocks without duplicating the source block."
    }), "\n", _jsx(_components.h2, {
      id: "triggers",
      children: "How a workflow starts"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Trigger"
          }), _jsx(_components.th, {
            children: "Starts a run from"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/workflows/triggers/start",
              children: "Start"
            })
          }), _jsx(_components.td, {
            children: "Editor input, an API call, or a chat message"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/workflows/triggers/schedule",
              children: "Schedule"
            })
          }), _jsx(_components.td, {
            children: "A configured timer or cron expression"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/workflows/triggers/webhook",
              children: "Webhook"
            })
          }), _jsx(_components.td, {
            children: "An accepted HTTP request to its generated URL"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/workflows/triggers/rss",
              children: "RSS"
            })
          }), _jsx(_components.td, {
            children: "An unseen RSS or Atom feed item"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/workflows/triggers/table",
              children: "Table"
            })
          }), _jsx(_components.td, {
            children: "A row insert, update, or delete in a Sim table"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/workflows/triggers/sim",
              children: "Sim Workspace Events"
            })
          }), _jsx(_components.td, {
            children: "Run events, deployments, or workspace alert conditions"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Integration trigger"
          }), _jsx(_components.td, {
            children: "An event in a connected service, such as a GitHub push or new email"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Editor runs use the draft. Automatic triggers use deployed configuration, so deploy an updated version after changing their blocks, connections, or settings."
    }), "\n", _jsx(_components.h2, {
      id: "how-it-runs",
      children: "Run and deploy"
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.strong, {
        children: "Run"
      }), " in the workflow builder to test a draft and inspect its block outputs. Open ", _jsx(_components.a, {
        href: "/logs-debugging",
        children: "Logs"
      }), " to inspect recorded runs."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.a, {
        href: "/workflows/deployment",
        children: "Deploy"
      }), " creates a versioned snapshot for API, chat, MCP, and automatic trigger runs. Editing the draft does not change the live version; ", _jsx(_components.strong, {
        children: "Update"
      }), " deploys a new snapshot."]
    }), "\n", _jsx(_components.h2, {
      id: "next",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/workflows/data-flow",
          children: "Data flow"
        }), ": outputs, references, and data types"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/workflows/how-it-runs",
          children: "Execution order"
        }), ": dependencies, branches, failures, and duration"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/workflows/triggers/start",
          children: "Start"
        }), ": inputs for editor, API, and chat runs"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/workflows/deployment",
          children: "Deployment"
        }), ": live versions and caller access"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/workflows/code",
          children: "Workflows as code"
        }), ": read and edit a workflow as a TypeScript file"]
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
