import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import __docsImage0 from "@/public/static/search/organization-search.png";
import __docsImage1 from "@/public/static/search/search-filters.webp";
import {Image} from '@/components/ui/image';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    li: "li",
    ol: "ol",
    p: "p",
    strong: "strong",
    table: "table",
    tbody: "tbody",
    td: "td",
    th: "th",
    thead: "thead",
    tr: "tr",
    ul: "ul",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsxs(_components.p, {
      children: ["Use ", _jsx(_components.strong, {
        children: "Search"
      }), " when you want to find a page, message, or file in your connected apps. Start with a project name or a phrase you remember, then narrow the results."]
    }), "\n", _jsxs(_components.p, {
      children: ["Your organization must enable Search and make a source available to you. ", _jsx(_components.a, {
        href: "/search/connect-your-account",
        children: "Connect your account"
      }), " if that source requires a personal connection."]
    }), "\n", _jsx(_components.h2, {
      id: "find-a-document",
      children: "Find a document"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Search"
        }), " in the organization sidebar. If you're in a workspace, open the workspace menu and select ", _jsx(_components.strong, {
          children: "Back to organization"
        }), " first."]
      }), "\n", _jsxs(_components.li, {
        children: ["Enter a title, project name, or distinctive phrase, such as ", _jsx(_components.code, {
          children: "product requirements"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Press ", _jsx(_components.strong, {
          children: "Enter"
        }), " or select the arrow to search."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Read the title and excerpt to find the relevant result. Each result shows its source, with an author and date when available. Select the title to open the original."
    }), "\n", _jsx(Image, {
      src: __docsImage0,
      alt: "Organization Search with the Search and Assistant tabs above the search field",
      width: 1440,
      height: 1000,
      variant: "overview",
      background: "san-francisco"
    }), "\n", _jsx(_components.h2, {
      id: "narrow-the-results",
      children: "Narrow the results"
    }), "\n", _jsx(_components.p, {
      children: "Use the filters beneath the search field:"
    }), "\n", _jsx(Image, {
      src: __docsImage1,
      alt: "Search field with Confluence selected as the source and Any time selected as the date filter",
      width: 1400,
      height: 250,
      variant: "detail",
      background: "san-francisco"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Filter"
          }), _jsx(_components.th, {
            children: "Use it to"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "All sources"
            })
          }), _jsx(_components.td, {
            children: "Choose one app, such as Confluence or Google Drive."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Any time"
            })
          }), _jsx(_components.td, {
            children: "Search without a date restriction."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Past week"
            }), " or ", _jsx(_components.strong, {
              children: "Past month"
            })]
          }), _jsx(_components.td, {
            children: "Focus on recently updated content."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Custom range"
            })
          }), _jsx(_components.td, {
            children: "Choose a start and end date."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Filters update the results. Return to ", _jsx(_components.strong, {
        children: "All sources"
      }), " and ", _jsx(_components.strong, {
        children: "Any time"
      }), " to broaden the search again."]
    }), "\n", _jsxs(_components.p, {
      children: ["If a query is too broad, add a detail you know: try ", _jsx(_components.code, {
        children: "product requirements template"
      }), " instead of ", _jsx(_components.code, {
        children: "requirements"
      }), ". Search coverage and the dates available depend on the source."]
    }), "\n", _jsx(_components.h2, {
      id: "use-a-result",
      children: "Use a result"
    }), "\n", _jsxs(_components.p, {
      children: ["Open the ", _jsx(_components.strong, {
        children: "…"
      }), " menu beside a result:"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Summarize"
        }), " opens ", _jsx(_components.strong, {
          children: "Search → Assistant"
        }), " with that document. Ask a follow-up to explore it further."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Copy link"
        }), " copies the original source link. Anyone you send it to still needs access in that app."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["For an answer that combines several documents, ", _jsx(_components.a, {
        href: "/search/ask-questions",
        children: "ask a question in Assistant"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "return-to-something-you-found",
      children: "Return to something you found"
    }), "\n", _jsxs(_components.p, {
      children: ["Open ", _jsx(_components.strong, {
        children: "Search"
      }), " again to see ", _jsx(_components.strong, {
        children: "Recently viewed"
      }), " sources and ", _jsx(_components.strong, {
        children: "Recent searches"
      }), ". Select a source to reopen it, or a query to search again."]
    }), "\n", _jsxs(_components.p, {
      children: ["This history is private to your account in the current organization. ", _jsx(_components.strong, {
        children: "Clear history"
      }), " removes both lists."]
    }), "\n", _jsx(_components.h2, {
      id: "if-you-cant-find-it",
      children: "If you can't find it"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "No results:"
        }), " try a shorter phrase, remove the date filter, or choose ", _jsx(_components.strong, {
          children: "All sources"
        }), ". Confirm that your connected account can open the original content."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Some apps couldn't be searched:"
        }), " the results shown may be incomplete. Retry, or open ", _jsx(_components.strong, {
          children: "Integrations"
        }), " to check whether an account needs reconnecting."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Search couldn't run:"
        }), " select ", _jsx(_components.strong, {
          children: "Try again"
        }), ". If the problem continues, check your connection in ", _jsx(_components.strong, {
          children: "Integrations"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "A source is missing:"
        }), " ask your organization admin whether it is available to you."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["An empty result does not prove a document is absent. Provider search limits and your organization's source settings can affect what you find. See ", _jsx(_components.a, {
        href: "/search#access-and-freshness",
        children: "access and freshness"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/search/ask-questions",
          children: "Ask questions"
        }), ": Get an answer with sources and follow up in the same conversation."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/search/connect-your-account",
          children: "Connect your account"
        }), ": Connect or reconnect a source."]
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
