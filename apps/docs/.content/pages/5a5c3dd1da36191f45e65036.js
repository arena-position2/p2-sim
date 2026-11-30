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
      children: ["Granola Search uses ", _jsx(_components.strong, {
        children: "Member accounts"
      }), " through the official MCP service. It searches content your account can access in your active Granola workspace."]
    }), "\n", _jsx(_components.h2, {
      id: "connect",
      children: "Connect"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["An admin adds ", _jsx(_components.strong, {
          children: "Granola → Member accounts"
        }), " in ", _jsx(_components.strong, {
          children: "Settings → Sources"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Each teammate opens ", _jsx(_components.strong, {
          children: "Integrations → Granola → ⋯ → Connect"
        }), " and authorizes their account."]
      }), "\n", _jsxs(_components.li, {
        children: ["Ask a focused question such as ", _jsx(_components.code, {
          children: "What did we decide about the enterprise launch?"
        }), ", then read a result."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Sim uses ", _jsx(_components.code, {
        children: "https://mcp.granola.ai/mcp"
      }), " with each member's managed OAuth grant. A shared API key cannot replace this connection. If meetings are missing, check the account and switch to the intended workspace in Granola; MCP follows the active workspace."]
    }), "\n", _jsx(_components.h2, {
      id: "queries-and-dates",
      children: "Queries and dates"
    }), "\n", _jsxs(_components.p, {
      children: ["Granola uses semantic meeting queries. Ask about one topic, such as ", _jsx(_components.code, {
        children: "Which customer meetings discussed audit logs?"
      }), ", without Gmail operators or GitHub qualifiers."]
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.code, {
        children: "startDate"
      }), " and ", _jsx(_components.code, {
        children: "endDate"
      }), " for meeting dates. Without terms, Sim uses a meeting listing. When the server offers only preset ranges, it lists the last 30 days and filters those meetings to the requested dates. Older meetings need a focused question, subject to plan and access. If custom ranges are advertised, Sim uses them. Native ", _jsx(_components.code, {
        children: "project"
      }), " can scope a question to a meeting UUID when the server exposes that capability."]
    }), "\n", _jsx(_components.p, {
      children: "There is no verified continuation cursor. Narrow the topic or dates for more coverage. Meeting dates are not note modification times; Sim does not invent missing timestamps."
    }), "\n", _jsx(_components.h2, {
      id: "notes-and-transcript-evidence",
      children: "Notes and transcript evidence"
    }), "\n", _jsx(_components.p, {
      children: "Granola can return a generated answer. Sim uses it to locate explicit meeting references, then fetches the source notes. Answers without verifiable references return limited coverage with no source evidence. Each search retrieves source notes for at most ten meetings and is not exhaustive."
    }), "\n", _jsx(_components.p, {
      children: "Notes can contain AI summaries and private notes. Read the underlying transcript before quoting speech. If a transcript is unavailable, the result says so. Large notes and transcripts are bounded and marked when truncated."
    }), "\n", _jsxs(_components.p, {
      children: ["Basic plan note access is limited to the last 30 days. Transcripts require a paid plan and can be disabled by an Enterprise administrator. Workspace controls and provider quotas still apply. ", _jsx(_components.a, {
        href: "https://docs.granola.ai/help-center/sharing/integrations/mcp",
        children: "Granola's current access rules"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "Sim permits fixed read operations, validates advertised schemas, and rechecks the current grant before calls. Unexpected formats fail explicitly; exact capabilities depend on the authenticated server's current tools."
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
          href: "https://docs.granola.ai/help-center/sharing/integrations/mcp",
          children: "Granola MCP guide"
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
