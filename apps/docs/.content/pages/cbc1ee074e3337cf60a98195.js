import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    li: "li",
    p: "p",
    pre: "pre",
    span: "span",
    strong: "strong",
    ul: "ul",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsx(_components.p, {
      children: "Folders group workflows in the sidebar. Use them to organize a workspace by team, customer, or purpose."
    }), "\n", _jsxs(_components.p, {
      children: ["You need ", _jsx(_components.strong, {
        children: "Write"
      }), " or ", _jsx(_components.strong, {
        children: "Admin"
      }), " access to arrange unlocked folders. Only a workspace ", _jsx(_components.strong, {
        children: "Admin"
      }), " can lock or unlock them."]
    }), "\n", _jsx(_components.h2, {
      id: "name-and-nest-folders",
      children: "Name and nest folders"
    }), "\n", _jsx(_components.p, {
      children: "Use category names for folders and action names for workflows. For example:"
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
              children: "Customer operations"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "  Customer A"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "    Send weekly summary"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "    Check overdue invoices"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "  Customer B"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "    Send weekly summary"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "Internal"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "  Update support metrics"
            })
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Choose ", _jsx(_components.strong, {
        children: "Create folder"
      }), " from a folder's menu to add a subfolder. Choose ", _jsx(_components.strong, {
        children: "Rename"
      }), " to change its name. Keep the hierarchy shallow enough that teammates can find a workflow without opening many levels."]
    }), "\n", _jsx(_components.h2, {
      id: "reorder-and-move-folders",
      children: "Reorder and move folders"
    }), "\n", _jsx(_components.p, {
      children: "Drag a folder up or down to change its order within a level. Drag it onto another folder to nest it there. Put frequently used folders near the top."
    }), "\n", _jsx(_components.p, {
      children: "Folder names, nesting, and order organize navigation. They do not give different members access to different branches of the workspace."
    }), "\n", _jsx(_components.h2, {
      id: "lock-a-folder",
      children: "Lock a folder"
    }), "\n", _jsxs(_components.p, {
      children: ["Choose ", _jsx(_components.strong, {
        children: "Lock"
      }), " from the folder's menu to prevent editing. New folders are unlocked by default."]
    }), "\n", _jsx(_components.p, {
      children: "A folder lock applies to its workflows and subfolders. A child cannot clear a lock inherited from its parent; unlock the parent first. Otherwise authorized workflows can still run while locked."
    }), "\n", _jsx(_components.p, {
      children: "Use a lock to prevent accidental changes to production logic. Workspace roles and resource permissions still govern access and execution."
    }), "\n", _jsx(_components.h2, {
      id: "delete-and-restore-a-folder",
      children: "Delete and restore a folder"
    }), "\n", _jsxs(_components.p, {
      children: ["Deleting a folder also removes its contents from active lists. Check the affected workflows before choosing ", _jsx(_components.strong, {
        children: "Delete"
      }), " and confirming the deletion."]
    }), "\n", _jsxs(_components.p, {
      children: ["Deleted items remain recoverable under ", _jsx(_components.strong, {
        children: "Settings → Recently deleted"
      }), " until retention cleanup removes them. Restore them there when needed. Recovery is subject to the workspace's effective ", _jsx(_components.a, {
        href: "/platform/enterprise/data-retention",
        children: "data retention policy"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "A locked folder cannot be deleted until its lock is cleared."
    }), "\n", _jsx(_components.h2, {
      id: "choose-folders-or-another-workspace",
      children: "Choose folders or another workspace"
    }), "\n", _jsx(_components.p, {
      children: "Keep work in folders when it shares the same team, access rules, and settings. Create another workspace when it needs its own members, credentials, secrets, or resource ownership—for example, a separate customer project with different collaborators."
    }), "\n", _jsx(_components.p, {
      children: "Use the same category names across related resources so a table, secret, and workflow are easy to associate. This is a naming convention, not an enforced relationship."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/workspaces",
          children: "Workspace fundamentals"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/permissions",
          children: "Roles and permissions"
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
