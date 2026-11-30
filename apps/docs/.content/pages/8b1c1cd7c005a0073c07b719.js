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
      children: ["Google Meet Search finds recent finalized transcripts and generated-note links. It uses ", _jsx(_components.strong, {
        children: "Member accounts"
      }), " and your Meet permissions. Use Drive for saved note bodies and older documents; use Calendar for scheduled meetings."]
    }), "\n", _jsx(_components.h2, {
      id: "connect",
      children: "Connect"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["An admin adds ", _jsx(_components.strong, {
          children: "Google Meet → Member accounts"
        }), " in ", _jsx(_components.strong, {
          children: "Settings → Sources"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["In ", _jsx(_components.strong, {
          children: "Integrations"
        }), ", open the Google Meet ", _jsx(_components.strong, {
          children: "⋯"
        }), " menu and select ", _jsx(_components.strong, {
          children: "Connect"
        }), " and authorize your Google account. Your Workspace administrator may need to approve the app."]
      }), "\n", _jsx(_components.li, {
        children: "Return to Sim, confirm the account appears, then search a phrase from a recent meeting and read the result."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["No service account is required. Search only reads conference records and artifacts, using the connection's ", _jsx(_components.code, {
        children: "meetings.space.readonly"
      }), " scope. Its ", _jsx(_components.code, {
        children: "meetings.space.created"
      }), " scope supports workflow actions."]
    }), "\n", _jsx(_components.h2, {
      id: "search-recent-meetings",
      children: "Search recent meetings"
    }), "\n", _jsx(_components.p, {
      children: "Use plain words or a phrase with optional meeting start dates. Native queries support:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Field"
          }), _jsx(_components.th, {
            children: "Behavior"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "kind: transcript"
            })
          }), _jsx(_components.td, {
            children: "Searches finalized speech and participant names."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "kind: smart_notes"
            })
          }), _jsx(_components.td, {
            children: "Finds generated-note metadata and a Google Docs link, without searching or returning the note body."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "No kind"
          }), _jsx(_components.td, {
            children: "Searches both artifact types."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "project"
            })
          }), _jsxs(_components.td, {
            children: ["Known ", _jsx(_components.code, {
              children: "spaces/ID"
            }), " or meeting code."]
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Meet has no title or full-text search endpoint. Sim matches terms locally within at most three recent conferences and five finalized artifacts per call, reporting bounded coverage. Narrow dates or supply a known space; missing results do not establish absence."
    }), "\n", _jsx(_components.p, {
      children: "Dates use actual conference start, with an exclusive upper bound. Boolean operators, ownership filters, and modification-date filters are unsupported."
    }), "\n", _jsx(_components.h2, {
      id: "read-transcripts-and-saved-documents",
      children: "Read transcripts and saved documents"
    }), "\n", _jsx(_components.p, {
      children: "Reads retrieve complete finalized transcripts within request, entry, and byte limits. Speaker attribution and timestamps are preserved. Incomplete reads are rejected rather than presented as complete transcripts. Sim does not process recording audio or generate missing artifacts."
    }), "\n", _jsxs(_components.p, {
      children: ["Conference records and transcript entries expire 30 days after the conference ends. Transcription or note-taking must have been enabled. ", _jsx(_components.a, {
        href: "https://developers.google.com/workspace/meet/api/reference/rest/v2/conferenceRecords",
        children: "Meet conference records"
      }), ", ", _jsx(_components.a, {
        href: "https://developers.google.com/workspace/meet/api/guides/artifacts",
        children: "artifact retention"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Connect ", _jsx(_components.strong, {
        children: "Google Drive"
      }), " to read saved transcripts and note bodies, including older shared documents remaining in the organizer's Drive. Use a Drive query such as ", _jsx(_components.code, {
        children: "fullText contains 'rollback' and mimeType = 'application/vnd.google-apps.document'"
      }), ". Drive dates mean modification time, not meeting dates; document sharing and retention still apply."]
    }), "\n", _jsxs(_components.p, {
      children: ["Connect ", _jsx(_components.strong, {
        children: "Google Calendar"
      }), " for scheduled meetings and invitations. A calendar event does not prove a transcript or recording exists."]
    }), "\n", _jsx(_components.h2, {
      id: "disconnect-and-troubleshoot",
      children: "Disconnect and troubleshoot"
    }), "\n", _jsxs(_components.p, {
      children: ["Disconnect through the ", _jsx(_components.strong, {
        children: "…"
      }), " menu beside Google Meet in ", _jsx(_components.strong, {
        children: "Integrations"
      }), " and confirm. Workflows using the connection lose access too. This does not delete Drive transcripts or notes."]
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
            children: "Connect unavailable or permission denied"
          }), _jsx(_components.td, {
            children: "Ask an admin to enable the source and complete Google OAuth setup; Workspace app approval may also be needed."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Reconnect"
            }), " needed"]
          }), _jsx(_components.td, {
            children: "Authorize the account again."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Transcript missing"
          }), _jsx(_components.td, {
            children: "Check meeting dates/space, transcription settings, and the 30-day API window. Use Drive for older saved documents and note bodies."
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "self-hosted-operator-setup",
      children: "Self-hosted operator setup"
    }), "\n", _jsxs(_components.p, {
      children: ["Follow ", _jsx(_components.a, {
        href: "/platform/self-hosting/integrations-oauth#google",
        children: "Google OAuth setup"
      }), ", enable ", _jsx(_components.strong, {
        children: "Google Meet REST API"
      }), ", and configure ", _jsx(_components.code, {
        children: "GOOGLE_CLIENT_ID"
      }), " and ", _jsx(_components.code, {
        children: "GOOGLE_CLIENT_SECRET"
      }), ". Register:"]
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
              children: "https://<your-sim-domain>/api/auth/oauth2/callback/google-meet"
            })
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["The Meet scopes are sensitive. External OAuth apps may require Google verification; see ", _jsx(_components.a, {
        href: "https://developers.google.com/workspace/meet/api/guides/authenticate-authorize",
        children: "Meet authorization"
      }), ". The canonical setup guide contains the full member scope list and consent steps."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/search/google-drive",
          children: "Google Drive"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/search/google-calendar",
          children: "Google Calendar"
        })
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
