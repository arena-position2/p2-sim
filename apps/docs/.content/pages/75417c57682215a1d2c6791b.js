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
      children: ["Fireflies Search uses ", _jsx(_components.strong, {
        children: "Member accounts"
      }), " and the official managed MCP connection. It searches meeting titles and spoken transcripts that your connected account can currently access."]
    }), "\n", _jsx(_components.h2, {
      id: "connect",
      children: "Connect"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["An admin adds ", _jsx(_components.strong, {
          children: "Fireflies"
        }), " in ", _jsx(_components.strong, {
          children: "Settings → Sources"
        }), ", using ", _jsx(_components.strong, {
          children: "Member accounts"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Each teammate opens ", _jsx(_components.strong, {
          children: "Integrations → Fireflies → ⋯ → Connect"
        }), " and authorizes their account."]
      }), "\n", _jsxs(_components.li, {
        children: ["Search a phrase such as ", _jsx(_components.code, {
          children: "security approval"
        }), " or ", _jsx(_components.code, {
          children: "customer onboarding"
        }), ", then read a result."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["The managed provider must be configured before ", _jsx(_components.strong, {
        children: "Connect"
      }), " is available. It uses ", _jsx(_components.code, {
        children: "https://api.fireflies.ai/mcp"
      }), ". The API key for the Fireflies knowledge-base connector is a separate ingestion connection and cannot authorize member Search."]
    }), "\n", _jsx(_components.h2, {
      id: "queries-and-dates",
      children: "Queries and dates"
    }), "\n", _jsx(_components.p, {
      children: "Use plain words or a phrase, up to 255 characters. Gmail operators, GitHub qualifiers, and Fireflies' experimental query grammar do not apply to this adapter."
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.code, {
        children: "startDate"
      }), " and ", _jsx(_components.code, {
        children: "endDate"
      }), " for meeting dates; the upper bound is exclusive. Sim widens the provider's date-only bounds, then checks each actual meeting date. Fireflies exposes no transcript modification time, so modification-date filters cannot establish matching transcripts."]
    }), "\n", _jsxs(_components.p, {
      children: ["The adapter calls ", _jsx(_components.code, {
        children: "fireflies_get_transcripts"
      }), " with JSON output and ", _jsx(_components.code, {
        children: "scope: \"all\""
      }), " for keyword searches; date-only listings omit keyword scope. Each page returns up to 49 meetings, with one extra provider result used to detect continuation. Continue the numeric cursor with the same account and query."]
    }), "\n", _jsx(_components.h2, {
      id: "transcript-evidence-and-limits",
      children: "Transcript evidence and limits"
    }), "\n", _jsx(_components.p, {
      children: "Search previews can contain AI summaries. Read the meeting for speaker names and timestamps before quoting speech; summaries are labeled separately. An ongoing meeting returns speech recorded so far. Large transcripts are bounded and marked when truncated."
    }), "\n", _jsx(_components.p, {
      children: "Sim rechecks the current grant, provider setup, and Sim scope on every operation. Its fixed read-tool allowlist excludes sharing, deletion, and other writes. Schema changes, unsupported formats, provider failures, quotas, plan limits, and meeting permissions can affect retrieval; failures do not appear as complete searches with no matches."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "https://docs.fireflies.ai/mcp-tools/overview",
          children: "Fireflies MCP tools"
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
