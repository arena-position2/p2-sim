import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    li: "li",
    p: "p",
    strong: "strong",
    ul: "ul",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsxs(_components.p, {
      children: ["Notion Search finds pages and databases through the official hosted MCP service. It uses ", _jsx(_components.strong, {
        children: "Member accounts"
      }), " and the connected person's current workspace permissions."]
    }), "\n", _jsx(_components.h2, {
      id: "connect-and-search",
      children: "Connect and search"
    }), "\n", _jsxs(_components.p, {
      children: ["An admin adds ", _jsx(_components.strong, {
        children: "Notion"
      }), " in ", _jsx(_components.strong, {
        children: "Settings → Sources"
      }), ". Each teammate connects Notion in ", _jsx(_components.strong, {
        children: "Integrations"
      }), " and authorizes a workspace. Search short keywords such as ", _jsx(_components.code, {
        children: "launch rollback"
      }), " or one focused question such as ", _jsx(_components.code, {
        children: "Why did we postpone the migration?"
      }), ". Read important matches before drawing conclusions."]
    }), "\n", _jsx(_components.p, {
      children: "Personal MCP OAuth is separate from the ordinary Notion OAuth grant for workflow blocks and knowledge-base ingestion. Search does not fall back to REST title-only search."
    }), "\n", _jsx(_components.h2, {
      id: "queries-and-available-tools",
      children: "Queries and available tools"
    }), "\n", _jsx(_components.p, {
      children: "Sim checks the connection's current tool access and advertised schemas. It uses AI search when exposed and available, or the advertised keyword route. Workspace plan, admin settings, and selected MCP tools affect availability. Notion may search connected apps, but Sim returns only Notion pages and databases; use the separate Slack, Gmail, or Drive source for those apps."
    }), "\n", _jsx(_components.p, {
      children: "Page-scoped native queries accept a Notion page URL or ID when the server advertises the supported page-scope field. Otherwise, Sim reports the limitation. Modification-date filters and newest sorting are sent only when the connection's plan and schema allow them. Sim checks exact timestamps from at most ten fresh page reads; other keyword searches use local date filtering. Date-only queries report unavailable plan capabilities."
    }), "\n", _jsxs(_components.p, {
      children: ["Bounded results do not establish exhaustive date coverage or the oldest page. Sim does not replace a missing page timestamp with search time. Capabilities can change with the authenticated server; ", _jsx(_components.a, {
        href: "https://developers.notion.com/guides/mcp/mcp-supported-tools",
        children: "Notion's tool documentation"
      }), " describes current provider behavior."]
    }), "\n", _jsx(_components.h2, {
      id: "browse-sidebar-pages",
      children: "Browse sidebar pages"
    }), "\n", _jsx(_components.p, {
      children: "Ask Sim to browse private, shared, favorite, or recently viewed pages without keywords. Private/shared lists match sidebar sections, not the whole workspace. Recent pages rank by visits and frequency, not modification time. Follow continuation in the same list and read a page for content."
    }), "\n", _jsx(_components.p, {
      children: "List availability depends on current tools and access. Browsing uses the same personal connection without additional credentials."
    }), "\n", _jsx(_components.h2, {
      id: "reads-and-coverage",
      children: "Reads and coverage"
    }), "\n", _jsx(_components.p, {
      children: "Search returns a bounded ranked selection. Pagination is used only when the advertised tool and response support it. Capped results, omitted external results, or plan restrictions produce partial-coverage guidance."
    }), "\n", _jsx(_components.p, {
      children: "Reads fetch the exact page or database with the member's connection. Large pages may omit subtrees; the read preserves that notice. Open Notion when content is incomplete."
    }), "\n", _jsx(_components.p, {
      children: "Sim permits only tool-access inspection, search, sidebar lists, and fetch through a fixed read-only allowlist. It cannot create/edit pages or select another server URL."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "https://developers.notion.com/guides/mcp/get-started-with-mcp",
          children: "Notion MCP setup"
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
