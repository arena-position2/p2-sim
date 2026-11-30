import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    blockquote: "blockquote",
    h2: "h2",
    li: "li",
    ol: "ol",
    p: "p",
    strong: "strong",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsx(_components.h2, {
      id: "i-dont-see-search",
      children: "I don't see Search"
    }), "\n", _jsx(_components.p, {
      children: "Check that you're in the intended organization. Ask your admin whether Search is enabled for your organization and account."
    }), "\n", _jsxs(_components.p, {
      children: ["Open ", _jsx(_components.strong, {
        children: "Search"
      }), " in the organization sidebar, then select ", _jsx(_components.strong, {
        children: "Assistant"
      }), " to ask a question. Access to Search does not require permission to create organization workspaces."]
    }), "\n", _jsx(_components.h2, {
      id: "i-cant-connect-an-app",
      children: "I can't connect an app"
    }), "\n", _jsxs(_components.p, {
      children: ["Open ", _jsx(_components.strong, {
        children: "Integrations"
      }), " and read the connection message. If the provider is missing or ", _jsx(_components.strong, {
        children: "Not configured"
      }), ", ask an admin to check ", _jsx(_components.strong, {
        children: "Settings → Sources"
      }), " and provider-app setup. If authorization opens a new tab, complete it and return to Sim. Allow the popup if your browser blocked it."]
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.strong, {
        children: "Reconnect"
      }), " when prompted for an expired, revoked, or insufficient grant. Sign in with the work account that can open the content you need. For provider exceptions, see ", _jsx(_components.a, {
        href: "/search/connect-your-account",
        children: "Connect your account"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "a-document-or-message-is-missing",
      children: "A document or message is missing"
    }), "\n", _jsx(_components.p, {
      children: "Check these in order:"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Organization:"
        }), " Are you searching in the intended organization?"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Connection:"
        }), " Is the relevant provider connected to the correct account?"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Access:"
        }), " Can that account open the original content?"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Filters:"
        }), " Try ", _jsx(_components.strong, {
          children: "All sources"
        }), " and ", _jsx(_components.strong, {
          children: "Any time"
        }), ", or narrow to the source you expect."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Query:"
        }), " Try the document title, a distinctive phrase, or a different description."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Coverage:"
        }), " Check for an incomplete-results message. Ask your admin whether source settings restrict the content."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Try the query in the provider's own search as well. Its supported content, retention, and search limitations still apply. Waiting for a Sim indexing run will not resolve a live Search failure."
    }), "\n", _jsx(_components.h2, {
      id: "some-apps-couldnt-be-searched",
      children: "Some apps couldn't be searched"
    }), "\n", _jsxs(_components.p, {
      children: ["The available results don't include every selected app. Narrow the source filter to the app you need and check its connection in ", _jsx(_components.strong, {
        children: "Integrations"
      }), ". A temporary outage or rate limit may require trying again later; reconnect only when the connection needs it."]
    }), "\n", _jsx(_components.h2, {
      id: "coverage-is-incomplete",
      children: "Coverage is incomplete"
    }), "\n", _jsx(_components.p, {
      children: "Narrow the topic, source, or dates, or ask the assistant to refine the search. Treat the returned items as partial evidence. Don't interpret a partial or empty result as a complete list of everything that exists."
    }), "\n", _jsx(_components.h2, {
      id: "search-couldnt-run",
      children: "Search couldn't run"
    }), "\n", _jsxs(_components.p, {
      children: ["Select ", _jsx(_components.strong, {
        children: "Try again"
      }), ". If the failure persists, note the query, selected filters, approximate time, and error message for your admin or support contact."]
    }), "\n", _jsx(_components.h2, {
      id: "the-answer-is-incomplete-or-unsupported",
      children: "The answer is incomplete or unsupported"
    }), "\n", _jsx(_components.p, {
      children: "Name the relevant project or document and ask a narrower question:"
    }), "\n", _jsxs(_components.blockquote, {
      children: ["\n", _jsx(_components.p, {
        children: "Find the approved Atlas release date. Show the supporting source and say if you only found a proposed date."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "For a multi-part question, ask for one part first. If an answer has no source, ask which document supports it. Treat an unsupported detail as unconfirmed."
    }), "\n", _jsx(_components.h2, {
      id: "the-answer-looks-out-of-date",
      children: "The answer looks out of date"
    }), "\n", _jsx(_components.p, {
      children: "Open the original source and compare it with the answer. Specify the relevant dates, and ask Sim to distinguish final decisions from earlier proposals. If documents disagree, ask it to explain the conflict with citations rather than combine them into one answer."
    }), "\n", _jsx(_components.h2, {
      id: "i-cant-attach-a-pdf-or-spreadsheet-in-search-mode",
      children: "I can't attach a PDF or spreadsheet in Assistant"
    }), "\n", _jsxs(_components.p, {
      children: ["Assistant accepts image attachments. Find document content through a connected source, use ", _jsx(_components.strong, {
        children: "Summarize"
      }), " on its search result, or paste a relevant excerpt into your question. Other Chat surfaces support different upload types."]
    }), "\n", _jsx(_components.h2, {
      id: "a-colleague-sees-different-results",
      children: "A colleague sees different results"
    }), "\n", _jsx(_components.p, {
      children: "Compare your organization, connected accounts, and source access. Sim searches as each person, so matching query text doesn't guarantee matching results. Sharing a link does not grant access."
    }), "\n", _jsx(_components.h2, {
      id: "a-source-link-wont-open",
      children: "A source link won't open"
    }), "\n", _jsx(_components.p, {
      children: "Check that you're signed in to the right account in the source app. The item may have moved, been deleted, or had its permissions changed. Ask its owner or your admin to confirm the current location and access."
    }), "\n", _jsx(_components.h2, {
      id: "what-should-i-include-when-asking-for-help",
      children: "What should I include when asking for help?"
    }), "\n", _jsx(_components.p, {
      children: "Send your admin or support contact the query, selected filters, expected source or document, visible connection status, approximately when you tried, and whether you can open the original. Include the error message if there is one. Share confidential material only through your organization's approved support channel."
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
