import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import __docsImage0 from "@/public/static/search/organization-search.png";
import {Image} from '@/components/ui/image';
function _createMdxContent(props) {
  const _components = {
    a: "a",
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
      children: "Sim Search helps you find and use information from your company's connected apps. Look up a document, ask a question across sources, catch up on a project, or turn what you find into a brief, update, or draft."
    }), "\n", _jsx(_components.h2, {
      id: "use-search",
      children: "Use Search"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "You want to…"
          }), _jsx(_components.th, {
            children: "Start here"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Find and browse documents"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.a, {
              href: "/search/find-content",
              children: "Find content"
            }), ": open ", _jsx(_components.strong, {
              children: "Search"
            }), " in the organization sidebar."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Get an explanation or compare sources"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.a, {
              href: "/search/ask-questions",
              children: "Ask questions"
            }), ": open ", _jsx(_components.strong, {
              children: "Search → Assistant"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Understand a particular result"
          }), _jsxs(_components.td, {
            children: ["Open the result's ", _jsx(_components.strong, {
              children: "… → Summarize"
            }), " menu, then ask follow-up questions."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Create a draft from your findings"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.a, {
              href: "/search/ask-questions#draft-from-your-sources",
              children: "Draft from your sources"
            }), ": ask for an update, email, FAQ, or presentation outline in the conversation."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Prepare for a meeting"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.a, {
              href: "/search/ask-questions#prepare-for-a-meeting",
              children: "Combine Calendar and project sources"
            }), " into a brief with decisions and reading material."]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Search"
      }), " contains two views: ", _jsx(_components.strong, {
        children: "Search"
      }), " for browsing results and ", _jsx(_components.strong, {
        children: "Assistant"
      }), " for questions, summaries, and supported actions."]
    }), "\n", _jsx(Image, {
      src: __docsImage0,
      alt: "Organization Search with Search and Assistant tabs at the top of the view",
      width: 1440,
      height: 1000,
      variant: "overview",
      background: "architecture"
    }), "\n", _jsx(_components.p, {
      children: "For example, ask “Why did the Atlas launch date change? Use the project documents in Confluence and Google Drive, and cite the sources.” Open the citations to check the evidence, then continue with “What does each owner need to do before launch?”"
    }), "\n", _jsxs(_components.p, {
      children: ["Assistant retrieves information and drafts text in your conversation. When integration actions are enabled, it can also use your connected accounts. Reads run silently and writes ask for review by default; ", _jsx(_components.a, {
        href: "/search/ask-questions#review-actions",
        children: "review actions and configure tool permissions"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Start with ", _jsx(_components.a, {
        href: "/search/quickstart",
        children: "Get started"
      }), ", then explore ", _jsx(_components.a, {
        href: "/search/ask-questions",
        children: "Ask questions"
      }), " for more examples. ", _jsx(_components.a, {
        href: "/search/connect-your-account",
        children: "Connect your account"
      }), " if your source requires a personal connection. The source setup below is for organization admins."]
    }), "\n", _jsxs(_components.p, {
      children: ["When enabled by your organization, ", _jsx(_components.a, {
        href: "/search/slack#use-sim-search-in-slack",
        children: "Sim Search in Slack"
      }), " and ", _jsx(_components.a, {
        href: "/search/mcp",
        children: "Search MCP"
      }), " let you search from other tools using the same retrieval and access rules."]
    }), "\n", _jsx(_components.h2, {
      id: "add-your-first-source",
      children: "Add your first source"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["An organization admin opens ", _jsx(_components.strong, {
          children: "Settings → Sources → Add source"
        }), " and chooses a provider."]
      }), "\n", _jsxs(_components.li, {
        children: ["Choose ", _jsx(_components.strong, {
          children: "Member accounts"
        }), ", or a service mode supported by that provider. Save the source; service modes also require a connection and resource settings."]
      }), "\n", _jsxs(_components.li, {
        children: ["Each reader opens ", _jsx(_components.strong, {
          children: "Integrations"
        }), " and connects their own provider account, including admins. GitLab uses configured project permissions instead of personal connections."]
      }), "\n", _jsx(_components.li, {
        children: "Search for a distinctive phrase in content that account can open. Read the result and follow its source link."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Adding a member source makes the integration available for members to connect. Provider app or deployment setup must be complete before authorization succeeds. ", _jsx(_components.a, {
        href: "/search/connect-your-account",
        children: "Connect your account"
      }), " explains connection status and recovery."]
    }), "\n", _jsx(_components.h2, {
      id: "choose-a-connection-mode",
      children: "Choose a connection mode"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Mode"
          }), _jsx(_components.th, {
            children: "Admin setup"
          }), _jsx(_components.th, {
            children: "Search boundary"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Member accounts"
            })
          }), _jsx(_components.td, {
            children: "Add the integration; no organization resource filters."
          }), _jsx(_components.td, {
            children: "Content the connected member can access through the provider."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Service account"
            })
          }), _jsx(_components.td, {
            children: "Select a service connection and its folders, labels, spaces, or documents."
          }), _jsx(_components.td, {
            children: "Content readable by the member and the service connection, within the source's current settings."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "GitHub App"
            })
          }), _jsxs(_components.td, {
            children: ["Connect an installation and add each repository with ", _jsx(_components.strong, {
              children: "Add repository"
            }), "."]
          }), _jsx(_components.td, {
            children: "Repositories allowed by both the installation and the member's GitHub account."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "GitLab service account"
            })
          }), _jsxs(_components.td, {
            children: ["Add each self-managed project with ", _jsx(_components.strong, {
              children: "Add project"
            }), ". Use an administrator token, or a non-admin token with CSV permissions."]
          }), _jsx(_components.td, {
            children: "Content retrieved by the source token and authorized for the reader by current GitLab checks or saved CSV grants. No personal connection."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["A service source restricts resources; it does not grant access the member lacks. For example, a Gmail source limited to ", _jsx(_components.strong, {
        children: "INBOX"
      }), " searches only allowed messages in the connected member's own mailbox. See ", _jsx(_components.a, {
        href: "/search/gmail#how-inbox-filtering-works",
        children: "how INBOX filtering works"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Open a provider in ", _jsx(_components.strong, {
        children: "Sources"
      }), " to manage its connection and resource settings. Removing a source stops it from authorizing later Search requests. Connecting an account does not add resource selections or start indexing. Credential Groups separately share account connections with workflows."]
    }), "\n", _jsx(_components.h2, {
      id: "supported-sources",
      children: "Supported sources"
    }), "\n", _jsx(_components.p, {
      children: "Availability depends on deployment configuration and organization policy. Google Docs, Sheets, and Slides use the Drive source. Knowledge-base connectors do not automatically become Search sources."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Source"
          }), _jsx(_components.th, {
            children: "Searchable content"
          }), _jsx(_components.th, {
            children: "Modes"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/search/coda",
              children: "Coda"
            })
          }), _jsx(_components.td, {
            children: "Pages and table rows through personal MCP; legacy REST connections search document titles"
          }), _jsx(_components.td, {
            children: "Member or service"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/search/confluence",
              children: "Confluence"
            })
          }), _jsx(_components.td, {
            children: "Confluence Cloud pages and blog posts"
          }), _jsx(_components.td, {
            children: "Member or service"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/search/fireflies",
              children: "Fireflies"
            })
          }), _jsx(_components.td, {
            children: "Meeting titles and spoken transcripts"
          }), _jsx(_components.td, {
            children: "Member only"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/search/github",
              children: "GitHub"
            })
          }), _jsx(_components.td, {
            children: "Repositories, code, issues, pull request discussions, and commits"
          }), _jsx(_components.td, {
            children: "Member or GitHub App"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/search/gitlab",
              children: "GitLab"
            })
          }), _jsx(_components.td, {
            children: "Configured self-managed projects"
          }), _jsx(_components.td, {
            children: "Service only; admin or CSV permissions"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/search/gmail",
              children: "Gmail"
            })
          }), _jsx(_components.td, {
            children: "Messages and authorized conversation context"
          }), _jsx(_components.td, {
            children: "Member or service"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/search/google-calendar",
              children: "Google Calendar"
            })
          }), _jsx(_components.td, {
            children: "Calendar events"
          }), _jsx(_components.td, {
            children: "Member or service"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/search/google-drive",
              children: "Google Drive"
            })
          }), _jsx(_components.td, {
            children: "Files, supported document content, and comments on reads"
          }), _jsx(_components.td, {
            children: "Member or service"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/search/google-meet",
              children: "Google Meet"
            })
          }), _jsx(_components.td, {
            children: "Recent conference transcripts and generated-note links"
          }), _jsx(_components.td, {
            children: "Member only"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/search/granola",
              children: "Granola"
            })
          }), _jsx(_components.td, {
            children: "Meeting notes and transcripts"
          }), _jsx(_components.td, {
            children: "Member only"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/search/hubspot",
              children: "HubSpot"
            })
          }), _jsx(_components.td, {
            children: "Contacts, companies, deals, and tickets"
          }), _jsx(_components.td, {
            children: "Member only"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/search/jira",
              children: "Jira"
            })
          }), _jsx(_components.td, {
            children: "Jira Cloud issues and available comments"
          }), _jsx(_components.td, {
            children: "Member only"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/search/linear",
              children: "Linear"
            })
          }), _jsx(_components.td, {
            children: "Issues and their comment discussions"
          }), _jsx(_components.td, {
            children: "Member only"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/search/lucid",
              children: "Lucid"
            })
          }), _jsx(_components.td, {
            children: "Lucidchart diagrams and Lucidspark boards"
          }), _jsx(_components.td, {
            children: "Member only"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/search/notion",
              children: "Notion"
            })
          }), _jsx(_components.td, {
            children: "Notion pages and databases through personal MCP"
          }), _jsx(_components.td, {
            children: "Member only"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/search/slack",
              children: "Slack"
            })
          }), _jsx(_components.td, {
            children: "Accessible messages and files through real-time search"
          }), _jsx(_components.td, {
            children: "Member only"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/search/zoom",
              children: "Zoom"
            })
          }), _jsx(_components.td, {
            children: "Past meetings and available artifacts; requires organization enablement"
          }), _jsx(_components.td, {
            children: "Member only"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Generic Secrets"
      }), " is also offered in Sources. Its ", _jsx(_components.strong, {
        children: "Organization"
      }), " and ", _jsx(_components.strong, {
        children: "Member"
      }), " modes store secrets for organization Home conversations; they do not add searchable content. See ", _jsx(_components.a, {
        href: "/search/generic-secrets",
        children: "Generic Secrets"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "access-and-freshness",
      children: "Access and freshness"
    }), "\n", _jsx(_components.p, {
      children: "Search checks current Sim membership, provider connections, and source settings on every request and document read. Admins follow the same reader rules as other members. GitLab administrator sources check permissions during the request; non-admin sources use saved CSV grants, which admins must update when access changes."
    }), "\n", _jsx(_components.p, {
      children: "Provider search freshness, supported content, pagination, rate limits, and bounded permission checks affect coverage. An empty result does not prove content is absent. Follow returned continuation cursors or narrow the query when coverage is incomplete; there is no Search indexing job to retry."
    }), "\n", _jsx(_components.p, {
      children: "To verify a service boundary, search for content inside and outside its configured scope. Repeat as a teammate with different access. After revoking provider access or updating GitLab CSV grants, repeat both search and read; provider changes must be reflected by the provider API."
    }), "\n", _jsxs(_components.p, {
      children: ["Conversations remain private to their author. An external account connection does not grant Sim organization membership. Invite teammates through ", _jsx(_components.strong, {
        children: "Settings → Members"
      }), " or your organization's SSO."]
    }), "\n", _jsx(_components.h2, {
      id: "search-and-knowledge-bases",
      children: "Search and knowledge bases"
    }), "\n", _jsx(_components.p, {
      children: "Workspace knowledge bases ingest, chunk, and index documents. Their connectors, processing status, and access settings are separate from live Search sources."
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
          href: "/search/mcp",
          children: "Search MCP"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/knowledgebase/connectors",
          children: "Knowledge-base connectors"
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
