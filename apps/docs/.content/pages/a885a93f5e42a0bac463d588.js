import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {WorkflowPreview, LEAD_SCORER_WORKFLOW} from '@/components/workflow-preview';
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
      children: ["Start with who should decide to run an action. Put it on the workflow path when it must be attempted at that point. Give it to an ", _jsx(_components.strong, {
        children: "Agent"
      }), " block as a tool when the model should decide whether and when to call it."]
    }), "\n", _jsx(_components.p, {
      children: "Then choose how to provide the action or instructions:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Choice"
          }), _jsx(_components.th, {
            children: "Use it for"
          }), _jsx(_components.th, {
            children: "Configure it in"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Fixed workflow block"
          }), _jsx(_components.td, {
            children: "A required step on a workflow path"
          }), _jsx(_components.td, {
            children: "The workflow builder"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Agent tool"
          }), _jsx(_components.td, {
            children: "An action the model chooses during a run"
          }), _jsxs(_components.td, {
            children: ["The Agent block's ", _jsx(_components.strong, {
              children: "Tools"
            }), " input"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Custom tool"
          }), _jsx(_components.td, {
            children: "Reusable JavaScript with a parameter schema"
          }), _jsxs(_components.td, {
            children: ["Workspace ", _jsx(_components.strong, {
              children: "Custom tools"
            }), " settings, then the Agent tool list"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "External MCP server"
          }), _jsx(_components.td, {
            children: "A toolset provided by a service or your own server"
          }), _jsxs(_components.td, {
            children: ["Workspace ", _jsx(_components.strong, {
              children: "MCP tools"
            }), " settings, then the Agent tool list"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Workflow as a tool"
          }), _jsx(_components.td, {
            children: "A reusable procedure with several steps"
          }), _jsx(_components.td, {
            children: "A separate workflow, then the Agent tool list"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Skill"
          }), _jsx(_components.td, {
            children: "Reusable instructions for how to do the work"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Integrations → Skills"
            }), ", then the Agent's ", _jsx(_components.strong, {
              children: "Skills"
            }), " input or Chat"]
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Custom tools, MCP operations, and workflows as tools are all ways to give an Agent callable actions. A skill supplies instructions for using those capabilities."
    }), "\n", _jsx(_components.h2, {
      id: "fixed-workflow-block",
      children: "Fixed workflow block"
    }), "\n", _jsx(_components.p, {
      children: "A block runs when the workflow reaches it. Use a fixed step for an API request, transformation, branch, or record that belongs on that path. The step can still fail; fixed execution does not guarantee a successful result."
    }), "\n", _jsx(_components.p, {
      children: "This lead-scoring workflow enriches a lead, reshapes the data, scores it, and appends the score to a sheet:"
    }), "\n", _jsx(WorkflowPreview, {
      workflow: LEAD_SCORER_WORKFLOW,
      height: 210
    }), "\n", _jsxs(_components.p, {
      children: ["The ", _jsx(_components.strong, {
        children: "Workflow"
      }), " block runs enrichment before scoring. The ", _jsx(_components.strong, {
        children: "Function"
      }), " block reshapes its result. The ", _jsx(_components.strong, {
        children: "Google Sheets"
      }), " block records a score whenever execution reaches that step."]
    }), "\n", _jsx(_components.h2, {
      id: "agent-tool",
      children: "Agent tool"
    }), "\n", _jsxs(_components.p, {
      children: ["An Agent tool is an action the model can call while it works. Eligible integrations from the ", _jsx(_components.a, {
        href: "/integrations",
        children: "catalog"
      }), " can run as standalone blocks or as tools attached to an Agent."]
    }), "\n", _jsx(_components.p, {
      children: "In the lead scorer, the Agent has Search and Send Email tools. It can search when a profile is incomplete or send an email when the task calls for outreach. A run may use either tool, both, or neither."
    }), "\n", _jsxs(_components.p, {
      children: ["Each tool's ", _jsx(_components.strong, {
        children: "Permission Mode"
      }), " controls how it is offered:"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Auto"
        }), " lets the model decide whether to call it."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Force"
        }), " requests a call on models that support forced tool use."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "None"
        }), " hides the tool from the model without deleting its configuration."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Force does not guarantee success. Use a separate block for an action that must be attempted on the workflow path, such as recording the scoring result. See the ", _jsx(_components.a, {
        href: "/workflows/blocks/agent",
        children: "Agent reference"
      }), " for models and runtime permission modes."]
    }), "\n", _jsx(_components.h2, {
      id: "custom-tool",
      children: "Custom tool"
    }), "\n", _jsxs(_components.p, {
      children: ["A ", _jsx(_components.a, {
        href: "/agents/custom-tools",
        children: "custom tool"
      }), " combines an object parameter schema with a JavaScript function body. Save it once in the workspace, then attach it to Agents that need it."]
    }), "\n", _jsxs(_components.p, {
      children: ["For example, ", _jsx(_components.code, {
        children: "normalize_company_domain"
      }), " can clean a website value before a lead scorer, deduplication agent, or reporting agent uses it. Pure transformations need no external account. Code that calls an API may need that service's credentials."]
    }), "\n", _jsxs(_components.p, {
      children: ["Custom tools use the isolated JavaScript runtime. For a fixed code step or code requiring a supported remote sandbox, use ", _jsx(_components.a, {
        href: "/workflows/blocks/function",
        children: "Function"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "external-mcp-server",
      children: "External MCP server"
    }), "\n", _jsxs(_components.p, {
      children: ["MCP, the Model Context Protocol, connects an external provider's tools to Sim. Register an ", _jsx(_components.a, {
        href: "/agents/mcp",
        children: "MCP server"
      }), ", authorize its connection, and select the operations the Agent may use."]
    }), "\n", _jsx(_components.p, {
      children: "For example, a CRM server can expose account lookup and record updates. The provider maintains those operations, or your team can run its own MCP server. Choose this path when an existing server provides the toolset you need."
    }), "\n", _jsx(_components.h2, {
      id: "workflow-as-a-tool",
      children: "Workflow as a tool"
    }), "\n", _jsxs(_components.p, {
      children: ["Attach another workflow through the Agent's tool list to make a multi-step procedure callable. The Agent supplies inputs to the child's ", _jsx(_components.a, {
        href: "/workflows/triggers/start",
        children: "Start trigger"
      }), " and receives the child's output."]
    }), "\n", _jsxs(_components.p, {
      children: ["The lead scorer has a ", _jsx(_components.strong, {
        children: "Deep Enrich"
      }), " workflow as a tool. The Agent can call that procedure for an incomplete lead and skip it for a complete profile. The separate ", _jsx(_components.strong, {
        children: "Enrich"
      }), " step in the diagram is the fixed case: a ", _jsx(_components.a, {
        href: "/workflows/blocks/workflow",
        children: "Workflow block"
      }), " calls its child when the path reaches it."]
    }), "\n", _jsx(_components.p, {
      children: "Child state follows the parent's execution context: draft runs use draft child state; deployed runs use deployed child state. See the Workflow reference for input mapping, permissions, outputs, and errors."
    }), "\n", _jsx(_components.h2, {
      id: "skill",
      children: "Skill"
    }), "\n", _jsxs(_components.p, {
      children: ["A ", _jsx(_components.a, {
        href: "/agents/skills",
        children: "skill"
      }), " is reusable Markdown guidance, such as a scoring rubric or writing style guide. A workflow Agent sees the selected skill's name and description, then calls ", _jsx(_components.code, {
        children: "load_skill"
      }), " when it decides the full instructions are relevant. In Chat, tagging a skill includes its instructions in the request."]
    }), "\n", _jsxs(_components.p, {
      children: ["For example, ", _jsx(_components.code, {
        children: "lead-scoring-rubric"
      }), " can define score bands and disqualifiers. It tells the agent how to assess a lead; tools still perform searches, updates, and other actions."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/agents",
          children: "Agents"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/agent",
          children: "Agent block reference"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/agents/custom-tools",
          children: "Custom tools"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/agents/mcp",
          children: "Using MCP tools"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/agents/skills",
          children: "Agent skills"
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
