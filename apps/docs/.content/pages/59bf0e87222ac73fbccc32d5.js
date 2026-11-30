import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {WorkflowPreview, BUILD_AGENT_WORKFLOW} from '@/components/workflow-preview';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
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
      children: ["Build a workflow agent by connecting one or more ", _jsx(_components.strong, {
        children: "Agent"
      }), " blocks to the steps it needs. Each Agent block sends messages to a model, lets it call configured tools, and returns a result for later blocks."]
    }), "\n", _jsx(_components.h2, {
      id: "build-a-workflow-agent",
      children: "Build a workflow agent"
    }), "\n", _jsx(_components.p, {
      children: "A simple agent reads an input, scores it, and returns the score:"
    }), "\n", _jsx(WorkflowPreview, {
      workflow: BUILD_AGENT_WORKFLOW,
      height: 200,
      highlightBlock: "agent"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Add an ", _jsx(_components.a, {
          href: "/workflows/blocks/agent",
          children: "Agent block"
        }), " after a ", _jsx(_components.a, {
          href: "/workflows/triggers/start",
          children: "Start trigger"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Select a ", _jsx(_components.strong, {
          children: "Model"
        }), ". In ", _jsx(_components.strong, {
          children: "Messages"
        }), ", use a system message for the task and rules, and a user message for the input, such as ", _jsx(_components.code, {
          children: "<start.input>"
        }), "."]
      }), "\n", _jsx(_components.li, {
        children: "Add the tools or context the task needs, then run the workflow and inspect the result."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Without ", _jsx(_components.strong, {
        children: "Response Format"
      }), ", later blocks read the answer as ", _jsx(_components.code, {
        children: "<agent.content>"
      }), ". Model, token, tool-call, and cost details are also available. The example requests a structured score, so its Response block reads ", _jsx(_components.code, {
        children: "<agent.score>"
      }), " after successful JSON parsing. See the ", _jsx(_components.a, {
        href: "/workflows/blocks/agent",
        children: "Agent reference"
      }), " for model selection, settings, and outputs."]
    }), "\n", _jsx(_components.h2, {
      id: "add-capabilities",
      children: "Add capabilities"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Need"
          }), _jsx(_components.th, {
            children: "Configure"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Take an action"
          }), _jsxs(_components.td, {
            children: ["Attach integration tools, ", _jsx(_components.a, {
              href: "/agents/custom-tools",
              children: "custom tools"
            }), ", ", _jsx(_components.a, {
              href: "/agents/mcp",
              children: "MCP tools"
            }), ", or another workflow as a tool. The model decides which available tools to call."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Follow a reusable procedure"
          }), _jsxs(_components.td, {
            children: ["Select ", _jsx(_components.a, {
              href: "/agents/skills",
              children: "skills"
            }), ", such as a lead-scoring rubric. The agent sees their names and descriptions, then loads instructions when they apply."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Answer from your documents"
          }), _jsxs(_components.td, {
            children: ["Add the ", _jsx(_components.a, {
              href: "/integrations/knowledge",
              children: "Knowledge"
            }), " tool and select the knowledge base to search."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Read a file"
          }), _jsxs(_components.td, {
            children: ["Use the Agent block's ", _jsx(_components.strong, {
              children: "Files"
            }), " input with a model that supports the file type."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Remember earlier runs"
          }), _jsxs(_components.td, {
            children: ["Configure ", _jsx(_components.a, {
              href: "/workflows/blocks/agent#memory",
              children: "memory"
            }), " and a conversation ID. The memory mode controls which history reaches the model."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Return fields for later blocks"
          }), _jsxs(_components.td, {
            children: ["Set ", _jsx(_components.strong, {
              children: "Response Format"
            }), " to request a JSON shape, then reference successful structured fields directly, such as ", _jsx(_components.code, {
              children: "<agent.tier>"
            }), ". Provider support and malformed-output behavior vary."]
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Tools and skills need a compatible model and the required workspace, credential, and organization access. Adding a skill supplies instructions; adding a tool gives the model an action it can call."
    }), "\n", _jsx(_components.h2, {
      id: "choose-where-an-action-runs",
      children: "Choose where an action runs"
    }), "\n", _jsx(_components.p, {
      children: "Use a separate workflow block when an action must be attempted whenever that path runs. Attach it as an Agent tool when the model should decide whether it is needed. For example, a lead-scoring agent might search for missing company information, while a Google Sheets block records every score that reaches it."
    }), "\n", _jsxs(_components.p, {
      children: ["The same integration can serve either role. See ", _jsx(_components.a, {
        href: "/agents/choosing",
        children: "Choosing what to use"
      }), " for the differences among fixed steps, Agent tools, custom tools, MCP connections, workflows as tools, and skills."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/agent",
          children: "Agent block reference"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/agents/choosing",
          children: "Choosing what to use"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/data-flow",
          children: "How blocks pass data"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/chat",
          children: "Chat"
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
