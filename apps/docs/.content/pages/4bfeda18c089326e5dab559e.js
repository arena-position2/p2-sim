import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import __docsImage0 from "@/public/static/search/connect-account-details.png";
import __docsImage1 from "@/public/static/search/assistant-tool-permissions.png";
import {Image} from '@/components/ui/image';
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
      children: ["After your admin adds a source in ", _jsx(_components.strong, {
        children: "Settings → Sources"
      }), ", connect your own account in ", _jsx(_components.strong, {
        children: "Integrations"
      }), ". This applies to admins too. A service source usually still requires your personal connection."]
    }), "\n", _jsx(_components.h2, {
      id: "connect-and-verify",
      children: "Connect and verify"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsx(_components.li, {
        children: "Join the Sim organization through its invitation or SSO. Use the verified email required by the provider connection."
      }), "\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Integrations"
        }), ", select the app, and choose ", _jsx(_components.strong, {
          children: "Connect"
        }), " in its header."]
      }), "\n", _jsxs(_components.li, {
        children: ["Complete authorization in the new tab. If the popup is blocked, allow it and select ", _jsx(_components.strong, {
          children: "Connect"
        }), " again."]
      }), "\n", _jsxs(_components.li, {
        children: ["Return to ", _jsx(_components.strong, {
          children: "Search"
        }), " or ", _jsx(_components.strong, {
          children: "Search → Assistant"
        }), " and search for content your account can open. Read a result and follow its source link."]
      }), "\n"]
    }), "\n", _jsx(Image, {
      src: __docsImage0,
      alt: "Coda integration details with Connect in the resource header and no account connected",
      width: 1440,
      height: 1000,
      variant: "overview"
    }), "\n", _jsx(_components.p, {
      children: "Your organization currently supports one connected account per provider. Open the app to see that account's permissions and connection actions."
    }), "\n", _jsxs(_components.p, {
      children: ["The connection is usable when authorization completes; no initial indexing run is required. If a provider is missing, ask an admin to add it in ", _jsx(_components.strong, {
        children: "Sources"
      }), ". ", _jsx(_components.code, {
        children: "Not configured"
      }), " means its app or deployment setup needs an admin's attention."]
    }), "\n", _jsx(_components.p, {
      children: "You do not choose repositories, channels, labels, or an indexing method during personal authorization. Member mode uses your provider access; service mode further restricts results with the admin's source settings."
    }), "\n", _jsx(_components.h2, {
      id: "provider-exceptions",
      children: "Provider exceptions"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Source setup"
          }), _jsx(_components.th, {
            children: "Personal connection"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Member accounts"
            })
          }), _jsx(_components.td, {
            children: "Connect your own provider account."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "GitHub App"
            })
          }), _jsx(_components.td, {
            children: "Connect GitHub once per Sim organization. Each selected repository must be readable by you and the installation."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Google service account: Gmail, Calendar, Drive"
          }), _jsx(_components.td, {
            children: "Connect each corresponding Google service. The source verifies your identity and resource access through delegation."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Confluence service account"
          }), _jsx(_components.td, {
            children: "Connect Confluence. Both your account and the service connection must read the selected content."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Coda"
          }), _jsx(_components.td, {
            children: "Connect personal Coda MCP. Service mode also verifies the parent document with its REST token."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "GitLab"
          }), _jsx(_components.td, {
            children: "No personal connection. Your verified Sim email must match current GitLab identity and permissions, or the admin's CSV mapping and project grant."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/search/generic-secrets",
              children: "Generic Secrets, Member mode"
            })
          }), _jsxs(_components.td, {
            children: ["Open ", _jsx(_components.strong, {
              children: "Generic Secrets"
            }), " in Integrations and save your own values for organization Home conversations."]
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Gmail, Calendar, and Drive have separate grants. Connecting one does not authorize the others. Except for GitLab's permission model, a service account restricts resources rather than replacing your personal connection."
    }), "\n", _jsx(_components.p, {
      children: "Creating Jira sprints requires the Jira sprint permission. If your account was connected before sprint actions were added, reconnect it to grant that permission. Existing Jira operations continue to use their existing permissions."
    }), "\n", _jsx(_components.h2, {
      id: "tool-permissions",
      children: "Tool permissions"
    }), "\n", _jsxs(_components.p, {
      children: ["Open the app in ", _jsx(_components.strong, {
        children: "Integrations"
      }), " and select your account. Tool permissions appear in its details when the app has supported Assistant tools available to you. Hover over or focus the info button beside a tool to read its description. Set a preference for each operation or use the ", _jsx(_components.strong, {
        children: "Read-only tools"
      }), " and ", _jsx(_components.strong, {
        children: "Write tools"
      }), " group controls:"]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Preference"
          }), _jsx(_components.th, {
            children: "Behavior"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Allow"
            })
          }), _jsx(_components.td, {
            children: "Runs without a review prompt, within your account and organization permissions."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Ask"
            })
          }), _jsx(_components.td, {
            children: "Waits for you to review the exact proposal."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Block"
            })
          }), _jsx(_components.td, {
            children: "Cannot run through Assistant."
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Read-only operations default to Allow; write operations default to Ask. An organization can require review even when you select Allow. A group-level Allow covers the currently listed operation versions; newly added or changed operations still ask."
    }), "\n", _jsx(_components.p, {
      children: "These preferences belong to your account. They cannot grant access to another person's credentials or bypass an administrator's source restrictions. If a related app uses a restricted Search source, direct operations remain unavailable; Assistant can search and read within the configured scope."
    }), "\n", _jsx(Image, {
      src: __docsImage1,
      alt: "Connected account settings with Read-only tools and Write tools groups and per-tool Allow, Ask, and Block preferences",
      width: 1440,
      height: 1000,
      variant: "overview"
    }), "\n", _jsx(_components.p, {
      children: "Search sources and apps used for actions share the same Integrations list. An admin makes the app available in organization source settings, then each member connects their own account. Configured apps remain visible when disabled; their connection actions are unavailable, and existing accounts can still be inspected or disconnected."
    }), "\n", _jsx(_components.h2, {
      id: "reconnect-or-disconnect",
      children: "Reconnect or disconnect"
    }), "\n", _jsxs(_components.p, {
      children: ["Open the app and select the account, then choose ", _jsx(_components.strong, {
        children: "Reconnect"
      }), " in the header when a grant expires, is revoked, or needs more scopes. Reconnect with the same provider account; switching identities on an existing connection is not supported, including after disconnecting. A temporary provider outage does not necessarily require reconnecting."]
    }), "\n", _jsxs(_components.p, {
      children: ["Choose ", _jsx(_components.strong, {
        children: "Disconnect"
      }), " in the same header to stop future use of the grant. This can affect workflows sharing the account. Review the confirmation before removing it. Disconnecting does not remove your Sim membership."]
    }), "\n", _jsx(_components.p, {
      children: "For an account-connection request, sign in as the verified Sim user associated with the requested email, then authorize the provider. The request does not invite you into the organization; membership and Search access are still required."
    }), "\n", _jsx(_components.h2, {
      id: "find-missing-results",
      children: "Find missing results"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "Confirm the connected account can open the original content."
      }), "\n", _jsx(_components.li, {
        children: "Ask an admin to check service-source filters when that mode is selected."
      }), "\n", _jsx(_components.li, {
        children: "Check scope errors, rate limits, and incomplete-coverage status."
      }), "\n", _jsx(_components.li, {
        children: "Try the query in the provider's search; its limitations still apply."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Live Search calls the provider for each request. Waiting for a Sim sync or retrying document indexing will not resolve a live Search failure."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/search#access-and-freshness",
          children: "Search access and freshness"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/knowledgebase/connectors",
          children: "Knowledge-base connectors"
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
