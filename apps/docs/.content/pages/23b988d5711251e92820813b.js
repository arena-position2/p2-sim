import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    li: "li",
    p: "p",
    pre: "pre",
    span: "span",
    strong: "strong",
    ul: "ul",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsxs(_components.p, {
      children: ["HubSpot Search finds contacts, companies, deals, and tickets through the official MCP service. It uses ", _jsx(_components.strong, {
        children: "Member accounts"
      }), " and your current HubSpot permissions."]
    }), "\n", _jsx(_components.h2, {
      id: "connect",
      children: "Connect"
    }), "\n", _jsxs(_components.p, {
      children: ["An admin adds ", _jsx(_components.strong, {
        children: "HubSpot"
      }), " in ", _jsx(_components.strong, {
        children: "Settings → Sources"
      }), ". Each person then selects ", _jsx(_components.strong, {
        children: "Integrations → HubSpot → ⋯ → Connect"
      }), " and signs in. Grant read access to contacts, companies, deals, and tickets; write access is not needed. Search a known name, email, or domain, then read the record."]
    }), "\n", _jsx(_components.h2, {
      id: "search-and-read-records",
      children: "Search and read records"
    }), "\n", _jsxs(_components.p, {
      children: ["Use concise keywords such as names, domains, email addresses, deal names, or ticket subjects. Native kinds are ", _jsx(_components.code, {
        children: "contacts"
      }), ", ", _jsx(_components.code, {
        children: "companies"
      }), ", ", _jsx(_components.code, {
        children: "deals"
      }), ", and ", _jsx(_components.code, {
        children: "tickets"
      }), "; a query without a kind searches all four. The provider searches default searchable properties lexically, so shorten long natural-language questions."]
    }), "\n", _jsx(_components.p, {
      children: "Reads return available CRM properties, including custom properties, with a verified HubSpot record link. They do not include activity histories, notes, or associated records."
    }), "\n", _jsx(_components.p, {
      children: "Dates and sorting use last modification time. For a queryless listing, use newest/oldest sorting or a date range. Continue one CRM kind with its cursor and the same query and filters. Bounded results cannot establish aggregate totals or revenue."
    }), "\n", _jsx(_components.p, {
      children: "Ownership, pipeline, lifecycle-stage filters, and custom object types are unsupported. “My deals” is not interpreted as all visible deals. Subscription restrictions, user permissions, and request limits still apply. Search only uses read tools and cannot create or change records."
    }), "\n", _jsx(_components.h2, {
      id: "self-hosted-setup-and-recovery",
      children: "Self-hosted setup and recovery"
    }), "\n", _jsxs(_components.p, {
      children: ["Configure a dedicated HubSpot MCP OAuth app, separate from the ordinary workflow OAuth app. Register an MCP app in HubSpot, set ", _jsx(_components.code, {
        children: "HUBSPOT_MCP_CLIENT_ID"
      }), " and ", _jsx(_components.code, {
        children: "HUBSPOT_MCP_CLIENT_SECRET"
      }), ", and register the exact callback:"]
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
              children: "https://<your-sim-domain>/api/mcp/oauth/callback"
            })
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Sim uses ", _jsx(_components.code, {
        children: "https://mcp.hubspot.com"
      }), " and handles its regional redirect. Replacing the shared registration requires members to reconnect."]
    }), "\n", _jsx(_components.p, {
      children: "If HubSpot is unavailable in the source picker, ask the deployment admin to configure the MCP app. If read permissions are missing, reconnect with the required grants."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "https://developers.hubspot.com/docs/apps/developer-platform/build-apps/integrate-with-the-remote-hubspot-mcp-server",
          children: "HubSpot remote MCP setup"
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
