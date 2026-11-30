import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import __docsImage0 from "@/public/static/getting-started/first-run.webp";
import {Step, Steps} from '@/components/ui/steps';
import {Image} from '@/components/ui/image';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    blockquote: "blockquote",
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
    children: [_jsx(_components.p, {
      children: "Build and run a simple summarizer with a Start block and an Agent block."
    }), "\n", _jsxs(_components.p, {
      children: ["You need a workspace where you can edit and run workflows, and access to a chat model. Configure model credentials if prompted. Model calls can incur ", _jsx(_components.a, {
        href: "/platform/costs",
        children: "usage charges"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "start-in-chat",
      children: "Start in Chat"
    }), "\n", _jsxs(_components.p, {
      children: ["Select ", _jsx(_components.strong, {
        children: "New chat"
      }), " and ask:"]
    }), "\n", _jsxs(_components.blockquote, {
      children: ["\n", _jsx(_components.p, {
        children: "Build a workflow that summarizes a product update in one sentence. Use a Start block and an Agent block, and open it beside this chat."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Inspect the blocks and resolve any missing model credentials before running. You can ask Sim to refine the workflow or edit it directly in the side panel. See ", _jsx(_components.a, {
        href: "/chat/workflows",
        children: "Workflows in Chat"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "build-it-in-the-workflow-builder",
      children: "Build it in the workflow builder"
    }), "\n", _jsxs(_components.p, {
      children: ["To configure the same pattern yourself, follow these steps. This example keeps the update in the Agent's prompt; ", _jsx(_components.a, {
        href: "/workflows/connections",
        children: "connection tags"
      }), " let you pass changing inputs later."]
    }), "\n", _jsxs(Steps, {
      children: [_jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "create-a-workflow",
          children: "Create a workflow"
        }), _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "+"
          }), " beside ", _jsx(_components.strong, {
            children: "Workflows"
          }), " in the sidebar. The new workflow contains a ", _jsx(_components.strong, {
            children: "Start"
          }), " block."]
        }), _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.strong, {
            children: "Toolbar"
          }), ", search for ", _jsx(_components.strong, {
            children: "Agent"
          }), ", and click it to add the block. Connect Start's output handle to Agent's input handle if they are not already connected."]
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "give-the-agent-a-task",
          children: "Give the Agent a task"
        }), _jsxs(_components.p, {
          children: ["Select Agent to open its fields in ", _jsx(_components.strong, {
            children: "Editor"
          }), ". Choose an available chat model in ", _jsx(_components.strong, {
            children: "Model"
          }), ". Rename the block ", _jsx(_components.strong, {
            children: "Summarize update"
          }), " using the pencil beside its name."]
        }), _jsxs(_components.p, {
          children: ["In ", _jsx(_components.strong, {
            children: "Messages"
          }), ", set the message role to ", _jsx(_components.strong, {
            children: "User"
          }), " and paste:"]
        }), _jsx(_Fragment, {
          children: _jsx(_components.pre, {
            className: "shiki shiki-themes sim-light sim-dark",
            style: {
              "--shiki-light": "#1a1a1a",
              "--shiki-dark": "var(--docs-text)",
              "--shiki-light-bg": "#f3f3f3",
              "--shiki-dark-bg": "var(--docs-surface)"
            },
            children: _jsxs(_components.code, {
              children: [_jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "Summarize this update in one sentence:"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {})
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "We launched the new dashboard on Monday. Customers can now filter"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "reports by team and export them as CSV. The mobile layout is still"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "in progress."
                })
              })]
            })
          })
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "run-and-check-the-result",
          children: "Run and check the result"
        }), _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Run"
          }), ". Expand ", _jsx(_components.strong, {
            children: "Logs"
          }), " at the bottom of the builder, select ", _jsx(_components.strong, {
            children: "Summarize update"
          }), ", and open ", _jsx(_components.strong, {
            children: "Output"
          }), "."]
        }), _jsxs(_components.p, {
          children: ["The ", _jsx(_components.code, {
            children: "content"
          }), " field contains the summary. It should look like this; the wording may vary:"]
        }), _jsxs(_components.blockquote, {
          children: ["\n", _jsx(_components.p, {
            children: "The new dashboard adds team filters and CSV exports, with the mobile layout still in progress."
          }), "\n"]
        }), _jsxs(_components.p, {
          children: ["Change the update in ", _jsx(_components.strong, {
            children: "Messages"
          }), " and run it again to see the result change."]
        })]
      })]
    }), "\n", _jsx(Image, {
      src: __docsImage0,
      alt: "The summarizer workflow open beside Chat, with Sim showing its latest successful output",
      width: 2400,
      height: 1200,
      variant: "overview",
      background: "san-francisco",
      caption: "Keep the workflow open beside Chat to inspect its blocks and ask about a run."
    }), "\n", _jsx(_components.h2, {
      id: "fix-a-failed-run",
      children: "If the run fails"
    }), "\n", _jsxs(_components.p, {
      children: ["Select the failed block in ", _jsx(_components.strong, {
        children: "Logs"
      }), " and read its error. Check the selected model and its credentials, then run again. See ", _jsx(_components.a, {
        href: "/logs-debugging",
        children: "Logs and debugging"
      }), " for more help."]
    }), "\n", _jsx(_components.h2, {
      id: "next-steps",
      children: "Next steps"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/getting-started/research-agent",
          children: "Build a research agent"
        }), ": Add web search tools and structured output."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/workflows/connections",
          children: "Pass data between blocks"
        }), ": Use references such as ", _jsx(_components.code, {
          children: "<start.input>"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/workflows/deployment",
          children: "Deploy your workflow"
        }), ": Make it available through an API, chat, or MCP server."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/workflows/code",
          children: "Edit workflows as code"
        }), ": Change a workflow as a TypeScript file, or let a coding agent change it."]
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
