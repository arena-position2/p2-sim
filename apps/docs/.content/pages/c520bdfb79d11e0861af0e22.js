import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    li: "li",
    ol: "ol",
    p: "p",
    strong: "strong",
    ul: "ul",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsxs(_components.p, {
      children: ["Flow Engineering Search retrieves current engineering items when you search. It uses ", _jsx(_components.strong, {
        children: "Member accounts"
      }), " and respects the permissions of each person's API key. It does not crawl or index the workspace."]
    }), "\n", _jsx(_components.h2, {
      id: "connect",
      children: "Connect"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["An admin adds ", _jsx(_components.strong, {
          children: "Flow Engineering"
        }), " in ", _jsx(_components.strong, {
          children: "Settings → Sources"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["In Flow, open ", _jsx(_components.strong, {
          children: "Settings → API & MCP"
        }), " and copy your personal API key, API host, and workspace identifier."]
      }), "\n", _jsxs(_components.li, {
        children: ["In Sim ", _jsx(_components.strong, {
          children: "Integrations → Flow Engineering"
        }), ", enter those values. The provider account email must match your verified Sim email."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["The default API host is ", _jsx(_components.code, {
        children: "backend.branch.flowengineering.com"
      }), "; use the host shown by your Flow instance. Sim saves the destination with the credential and verifies the current user before each Search operation. Other members cannot search with your connection. Reconnecting preserves the provider identity and workspace; use a new connection for a different account or workspace."]
    }), "\n", _jsx(_components.p, {
      children: "You can connect up to five accounts per provider. Reconnect an existing account to rotate its credentials."
    }), "\n", _jsx(_components.h2, {
      id: "search-and-read",
      children: "Search and read"
    }), "\n", _jsx(_components.p, {
      children: "Use a short phrase, optionally scoped to a known Flow project ID. Without a project, Sim searches at most six accessible projects. Each project returns up to 100 matches, subject to the requested result limit. Flow does not provide a continuation cursor for this search endpoint, so narrow the project or query when results are incomplete."
    }), "\n", _jsx(_components.p, {
      children: "Sim reads the matched items with the same credential and project scope. Results include current text and scalar field values, formulas, and available modification timestamps. Dates and sorting apply to retrieved candidates. Comments, attached files, and structured field values are not included; item text is limited to 120,000 characters with a truncation notice."
    }), "\n", _jsx(_components.p, {
      children: "Citations currently point to the exact REST item resource, which may require API authentication to open. Search uses the default project branch."
    }), "\n", _jsx(_components.h2, {
      id: "requests-and-permissions",
      children: "Requests and permissions"
    }), "\n", _jsxs(_components.p, {
      children: ["Search uses ", _jsx(_components.code, {
        children: "GET /project"
      }), ", ", _jsx(_components.code, {
        children: "GET /project/{projectId}/entities/search"
      }), ", and ", _jsx(_components.code, {
        children: "GET /project/{projectId}/entities/{entity_ids}"
      }), ". Reads use the project-scoped entity endpoint; identity checks use ", _jsx(_components.code, {
        children: "GET /users/me"
      }), ". Requests carry the saved API key and workspace identifier."]
    }), "\n", _jsx(_components.p, {
      children: "Live Search applies timeouts, response-size limits, and a per-call request budget. These are not a fixed requests-per-minute ceiling. Rate limits and permission denials are reported; inaccessible or deleted items are not returned."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "https://docs.flowengineering.com/api/authentication",
          children: "Flow API authentication"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "https://docs.flowengineering.com/api",
          children: "Flow API documentation"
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
