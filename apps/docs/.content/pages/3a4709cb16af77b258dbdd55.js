import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    li: "li",
    ol: "ol",
    p: "p",
    pre: "pre",
    span: "span",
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
      children: ["When Zoom Search is enabled for your organization, connect your own account to find past meetings and read available artifacts. It uses ", _jsx(_components.strong, {
        children: "Member accounts"
      }), " and the official Zoom Meetings MCP server, separately from workflow OAuth connections."]
    }), "\n", _jsx(_components.h2, {
      id: "connect",
      children: "Connect"
    }), "\n", _jsx(_components.p, {
      children: "Zoom Search requires deployment enablement and organization access before setup or retrieval is available. Ask your admin about availability if Zoom is missing."
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["An admin adds ", _jsx(_components.strong, {
          children: "Zoom → Member accounts"
        }), " in ", _jsx(_components.strong, {
          children: "Settings → Sources"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Each person selects ", _jsx(_components.strong, {
          children: "Integrations → Zoom → ⋯ → Connect"
        }), ", signs in, and authorizes the read permissions. Zoom account-admin approval may be needed."]
      }), "\n", _jsx(_components.li, {
        children: "Return to Sim, confirm the account appears, and search a known meeting. Read the result and follow its source link."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "A workflow Zoom connection does not authorize Search. Its dedicated app registration prevents Search reauthorization from replacing or narrowing a workflow app's grant."
    }), "\n", _jsx(_components.h2, {
      id: "search-and-read-meetings",
      children: "Search and read meetings"
    }), "\n", _jsxs(_components.p, {
      children: ["Open ", _jsx(_components.strong, {
        children: "Search → Assistant"
      }), " and ask Sim: “Search Zoom for deployment rollback decisions last week and cite the transcript.” Use short plain keywords such as ", _jsx(_components.code, {
        children: "deployment rollback"
      }), ". Zoom matches topics, agendas, and available meeting content."]
    }), "\n", _jsxs(_components.p, {
      children: ["Results identify past occurrences by UUID rather than recurring meeting number. Use native kind ", _jsx(_components.code, {
        children: "meeting"
      }), " when sending multiple queries to one account. ", _jsx(_components.code, {
        children: "startDate"
      }), " and ", _jsx(_components.code, {
        children: "endDate"
      }), " use actual start time, with an exclusive end. Continue ", _jsx(_components.code, {
        children: "nextCursor"
      }), " with the same account, query, and filters; rerun an expired continuation. ", _jsx(_components.a, {
        href: "https://developers.zoom.us/docs/api/meetings/",
        children: "Zoom's Meetings API"
      }), " documents a 15-minute page-token lifetime; restart Search if the MCP continuation expires."]
    }), "\n", _jsx(_components.p, {
      children: "Each page verifies at most ten candidates. Sorting that page does not establish the globally newest or oldest match. Boolean/field operators, project selection, ownership, and modification-date filters are unsupported."
    }), "\n", _jsx(_components.p, {
      children: "Reads return available timestamped transcripts, personal notes, and separately labeled AI summaries. Notes and summaries are not verbatim speech. Sim does not download recordings or transcribe audio. Recording, transcription, AI Companion settings, licenses, processing state, and sharing permissions determine which artifacts exist."
    }), "\n", _jsx(_components.p, {
      children: "Missing artifacts do not prove a discussion never happened. Oversized or malformed reads fail explicitly; provider failures do not appear as complete searches with no matches."
    }), "\n", _jsx(_components.h2, {
      id: "self-hosted-operator-setup",
      children: "Self-hosted operator setup"
    }), "\n", _jsxs(_components.p, {
      children: ["Zoom Search is disabled by default. Enable it with ", _jsx(_components.code, {
        children: "ZOOM_SEARCH=true"
      }), " for otherwise eligible organization scopes on a self-hosted deployment. Organization-targeted deployments can use the ", _jsx(_components.code, {
        children: "zoom-search"
      }), " AppConfig feature flag instead. Availability does not grant membership or provider access. Disabling the rollout blocks later Search setup and retrieval while retaining saved grants and conversations; members can still disconnect."]
    }), "\n", _jsxs(_components.p, {
      children: ["Configure a separate General, User-managed Search app with ", _jsx(_components.code, {
        children: "ZOOM_MCP_CLIENT_ID"
      }), " and ", _jsx(_components.code, {
        children: "ZOOM_MCP_CLIENT_SECRET"
      }), ". Enable ", _jsx(_components.code, {
        children: "meeting:read:search"
      }), " and ", _jsx(_components.code, {
        children: "meeting:read:assets"
      }), ". Register this exact callback in both the redirect field and OAuth allow list:"]
    }), "\n", _jsx(_Fragment, {
      children: _jsx(_components.pre, {
        className: "shiki shiki-themes sim-light sim-dark",
        style: {
          "--shiki-light": "#1a1a1a",
          "--shiki-dark": "var(--docs-text)",
          "--shiki-light-bg": "#f3f3f3",
          "--shiki-dark-bg": "var(--docs-surface)"
        },
        tabIndex: "0",
        children: _jsx(_components.code, {
          children: _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "https://<your-sim-domain>/api/mcp/oauth/callback"
            })
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["An internal app supports only its Zoom account. Other accounts require approved external distribution, including unlisted production apps; beta sharing has a separate approval process. Follow ", _jsx(_components.a, {
        href: "https://developers.zoom.us/docs/mcp/servers/connect-to-zoom-mcp-servers/",
        children: "Zoom's MCP app setup"
      }), ", ", _jsx(_components.a, {
        href: "https://developers.zoom.us/docs/build-flow/before-you-build/",
        children: "production distribution"
      }), ", and ", _jsx(_components.a, {
        href: "https://developers.zoom.us/docs/distribute/sharing-private-and-beta-apps/",
        children: "beta sharing guidance"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["The connection uses PKCE and ", _jsx(_components.code, {
        children: "client_secret_basic"
      }), ". Sim requests only those two read scopes and permits ", _jsx(_components.code, {
        children: "search_meetings"
      }), " and ", _jsx(_components.code, {
        children: "get_meeting_assets"
      }), ", even if discovery includes writes. Its fixed endpoint is ", _jsx(_components.code, {
        children: "https://mcp.zoom.us/mcp/meeting/streamable"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "disconnect-and-troubleshoot",
      children: "Disconnect and troubleshoot"
    }), "\n", _jsxs(_components.p, {
      children: ["In ", _jsx(_components.strong, {
        children: "Integrations"
      }), ", open Zoom's ", _jsx(_components.strong, {
        children: "…"
      }), " menu, select ", _jsx(_components.strong, {
        children: "Disconnect"
      }), " for the account, and confirm. This stops use in the organization. Workflows using that same connection lose access; other members' connections are unaffected."]
    }), "\n", _jsxs(_components.p, {
      children: ["To remove Zoom authorization too, open ", _jsx(_components.strong, {
        children: "Zoom App Marketplace → My Library"
      }), ", find the Search app, and select ", _jsx(_components.strong, {
        children: "More → Remove"
      }), ". Account admins may control removal. Disconnecting does not delete meetings/recordings or existing Sim conversations. ", _jsx(_components.a, {
        href: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0062865",
        children: "Zoom removal instructions"
      }), "."]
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
            children: "Connect unavailable"
          }), _jsx(_components.td, {
            children: "Check organization enablement, source setup, dedicated OAuth app, and Zoom app approval."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Reconnect"
            }), " needed"]
          }), _jsx(_components.td, {
            children: "Authorize the same account again."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Meeting or text missing"
          }), _jsx(_components.td, {
            children: "Check Zoom access, topic/dates, recording/transcript/summary settings, and processing state."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Expired cursor or changed content"
          }), _jsx(_components.td, {
            children: "Search again before continuing."
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "https://developers.zoom.us/docs/mcp/zoom-meetings-mcp-server/",
          children: "Zoom Meetings MCP server"
        })
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "https://www.sim.ai/privacy",
          children: "Sim Privacy Policy"
        }), " — data handling and deletion requests"]
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "mailto:help@sim.ai",
          children: "Contact support"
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
