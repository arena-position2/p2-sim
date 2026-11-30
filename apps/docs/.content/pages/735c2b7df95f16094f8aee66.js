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
      children: ["Gmail Search finds matching messages in your connected mailbox. ", _jsx(_components.strong, {
        children: "Member accounts"
      }), " uses your access and Gmail query syntax. ", _jsx(_components.strong, {
        children: "Service account"
      }), " adds mailbox, label, date, and query restrictions. Each reader connects Gmail in both modes."]
    }), "\n", _jsx(_components.h2, {
      id: "connect-member-accounts",
      children: "Connect member accounts"
    }), "\n", _jsxs(_components.p, {
      children: ["An admin adds ", _jsx(_components.strong, {
        children: "Gmail"
      }), " in ", _jsx(_components.strong, {
        children: "Settings → Sources"
      }), ", chooses ", _jsx(_components.strong, {
        children: "Member accounts"
      }), ", and saves. Members select ", _jsx(_components.strong, {
        children: "Integrations → Gmail → ⋯ → Connect"
      }), ", then search for a known message and read it."]
    }), "\n", _jsxs(_components.p, {
      children: ["Member mode has no admin label, date, category, or mailbox filters. Search and document-read requests do not send or modify messages. When integration actions are enabled, ", _jsx(_components.strong, {
        children: "Search → Assistant"
      }), " can create drafts or send email using your connected account, subject to tool permissions and organization policy. Writes ask for ", _jsx(_components.a, {
        href: "/search/ask-questions#review-actions",
        children: "review"
      }), " by default."]
    }), "\n", _jsx(_components.h2, {
      id: "set-up-a-central-service-account",
      children: "Set up a central service account"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["\n", _jsxs(_components.p, {
          children: ["Enable ", _jsx(_components.strong, {
            children: "Gmail API"
          }), " and ", _jsx(_components.strong, {
            children: "Admin SDK API"
          }), " in Google Cloud. Create a service account and download its JSON key."]
        }), "\n"]
      }), "\n", _jsxs(_components.li, {
        children: ["\n", _jsx(_components.p, {
          children: "In Google Workspace Admin, authorize domain-wide delegation for its numeric client ID with:"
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
                  children: "https://www.googleapis.com/auth/gmail.readonly"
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
            children: "Settings → Sources → Gmail"
          }), ", choose ", _jsx(_components.strong, {
            children: "Service account → Add connection"
          }), " and add or select the Google service credential."]
        }), "\n"]
      }), "\n", _jsxs(_components.li, {
        children: ["\n", _jsxs(_components.p, {
          children: ["Set ", _jsx(_components.strong, {
            children: "Delegated administrator"
          }), " to an active Workspace administrator with Directory user-read access. Configure ", _jsx(_components.strong, {
            children: "Users"
          }), ", labels, date range, exclusions, or search filter, then save."]
        }), "\n"]
      }), "\n", _jsxs(_components.li, {
        children: ["\n", _jsxs(_components.p, {
          children: ["Select the connection as Gmail's service source. Every reader still connects Gmail personally in ", _jsx(_components.strong, {
            children: "Integrations"
          }), "."]
        }), "\n"]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Selected users must use primary Workspace email addresses. An empty ", _jsx(_components.strong, {
        children: "Users"
      }), " selection allows eligible connected mailboxes in the same Workspace customer, not other people's mailboxes. Delegation always targets the connected member's verified provider identity."]
    }), "\n", _jsx(_components.h2, {
      id: "service-source-settings",
      children: "Service-source settings"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Setting"
          }), _jsx(_components.th, {
            children: "Effect"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Users"
            })
          }), _jsx(_components.td, {
            children: "Optional allowed primary Workspace mailboxes. Other members get no matches through the source."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Labels"
            })
          }), _jsx(_components.td, {
            children: "Alternatives: any selected label can match. The picker uses the delegated administrator's mailbox and saves names, because custom label IDs differ between mailboxes."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Date Range"
            })
          }), _jsx(_components.td, {
            children: "Rolling window checked against each message."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Search Filter"
            })
          }), _jsx(_components.td, {
            children: "Gmail query that each message must also satisfy."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Exclude Promotions / Social"
            })
          }), _jsx(_components.td, {
            children: "Category exclusions; existing service-source defaults exclude both."
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "These settings apply only to service mode."
    }), "\n", _jsx(_components.h2, {
      id: "how-inbox-filtering-works",
      children: "How INBOX filtering works"
    }), "\n", _jsxs(_components.p, {
      children: ["With ", _jsx(_components.strong, {
        children: "Labels = INBOX"
      }), ", Sim verifies the connected Gmail identity, active Workspace user, and customer match. Gmail searches that person's mailbox with the query, INBOX restriction, and category exclusions. Sim then uses the service account delegated to that same mailbox to check each candidate's current labels, rolling date window, and custom query."]
    }), "\n", _jsx(_components.p, {
      children: "Custom labels are resolved in the member's mailbox. Custom queries are checked against the exact candidate message. A message outside INBOX is excluded even when the member can read it."
    }), "\n", _jsx(_components.p, {
      children: "A read includes the matching message and up to seven recent messages from its conversation, in chronological order. Every included message must independently pass the source's current restrictions before its body is fetched and again before content is returned. One allowed message cannot authorize the rest of a thread."
    }), "\n", _jsx(_components.p, {
      children: "Conversation content preserves sender, date, subject, and source link. Each message is limited to 24,000 characters. Omitted, truncated, or preview-only context is labeled; open Gmail for the remaining conversation. Reads exclude named attachments and bound MIME traversal to 32 levels and 256 parts."
    }), "\n", _jsxs(_components.p, {
      children: ["Gmail API search is message-based and differs from the UI's thread-wide matching and alias expansion. Attachment operators can find a message, but Search does not ingest attachment contents. ", _jsx(_components.a, {
        href: "https://developers.google.com/workspace/gmail/api/guides/filtering",
        children: "Google's filtering guide"
      }), "."]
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
            children: "Delegation rejected"
          }), _jsx(_components.td, {
            children: "Check numeric client ID, approved scopes, pending Workspace approval, and key."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Directory user unavailable"
          }), _jsx(_components.td, {
            children: "Use an active primary user in the source's customer and an administrator with user-read access."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "No results"
          }), _jsx(_components.td, {
            children: "Check connected mailbox, Users, labels, date range, exclusions, and custom query."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Custom label missing"
          }), _jsx(_components.td, {
            children: "Confirm the label exists in the member's mailbox; IDs need not match the admin's labels."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Rate limit or incomplete coverage"
          }), _jsx(_components.td, {
            children: "Retry as directed or narrow the query. There is no indexing retry."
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
        children: "Gmail API"
      }), ", ", _jsx(_components.code, {
        children: "GOOGLE_CLIENT_ID"
      }), ", ", _jsx(_components.code, {
        children: "GOOGLE_CLIENT_SECRET"
      }), ", consent, and full member scopes. Set ", _jsx(_components.code, {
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
              children: "https://<your-sim-domain>/api/auth/oauth2/callback/google-email"
            })
          })
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "This personal grant also supports workflows and uses Gmail modify/send/labels scopes. It is separate from the read-only delegation scopes above, and remains required in service mode. One OAuth client can register each enabled Google service's callback. After changing the client or scopes, update saved organization provider configuration and reconnect affected members."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/search/google-drive#one-service-account-for-drive-gmail-and-calendar",
          children: "One service account for Drive, Gmail, and Calendar"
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
