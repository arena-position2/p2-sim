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
      children: ["Generic Secrets stores values that Sim can use in code and requests from an organization ", _jsx(_components.strong, {
        children: "Home"
      }), " conversation, including ", _jsx(_components.strong, {
        children: "Plan"
      }), " when available. It uses the same ", _jsx(_components.a, {
        href: "/platform/credentials",
        children: "secrets editor as workspaces"
      }), " and does not connect an external account or add searchable documents."]
    }), "\n", _jsx(_components.h2, {
      id: "add-the-source",
      children: "Add the source"
    }), "\n", _jsxs(_components.p, {
      children: ["An organization admin opens ", _jsx(_components.strong, {
        children: "Settings → Sources → Add source → Generic Secrets"
      }), " and chooses a mode:"]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Mode"
          }), _jsx(_components.th, {
            children: "Manage values"
          }), _jsx(_components.th, {
            children: "Use in Home"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Organization"
            })
          }), _jsxs(_components.td, {
            children: ["Admins open ", _jsx(_components.strong, {
              children: "Secrets"
            }), " from the source in Settings."]
          }), _jsx(_components.td, {
            children: "Members with Home access use shared values. Members cannot open the editor to view them."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Member"
            })
          }), _jsxs(_components.td, {
            children: ["Each person opens ", _jsx(_components.strong, {
              children: "Integrations → Generic Secrets → Manage secrets"
            }), "."]
          }), _jsx(_components.td, {
            children: "Each person uses only their own values in the organization."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Only the selected mode is active. To change it, select ", _jsx(_components.strong, {
        children: "Configure"
      }), " on the source."]
    }), "\n", _jsx(_components.h2, {
      id: "use-a-secret",
      children: "Use a secret"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsx(_components.li, {
        children: "Save a name and value in the editor."
      }), "\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Home"
        }), " in the organization sidebar and ask Sim to run code that needs that secret."]
      }), "\n", _jsxs(_components.li, {
        children: ["Sim sees available names and mounts the names needed by ", _jsx(_components.code, {
          children: "run_code"
        }), " or ", _jsx(_components.code, {
          children: "run_function"
        }), " as environment variables. Code can use them in requests such as ", _jsx(_components.code, {
          children: "curl"
        }), " without putting values in the prompt."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "In an organization conversation targeting a workspace, an organization secret takes precedence over a workspace secret with the same name. Member mode resolves the current member's values and cannot use another member's secrets."
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Search"
      }), ", including ", _jsx(_components.strong, {
        children: "Assistant"
      }), ", Search MCP, and Sim Search in Slack cannot mount these values. Workspace secrets remain a separate resource."]
    }), "\n", _jsx(_components.h2, {
      id: "remove-the-source",
      children: "Remove the source"
    }), "\n", _jsx(_components.p, {
      children: "Removing the source deletes its organization and member secrets. Review the confirmation before removing it."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/credentials",
          children: "Workspace credentials and secrets"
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
