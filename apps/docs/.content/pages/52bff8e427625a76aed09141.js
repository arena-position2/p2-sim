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
      children: ["Connect Coda to search page and table-row content. ", _jsx(_components.strong, {
        children: "Member accounts"
      }), " and ", _jsx(_components.strong, {
        children: "Service account"
      }), " modes both require each reader's personal Coda connection. A service source also restricts the allowed parent documents."]
    }), "\n", _jsx(_components.h2, {
      id: "connect",
      children: "Connect"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["An admin adds ", _jsx(_components.strong, {
          children: "Coda"
        }), " in ", _jsx(_components.strong, {
          children: "Settings → Sources"
        }), " and selects ", _jsx(_components.strong, {
          children: "Member accounts"
        }), ", or configures the service source below."]
      }), "\n", _jsxs(_components.li, {
        children: ["Each teammate opens ", _jsx(_components.strong, {
          children: "Integrations → Coda → ⋯ → Connect"
        }), " and authorizes their account."]
      }), "\n", _jsx(_components.li, {
        children: "Search text in a page or row that account can access, then read a result."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["The managed Coda MCP provider must be configured before ", _jsx(_components.strong, {
        children: "Connect"
      }), " is available. Members authorize that provider rather than choosing an arbitrary server URL. Coda may use ", _jsx(_components.a, {
        href: "https://help.coda.io/en/articles/5473507-reset-your-password",
        children: "Superhuman sign-in"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "search-and-read",
      children: "Search and read"
    }), "\n", _jsxs(_components.p, {
      children: ["Use a focused phrase from a page or table row. A native query can target a document URI such as ", _jsx(_components.code, {
        children: "superhuman://docs/DOC_ID"
      }), "; older ", _jsx(_components.code, {
        children: "coda://docs/DOC_ID"
      }), " references also work."]
    }), "\n", _jsx(_components.p, {
      children: "Date-bounded queries without terms can use the provider's recency listing. Coda does not accept these exact date bounds directly, so Sim checks returned timestamps and reports limited coverage. Results and reads are bounded; continuation is used where the server advertises it."
    }), "\n", _jsxs(_components.p, {
      children: ["Sim validates the advertised schemas and uses only ", _jsx(_components.code, {
        children: "search"
      }), ", ", _jsx(_components.code, {
        children: "url_convert"
      }), ", ", _jsx(_components.code, {
        children: "content_read"
      }), ", ", _jsx(_components.code, {
        children: "document_outline"
      }), ", and ", _jsx(_components.code, {
        children: "table_rows_read"
      }), ", with the member's current grant. Search cannot invoke Coda write tools or use another server URL."]
    }), "\n", _jsx(_components.p, {
      children: "Existing personal REST-token connections can still search document titles. This compatibility path requires Coda's reported account email to match the reader's verified Sim email and does not provide MCP page or table-row content search."
    }), "\n", _jsx(_components.h2, {
      id: "add-a-service-boundary",
      children: "Add a service boundary"
    }), "\n", _jsx(_components.p, {
      children: "A service boundary needs a standard Coda REST API token, separate from each reader's MCP OAuth grant. Do not use an MCP-restricted token for it."
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Choose ", _jsx(_components.strong, {
          children: "Service account"
        }), " in Sources, then ", _jsx(_components.strong, {
          children: "Add connection"
        }), " or an existing Coda source."]
      }), "\n", _jsxs(_components.li, {
        children: ["Use ", _jsx(_components.strong, {
          children: "Service account → Add API token"
        }), " for a token owned by an account that can read the allowed documents."]
      }), "\n", _jsxs(_components.li, {
        children: ["Select ", _jsx(_components.strong, {
          children: "Documents"
        }), ". The picker shows documents the token owner has opened; use the paired document-ID field for others."]
      }), "\n", _jsxs(_components.li, {
        children: ["Optionally set ", _jsx(_components.strong, {
          children: "Enterprise organization ID"
        }), ". This requires an Enterprise organization administrator token; workspace-admin access is insufficient."]
      }), "\n", _jsxs(_components.li, {
        children: ["Save and select the source connection. Members still connect personally in ", _jsx(_components.strong, {
          children: "Integrations"
        }), "."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Each result's parent document must be within the selected scope and currently readable by the service token. An empty selection does not bypass token access checks. With an Enterprise organization ID, the Admin API must verify the exact document in that organization. The member's MCP access remains required on search and read."
    }), "\n", _jsx(_components.p, {
      children: "To rotate the service token, add the replacement credential and update the source."
    }), "\n", _jsx(_components.h2, {
      id: "troubleshooting",
      children: "Troubleshooting"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Problem"
          }), _jsx(_components.th, {
            children: "Check"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "Not configured"
            })
          }), _jsx(_components.td, {
            children: "Ask an admin to configure the managed Coda MCP provider."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Only document titles match"
          }), _jsx(_components.td, {
            children: "Use personal MCP OAuth instead of a legacy REST token."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Document missing from service picker"
          }), _jsx(_components.td, {
            children: "Open it with the token owner or enter its document ID."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "No results"
          }), _jsx(_components.td, {
            children: "Check member access, selected documents, and service-token access."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Enterprise verification fails"
          }), _jsx(_components.td, {
            children: "Check the exact organization ID, org-admin role, and token validity."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "MCP schema or authorization changed"
          }), _jsx(_components.td, {
            children: "Reconnect or update the managed provider. Search reports unsupported tools instead of invoking them."
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "https://coda.io/developers/apis/v1",
          children: "Coda public API"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "https://coda.io/developers/apis/admin/v1",
          children: "Enterprise Admin API"
        })
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/knowledgebase/connectors",
          children: "Knowledge-base connectors"
        }), " — separate REST ingestion"]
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
