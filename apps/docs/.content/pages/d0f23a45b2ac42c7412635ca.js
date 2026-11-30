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
      children: ["Hex Search uses ", _jsx(_components.strong, {
        children: "Member accounts"
      }), " through Hex's official MCP service. It searches published and unpublished projects available to your connected account, then reads supported draft notebook cells on demand."]
    }), "\n", _jsx(_components.h2, {
      id: "connect",
      children: "Connect"
    }), "\n", _jsx(_components.p, {
      children: "You need a Hex Team or Enterprise plan, the Editor workspace role or above, and view access to the projects you want to search. Sim uses read-only tools; project edit permission is not required."
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["An admin adds ", _jsx(_components.strong, {
          children: "Hex → Member accounts"
        }), " in ", _jsx(_components.strong, {
          children: "Settings → Sources"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Integrations → Hex → ⋯ → Connect"
        }), " and authorize your Hex account."]
      }), "\n", _jsxs(_components.li, {
        children: ["Ask a focused question such as ", _jsx(_components.code, {
          children: "Find the deployment analysis project"
        }), ", then read a result."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Sim connects to ", _jsx(_components.code, {
        children: "https://app.hex.tech/mcp"
      }), ". Hex deployments on other hosts, including EU and HIPAA environments, are not supported by this connection. ", _jsx(_components.a, {
        href: "https://learn.hex.tech/docs/api-integrations/mcp-server",
        children: "Hex MCP requirements"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "search-projects",
      children: "Search projects"
    }), "\n", _jsx(_components.p, {
      children: "Use plain terms of up to 400 characters, without wildcards or provider-specific query operators. Search retrieves and verifies metadata for at most ten projects. It has no continuation cursor or complete workspace listing, so narrow the query if you need more coverage."
    }), "\n", _jsx(_components.p, {
      children: "Previews contain the current project title and description. They do not contain notebook evidence. Date filters use the project's last edit time and apply only to the retrieved candidates; date sorting does not search the entire workspace."
    }), "\n", _jsx(_components.h2, {
      id: "read-notebook-source",
      children: "Read notebook source"
    }), "\n", _jsx(_components.p, {
      children: "Reading a result retrieves its current draft cells in notebook order. Sim includes Markdown, SQL, and Python source. Other cell types show their labels and types, with an explicit notice that their content is unavailable."
    }), "\n", _jsx(_components.p, {
      children: "This does not retrieve published app snapshots, rendered charts, query results, attachments, or warehouse data. It does not execute code or queries. Notebook section nesting is not preserved, and citations open the draft editor in Hex."
    }), "\n", _jsx(_components.p, {
      children: "Each read is limited to eight pages of 100 cells and 512 KiB of text. If those limits are exceeded, the response is malformed, or the project changes during the read, Sim returns an error instead of incomplete notebook source. Search again after a project changes, or open large projects directly in Hex."
    }), "\n", _jsxs(_components.p, {
      children: ["Sim uses only four read operations: ", _jsx(_components.code, {
        children: "get_me"
      }), ", ", _jsx(_components.code, {
        children: "search_projects"
      }), ", ", _jsx(_components.code, {
        children: "get_project"
      }), ", and ", _jsx(_components.code, {
        children: "list_cells"
      }), ". Each request uses the member's current grant. Switching the connected Hex workspace invalidates earlier results; search again in the intended workspace."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/search/connect-your-account",
          children: "Connect your account"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "https://learn.hex.tech/docs/api-integrations/mcp-server",
          children: "Hex MCP guide"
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
