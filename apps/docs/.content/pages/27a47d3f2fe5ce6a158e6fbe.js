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
      children: ["Jira Search finds Cloud issues with your personal OAuth grant. It uses ", _jsx(_components.strong, {
        children: "Member accounts"
      }), ", with no service mode or admin project filter. Jira Server and Data Center are not supported by this adapter."]
    }), "\n", _jsx(_components.h2, {
      id: "connect",
      children: "Connect"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["An admin adds ", _jsx(_components.strong, {
          children: "Jira"
        }), " in ", _jsx(_components.strong, {
          children: "Settings → Sources → Add source"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Each teammate selects ", _jsx(_components.strong, {
          children: "Integrations → Jira → ⋯ → Connect"
        }), " and authorizes their Atlassian account."]
      }), "\n", _jsx(_components.li, {
        children: "Search a known issue, or ask Sim about it. Read the result and follow its Jira link."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "No project setup or indexing is needed after authorization. Sim Cloud supplies the OAuth app where available; self-hosted deployments configure their app below."
    }), "\n", _jsx(_components.h2, {
      id: "queries-and-issue-reads",
      children: "Queries and issue reads"
    }), "\n", _jsx(_components.p, {
      children: "Sim resolves your accessible Atlassian sites and sends Jira Query Language (JQL) to the search API. Ask Sim to narrow a query by project, status, dates, or another supported field. These are per-query filters, not source settings."
    }), "\n", _jsx(_components.p, {
      children: "Search returns summaries and descriptions. Reads fetch the issue and available comments with the same account. Jira enforces project permissions, issue security, and app-access restrictions. Bounded responses may omit comments; open Jira for the full discussion."
    }), "\n", _jsxs(_components.p, {
      children: ["Search checks up to four accessible sites by default. A native query can select a cloud site ID and follow its continuation cursor. Changes follow Jira's search freshness. Live Search does not crawl attachments or retain an indexed issue copy. Search and document-read requests do not edit issues. When integration actions are enabled, ", _jsx(_components.strong, {
        children: "Search → Assistant"
      }), " can create or update issues, add comments, and create sprints using your connected account, subject to tool permissions and organization policy. These writes ask for ", _jsx(_components.a, {
        href: "/search/ask-questions#review-actions",
        children: "review"
      }), " by default."]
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
            children: "Jira missing"
          }), _jsxs(_components.td, {
            children: ["Ask an admin to add it in ", _jsx(_components.strong, {
              children: "Sources"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Issue missing"
          }), _jsx(_components.td, {
            children: "Check the connected account's access, issue security, project permissions, site, and JQL."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Project visible, issues unavailable"
          }), _jsx(_components.td, {
            children: "Check app-access/data-security restrictions; project visibility does not grant issue access."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Reconnect"
            }), " needed"]
          }), _jsx(_components.td, {
            children: "Authorize the intended account with requested scopes."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Popup blocked"
          }), _jsxs(_components.td, {
            children: ["Allow popups and retry ", _jsx(_components.strong, {
              children: "Connect"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Invalid callback"
          }), _jsx(_components.td, {
            children: "Check the deployment app and exact callback scheme, host, port, and path."
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "self-hosted-operator-setup",
      children: "Self-hosted operator setup"
    }), "\n", _jsxs(_components.p, {
      children: ["Follow ", _jsx(_components.a, {
        href: "/platform/self-hosting/integrations-oauth#atlassian",
        children: "Atlassian OAuth setup"
      }), " for the full Jira scope set, including Service Management, Assets, ", _jsx(_components.strong, {
        children: "User Identity API → read:me"
      }), ", ", _jsx(_components.code, {
        children: "offline_access"
      }), ", and ", _jsx(_components.strong, {
        children: "Distribution"
      }), ". Set ", _jsx(_components.code, {
        children: "JIRA_CLIENT_ID"
      }), " and ", _jsx(_components.code, {
        children: "JIRA_CLIENT_SECRET"
      }), ", verify ", _jsx(_components.code, {
        children: "NEXT_PUBLIC_APP_URL"
      }), ", and register:"]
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
        children: _jsx(_components.code, {
          children: _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "https://<your-sim-domain>/api/auth/oauth2/callback/jira"
            })
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["The shared app supports Search retrieval, supported Assistant actions, and workflows. If only the app owner can connect, check ", _jsx(_components.strong, {
        children: "Distribution"
      }), ". After client/scope changes, update the organization's saved provider configuration and reconnect affected members."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "https://developer.atlassian.com/cloud/jira/platform/oauth-2-3lo-apps/",
          children: "Atlassian OAuth guide"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/search/connect-your-account",
          children: "Connect your account"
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
