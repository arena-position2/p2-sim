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
      children: ["Search Confluence Cloud with your own account. ", _jsx(_components.strong, {
        children: "Member accounts"
      }), " uses your provider permissions; ", _jsx(_components.strong, {
        children: "Service account"
      }), " also limits results by site, spaces, content type, and labels. Both modes require each reader's personal connection. This adapter does not support Server or Data Center."]
    }), "\n", _jsx(_components.h2, {
      id: "connect-member-accounts",
      children: "Connect member accounts"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["An admin adds ", _jsx(_components.strong, {
          children: "Confluence"
        }), " in ", _jsx(_components.strong, {
          children: "Settings → Sources"
        }), " and selects ", _jsx(_components.strong, {
          children: "Member accounts"
        }), ", or configures the service source below."]
      }), "\n", _jsxs(_components.li, {
        children: ["Each teammate opens ", _jsx(_components.strong, {
          children: "Integrations → Confluence → ⋯ → Connect"
        }), " and authorizes their Atlassian account."]
      }), "\n", _jsx(_components.li, {
        children: "Search a page or blog post that account can access, then read a result."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Member mode has no admin space or label filters. The default search covers pages and blog posts; ask Sim to use Confluence Query Language (CQL) to narrow a query by content type or space. Site access comes from your connected account."
    }), "\n", _jsx(_components.h2, {
      id: "using-a-service-account",
      children: "Using a service account"
    }), "\n", _jsx(_components.p, {
      children: "The service credential must have access to the configured site, spaces, and restricted content. Admin status does not bypass page restrictions."
    }), "\n", _jsxs(_components.p, {
      children: ["Create a scoped API token in ", _jsx(_components.strong, {
        children: "Atlassian Administration → Directory → Service accounts"
      }), " with the shared service-credential read scopes:"]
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
              children: "read:confluence-content.all"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "read:page:confluence"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "read:blogpost:confluence"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "read:attachment:confluence"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "read:space:confluence"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "read:label:confluence"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "search:confluence"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "read:confluence-space.summary"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "read:content.metadata:confluence"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "read:space.permission:confluence"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "read:confluence-user"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "read:user:confluence"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "read:group:confluence"
            })
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["See ", _jsx(_components.a, {
        href: "https://support.atlassian.com/user-management/docs/manage-api-tokens-for-service-accounts/",
        children: "Atlassian's token instructions"
      }), ". This token is separate from the shared OAuth app that members authorize."]
    }), "\n", _jsx(_components.h2, {
      id: "set-up-a-central-source",
      children: "Set up a central source"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Add Confluence in Sources, choose ", _jsx(_components.strong, {
          children: "Service account"
        }), ", then ", _jsx(_components.strong, {
          children: "Add connection"
        }), " or an existing connection."]
      }), "\n", _jsxs(_components.li, {
        children: ["In ", _jsx(_components.strong, {
          children: "Connect Confluence site"
        }), ", use ", _jsx(_components.strong, {
          children: "Service account → Add service account"
        }), ", paste the token, and enter its matching site hostname; or select an existing service credential."]
      }), "\n", _jsxs(_components.li, {
        children: ["Select ", _jsx(_components.strong, {
          children: "Spaces"
        }), " with the picker or manual space keys. ", _jsx(_components.strong, {
          children: "All"
        }), " includes spaces currently accessible to the service account."]
      }), "\n", _jsx(_components.li, {
        children: "Choose pages, blog posts, or both, and an optional label filter. Save and select the connection as the service source."
      }), "\n", _jsxs(_components.li, {
        children: ["Each reader connects Confluence personally in ", _jsx(_components.strong, {
          children: "Integrations"
        }), "."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Multiple labels are alternatives: any selected label satisfies the filter. Missing required space selection does not broaden access."
    }), "\n", _jsx(_components.h2, {
      id: "search-boundaries-and-reads",
      children: "Search boundaries and reads"
    }), "\n", _jsx(_components.p, {
      children: "Search sends your query through your OAuth grant and incorporates service filters where supported. Before returning a result, Sim verifies its current site, status, space, content type, labels, and readability with the service credential. Reads use your account and repeat those checks."
    }), "\n", _jsx(_components.p, {
      children: "For a plain query without date sorting, Sim uses Confluence relevance search when more pages match every word than fit on one page. That result is partial and has no continuation cursor; narrow the query or use native CQL for pagination. If relevance ranking fails, Sim keeps the original all-terms page and its cursor, marked partial. Native CQL and date-sorted queries keep their provider ordering."
    }), "\n", _jsx(_components.p, {
      children: "Reads return page or blog-post content exposed by the API. Live Search does not ingest attachments or run OCR. It checks up to four accessible Atlassian sites by default; a native CQL query can select a cloud site ID and follow its continuation cursor. Confluence search freshness and limits still apply."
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
            children: "Empty spaces picker"
          }), _jsx(_components.td, {
            children: "Check site, access, and scopes, or enter space keys manually."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Service validation fails"
          }), _jsx(_components.td, {
            children: "Check token expiry, site, app access, and required read scopes."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "No results"
          }), _jsx(_components.td, {
            children: "Confirm both the personal account and service credential can open the content."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Blog post or labeled page missing"
          }), _jsx(_components.td, {
            children: "Check content type, labels, spaces, and Confluence's own search."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Results changed after source settings changed"
          }), _jsx(_components.td, {
            children: "Review the new boundary and credential; later searches and reads use it."
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "self-hosted-operator-setup",
      children: "Self-hosted operator setup"
    }), "\n", _jsxs(_components.p, {
      children: ["Follow ", _jsx(_components.a, {
        href: "/platform/self-hosting/integrations-oauth#atlassian",
        children: "Atlassian OAuth setup"
      }), " for the shared member app, full current Confluence scopes, ", _jsx(_components.strong, {
        children: "User Identity API → read:me"
      }), ", ", _jsx(_components.code, {
        children: "offline_access"
      }), ", and distribution settings. Set ", _jsx(_components.code, {
        children: "CONFLUENCE_CLIENT_ID"
      }), " and ", _jsx(_components.code, {
        children: "CONFLUENCE_CLIENT_SECRET"
      }), ", verify ", _jsx(_components.code, {
        children: "NEXT_PUBLIC_APP_URL"
      }), ", and register:"]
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
              children: "https://<your-sim-domain>/api/auth/oauth2/callback/confluence"
            })
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["The callback must match scheme, hostname, port, and path. If only the app owner can connect, check ", _jsx(_components.strong, {
        children: "Distribution"
      }), ". After client or scope changes, update the organization's saved provider configuration and reconnect affected members. Service-token scopes above do not replace member OAuth scopes."]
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
          href: "https://developer.atlassian.com/cloud/confluence/oauth-2-3lo-apps/",
          children: "Atlassian OAuth guide"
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
