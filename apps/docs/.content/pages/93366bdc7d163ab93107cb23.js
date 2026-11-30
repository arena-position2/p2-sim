import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    blockquote: "blockquote",
    h2: "h2",
    p: "p",
    strong: "strong",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsx(_components.p, {
      children: "Use this walkthrough to go from a question to a useful answer. Choose a topic you know a little about, such as your team's onboarding guide or a current project."
    }), "\n", _jsx(_components.h2, {
      id: "1-connect-your-apps",
      children: "1. Connect your apps"
    }), "\n", _jsxs(_components.p, {
      children: ["Open your organization's Sim home and select ", _jsx(_components.strong, {
        children: "Integrations"
      }), " in the sidebar. Find an app you use and choose ", _jsx(_components.strong, {
        children: "Connect"
      }), " from its ", _jsx(_components.strong, {
        children: "⋯"
      }), " menu. Complete authorization with the work account that can open the content you need."]
    }), "\n", _jsxs(_components.p, {
      children: ["Your admin must enable the source first. If you don't see it, ask them to check ", _jsx(_components.strong, {
        children: "Settings → Sources"
      }), ". Some organization-managed sources have a different connection process; see ", _jsx(_components.a, {
        href: "/search/connect-your-account",
        children: "Connect your account"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "Once authorization finishes, you can search. You don't need to wait for a Sim indexing run."
    }), "\n", _jsx(_components.h2, {
      id: "2-find-a-document",
      children: "2. Find a document"
    }), "\n", _jsxs(_components.p, {
      children: ["Select ", _jsx(_components.strong, {
        children: "Search"
      }), " in the organization sidebar. Enter a few distinctive words and submit:"]
    }), "\n", _jsxs(_components.blockquote, {
      children: ["\n", _jsx(_components.p, {
        children: "customer onboarding checklist"
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Scan the titles and matching passages. Select a result to read it. If the results aren't what you expected, change the words or choose a source from ", _jsx(_components.strong, {
        children: "All sources"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "You can also search with a question:"
    }), "\n", _jsxs(_components.blockquote, {
      children: ["\n", _jsx(_components.p, {
        children: "Where are the instructions for onboarding a new customer?"
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "3-summarize-what-you-found",
      children: "3. Summarize what you found"
    }), "\n", _jsxs(_components.p, {
      children: ["Open a result's ", _jsx(_components.strong, {
        children: "…"
      }), " menu and choose ", _jsx(_components.strong, {
        children: "Summarize"
      }), ". Sim opens a conversation in Search → Assistant and uses that document as the starting point."]
    }), "\n", _jsx(_components.p, {
      children: "Read the summary and follow its citations to check the source. Then ask:"
    }), "\n", _jsxs(_components.blockquote, {
      children: ["\n", _jsx(_components.p, {
        children: "Turn the onboarding steps in this document into a checklist. Keep the source references."
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "4-ask-a-broader-question",
      children: "4. Ask a broader question"
    }), "\n", _jsxs(_components.p, {
      children: ["For a question across documents, open ", _jsx(_components.strong, {
        children: "Search → Assistant"
      }), " and ask:"]
    }), "\n", _jsxs(_components.blockquote, {
      children: ["\n", _jsx(_components.p, {
        children: "What does a new account owner need to know about customer onboarding? Find the relevant guides, summarize the key steps, and cite the sources."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "You can continue in the same conversation:"
    }), "\n", _jsxs(_components.blockquote, {
      children: ["\n", _jsx(_components.p, {
        children: "Which steps require help from another team?"
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "5-make-the-answer-useful",
      children: "5. Make the answer useful"
    }), "\n", _jsx(_components.p, {
      children: "Ask for the output you need:"
    }), "\n", _jsxs(_components.blockquote, {
      children: ["\n", _jsx(_components.p, {
        children: "Turn those findings into a short welcome email I can review and send to a new teammate."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "The draft appears in the conversation. Review names, dates, commitments, and supporting sources before using it."
    }), "\n", _jsx(_components.h2, {
      id: "make-your-next-request-specific",
      children: "Make your next request specific"
    }), "\n", _jsx(_components.p, {
      children: "Include a topic, a scope, and a desired result:"
    }), "\n", _jsxs(_components.blockquote, {
      children: ["\n", _jsxs(_components.p, {
        children: ["Summarize ", _jsx(_components.strong, {
          children: "Atlas launch decisions"
        }), " from ", _jsx(_components.strong, {
          children: "the past two weeks"
        }), " as ", _jsx(_components.strong, {
          children: "five bullets with sources and open questions"
        }), "."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "For a more detailed request, reuse this pattern:"
    }), "\n", _jsxs(_components.blockquote, {
      children: ["\n", _jsxs(_components.p, {
        children: ["Using ", _jsx(_components.strong, {
          children: "[sources or topic]"
        }), ", help me ", _jsx(_components.strong, {
          children: "[task]"
        }), " for ", _jsx(_components.strong, {
          children: "[audience]"
        }), ". Focus on ", _jsx(_components.strong, {
          children: "[scope and dates]"
        }), ". Return ", _jsx(_components.strong, {
          children: "[format and length]"
        }), ". Cite the sources and flag anything they don't establish."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["You don't need every element for a simple question. Replace the example names with your own projects and teams. See ", _jsx(_components.a, {
        href: "/search/ask-questions",
        children: "Ask questions"
      }), " for examples of comparing documents, understanding decisions, and drafting from your sources."]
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
