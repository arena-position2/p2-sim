import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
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
    children: [_jsxs(_components.p, {
      children: ["Connect Slack as a source to search messages and files your account can access. Install ", _jsx(_components.strong, {
        children: "Sim Search"
      }), " separately to ask questions from Slack. Installing the bot does not connect each person's source accounts or add Sim organization members."]
    }), "\n", _jsxs(_components.p, {
      children: ["Slack Search uses ", _jsx(_components.strong, {
        children: "Member accounts"
      }), " and the member's real-time user token. There is no service mode, admin channel selection, or background message indexing."]
    }), "\n", _jsx(_components.h2, {
      id: "add-slack-as-a-source",
      children: "Add Slack as a source"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["An admin adds ", _jsx(_components.strong, {
          children: "Slack"
        }), " in ", _jsx(_components.strong, {
          children: "Settings → Sources"
        }), "."]
      }), "\n", _jsx(_components.li, {
        children: "Complete the organization's app setup if needed. Use the official Sim Search app when available, or the deployment's custom app."
      }), "\n", _jsxs(_components.li, {
        children: ["Each member selects ", _jsx(_components.strong, {
          children: "Integrations → Slack → ⋯ → Connect"
        }), " and authorizes their account."]
      }), "\n", _jsx(_components.li, {
        children: "Search a known message, read it, and follow its Slack link. No channel setup or initial sync is needed."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Members need a Sim invitation or SSO membership separately. Provider app/workspace approval policies still apply."
    }), "\n", _jsx(_components.h2, {
      id: "search-messages-and-files",
      children: "Search messages and files"
    }), "\n", _jsxs(_components.p, {
      children: ["Sim calls ", _jsx(_components.code, {
        children: "assistant.search.context"
      }), " with your user token. Public/private channels, DMs, group DMs, and files follow that account's access and scopes, without an additional organization filter."]
    }), "\n", _jsx(_components.p, {
      children: "Slack search modifiers can narrow the query. Relevance can use semantic matching where available; date ordering uses keyword retrieval and timestamp order. Continue returned provider cursors on the same query and account. Scope, rate-limit, and retrieval failures are reported explicitly."
    }), "\n", _jsx(_components.p, {
      children: "Message reads use your thread access. File reads return available previews and source links, not unrestricted attachment downloads. Retention, search freshness, and API limits affect coverage."
    }), "\n", _jsx(_components.h2, {
      id: "use-sim-search-in-slack",
      children: "Use Sim Search in Slack"
    }), "\n", _jsxs(_components.p, {
      children: ["An admin opens ", _jsx(_components.strong, {
        children: "Settings → Sim Search in Slack"
      }), " and installs or connects the bot for the target workspace. Members still connect sources in ", _jsx(_components.strong, {
        children: "Integrations"
      }), ". Answers use the same Search retrieval and authorization as Sim and Search MCP."]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: ["DM ", _jsx(_components.strong, {
          children: "Sim Search"
        }), ", or mention it in a channel it has joined."]
      }), "\n", _jsxs(_components.li, {
        children: ["Where the installed app exposes slash commands, use ", _jsx(_components.code, {
          children: "/query [question]"
        }), " to start a private DM thread. Channel invocations keep personalized answers and account details in DMs."]
      }), "\n", _jsxs(_components.li, {
        children: ["Use ", _jsx(_components.code, {
          children: "/connect [provider]"
        }), " where available, or ", _jsx(_components.strong, {
          children: "Home → Connect sources"
        }), ", to open personal Integrations. Choose ", _jsx(_components.strong, {
          children: "Connect"
        }), " from the app’s ", _jsx(_components.strong, {
          children: "⋯"
        }), " menu to start OAuth."]
      }), "\n", _jsxs(_components.li, {
        children: ["Follow source links. Slack's ", _jsx(_components.strong, {
          children: "Stop"
        }), " control cancels an active answer and queued follow-ups."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Removing the bot binding is separate from disconnecting your Slack source."
    }), "\n", _jsx(_components.h2, {
      id: "custom-app-and-self-hosted-setup",
      children: "Custom app and self-hosted setup"
    }), "\n", _jsx(_components.p, {
      children: "Use the generated manifest from the setup flow. Keep its OAuth callbacks, events, interactivity URL, and full bot/user permissions together. Slack must reach the HTTPS event endpoint; localhost browser authorization does not make inbound events reachable."
    }), "\n", _jsx(_components.p, {
      children: "The organization uses one configured app and workspace for member connections. App or scope changes require reconnecting affected members. Real-time search must be available to the app, such as an eligible internal or approved app; bot installation alone does not establish eligibility."
    }), "\n", _jsx(_components.p, {
      children: "The live user grant includes:"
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
              children: "search:read.public"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "search:read.private"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "search:read.im"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "search:read.mpim"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "search:read.files"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "files:read"
            })
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Shared configuration also includes identity and conversation-read scopes. Bot permissions separately receive and answer questions. Do not replace the manifest's full scope set with only this subset or copy another environment's credentials."
    }), "\n", _jsx(_components.p, {
      children: "Register the generated URLs on your exact Sim origin:"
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
              children: "https://<your-sim-domain>/api/knowledge/slack/oauth/callback"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "https://<your-sim-domain>/api/credential-groups/slack-managed-users/callback"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "https://<your-sim-domain>/api/credential-groups/oauth/slack/callback"
            })
          })]
        })
      })
    }), "\n", _jsx(_components.h2, {
      id: "troubleshooting",
      children: "Troubleshooting"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Problem"
          }), _jsx(_components.th, {
            children: "Check"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "Not configured"
            })
          }), _jsx(_components.td, {
            children: "Ask an admin to finish organization app setup."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Real-time scope missing"
          }), _jsx(_components.td, {
            children: "Update user permissions, approve/reinstall as Slack requires, then reconnect."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Real-time search unavailable"
          }), _jsx(_components.td, {
            children: "Check app eligibility; a working bot does not prove search access."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Private channel or DM missing"
          }), _jsx(_components.td, {
            children: "Check member access and required scope."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Bot cannot answer"
          }), _jsx(_components.td, {
            children: "Check organization binding, Sim membership, and personal source connections."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "No localhost bot events"
          }), _jsx(_components.td, {
            children: "Use a deployment callback reachable by Slack."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Incomplete results"
          }), _jsx(_components.td, {
            children: "Check provider limits/retention, narrow the query, or continue the provider page."
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "https://docs.slack.dev/reference/methods/assistant.search.context/",
          children: "Slack real-time search"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "https://docs.slack.dev/reference/app-manifest/",
          children: "Slack app manifests"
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
