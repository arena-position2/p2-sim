import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    h3: "h3",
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
      children: ["Links are short names for pages your team opens often, like ", _jsx(_components.code, {
        children: "handbook"
      }), " or ", _jsx(_components.code, {
        children: "okta"
      }), ". They open as ", _jsx(_components.code, {
        children: "sim/handbook"
      }), " or ", _jsx(_components.code, {
        children: "go/handbook"
      }), ". Every member of your organization can use them, with or without a Search seat."]
    }), "\n", _jsxs(_components.p, {
      children: ["Open ", _jsx(_components.strong, {
        children: "Links"
      }), " in the organization sidebar to see your organization's links. Search by name, destination, or description, or use ", _jsx(_components.strong, {
        children: "Sort → Opens"
      }), " to see the 50 most opened links."]
    }), "\n", _jsx(_components.h2, {
      id: "open-a-link",
      children: "Open a link"
    }), "\n", _jsxs(_components.p, {
      children: ["Go to ", _jsx(_components.code, {
        children: "https://www.sim.ai/sim/<name>"
      }), ", for example ", _jsx(_components.code, {
        children: "https://www.sim.ai/sim/handbook"
      }), ". On a self-hosted deployment, use your Sim address. If you aren't signed in, Sim asks you to sign in first."]
    }), "\n", _jsxs(_components.p, {
      children: ["Names ignore case and punctuation, so ", _jsx(_components.code, {
        children: "sim/Team-Handbook"
      }), " and ", _jsx(_components.code, {
        children: "sim/teamhandbook"
      }), " open the same link. If a link doesn't exist yet, Sim offers to create it."]
    }), "\n", _jsx(_components.h2, {
      id: "open-links-from-the-address-bar",
      children: "Open links from the address bar"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.a, {
        href: "https://chromewebstore.google.com/detail/sim/oanlcahddodnjpdoopcpjlcageejjpmg",
        children: "Install Sim for Chrome"
      }), " in your work profile, then type ", _jsx(_components.code, {
        children: "go/handbook"
      }), " or ", _jsx(_components.code, {
        children: "sim/handbook"
      }), " in the address bar. Both work once you're signed in to Sim."]
    }), "\n", _jsxs(_components.p, {
      children: ["For suggestions, type ", _jsx(_components.code, {
        children: "sim"
      }), ", press ", _jsx(_components.strong, {
        children: "Space"
      }), ", and enter part of a name. Matching links appear with the most opened first. Unlisted links still open by name."]
    }), "\n", _jsx(_components.h3, {
      id: "if-a-shortcut-opens-search",
      children: "If a shortcut opens search"
    }), "\n", _jsxs(_components.p, {
      children: ["This can happen if you installed the extension while signed out, or just cleared your browsing history. Opening the Sim extension and signing in fixes the first case, and the second fixes itself within a week. Until then, a trailing slash (", _jsx(_components.code, {
        children: "go/handbook/"
      }), ") or ", _jsx(_components.code, {
        children: "http://go/handbook"
      }), " tells Chrome to navigate directly."]
    }), "\n", _jsx(_components.h3, {
      id: "roll-out-to-your-team",
      children: "Roll out to your team"
    }), "\n", _jsxs(_components.p, {
      children: ["Administrators can ", _jsx(_components.a, {
        href: "https://support.google.com/chrome/a/answer/6306504",
        children: "force-install Sim for Chrome"
      }), " for an organizational unit. Shortcuts start working once each person signs in through the extension, or the next time Chrome starts after they've signed in."]
    }), "\n", _jsx(_components.h3, {
      id: "if-another-tool-uses-go-or-sim",
      children: "If another tool uses go/ or sim"
    }), "\n", _jsxs(_components.p, {
      children: ["Sim routes both ", _jsx(_components.code, {
        children: "go/"
      }), " and ", _jsx(_components.code, {
        children: "sim/"
      }), " to your organization’s links. If Glean or another extension also handles ", _jsx(_components.code, {
        children: "go/"
      }), ", Chrome uses the most recently installed extension. Disable the other tool’s go-link handling or remove that extension to use Sim consistently. An existing intranet host named ", _jsx(_components.code, {
        children: "go"
      }), " or ", _jsx(_components.code, {
        children: "sim"
      }), " conflicts too."]
    }), "\n", _jsxs(_components.p, {
      children: ["If ", _jsx(_components.code, {
        children: "sim"
      }), " + ", _jsx(_components.strong, {
        children: "Space"
      }), " still searches while the address bar shows ", _jsx(_components.strong, {
        children: "Sim"
      }), ", an old Chrome site-search shortcut may use the same keyword. Turn off the Sim extension, rename that shortcut in ", _jsx(_components.code, {
        children: "chrome://settings/searchEngines"
      }), ", then turn Sim back on. Ask your administrator if the shortcut is managed."]
    }), "\n", _jsx(_components.h3, {
      id: "use-links-without-the-extension",
      children: "Use links without the extension"
    }), "\n", _jsxs(_components.p, {
      children: ["Without the extension, add Sim as a Chrome site search shortcut to type ", _jsx(_components.code, {
        children: "sim handbook"
      }), " instead:"]
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open Chrome ", _jsx(_components.strong, {
          children: "Settings → Search engine → Manage search engines and site search"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Next to ", _jsx(_components.strong, {
          children: "Site search"
        }), ", select ", _jsx(_components.strong, {
          children: "Add"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Enter ", _jsx(_components.code, {
          children: "Sim"
        }), " as the name, ", _jsx(_components.code, {
          children: "sim"
        }), " as the shortcut, and ", _jsx(_components.code, {
          children: "https://www.sim.ai/sim/%s"
        }), " as the URL. On a self-hosted deployment, use your own Sim origin."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Type ", _jsx(_components.code, {
        children: "sim"
      }), ", press ", _jsx(_components.strong, {
        children: "Space"
      }), ", then type a link name and press ", _jsx(_components.strong, {
        children: "Enter"
      }), ". For managed profiles without the extension, administrators can distribute the shortcut through Chrome’s ", _jsx(_components.a, {
        href: "https://chromeenterprise.google/policies/site-search-settings/",
        children: "site search policy"
      }), " using ", _jsx(_components.code, {
        children: "https://www.sim.ai/sim/{searchTerms}"
      }), " as its URL template."]
    }), "\n", _jsx(_components.h3, {
      id: "show-favorites-in-regular-chrome-suggestions",
      children: "Show favorites in regular Chrome suggestions"
    }), "\n", _jsxs(_components.p, {
      children: ["In Sim, choose ", _jsx(_components.strong, {
        children: "Copy link"
      }), " for a favorite. In Chrome’s bookmark manager (", _jsx(_components.code, {
        children: "chrome://bookmarks"
      }), "), add a bookmark with that URL and name it after the shortcut, such as ", _jsx(_components.code, {
        children: "sim/handbook"
      }), ". Chrome can suggest that bookmark when you type ", _jsx(_components.code, {
        children: "sim/handb"
      }), " or ", _jsx(_components.code, {
        children: "handbook"
      }), " in the address bar."]
    }), "\n", _jsx(_components.h2, {
      id: "create-a-link",
      children: "Create a link"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Links"
        }), " and select ", _jsx(_components.strong, {
          children: "New link"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Enter the ", _jsx(_components.strong, {
          children: "Destination URL"
        }), " and a ", _jsx(_components.strong, {
          children: "Name"
        }), ". Names use letters, numbers, and ", _jsx(_components.code, {
          children: ". : @ & ~ - _"
        }), "; spaces become hyphens as you type."]
      }), "\n", _jsxs(_components.li, {
        children: ["Optionally add a ", _jsx(_components.strong, {
          children: "Description"
        }), ", then select ", _jsx(_components.strong, {
          children: "Create"
        }), "."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Right-click an HTTP or HTTPS link on a page and choose ", _jsx(_components.strong, {
        children: "Create link in Sim"
      }), ". Check the destination and organization, enter a name, then choose ", _jsx(_components.strong, {
        children: "Create"
      }), ". Sim strips query parameters and fragments from the initial destination. You can edit the address before saving. Closing the draft creates nothing."]
    }), "\n", _jsxs(_components.p, {
      children: ["To share a link, right-click it and select ", _jsx(_components.strong, {
        children: "Copy link"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "add-values-to-a-link",
      children: "Add values to a link"
    }), "\n", _jsxs(_components.p, {
      children: ["Anything after the name is added to the destination: if ", _jsx(_components.code, {
        children: "sim/docs"
      }), " opens ", _jsx(_components.code, {
        children: "https://docs.example.com"
      }), ", then ", _jsx(_components.code, {
        children: "sim/docs/billing"
      }), " opens ", _jsx(_components.code, {
        children: "https://docs.example.com/billing"
      }), ". A query is passed along too, so ", _jsx(_components.code, {
        children: "sim/docs?lang=fr"
      }), " opens ", _jsx(_components.code, {
        children: "https://docs.example.com/?lang=fr"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["To place a value elsewhere, put ", _jsx(_components.code, {
        children: "{*}"
      }), " in the destination URL:"]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Destination URL"
          }), _jsx(_components.th, {
            children: "You open"
          }), _jsx(_components.th, {
            children: "Sim opens"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "https://jira.example.com/browse/PROD-{*}"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "sim/jira/123"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "https://jira.example.com/browse/PROD-123"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "https://wiki.example.com/search?q={*}"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "sim/wiki/expense policy"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "https://wiki.example.com/search?q=expense%20policy"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "https://github.com/acme/{*}/issues/{*}"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "sim/issues/api/42"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "https://github.com/acme/api/issues/42"
            })
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Values fill each ", _jsx(_components.code, {
        children: "{*}"
      }), " in order, and the last ", _jsx(_components.code, {
        children: "{*}"
      }), " takes the rest. A link with ", _jsx(_components.code, {
        children: "{*}"
      }), " can set a ", _jsx(_components.strong, {
        children: "Default destination"
      }), " on the same site for when no value is given. ", _jsx(_components.code, {
        children: "{*}"
      }), " can't replace the domain."]
    }), "\n", _jsx(_components.h2, {
      id: "control-access",
      children: "Control access"
    }), "\n", _jsxs(_components.p, {
      children: ["By default, any member can edit or delete a link. The link's creator and organization admins can change two options under ", _jsx(_components.strong, {
        children: "Access"
      }), ":"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Hide from the Links page"
        }), ": only the creator and admins see the link in the list, marked ", _jsx(_components.strong, {
          children: "Unlisted"
        }), ". Anyone with the name can still open it."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Only the creator and admins can edit"
        }), ": only the creator and admins can edit or delete the link, marked ", _jsx(_components.strong, {
          children: "Restricted"
        }), "."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Changes to links are recorded in your organization's ", _jsx(_components.a, {
        href: "/platform/enterprise/audit-logs",
        children: "audit logs"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/search/find-content",
          children: "Find content"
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
