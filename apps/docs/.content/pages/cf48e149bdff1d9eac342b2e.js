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
      children: ["Lucid Search finds Lucidchart diagrams and Lucidspark boards through the official read-only MCP server. It uses ", _jsx(_components.strong, {
        children: "Member accounts"
      }), ", with no developer app, API key, or additional Sim environment variables required."]
    }), "\n", _jsx(_components.h2, {
      id: "connect",
      children: "Connect"
    }), "\n", _jsxs(_components.p, {
      children: ["An admin adds ", _jsx(_components.strong, {
        children: "Lucid → Member accounts"
      }), " in ", _jsx(_components.strong, {
        children: "Settings → Sources"
      }), ". Each person then connects Lucid in ", _jsx(_components.strong, {
        children: "Integrations"
      }), " and authorizes their account."]
    }), "\n", _jsxs(_components.p, {
      children: ["The server supports Free, Individual, Team, and Enterprise plans, excluding FedRAMP accounts. Team/Enterprise admins may need to enable MCP. Documents owned outside the Lucid account boundary are excluded even when shared with you. ", _jsx(_components.a, {
        href: "https://help.lucid.co/hc/en-us/articles/53780064823188-For-admins-Lucid-MCP-server-security-and-authorization",
        children: "Lucid access rules"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "find-documents-or-text",
      children: "Find documents or text"
    }), "\n", _jsxs(_components.p, {
      children: ["Start with a short title query such as ", _jsx(_components.code, {
        children: "deployment architecture"
      }), ". Title search requires terms even with date filters. Results rank by relevance and need not match the title literally. Native kinds ", _jsx(_components.code, {
        children: "lucidchart"
      }), " and ", _jsx(_components.code, {
        children: "lucidspark"
      }), " narrow the product; omit the kind to search both."]
    }), "\n", _jsxs(_components.p, {
      children: ["For text inside a known document, set native ", _jsx(_components.code, {
        children: "project"
      }), " to its UUID or Lucid URL and search a literal phrase such as ", _jsx(_components.code, {
        children: "API Gateway"
      }), ". Matching is case-insensitive across shape labels and sticky notes, excluding notes, tags, links, and comments."]
    }), "\n", _jsx(_components.p, {
      children: "Title queries allow 400 characters; document-text queries allow 200. Boolean and field operators are unsupported. Document search has no continuation and verifies at most ten candidates. Dates use modification time; sorting those candidates does not establish the globally newest or oldest document."
    }), "\n", _jsx(_components.h2, {
      id: "browse-folders",
      children: "Browse folders"
    }), "\n", _jsx(_components.p, {
      children: "Ask Sim to browse Lucid folders without search terms. It can list the root or a selected child folder. Each request returns one page of direct children; folder entries are navigation references, not document content. Follow continuation for the same folder or select a child folder."
    }), "\n", _jsx(_components.p, {
      children: "Browsing uses the same connection. It does not recursively scan the account or follow shortcuts. Date filters and sorting apply to the current page's document metadata, not all folders."
    }), "\n", _jsx(_components.h2, {
      id: "read-diagram-content",
      children: "Read diagram content"
    }), "\n", _jsx(_components.p, {
      children: "Reads preserve structured pages, nodes, connections, and properties, with source links. Large content can be read through successive windows of the same version. Incomplete, changed, or oversized reads are rejected rather than presented as complete graphs."
    }), "\n", _jsx(_components.p, {
      children: "A complete read is limited to eight page regions and 512 KiB. Images and external links remain references. This Sim adapter does not include rendered diagrams, OCR, comments, or Lucidscale, even when the provider offers additional read-only tools."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "https://help.lucid.co/hc/en-us/articles/51290793390740-View-and-search-Lucid-content-with-AI-tools-using-the-Lucid-read-only-MCP-server",
          children: "Lucid read-only MCP server"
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
