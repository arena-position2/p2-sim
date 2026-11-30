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
      children: ["GitHub Search reads repositories, code, issues, pull request discussions, and commits on ", _jsx(_components.code, {
        children: "github.com"
      }), ". ", _jsx(_components.strong, {
        children: "Member accounts"
      }), " uses your access; ", _jsx(_components.strong, {
        children: "GitHub App"
      }), " limits Search to repositories your admin adds. Both modes require your personal GitHub connection. GitHub Enterprise Server and ", _jsx(_components.code, {
        children: "ghe.com"
      }), " hosts are not supported."]
    }), "\n", _jsx(_components.h2, {
      id: "connect-member-accounts",
      children: "Connect member accounts"
    }), "\n", _jsxs(_components.p, {
      children: ["An admin adds ", _jsx(_components.strong, {
        children: "GitHub"
      }), " in ", _jsx(_components.strong, {
        children: "Settings → Sources"
      }), ", chooses ", _jsx(_components.strong, {
        children: "Member accounts"
      }), ", and saves. Each member connects GitHub in ", _jsx(_components.strong, {
        children: "Integrations"
      }), ". There is no admin repository selection in this mode."]
    }), "\n", _jsxs(_components.p, {
      children: ["Search a known issue or file, read the result, and follow its GitHub link. Native qualifiers such as ", _jsx(_components.code, {
        children: "repo:"
      }), ", ", _jsx(_components.code, {
        children: "org:"
      }), ", and ", _jsx(_components.code, {
        children: "user:"
      }), " narrow a query. Without explicit scope, discovery is bounded to the account's first 100 affiliated repositories. Search and pagination limits still apply."]
    }), "\n", _jsx(_components.h2, {
      id: "add-a-repository",
      children: "Add a repository"
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.strong, {
        children: "GitHub App"
      }), " for an organization-selected repository boundary:"]
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Settings → Sources → Add source → GitHub"
        }), ", choose ", _jsx(_components.strong, {
          children: "GitHub App"
        }), ", and select ", _jsx(_components.strong, {
          children: "Add repository"
        }), "."]
      }), "\n", _jsx(_components.li, {
        children: "Connect the App installation and approve repository access for its account or organization. An organization owner may need to approve or perform installation."
      }), "\n", _jsxs(_components.li, {
        children: ["Select one repository in ", _jsx(_components.strong, {
          children: "Repository"
        }), ". Installing on all repositories does not add them all to Search."]
      }), "\n", _jsxs(_components.li, {
        children: ["Optionally set ", _jsx(_components.strong, {
          children: "Path Filter"
        }), " and ", _jsx(_components.strong, {
          children: "File Extensions"
        }), ", then save."]
      }), "\n", _jsxs(_components.li, {
        children: ["Use ", _jsx(_components.strong, {
          children: "Add repository"
        }), " for each additional repository."]
      }), "\n", _jsxs(_components.li, {
        children: ["Each teammate connects their own GitHub account in ", _jsx(_components.strong, {
          children: "Integrations"
        }), "."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "A member connects once per Sim organization; additional repositories reuse that connection. The installation does not give members the installer's permissions."
    }), "\n", _jsx(_components.p, {
      children: "Code search uses the default branch, so the source form has no branch setting. Path and extension filters affect code results, not issue text."
    }), "\n", _jsx(_components.h2, {
      id: "search-pull-request-discussions",
      children: "Search pull request discussions"
    }), "\n", _jsxs(_components.p, {
      children: ["Use native kind ", _jsx(_components.code, {
        children: "issues"
      }), " for issues and pull requests:"]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Find"
          }), _jsx(_components.th, {
            children: "Example query"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Migration discussion"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "repo:org/repo is:pr migration in:comments"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "PRs needing changes"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "repo:org/repo is:pr review:changes_requested"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "PRs reviewed by someone"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "repo:org/repo is:pr reviewed-by:octocat"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "PRs awaiting someone's review"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "repo:org/repo is:pr review-requested:octocat"
            })
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Without ", _jsx(_components.code, {
        children: "in:"
      }), ", GitHub searches titles, bodies, and conversation comments. Previews use matching passages where provided. Issue search is not exhaustive across inline reviews: first locate the PR by repository, title, participant, or review state, then read it. Commits require native kind ", _jsx(_components.code, {
        children: "commits"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "Issue reads include comments. PR reads also include submitted reviews and inline comments, preserving authors, timestamps, links, file/line context, review and reply IDs, and diff excerpts. A historical approval is not the current merge approval status."
    }), "\n", _jsx(_components.p, {
      children: "Each discussion category is limited to three pages of 50 entries and 120,000 characters, in provider order. Failed endpoints or reached limits produce an incomplete-coverage notice while preserving available content. Follow returned document offsets for more read windows; open GitHub for remaining history."
    }), "\n", _jsx(_components.h2, {
      id: "access-and-source-changes",
      children: "Access and source changes"
    }), "\n", _jsx(_components.p, {
      children: "Search and reads use your connected token. App mode also checks the installation's current repository access, verifies repository and owner identities under both tokens, and applies code filters. Personal repositories outside the selected sources are excluded. Revoking member access or removing installation access blocks later requests once GitHub reflects the change."
    }), "\n", _jsxs(_components.p, {
      children: ["Open ", _jsx(_components.strong, {
        children: "Settings → Sources → GitHub"
      }), " to edit repositories. A replacement connection must access the same configured repository; use ", _jsx(_components.strong, {
        children: "Add repository"
      }), " for another. Removing a source stops later access through it."]
    }), "\n", _jsx(_components.p, {
      children: "Provider freshness, API limits, and supported search types determine coverage. Live code search is not an inventory of every file and does not run a crawl, Office/PDF extraction, or embedding job."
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
            children: "GitHub unavailable"
          }), _jsx(_components.td, {
            children: "Add the source and check the deployment's GitHub Search App setup."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Repository missing from picker"
          }), _jsx(_components.td, {
            children: "Check installation access and the selected account's access."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Allowed repository missing"
          }), _jsx(_components.td, {
            children: "Check personal access, installation access, GitHub SSO, and app policies."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Wrong account connected"
          }), _jsx(_components.td, {
            children: "Disconnect or reconnect with the intended account."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "File missing"
          }), _jsx(_components.td, {
            children: "Check default branch, path/extensions, code-search behavior, and limits."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Installation does not return to Sim"
          }), _jsxs(_components.td, {
            children: ["Check App setup URL and ", _jsx(_components.strong, {
              children: "Redirect on update"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Reconnect"
            }), " needed"]
          }), _jsx(_components.td, {
            children: "Renew the member grant; App permission changes may require approval."
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/integrations-oauth#github-search",
          children: "Self-hosted GitHub Search setup"
        })
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/knowledgebase/connectors",
          children: "Knowledge-base connectors"
        }), " — separate indexing behavior"]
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
