import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    h2: "h2",
    li: "li",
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
      children: ["A ", _jsx(_components.strong, {
        children: "workspace"
      }), " holds workflows and the resources they use. Its members, settings, and resource permissions determine who can build, run, and manage that work."]
    }), "\n", _jsx(_components.p, {
      children: "Use folders to organize work for the same team. Use another workspace when it needs different members, settings, or resource ownership."
    }), "\n", _jsx(_components.h2, {
      id: "resources-in-a-workspace",
      children: "Resources in a workspace"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Resource"
          }), _jsx(_components.th, {
            children: "Purpose"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/workflows",
              children: "Workflows"
            })
          }), _jsx(_components.td, {
            children: "Saved procedures made of blocks, with an editable draft and deployed versions"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/tables",
              children: "Tables"
            })
          }), _jsx(_components.td, {
            children: "Structured data that workflows read and update"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/files",
              children: "Files"
            })
          }), _jsx(_components.td, {
            children: "Documents and other files stored and organized for the team"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/knowledgebase",
              children: "Knowledge bases"
            })
          }), _jsx(_components.td, {
            children: "Documents and structured data agents search for context"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/integrations",
              children: "Integrations"
            })
          }), _jsx(_components.td, {
            children: "Tools for third-party services, using connected accounts or other credentials"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/platform/credentials",
              children: "Secrets"
            })
          }), _jsx(_components.td, {
            children: "API keys and variables referenced by name at runtime"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/logs-debugging",
              children: "Logs"
            })
          }), _jsx(_components.td, {
            children: "Execution records showing triggers, block inputs and outputs, errors, and costs"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "An integration can have several account connections. Each credential has its own access rules; workspace membership alone does not grant use of every connected account or secret."
    }), "\n", _jsx(_components.h2, {
      id: "roles-and-resource-access",
      children: "Roles and resource access"
    }), "\n", _jsxs(_components.p, {
      children: ["Members have ", _jsx(_components.strong, {
        children: "Read"
      }), ", ", _jsx(_components.strong, {
        children: "Write"
      }), ", or ", _jsx(_components.strong, {
        children: "Admin"
      }), " workspace access:"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Read"
        }), " can inspect workflows and available execution records."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Write"
        }), " can create and edit workflows and run drafts in the workflow builder."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Admin"
        }), " can also manage members, settings, and deployments."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["The workspace owner has a fixed ", _jsx(_components.strong, {
        children: "Admin"
      }), " role. Organization owners and admins inherit Admin access to the organization's workspaces. Credential grants and ", _jsx(_components.a, {
        href: "/platform/enterprise/access-control",
        children: "permission groups"
      }), " add controls for particular resources and actions. See ", _jsx(_components.a, {
        href: "/platform/permissions",
        children: "Roles and permissions"
      }), " for API execution, sharing, and inherited-role rules."]
    }), "\n", _jsx(_components.p, {
      children: "Workspace secrets require current use access. Personal secrets belong to their owner; workspace and organization Admin roles do not grant access to them. Runtime resolution respects current credential grants."
    }), "\n", _jsx(_components.p, {
      children: "Switch to another workspace to edit resources you can access there. Moving or copying a workflow changes where it lives; it does not grant access to the destination."
    }), "\n", _jsx(_components.h2, {
      id: "drafts-deployments-and-sharing",
      children: "Drafts, deployments, and sharing"
    }), "\n", _jsxs(_components.p, {
      children: ["A deployment serves a version of a workflow through an API, chat, or MCP server. Editing the draft does not change the active deployment until you promote the new version. To roll back, promote an earlier version. See ", _jsx(_components.a, {
        href: "/workflows/deployment",
        children: "Deployments"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "Deployments and explicit sharing can make selected resources available outside normal workspace membership. They have their own access rules; they do not expose the whole workspace."
    }), "\n", _jsx(_components.h2, {
      id: "personal-and-organization-ownership",
      children: "Personal and organization ownership"
    }), "\n", _jsxs(_components.p, {
      children: ["A ", _jsx(_components.strong, {
        children: "personal workspace"
      }), " belongs to an individual account. On Sim Cloud, the account's plan controls workspace creation limits."]
    }), "\n", _jsxs(_components.p, {
      children: ["An ", _jsx(_components.strong, {
        children: "organization workspace"
      }), " belongs to an organization. On billing-enabled deployments, an active team or Enterprise plan allows organization owners and admins to create shared workspaces. Internal members join the organization; external collaborators receive selected workspace access without joining it."]
    }), "\n", _jsxs(_components.p, {
      children: ["When you accept an invitation as an internal organization member, personal workspaces you own move into the organization, including archived workspaces. The acceptance screen names them before you accept. An external invitation does not move your workspaces. Read the ", _jsx(_components.a, {
        href: "/platform/permissions#joining-an-organization",
        children: "joining consequences"
      }), " before accepting."]
    }), "\n", _jsxs(_components.p, {
      children: ["Billing-disabled deployments have no plan-based workspace creation cap, and organization members may create organization workspaces subject to deployment and permission settings. See ", _jsx(_components.a, {
        href: "/platform/costs",
        children: "Credits, billing and limits"
      }), " for Cloud limits and ", _jsx(_components.a, {
        href: "/platform/self-hosting",
        children: "Self-hosting"
      }), " for deployment configuration."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/organization",
          children: "Organizing a workspace"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/permissions",
          children: "Roles and permissions"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/connected-accounts",
          children: "Credential Groups"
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
