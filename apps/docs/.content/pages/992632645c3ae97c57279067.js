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
      children: ["Search event text or request an agenda for a date range. Sim uses your Google Calendar account and preserves the details Google permits you to see. ", _jsx(_components.strong, {
        children: "Service account"
      }), " mode adds calendar, user, and date-window restrictions; both modes require a personal connection."]
    }), "\n", _jsx(_components.h2, {
      id: "connect-member-accounts",
      children: "Connect member accounts"
    }), "\n", _jsxs(_components.p, {
      children: ["An admin adds ", _jsx(_components.strong, {
        children: "Google Calendar"
      }), " in ", _jsx(_components.strong, {
        children: "Settings → Sources"
      }), ", chooses ", _jsx(_components.strong, {
        children: "Member accounts"
      }), ", and saves. Members connect Google Calendar in ", _jsx(_components.strong, {
        children: "Integrations"
      }), ". Search for a known event and read the result."]
    }), "\n", _jsx(_components.p, {
      children: "Member mode has no organization calendar or date-window filters. A query can select a calendar or dates. Connecting does not ingest events or build permission records; availability follows Google's API responses."
    }), "\n", _jsx(_components.h2, {
      id: "set-up-a-central-service-account",
      children: "Set up a central service account"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["\n", _jsxs(_components.p, {
          children: ["Enable ", _jsx(_components.strong, {
            children: "Google Calendar API"
          }), " and ", _jsx(_components.strong, {
            children: "Admin SDK API"
          }), ". Create a Google service account and download its JSON key."]
        }), "\n"]
      }), "\n", _jsxs(_components.li, {
        children: ["\n", _jsx(_components.p, {
          children: "Authorize domain-wide delegation in Workspace Admin for its numeric client ID with:"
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
            children: _jsxs(_components.code, {
              children: [_jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "https://www.googleapis.com/auth/calendar.events.readonly"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "https://www.googleapis.com/auth/calendar.readonly"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "https://www.googleapis.com/auth/admin.directory.user.readonly"
                })
              })]
            })
          })
        }), "\n"]
      }), "\n", _jsxs(_components.li, {
        children: ["\n", _jsxs(_components.p, {
          children: ["In ", _jsx(_components.strong, {
            children: "Settings → Sources → Google Calendar"
          }), ", choose ", _jsx(_components.strong, {
            children: "Service account → Add connection"
          }), ". Add or select the credential and set ", _jsx(_components.strong, {
            children: "Delegated administrator"
          }), " to an active Workspace administrator with Directory user-read access."]
        }), "\n"]
      }), "\n", _jsxs(_components.li, {
        children: ["\n", _jsx(_components.p, {
          children: "Choose calendars, users, date range, and optional event-text and attendee settings. Save and select the connection as the service source."
        }), "\n"]
      }), "\n", _jsxs(_components.li, {
        children: ["\n", _jsxs(_components.p, {
          children: ["Each member connects Calendar personally in ", _jsx(_components.strong, {
            children: "Integrations"
          }), "."]
        }), "\n"]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Event reads use ", _jsx(_components.code, {
        children: "calendar.events.readonly"
      }), "; the picker also needs ", _jsx(_components.code, {
        children: "calendar.readonly"
      }), " to list the administrator's calendars. ", _jsx(_components.a, {
        href: "https://developers.google.com/workspace/calendar/api/v3/reference/calendarList/list",
        children: "CalendarList authorization"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["The picker uses the delegated administrator's calendar list. ", _jsx(_components.code, {
        children: "primary"
      }), " means each connected member's primary calendar. A specific shared-calendar ID must be accessible to that member and through the source's delegation."]
    }), "\n", _jsx(_components.h2, {
      id: "source-restrictions-and-event-details",
      children: "Source restrictions and event details"
    }), "\n", _jsxs(_components.p, {
      children: ["Sim checks the account's primary-calendar identity, active Directory identity, Workspace customer, and any selected ", _jsx(_components.strong, {
        children: "Users"
      }), ". Delegation targets that member's view."]
    }), "\n", _jsx(_components.p, {
      children: "Search applies selected calendars and date bounds. Each event must also exist through the delegated credential, belong to an allowed calendar, be non-cancelled, and overlap the source's rolling window. The default service-source window is 30 days before and after the request. A source text query is verified against the exact event."
    }), "\n", _jsxs(_components.p, {
      children: ["Recurring events expand within the search window. All-day events use the calendar's timezone. ", _jsx(_components.strong, {
        children: "Include Attendees"
      }), " controls attendee details; private event details remain limited by the member's access. Reads repeat these checks."]
    }), "\n", _jsx(_components.p, {
      children: "Sim does not substitute the organizer's richer view or ingest event attachments, recordings, or transcripts. Member retrieval visits up to 20 calendars; provider paging and bounded traversal can limit coverage."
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
            children: "Calendar picker fails"
          }), _jsxs(_components.td, {
            children: ["Include ", _jsx(_components.code, {
              children: "calendar.readonly"
            }), " along with event and Directory delegation scopes."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "No matches"
          }), _jsx(_components.td, {
            children: "Check personal connection, primary Workspace identity, Users, calendars, and source window."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Shared calendar missing"
          }), _jsx(_components.td, {
            children: "Confirm member and delegated source access to that calendar ID."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Event outside allowed range"
          }), _jsx(_components.td, {
            children: "Adjust the service window or search within it."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Delegation rejected"
          }), _jsx(_components.td, {
            children: "Check client ID, key, administrator access, and Workspace approval."
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "self-hosted-member-oauth",
      children: "Self-hosted member OAuth"
    }), "\n", _jsxs(_components.p, {
      children: ["Follow ", _jsx(_components.a, {
        href: "/platform/self-hosting/integrations-oauth#google",
        children: "Google OAuth setup"
      }), " for ", _jsx(_components.strong, {
        children: "Google Calendar API"
      }), ", ", _jsx(_components.code, {
        children: "GOOGLE_CLIENT_ID"
      }), ", ", _jsx(_components.code, {
        children: "GOOGLE_CLIENT_SECRET"
      }), ", consent, and full member scopes. Match ", _jsx(_components.code, {
        children: "NEXT_PUBLIC_APP_URL"
      }), " to the callback origin and register:"]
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
              children: "https://<your-sim-domain>/api/auth/oauth2/callback/google-calendar"
            })
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["The personal grant uses the broader ", _jsx(_components.code, {
        children: "calendar"
      }), " scope for workflows and is separate from service delegation. It remains required in service mode. One OAuth client can register each enabled Google service's callback. Client or scope changes require updating saved organization provider configuration and reconnecting affected members."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/search/google-meet",
          children: "Google Meet transcripts"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/search/google-drive#one-service-account-for-drive-gmail-and-calendar",
          children: "Shared Google service account"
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
