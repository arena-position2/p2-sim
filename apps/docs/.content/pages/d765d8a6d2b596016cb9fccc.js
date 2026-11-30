import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import __docsImage0 from "@/public/static/introduction/platform.webp";
import {Image} from '@/components/ui/image';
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
    children: [_jsx(_components.p, {
      children: "Ask Sim to build workflows, research a topic, create files, query tables, or act through connected services. Name the resources and result you want."
    }), "\n", _jsx(Image, {
      variant: "overview",
      src: __docsImage0,
      alt: "Sim Chat summarizing the release tracker beside the open table",
      width: 2400,
      height: 1200,
      background: "san-francisco"
    }), "\n", _jsx(_components.h2, {
      id: "what-you-can-do",
      children: "What you can do"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Task"
          }), _jsx(_components.th, {
            children: "Examples"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/chat/workflows",
              children: "Workflows"
            })
          }), _jsx(_components.td, {
            children: "Build, edit, test, debug, deploy, and organize workflows"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/chat/research",
              children: "Research"
            })
          }), _jsx(_components.td, {
            children: "Search web sources, read pages, and save cited reports"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/chat/files",
              children: "Files and documents"
            })
          }), _jsx(_components.td, {
            children: "Process attachments; create or edit documents, presentations, images, and charts"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/chat/tables",
              children: "Tables"
            })
          }), _jsx(_components.td, {
            children: "Create tables, query or update rows, and export data"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/chat/tasks",
              children: "Actions and configuration"
            })
          }), _jsx(_components.td, {
            children: "Call connected services, set up recurring workflows, and manage credentials, secrets, and tools"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/chat/knowledge",
              children: "Knowledge bases"
            })
          }), _jsx(_components.td, {
            children: "Add documents and connectors, search content, and configure workflow retrieval"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/chat/mailer",
              children: "Sim Mailer"
            })
          }), _jsx(_components.td, {
            children: "Submit tasks by email to an enabled workspace inbox"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "how-it-works",
      children: "Start a chat"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Select ", _jsx(_components.strong, {
          children: "New chat"
        }), " in a workspace, or ", _jsx(_components.strong, {
          children: "Home"
        }), " in the organization sidebar."]
      }), "\n", _jsx(_components.li, {
        children: "Describe the task, its inputs, and the result you want."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["For questions about connected sources, open ", _jsx(_components.strong, {
        children: "Search → Assistant"
      }), " in the organization view. Use the ", _jsx(_components.strong, {
        children: "Search"
      }), " tab to browse results. See ", _jsx(_components.a, {
        href: "/search",
        children: "Sim Search"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Plan"
      }), " helps research needs and develop a solution before implementation. It appears only for eligible platform administrators with ", _jsx(_components.strong, {
        children: "Super admin mode"
      }), " enabled on a deployment that enables this capability. An organization Admin role alone does not enable it."]
    }), "\n", _jsx(_components.p, {
      children: "For example:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Build a lead enrichment workflow that scores inbound signups and writes the results to the leads table.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Research our top five competitors and save a battle card for each one.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Create a workflow that takes a contract PDF, extracts key terms, and emails a summary to legal.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Add a daily schedule to the prospect workflow and deploy it. At 8am America/New_York, find new high-fit prospects and post them to #outbound in Slack.\""
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Chat can work across accessible resources. When you open Sim inside a workflow, that conversation is scoped to the workflow. In the organization view, ", _jsx(_components.strong, {
        children: "Home"
      }), " requires permission to create organization workspaces; each action in an existing workspace still checks its access and enabled capabilities. Available actions depend on your role, connected accounts, workspace settings, and organization policy. Planning a solution does not by itself authorize deploying it or sending messages."]
    }), "\n", _jsx(_components.h2, {
      id: "adding-context",
      children: "Add context"
    }), "\n", _jsxs(_components.p, {
      children: ["Use the ", _jsx(_components.strong, {
        children: "+"
      }), " menu, type ", _jsx(_components.code, {
        children: "@"
      }), " followed by a resource name, or drag an item from the sidebar into the input. You can reference workflows, tables, files, knowledge bases, folders, and earlier chats. Naming a resource in a request also helps Sim find it:"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Run the invoice workflow.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Add a row to the leads table.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Deploy the summarizer as a chat.\""
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Attach a supported file when Sim needs its contents. Attachments stay with the conversation; ask Sim to save a copy to workspace ", _jsx(_components.strong, {
        children: "Files"
      }), " when teammates or workflows need it. See ", _jsx(_components.a, {
        href: "/chat/files",
        children: "files in Chat"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "layout",
      children: "Inspect progress and resources"
    }), "\n", _jsx(_components.p, {
      children: "The chat thread appears beside a resource panel. Workflows open in the workflow builder, tables in the table editor, knowledge bases in their management view, and files in a viewer appropriate to their type. Sim can open resources as it creates or modifies them."
    }), "\n", _jsx(_components.p, {
      children: "Resize the panel, drag tabs to reorder them, and close tabs you no longer need. For larger requests, Sim may delegate parts of the work to other agents. Expand their activity in the chat to inspect progress."
    }), "\n", _jsxs(_components.p, {
      children: ["Messages in the same conversation queue while Sim is working. You can edit or remove a queued message, or use ", _jsx(_components.strong, {
        children: "Send now"
      }), " to stop the current turn and send that message. Use ", _jsx(_components.strong, {
        children: "Stop generation"
      }), " to stop the current response."]
    }), "\n", _jsx(_components.h3, {
      id: "find-text-in-a-conversation",
      children: "Find text in a conversation"
    }), "\n", _jsxs(_components.p, {
      children: ["With the chat pane focused, press ", _jsx(_components.strong, {
        children: "Cmd/Ctrl + F"
      }), " to open ", _jsx(_components.strong, {
        children: "Find in chat"
      }), ". Enter text, then use ", _jsx(_components.strong, {
        children: "Enter"
      }), " or ", _jsx(_components.strong, {
        children: "Shift + Enter"
      }), " to move between matches. Press ", _jsx(_components.strong, {
        children: "Escape"
      }), " to close it."]
    }), "\n", _jsxs(_components.p, {
      children: ["Find searches loaded user and assistant message text, excluding tool/activity cards and hidden reasoning. Older messages load progressively when you reopen a conversation. While that history is loading, or if loading fails, a missing match does not establish that the message is absent. Find keeps up to 500 matches, prioritizing recent messages; a ", _jsx(_components.code, {
        children: "+"
      }), " after the count indicates more matches."]
    }), "\n", _jsxs(_components.p, {
      children: ["When native Mac app control is available in Sim Desktop, Chat also shows the active app/action and a ", _jsx(_components.strong, {
        children: "Stop"
      }), " control. See ", _jsx(_components.a, {
        href: "/desktop#native-mac-app-control",
        children: "Computer Use"
      }), " for device opt-in, app approvals, and macOS permissions."]
    }), "\n", _jsx(_components.h2, {
      id: "permissions-and-limits",
      children: "Permissions and limits"
    }), "\n", _jsx(_components.p, {
      children: "Reading a resource does not grant permission to edit or execute it. Workspace writes and runs require the relevant access, and organization policies can restrict individual capabilities."
    }), "\n", _jsx(_components.p, {
      children: "Chat can mask tracked secret values or withhold stored files, table rows, and knowledge content it cannot safely check before it reaches the model. This check is separate from workspace access and tool approval. A resource can remain available in your workspace even when its content is unavailable to Chat."
    }), "\n", _jsxs(_components.p, {
      children: ["When tool permissions require a decision, review the action and choose ", _jsx(_components.strong, {
        children: "Allow"
      }), " or ", _jsx(_components.strong, {
        children: "Skip"
      }), ". ", _jsx(_components.strong, {
        children: "Don't ask again"
      }), " offers ", _jsx(_components.strong, {
        children: "For this chat"
      }), " and ", _jsx(_components.strong, {
        children: "For every chat"
      }), ", subject to policy. Approval does not expand your underlying resource access."]
    }), "\n", _jsx(_components.p, {
      children: "Chat runs are subject to the deployment's configured runtime and usage limits. Split long work into steps; use a deployed workflow for recurring execution. Check the result and any remaining setup or failed actions before treating the task as complete."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/search",
          children: "Search"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/permissions",
          children: "Permissions"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/credentials",
          children: "Credentials"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/costs",
          children: "Costs"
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
