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
    children: [_jsx(_components.p, {
      children: "Search MCP lets apps such as Claude, Codex, and Cursor search your organization's sources and read results. MCP (Model Context Protocol) connects an app to tools. Each person signs in to Sim; their current membership, provider access, and source restrictions apply."
    }), "\n", _jsx(_components.h2, {
      id: "connect-an-app",
      children: "Connect an app"
    }), "\n", _jsxs(_components.p, {
      children: ["First confirm you can find a document in the organization's ", _jsx(_components.strong, {
        children: "Search"
      }), ". ", _jsx(_components.a, {
        href: "/search/connect-your-account",
        children: "Connect your source account"
      }), " if required."]
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Settings → Search MCP"
        }), " in the organization view."]
      }), "\n", _jsxs(_components.li, {
        children: ["Select your ", _jsx(_components.strong, {
          children: "App"
        }), " and copy its displayed URL, command, or configuration."]
      }), "\n", _jsx(_components.li, {
        children: "Add it in your app using the instructions below, sign in to Sim, and approve Search access. Each teammate signs in separately; this flow needs no API key."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "These are common client setups. Use the instructions displayed in Sim for other listed apps."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "App"
          }), _jsx(_components.th, {
            children: "Finish setup"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Claude"
            })
          }), _jsxs(_components.td, {
            children: ["Add the ", _jsx(_components.strong, {
              children: "Server URL"
            }), " as a custom connector, then connect it. On Team or Enterprise, an authorized owner/admin first adds it under ", _jsx(_components.strong, {
              children: "Organization settings → Connectors"
            }), ", then members connect individually. ", _jsx(_components.a, {
              href: "https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp",
              children: "Claude setup"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Codex"
            })
          }), _jsxs(_components.td, {
            children: ["Run the copied ", _jsx(_components.strong, {
              children: "Terminal command"
            }), ", then ", _jsx(_components.code, {
              children: "codex mcp login sim-search"
            }), " to complete browser sign-in or reconnect. ", _jsx(_components.a, {
              href: "https://learn.chatgpt.com/docs/extend/mcp?surface=cli",
              children: "Codex MCP"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Claude Code"
            })
          }), _jsxs(_components.td, {
            children: ["Run the copied ", _jsx(_components.strong, {
              children: "Terminal command"
            }), ", then open ", _jsx(_components.code, {
              children: "/mcp"
            }), " and authenticate. ", _jsx(_components.a, {
              href: "https://code.claude.com/docs/en/mcp",
              children: "Claude Code setup"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Cursor"
            })
          }), _jsxs(_components.td, {
            children: ["Add the copied ", _jsx(_components.code, {
              children: "sim-search"
            }), " entry to ", _jsx(_components.code, {
              children: "mcpServers"
            }), " in ", _jsx(_components.code, {
              children: "~/.cursor/mcp.json"
            }), ", preserving other entries. Enable it and sign in. ", _jsx(_components.a, {
              href: "https://cursor.com/docs/mcp",
              children: "Cursor setup"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Other"
            })
          }), _jsxs(_components.td, {
            children: ["Use a client supporting remote MCP with OAuth. Choose ", _jsx(_components.strong, {
              children: "Streamable HTTP"
            }), " if asked."]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Claude's hosted connectors reach Sim from Anthropic's servers. Your deployment must be publicly reachable from those servers; a localhost URL will not work. ", _jsx(_components.a, {
        href: "https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp",
        children: "Claude network requirements"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "search-and-read",
      children: "Search and read"
    }), "\n", _jsx(_components.p, {
      children: "Ask your app: “Use Sim Search to find our launch checklist, read it, and cite the source.” It can use these tools:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Tool"
          }), _jsx(_components.th, {
            children: "Behavior"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "search"
            })
          }), _jsxs(_components.td, {
            children: ["Searches live providers. Narrow with ", _jsx(_components.code, {
              children: "source"
            }), ", dates, or ", _jsx(_components.code, {
              children: "documentIds"
            }), ". Use ", _jsx(_components.code, {
              children: "nativeQueries"
            }), " for provider syntax, pagination, Lucid folder browsing, or Notion sidebar lists. ", _jsx(_components.code, {
              children: "live.accounts"
            }), " reports status and cursors; ", _jsx(_components.code, {
              children: "live.guidance"
            }), " describes supported syntax."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "read_document"
            })
          }), _jsxs(_components.td, {
            children: ["Reads one exact ", _jsx(_components.code, {
              children: "documentId"
            }), " returned by Search, or 1–10 IDs in ", _jsx(_components.code, {
              children: "documentIds"
            }), ". It does not accept arbitrary URLs. Continue an individual read using its returned ", _jsx(_components.code, {
              children: "next.startChunkIndex"
            }), " and ", _jsx(_components.code, {
              children: "next.startOffset"
            }), " when ", _jsx(_components.code, {
              children: "hasMore"
            }), " is true."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "chat"
            })
          }), _jsxs(_components.td, {
            children: ["Asks Sim to research a question and return an answer with citations. Each call starts a private Sim conversation. Shared source/date filters apply; provider-native queries belong to ", _jsx(_components.code, {
              children: "search"
            }), "."]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Keep each opaque ", _jsx(_components.code, {
        children: "documentId"
      }), " unchanged: it binds the result to the reader, account, source, and organization. Titles and raw provider IDs are not substitutes. Cite the returned ", _jsx(_components.code, {
        children: "citationUrl"
      }), " when available."]
    }), "\n", _jsxs(_components.p, {
      children: ["Batch reads start each document at the beginning. Use ", _jsx(_components.code, {
        children: "documentId"
      }), " with the returned offsets to continue one document; batch ", _jsx(_components.code, {
        children: "documentIds"
      }), " cannot include offsets. An unreadable document returns its own error while other reads can succeed. Each document counts separately against read rate limits."]
    }), "\n", _jsxs(_components.p, {
      children: ["The tools do not edit source content. Sim policy and usage limits apply to ", _jsx(_components.code, {
        children: "chat"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "limits",
      children: "Limits"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Input or output"
          }), _jsx(_components.th, {
            children: "Limit"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "search.topK"
            })
          }), _jsx(_components.td, {
            children: "20 results by default; 1–50 allowed"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Search query"
          }), _jsx(_components.td, {
            children: "2,000 characters"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "nativeQueries"
            })
          }), _jsx(_components.td, {
            children: "Up to four per provider account in one call"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Live document ID"
          }), _jsx(_components.td, {
            children: "4,000 characters"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "read_document.limit"
            })
          }), _jsx(_components.td, {
            children: "3 chunks by default; up to 8, with larger requests capped"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: ["Batched ", _jsx(_components.code, {
              children: "documentIds"
            })]
          }), _jsx(_components.td, {
            children: "1–10 documents; no continuation offsets"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "chat"
            }), " question"]
          }), _jsx(_components.td, {
            children: "8,192 characters"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Tool response"
          }), _jsx(_components.td, {
            children: "1 MiB"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["A search query can be empty with date bounds, newest/oldest sorting where supported, or an explicit native browse mode. Provider filtering and limits may return fewer matches or chunks. Continue with the provider's cursor on the same query and account; for multiple native queries, match the status's ", _jsx(_components.code, {
        children: "queryIndex"
      }), " to the query being continued. An empty page does not prove complete coverage. Follow the read's ", _jsx(_components.code, {
        children: "next"
      }), " object instead of calculating offsets."]
    }), "\n", _jsx(_components.p, {
      children: "API rate limits apply; follow the returned retry delay. Provider failures and incomplete retrieval are explicit. The tools do not fall back to a stored index when a provider is unavailable."
    }), "\n", _jsx(_components.h2, {
      id: "reconnect-or-revoke-access",
      children: "Reconnect or revoke access"
    }), "\n", _jsx(_components.p, {
      children: "The connection applies to the organization whose URL you copied. It does not add sources, connect provider accounts, or grant extra access. Search and reads recheck membership, settings, and provider permissions."
    }), "\n", _jsxs(_components.p, {
      children: ["If sign-in expires, reconnect in your app. To revoke its Sim authorization, open ", _jsx(_components.strong, {
        children: "Settings → General → Authorized apps"
      }), ", find the app, and revoke it. This blocks future requests but does not remove content already returned to the app."]
    }), "\n", _jsx(_components.p, {
      children: "If MCP is unavailable, ask an admin to check Search availability and MCP policy. For missing results, check the same query in Sim Search, your provider connection, and source settings."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/search/connect-your-account",
          children: "Connect your account"
        })
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/agents/mcp",
          children: "Workspace MCP tools"
        }), " — connect external servers to Sim agents"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/workflows/deployment/mcp",
          children: "Workflow MCP deployment"
        }), " — expose workflows as tools"]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Workspace and workflow MCP setups do not automatically add workspace content to organization Search."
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
