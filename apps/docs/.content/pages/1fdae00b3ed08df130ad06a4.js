import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import __docsImage0 from "@/public/static/credentials/atlassian/admin-auth-type-picker.png";
import __docsImage1 from "@/public/static/credentials/atlassian/admin-scope-picker.png";
import {Image} from '@/components/ui/image';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    h3: "h3",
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
    children: [_jsx(_components.p, {
      children: "Use an Atlassian service account for Jira, Jira Service Management, and Confluence workflows. One credential can serve all three products on the same site when its account access and token scopes cover each product."
    }), "\n", _jsxs(_components.p, {
      children: ["Setting up a Confluence knowledge base connector? Use the ", _jsx(_components.a, {
        href: "#confluence-knowledge-base-connectors",
        children: "connector scope list"
      }), ". For Search, follow the ", _jsx(_components.a, {
        href: "/search/confluence#using-a-service-account",
        children: "Confluence Search service-account guide"
      }), ". ", _jsx(_components.a, {
        href: "/search/jira",
        children: "Jira Search"
      }), " uses each teammate's OAuth account; a workflow service account does not replace that connection."]
    }), "\n", _jsx(_components.h2, {
      id: "create-the-account-and-token",
      children: "Create the account and token"
    }), "\n", _jsxs(_components.p, {
      children: ["An ", _jsx(_components.strong, {
        children: "Atlassian organization admin"
      }), " completes these steps:"]
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.a, {
          href: "https://admin.atlassian.com/",
          children: "Atlassian Administration"
        }), ", select the organization, then ", _jsx(_components.strong, {
          children: "Directory → Service accounts → Create service account"
        }), "."]
      }), "\n", _jsx(_components.li, {
        children: "Give the account access to the intended site's Jira and/or Confluence apps. Grant the project and space permissions its workflows need, including access to restricted content."
      }), "\n", _jsxs(_components.li, {
        children: ["Select the service account, then ", _jsx(_components.strong, {
          children: "Create credentials → API token → Next"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Name the token, set an expiry between 1 and 365 days, and select ", _jsx(_components.strong, {
          children: "Next"
        }), "."]
      }), "\n", _jsx(_components.li, {
        children: "Select the scopes below for the products and operations you need. Review and create the token, then copy it. Atlassian shows it only once."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["See Atlassian's ", _jsx(_components.a, {
        href: "https://support.atlassian.com/user-management/docs/manage-your-service-accounts/",
        children: "service-account setup"
      }), " and ", _jsx(_components.a, {
        href: "https://support.atlassian.com/user-management/docs/manage-api-tokens-for-service-accounts/",
        children: "token instructions"
      }), "."]
    }), "\n", _jsx(Image, {
      maxWidth: "md",
      className: "mx-auto h-auto w-full",
      src: __docsImage0,
      alt: "Atlassian Administration credential selector with API token selected",
      width: 1334,
      height: 1050
    }), "\n", _jsx(_components.h2, {
      id: "choose-scopes",
      children: "Choose scopes"
    }), "\n", _jsx(_components.p, {
      children: "Start with the connection and read scopes for each product, then check the scope requirements for your workflow operations."
    }), "\n", _jsx(_components.h3, {
      id: "jira-and-jira-service-management",
      children: "Jira and Jira Service Management"
    }), "\n", _jsx(_Fragment, {
      children: _jsx(_components.pre, {
        className: "shiki shiki-themes sim-light sim-dark",
        style: {
          "--shiki-light": "#1a1a1a",
          "--shiki-dark": "var(--docs-text)",
          "--shiki-light-bg": "#f3f3f3",
          "--shiki-dark-bg": "var(--docs-surface)"
        },
        children: _jsxs(_components.code, {
          children: [_jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "read:jira-user"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "read:jira-work"
            })
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "read:jira-user"
      }), " covers the ", _jsx(_components.a, {
        href: "https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-myself/#api-rest-api-3-myself-get",
        children: "current-user check"
      }), " when you add the credential, including through Jira Service Management. Add ", _jsx(_components.code, {
        children: "read:servicedesk-request"
      }), " for Service Management requests."]
    }), "\n", _jsx(_components.h3, {
      id: "confluence",
      children: "Confluence"
    }), "\n", _jsx(_Fragment, {
      children: _jsx(_components.pre, {
        className: "shiki shiki-themes sim-light sim-dark",
        style: {
          "--shiki-light": "#1a1a1a",
          "--shiki-dark": "var(--docs-text)",
          "--shiki-light-bg": "#f3f3f3",
          "--shiki-dark-bg": "var(--docs-surface)"
        },
        children: _jsxs(_components.code, {
          children: [_jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "read:confluence-user"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "read:confluence-content.all"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "read:confluence-space.summary"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "read:space:confluence"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "read:page:confluence"
            })
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "read:confluence-user"
      }), " covers the ", _jsx(_components.a, {
        href: "https://developer.atlassian.com/cloud/confluence/rest/v1/api-group-users/#api-wiki-rest-api-user-current-get",
        children: "current-user check"
      }), ". The ", _jsx(_components.a, {
        href: "https://developer.atlassian.com/cloud/confluence/rest/v2/api-group-space/#api-spaces-get",
        children: "space picker"
      }), " needs ", _jsx(_components.code, {
        children: "read:space:confluence"
      }), "; page reads and the page picker need ", _jsx(_components.code, {
        children: "read:page:confluence"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "confluence-knowledge-base-connectors",
      children: "Confluence knowledge base connectors"
    }), "\n", _jsx(_components.p, {
      children: "A Confluence knowledge base connector reads pages, blog posts, attachments, labels, and the space permissions and page restrictions it mirrors. Its service-account token needs every scope below, not only the Confluence scopes above:"
    }), "\n", _jsx(_Fragment, {
      children: _jsx(_components.pre, {
        className: "shiki shiki-themes sim-light sim-dark",
        style: {
          "--shiki-light": "#1a1a1a",
          "--shiki-dark": "var(--docs-text)",
          "--shiki-light-bg": "#f3f3f3",
          "--shiki-dark-bg": "var(--docs-surface)"
        },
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
      children: ["Without ", _jsx(_components.code, {
        children: "read:attachment:confluence"
      }), ", pages still sync, but their PDF, Word, Excel, and PowerPoint attachments are not indexed and each sync reports a partial source listing. To fix a token that is missing scopes, create a replacement token with the full list. A credential admin then opens the credential in ", _jsx(_components.strong, {
        children: "Integrations"
      }), ", selects ", _jsx(_components.strong, {
        children: "Reconnect"
      }), ", and enters the new token and site domain. Connectors that use the credential keep using it."]
    }), "\n", _jsx(_components.h3, {
      id: "workflow-actions",
      children: "Workflow actions"
    }), "\n", _jsx(_components.p, {
      children: "Add scopes for the actions your workflow performs:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Actions"
          }), _jsx(_components.th, {
            children: "Scopes to add"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Create or update Jira issues"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "write:jira-work"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Create or update Service Management requests"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "write:servicedesk-request"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Manage Service Management customers"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "manage:servicedesk-customer"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Create or update Confluence pages"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "write:confluence-content"
            }), ", ", _jsx(_components.code, {
              children: "write:page:confluence"
            })]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Deletes, webhooks, Assets, and other operations can require additional scopes. Check the endpoint's complete scope set in the ", _jsx(_components.a, {
        href: "https://developer.atlassian.com/cloud/jira/platform/rest/v3/intro/",
        children: "Jira"
      }), ", ", _jsx(_components.a, {
        href: "https://developer.atlassian.com/cloud/jira/service-desk/rest/intro/",
        children: "Jira Service Management"
      }), ", or ", _jsx(_components.a, {
        href: "https://developer.atlassian.com/cloud/confluence/rest/v2/intro/",
        children: "Confluence"
      }), " API reference."]
    }), "\n", _jsxs(_components.p, {
      children: ["Use the ", _jsx(_components.strong, {
        children: "App"
      }), " and ", _jsx(_components.strong, {
        children: "Scope type"
      }), " filters to find both classic and granular scopes. Scopes and account permissions are separate: the account must also have access to the project, space, or content."]
    }), "\n", _jsx(Image, {
      maxWidth: "xl",
      className: "mx-auto h-auto w-full",
      src: __docsImage1,
      alt: "Atlassian scope picker with the Jira classic scopes read:jira-user and read:jira-work selected",
      width: 952,
      height: 458
    }), "\n", _jsx(_components.h2, {
      id: "oauth-2-0-credential",
      children: "Use an OAuth 2.0 credential instead of a token"
    }), "\n", _jsxs(_components.p, {
      children: ["A service account can also have an ", _jsx(_components.a, {
        href: "https://support.atlassian.com/user-management/docs/create-oauth-2-0-credential-for-service-accounts/",
        children: "OAuth 2.0 credential"
      }), ": a client ID and secret with the scopes you select when you create it. Sim requests a 60-minute access token from ", _jsx(_components.code, {
        children: "auth.atlassian.com"
      }), " with the client credentials grant whenever a workflow needs one and calls ", _jsx(_components.code, {
        children: "api.atlassian.com/ex/{jira|confluence}/{cloudId}"
      }), " with it, so nothing expires in Sim the way a pasted token does."]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Atlassian supports these credentials for the ", _jsx(_components.strong, {
          children: "Jira"
        }), " and ", _jsx(_components.strong, {
          children: "Confluence"
        }), " REST APIs. It does not list Jira Service Management, so use a scoped API token for Service Management operations."]
      }), "\n", _jsxs(_components.li, {
        children: ["In ", _jsx(_components.strong, {
          children: "Directory → Service accounts"
        }), ", select the service account, then ", _jsx(_components.strong, {
          children: "Create credentials → OAuth 2.0"
        }), ", choose the scopes listed above, and copy the client ID and secret. Atlassian shows the secret only once."]
      }), "\n", _jsxs(_components.li, {
        children: ["When you add the credential in Sim, set ", _jsx(_components.strong, {
          children: "Authentication"
        }), " to ", _jsx(_components.strong, {
          children: "OAuth 2.0 credential (client credentials)"
        }), " and paste the client ID and secret instead of an API token."]
      }), "\n", _jsxs(_components.li, {
        children: ["Once the OAuth 2.0 credential is revoked in Atlassian, Sim can no longer request tokens with it. To rotate, create a new credential and ", _jsx(_components.strong, {
          children: "Reconnect"
        }), " the Sim credential with its client ID and secret."]
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "add-the-credential-to-sim",
      children: "Add the credential to Sim"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Integrations"
        }), " in your workspace sidebar, then ", _jsx(_components.strong, {
          children: "Jira"
        }), ", ", _jsx(_components.strong, {
          children: "Jira Service Management"
        }), ", or ", _jsx(_components.strong, {
          children: "Confluence"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Select ", _jsx(_components.strong, {
          children: "Add to Sim → Add service account"
        }), ". If only service accounts are available, select ", _jsx(_components.strong, {
          children: "Add service account"
        }), " directly."]
      }), "\n", _jsxs(_components.li, {
        children: ["Keep ", _jsx(_components.strong, {
          children: "Authentication"
        }), " on ", _jsx(_components.strong, {
          children: "Scoped API token"
        }), " and paste the ", _jsx(_components.strong, {
          children: "API token"
        }), ", or choose ", _jsx(_components.a, {
          href: "#oauth-2-0-credential",
          children: _jsx(_components.strong, {
            children: "OAuth 2.0 credential"
          })
        }), " and paste its client ID and secret. Enter ", _jsx(_components.strong, {
          children: "Site domain"
        }), ", such as ", _jsx(_components.code, {
          children: "your-team.atlassian.net"
        }), ". Omit ", _jsx(_components.code, {
          children: "https://"
        }), " and any path. Optionally add a display name and description."]
      }), "\n", _jsxs(_components.li, {
        children: ["Select ", _jsx(_components.strong, {
          children: "Add service account"
        }), ". Sim checks the token (or a token minted from the OAuth 2.0 credential) against the selected product's current-user endpoint; resolve any error before continuing."]
      }), "\n", _jsx(_components.li, {
        children: "In your workflow's Jira, Jira Service Management, or Confluence block, select the credential and configure the operation."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "The credential appears on all three integration pages, but adding it only validates the selected product. Check account access and scopes before using another product."
    }), "\n", _jsx(_components.h2, {
      id: "troubleshooting-and-rotation",
      children: "Troubleshooting and rotation"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Problem"
          }), _jsx(_components.th, {
            children: "What to check"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Cannot add the credential"
          }), _jsxs(_components.td, {
            children: ["Use a scoped API token from ", _jsx(_components.strong, {
              children: "Directory → Service accounts"
            }), ", verify its expiry and site, and include the selected product's current-user scope above."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Empty or failed picker"
          }), _jsxs(_components.td, {
            children: ["Include ", _jsx(_components.code, {
              children: "read:jira-work"
            }), " for Jira projects or ", _jsx(_components.code, {
              children: "read:space:confluence"
            }), " for Confluence spaces, and grant the account access to the selected site and content."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "A workflow returns a scope or permission error"
          }), _jsx(_components.td, {
            children: "Check the operation's full scope list and the account's project/space permissions. Successful connection does not validate every operation."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Token expires or needs different scopes"
          }), _jsx(_components.td, {
            children: "Create a replacement token, add it as a new Sim service-account credential, and select it in the affected workflows. Test them before revoking the old token. Sim does not refresh pasted API tokens."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Data Center or Server host"
          }), _jsx(_components.td, {
            children: "This credential supports Atlassian Cloud only."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["For a Search source, follow ", _jsx(_components.a, {
        href: "/search/confluence#using-a-service-account",
        children: "Confluence's service-account setup and replacement steps"
      }), "."]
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
