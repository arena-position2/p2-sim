import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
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
      children: "Sim Mailer gives an enabled workspace an email address. Send or forward a message to submit a task; its subject, body, and successfully prepared attachments become the prompt. Sim normally replies in the email thread with the result and a link to the conversation."
    }), "\n", _jsx(_components.h2, {
      id: "requirements",
      children: "Requirements"
    }), "\n", _jsxs(_components.p, {
      children: ["A workspace ", _jsx(_components.strong, {
        children: "Admin"
      }), " configures the inbox. On Sim Cloud, availability follows the workspace's Max or Enterprise plan and active billing, rather than the sender's individual plan."]
    }), "\n", _jsxs(_components.p, {
      children: ["On self-hosted deployments without billing, the inbox is on by default. Set ", _jsx(_components.code, {
        children: "INBOX_ENABLED=false"
      }), " to turn it off; that closes it on the server and removes it from the interface. It still needs the Chat service key and email services configured to work. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/environment-variables",
        children: "self-hosted environment variables"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "Members keep their own workspace permissions when submitting email tasks. An allowed external email sender can submit read-only tasks; allowlisting does not grant workspace membership, workflow execution, mutation access, or raw-secret access."
    }), "\n", _jsx(_components.h2, {
      id: "getting-started",
      children: "Enable the inbox"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Settings"
        }), " → ", _jsx(_components.strong, {
          children: "Inbox"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Switch the inbox to ", _jsx(_components.strong, {
          children: "On"
        }), " and choose ", _jsx(_components.strong, {
          children: "Enable"
        }), ". You can supply an ", _jsx(_components.strong, {
          children: "Email prefix"
        }), " or leave it blank to generate one."]
      }), "\n", _jsxs(_components.li, {
        children: ["Copy the address shown under ", _jsx(_components.strong, {
          children: "Sim's email"
        }), "."]
      }), "\n", _jsx(_components.li, {
        children: "Configure allowed senders and secret access before submitting tasks that need workspace context."
      }), "\n", _jsxs(_components.li, {
        children: ["Send a test message, then inspect its status and conversation in ", _jsx(_components.strong, {
          children: "Inbox"
        }), "."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["The prefix is customizable. The domain comes from the deployment's email configuration and is not selected in this control; use the address shown in ", _jsx(_components.strong, {
        children: "Inbox"
      }), "."]
    }), "\n", _jsx(Callout, {
      type: "info",
      children: _jsx(_components.p, {
        children: "Changing the address creates a new inbox. The old address stops accepting tasks immediately. Update any forwarding rules or saved contacts that use it."
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.strong, {
        children: "Off"
      }), " to disable the inbox. Existing conversations and task history are preserved."]
    }), "\n", _jsx(_components.h2, {
      id: "allowed-senders",
      children: "Configure allowed senders"
    }), "\n", _jsxs(_components.p, {
      children: ["Manage ", _jsx(_components.strong, {
        children: "Allowed senders"
      }), " in ", _jsx(_components.strong, {
        children: "Settings"
      }), " → ", _jsx(_components.strong, {
        children: "Inbox"
      }), ":"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "Workspace members are allowed by default."
      }), "\n", _jsx(_components.li, {
        children: "An Admin can add an external email address with an optional label, or remove it from the allowlist."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "An external email sender is different from an external workspace member. The latter has access to Sim according to their workspace role without joining the organization; an email-only sender has no such membership."
    }), "\n", _jsx(_components.p, {
      children: "Emails from unauthorized senders are rejected. A member or allowed address is only recognized when the message passes SPF, DKIM, or DMARC for that address's domain, so mail from a domain that publishes none of these is rejected. Automated senders, rate limits, or loss of plan entitlement can also prevent a task from being accepted."
    }), "\n", _jsx(_components.h2, {
      id: "select-secret-access",
      children: "Select secret access"
    }), "\n", _jsxs(_components.p, {
      children: ["Under ", _jsx(_components.strong, {
        children: "Secrets"
      }), ", ", _jsx(_components.strong, {
        children: "Secret access"
      }), " defaults to ", _jsx(_components.strong, {
        children: "All secrets"
      }), ". Choose ", _jsx(_components.strong, {
        children: "Selected secrets"
      }), " to restrict raw-secret mounts. With ", _jsx(_components.strong, {
        children: "Selected secrets"
      }), ", choose the permitted names in the ", _jsx(_components.strong, {
        children: "Secrets"
      }), " selector. Selecting none allows no raw-secret mounts."]
    }), "\n", _jsx(_components.p, {
      children: "This setting narrows which secrets member tasks may mount; it does not grant access to secrets the sender cannot otherwise use. External email-only senders have no raw-secret access. Configure workflow credentials separately according to their access rules."
    }), "\n", _jsx(_components.p, {
      children: "Mailer runs without an interactive approval card. Restrict allowed senders and secret access according to the actions members should be able to request; their underlying permissions and organization policies still apply."
    }), "\n", _jsx(_components.h2, {
      id: "what-you-can-send",
      children: "Send a task"
    }), "\n", _jsx(_components.p, {
      children: "Write the subject and body as a specific request:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Email"
          }), _jsx(_components.th, {
            children: "Context"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "\"Summarize the attached PDF and list action items.\""
          }), _jsx(_components.td, {
            children: "An attached source document"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "\"What is shown in this image?\""
          }), _jsx(_components.td, {
            children: "An attached image"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "\"Draft a reply to this forwarded thread.\""
          }), _jsx(_components.td, {
            children: "The forwarded email body"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["The per-attachment hard limit is ", _jsx(_components.strong, {
        children: "10 MiB"
      }), ". Supported images, PDFs, and documents are attached to the Chat conversation; images can display as previews. If an attachment cannot be prepared, the conversation identifies it as unavailable and keeps any successfully prepared attachments."]
    }), "\n", _jsxs(_components.p, {
      children: ["Attachments stay with the conversation. Ask Sim to save a copy to workspace ", _jsx(_components.strong, {
        children: "Files"
      }), " when you need a reusable workspace file, using a member account with the required write access."]
    }), "\n", _jsx(_components.h2, {
      id: "tracking-tasks",
      children: "Track tasks"
    }), "\n", _jsxs(_components.p, {
      children: ["Open ", _jsx(_components.strong, {
        children: "Settings"
      }), " → ", _jsx(_components.strong, {
        children: "Inbox"
      }), " to inspect received messages:"]
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Use ", _jsx(_components.strong, {
          children: "Search tasks..."
        }), " to match a subject, sender, or body preview in the displayed tasks."]
      }), "\n", _jsxs(_components.li, {
        children: ["Choose a status from ", _jsx(_components.strong, {
          children: "All statuses"
        }), " to filter the list."]
      }), "\n", _jsx(_components.li, {
        children: "Select a completed or failed task with a linked chat to open its full conversation."
      }), "\n"]
    }), "\n", _jsx(_components.h3, {
      id: "task-statuses",
      children: "Task statuses"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Status"
          }), _jsx(_components.th, {
            children: "Meaning"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Received"
            })
          }), _jsx(_components.td, {
            children: "Accepted and queued for processing"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Processing"
            })
          }), _jsx(_components.td, {
            children: "Sim is working on the task"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Completed"
            })
          }), _jsxs(_components.td, {
            children: ["Sim finished the task successfully; the list badge reads ", _jsx(_components.strong, {
              children: "Complete"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Failed"
            })
          }), _jsx(_components.td, {
            children: "The task encountered an execution error"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Rejected"
            })
          }), _jsx(_components.td, {
            children: "The message was blocked; inspect its rejection reason"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "A completed task does not prove an email reply was delivered. If a reply is missing, inspect the linked conversation and task result. Failed tasks can also have an email response describing the error."
    }), "\n", _jsx(_components.h2, {
      id: "conversations",
      children: "Continue the conversation"
    }), "\n", _jsx(_components.p, {
      children: "A new email task creates a workspace conversation. You can continue it in Chat. Replies linked to an earlier email task continue its conversation when that chat is still available in the same workspace; otherwise, processing starts a new conversation."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/chat/files",
          children: "Files and documents in Chat"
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
