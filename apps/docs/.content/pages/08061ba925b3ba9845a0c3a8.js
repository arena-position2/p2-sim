/*MANUAL-CONTENT-START:intro*/
/*MANUAL-CONTENT-END*/
import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    code: "code",
    h2: "h2",
    h3: "h3",
    h4: "h4",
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
    children: ["\n", _jsxs(_components.p, {
      children: ["Use the A2A (Agent-to-Agent) protocol to send messages, structured data, and files to external agents, inspect their Agent Cards, and track or cancel tasks. Provide the agent's endpoint URL and, when required, an API key. Sim sends that key in ", _jsx(_components.code, {
        children: "X-API-Key"
      }), " for task requests; agents that require a different authentication scheme need a compatible endpoint. Agent Card discovery runs before authentication, so the card must be reachable without that key."]
    }), "\n", "\n", _jsx(_components.h2, {
      id: "tools",
      children: "Actions"
    }), "\n", _jsx(_components.h3, {
      id: "a2a-send-message",
      children: "A2A Send Message"
    }), "\n", _jsx(_components.p, {
      children: "Send a message to an external A2A agent and return its response."
    }), "\n", _jsx(_components.h4, {
      id: "input",
      children: "Input"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Parameter"
          }), _jsx(_components.th, {
            children: "Type"
          }), _jsx(_components.th, {
            children: "Required"
          }), _jsx(_components.th, {
            children: "Description"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "agentUrl"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsx(_components.td, {
            children: "Yes"
          }), _jsx(_components.td, {
            children: "The A2A agent endpoint URL"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "message"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsx(_components.td, {
            children: "Yes"
          }), _jsx(_components.td, {
            children: "The message text to send"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "data"
            })
          }), _jsx(_components.td, {
            children: "json"
          }), _jsx(_components.td, {
            children: "No"
          }), _jsx(_components.td, {
            children: "Structured JSON data to attach"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "files"
            })
          }), _jsx(_components.td, {
            children: "array"
          }), _jsx(_components.td, {
            children: "No"
          }), _jsx(_components.td, {
            children: "Files to attach, uploaded or referenced from a previous block"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "taskId"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsx(_components.td, {
            children: "No"
          }), _jsx(_components.td, {
            children: "Existing task ID to continue"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "contextId"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsx(_components.td, {
            children: "No"
          }), _jsx(_components.td, {
            children: "Conversation context ID to continue"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "apiKey"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsx(_components.td, {
            children: "No"
          }), _jsx(_components.td, {
            children: "API key for authentication (if required)"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h4, {
      id: "output",
      children: "Output"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Parameter"
          }), _jsx(_components.th, {
            children: "Type"
          }), _jsx(_components.th, {
            children: "Description"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "content"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsx(_components.td, {
            children: "Agent response text"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "taskId"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsx(_components.td, {
            children: "Task identifier"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "contextId"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsx(_components.td, {
            children: "Conversation/context identifier"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "state"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsxs(_components.td, {
            children: ["Task lifecycle state: ", _jsx(_components.code, {
              children: "submitted"
            }), ", ", _jsx(_components.code, {
              children: "working"
            }), ", ", _jsx(_components.code, {
              children: "input-required"
            }), ", ", _jsx(_components.code, {
              children: "auth-required"
            }), ", ", _jsx(_components.code, {
              children: "completed"
            }), ", ", _jsx(_components.code, {
              children: "failed"
            }), ", ", _jsx(_components.code, {
              children: "canceled"
            }), ", or ", _jsx(_components.code, {
              children: "rejected"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "artifacts"
            })
          }), _jsx(_components.td, {
            children: "array"
          }), _jsx(_components.td, {
            children: "Structured task output artifacts"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "a2a-get-task",
      children: "A2A Get Task"
    }), "\n", _jsx(_components.p, {
      children: "Retrieve the current state and result of an A2A task."
    }), "\n", _jsx(_components.h4, {
      id: "input-1",
      children: "Input"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Parameter"
          }), _jsx(_components.th, {
            children: "Type"
          }), _jsx(_components.th, {
            children: "Required"
          }), _jsx(_components.th, {
            children: "Description"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "agentUrl"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsx(_components.td, {
            children: "Yes"
          }), _jsx(_components.td, {
            children: "The A2A agent endpoint URL"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "taskId"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsx(_components.td, {
            children: "Yes"
          }), _jsx(_components.td, {
            children: "The task ID to retrieve"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "historyLength"
            })
          }), _jsx(_components.td, {
            children: "number"
          }), _jsx(_components.td, {
            children: "No"
          }), _jsx(_components.td, {
            children: "Maximum number of history messages to include"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "apiKey"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsx(_components.td, {
            children: "No"
          }), _jsx(_components.td, {
            children: "API key for authentication (if required)"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h4, {
      id: "output-1",
      children: "Output"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Parameter"
          }), _jsx(_components.th, {
            children: "Type"
          }), _jsx(_components.th, {
            children: "Description"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "content"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsx(_components.td, {
            children: "Agent response text"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "taskId"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsx(_components.td, {
            children: "Task identifier"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "contextId"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsx(_components.td, {
            children: "Conversation/context identifier"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "state"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsx(_components.td, {
            children: "Task lifecycle state"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "artifacts"
            })
          }), _jsx(_components.td, {
            children: "array"
          }), _jsx(_components.td, {
            children: "Structured task output artifacts"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "a2a-cancel-task",
      children: "A2A Cancel Task"
    }), "\n", _jsx(_components.p, {
      children: "Request cancellation of an in-progress A2A task."
    }), "\n", _jsx(_components.h4, {
      id: "input-2",
      children: "Input"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Parameter"
          }), _jsx(_components.th, {
            children: "Type"
          }), _jsx(_components.th, {
            children: "Required"
          }), _jsx(_components.th, {
            children: "Description"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "agentUrl"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsx(_components.td, {
            children: "Yes"
          }), _jsx(_components.td, {
            children: "The A2A agent endpoint URL"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "taskId"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsx(_components.td, {
            children: "Yes"
          }), _jsx(_components.td, {
            children: "The task ID to cancel"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "apiKey"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsx(_components.td, {
            children: "No"
          }), _jsx(_components.td, {
            children: "API key for authentication (if required)"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h4, {
      id: "output-2",
      children: "Output"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Parameter"
          }), _jsx(_components.th, {
            children: "Type"
          }), _jsx(_components.th, {
            children: "Description"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "taskId"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsx(_components.td, {
            children: "Task identifier"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "state"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsx(_components.td, {
            children: "Task lifecycle state after cancellation"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "canceled"
            })
          }), _jsx(_components.td, {
            children: "boolean"
          }), _jsx(_components.td, {
            children: "Whether the task reached the canceled state"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "a2a-get-agent-card",
      children: "A2A Get Agent Card"
    }), "\n", _jsx(_components.p, {
      children: "Fetch the Agent Card (discovery document) for an external A2A agent."
    }), "\n", _jsx(_components.h4, {
      id: "input-3",
      children: "Input"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Parameter"
          }), _jsx(_components.th, {
            children: "Type"
          }), _jsx(_components.th, {
            children: "Required"
          }), _jsx(_components.th, {
            children: "Description"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "agentUrl"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsx(_components.td, {
            children: "Yes"
          }), _jsx(_components.td, {
            children: "The A2A agent endpoint URL"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "apiKey"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsx(_components.td, {
            children: "No"
          }), _jsx(_components.td, {
            children: "API key for authentication (if required)"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h4, {
      id: "output-3",
      children: "Output"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Parameter"
          }), _jsx(_components.th, {
            children: "Type"
          }), _jsx(_components.th, {
            children: "Description"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "name"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsx(_components.td, {
            children: "Agent display name"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "description"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsx(_components.td, {
            children: "Agent description"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "url"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsx(_components.td, {
            children: "Agent endpoint URL"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "version"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsx(_components.td, {
            children: "The agent's own version"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "protocolVersion"
            })
          }), _jsx(_components.td, {
            children: "string"
          }), _jsx(_components.td, {
            children: "A2A protocol version the agent exposes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "capabilities"
            })
          }), _jsx(_components.td, {
            children: "json"
          }), _jsx(_components.td, {
            children: "Agent capability flags"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "skills"
            })
          }), _jsx(_components.td, {
            children: "array"
          }), _jsx(_components.td, {
            children: "Skills the agent can perform"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "defaultInputModes"
            })
          }), _jsx(_components.td, {
            children: "array"
          }), _jsx(_components.td, {
            children: "Default accepted input media types"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "defaultOutputModes"
            })
          }), _jsx(_components.td, {
            children: "array"
          }), _jsx(_components.td, {
            children: "Default produced output media types"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "notes",
      children: "Task behavior and limits"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "A2A Send Message"
        }), " requests blocking execution until the agent reaches a terminal (", _jsx(_components.code, {
          children: "completed"
        }), ", ", _jsx(_components.code, {
          children: "failed"
        }), ", ", _jsx(_components.code, {
          children: "canceled"
        }), ", ", _jsx(_components.code, {
          children: "rejected"
        }), ") or interrupted (", _jsx(_components.code, {
          children: "input-required"
        }), ", ", _jsx(_components.code, {
          children: "auth-required"
        }), ") state. Use ", _jsx(_components.strong, {
          children: "A2A Get Task"
        }), " to poll a task you continue later, and branch on ", _jsx(_components.code, {
          children: "state"
        }), "."]
      }), "\n", _jsx(_components.li, {
        children: "Sim limits each agent HTTP response to 10 MiB, each Agent Card discovery HTTP request to 30 seconds, and task RPC requests to 300 seconds. Discovery tries up to three candidate paths. A blocking request can time out before the remote task completes; use its task ID to check the remote state before retrying."
      }), "\n", _jsx(_components.li, {
        children: "Task IDs are scoped to the external agent, not to Sim. Anyone who knows an agent URL and task ID can read or cancel that task unless the agent enforces its own authentication — set an API key for agents that require one."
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
