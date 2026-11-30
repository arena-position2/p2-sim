import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    blockquote: "blockquote",
    h2: "h2",
    li: "li",
    p: "p",
    strong: "strong",
    ul: "ul",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsx(_components.p, {
      children: "Ask Sim to investigate a topic, read a URL, or compare sources. Specify the question, time range, and output you need. Web research is available when the deployment provides the required search or page-reading tools."
    }), "\n", _jsx(_components.h2, {
      id: "asking-questions",
      children: "Ask a research question"
    }), "\n", _jsx(_components.p, {
      children: "Include enough scope to identify useful sources:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"What did Salesforce, HubSpot, and Gong ship in the past 30 days? Cite the product updates.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Read [URL] and explain what changed in this release.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Check Stripe's documentation for webhook retries and idempotency handling.\""
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Sim can search web sources, read pages, and look up technical documentation. It returns an answer in the chat; ask for a saved file when you need a longer deliverable."
    }), "\n", _jsx(_components.h2, {
      id: "research-reports",
      children: "Save a report"
    }), "\n", _jsx(_components.p, {
      children: "Name the comparison criteria, intended audience, and destination. For example:"
    }), "\n", _jsxs(_components.blockquote, {
      children: ["\n", _jsx(_components.p, {
        children: "Compare five AI sales tools on pricing, features, and customer feedback. Save a cited analysis as ai-sales-tools.md, including missing or conflicting evidence."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Open the saved report beside the conversation to review its evidence. Find it later in ", _jsx(_components.strong, {
        children: "Files"
      }), ", or ask Sim to turn it into a presentation."]
    }), "\n", _jsx(_components.h2, {
      id: "check-source-access-and-freshness",
      children: "Check source access and freshness"
    }), "\n", _jsx(_components.p, {
      children: "Hosted web research reads publicly accessible pages. In Sim Desktop, the built-in browser can also work with websites you sign in to when browser tools are available. A link to a private page does not itself give Sim access."
    }), "\n", _jsxs(_components.p, {
      children: ["For connected organizational sources such as Slack or Google Drive, use ", _jsx(_components.a, {
        href: "/search",
        children: "Search"
      }), " or ask Sim to inspect those sources under your current permissions."]
    }), "\n", _jsx(_components.p, {
      children: "Check the cited source and publication date when freshness matters. Search results can be incomplete; a report should distinguish what the sources establish from what remains unknown. Request a specific site or documentation page when that source is required."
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
          href: "/search",
          children: "Search"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/desktop",
          children: "Sim Desktop"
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
