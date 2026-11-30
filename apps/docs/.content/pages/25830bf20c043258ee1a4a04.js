import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    a: "a",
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
    children: [_jsx(_components.p, {
      children: "Organization roles, workspace roles, and credential grants control different kinds of access. Administrator roles inherit downward, while resource grants and permission groups govern specific credentials and actions."
    }), "\n", _jsx(_components.h2, {
      id: "how-roles-inherit",
      children: "How roles inherit"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Level"
          }), _jsx(_components.th, {
            children: "Roles"
          }), _jsx(_components.th, {
            children: "What it governs"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Organization"
          }), _jsx(_components.td, {
            children: "Owner, Admin, Member"
          }), _jsx(_components.td, {
            children: "Organization membership, settings, billing, and workspace creation"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Workspace"
          }), _jsx(_components.td, {
            children: "Read, Write, Admin"
          }), _jsx(_components.td, {
            children: "Resources and actions inside one workspace"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Shared credential"
          }), _jsx(_components.td, {
            children: "Member, Admin"
          }), _jsx(_components.td, {
            children: "Use and management of an account connection or workspace secret"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["An organization ", _jsx(_components.strong, {
        children: "Owner"
      }), " or ", _jsx(_components.strong, {
        children: "Admin"
      }), " automatically has ", _jsx(_components.strong, {
        children: "Admin"
      }), " access to every workspace in that organization. A workspace ", _jsx(_components.strong, {
        children: "Admin"
      }), " automatically administers its shared credentials: OAuth connections, service accounts, and workspace secrets."]
    }), "\n", _jsxs(_components.p, {
      children: ["Inherited roles are locked in member lists. Their tooltip names the source, such as ", _jsx(_components.strong, {
        children: "Workspace owner"
      }), " or ", _jsx(_components.strong, {
        children: "Organization admins are automatically workspace admins"
      }), ". Change the role at its source; it cannot be lowered in a child resource's member list. Inheritance adds a role but does not bypass a permission-group restriction on an action."]
    }), "\n", _jsx(_components.p, {
      children: "Personal secrets belong to their owner. Workspace and organization Admin roles do not grant access to them. Workflow resolution respects current credential grants; the current Secrets editor manages your own personal values and does not offer personal-secret sharing."
    }), "\n", _jsx(_components.h2, {
      id: "workspace-permission-levels",
      children: "Workspace permission levels"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Action"
          }), _jsx(_components.th, {
            children: "Read"
          }), _jsx(_components.th, {
            children: "Write"
          }), _jsx(_components.th, {
            children: "Admin"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "View workflows and available execution records"
          }), _jsx(_components.td, {
            children: "Yes"
          }), _jsx(_components.td, {
            children: "Yes"
          }), _jsx(_components.td, {
            children: "Yes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Create, edit, or delete unlocked workflows"
          }), _jsx(_components.td, {
            children: "No"
          }), _jsx(_components.td, {
            children: "Yes"
          }), _jsx(_components.td, {
            children: "Yes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Run a draft in the workflow builder"
          }), _jsx(_components.td, {
            children: "No"
          }), _jsx(_components.td, {
            children: "Yes"
          }), _jsx(_components.td, {
            children: "Yes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Deploy workflows"
          }), _jsx(_components.td, {
            children: "No"
          }), _jsx(_components.td, {
            children: "No"
          }), _jsx(_components.td, {
            children: "Yes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Create workspace secrets"
          }), _jsx(_components.td, {
            children: "No"
          }), _jsx(_components.td, {
            children: "Yes"
          }), _jsx(_components.td, {
            children: "Yes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Manage an existing workspace secret"
          }), _jsx(_components.td, {
            children: "With that secret's Admin grant"
          }), _jsx(_components.td, {
            children: "With that secret's Admin grant"
          }), _jsx(_components.td, {
            children: "Yes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Invite or remove workspace members; manage workspace settings"
          }), _jsx(_components.td, {
            children: "No"
          }), _jsx(_components.td, {
            children: "No"
          }), _jsx(_components.td, {
            children: "Yes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Delete the workspace"
          }), _jsx(_components.td, {
            children: "No"
          }), _jsx(_components.td, {
            children: "No"
          }), _jsx(_components.td, {
            children: "Yes"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Write and Admin members can collaborate on workflow editing in real time. Credential grants and permission-group controls still apply to the relevant action. Read access to a secret name does not mean its value can be revealed or used."
    }), "\n", _jsxs(_components.p, {
      children: ["Authenticated execution of an already deployed workflow through the API has a ", _jsx(_components.strong, {
        children: "Read"
      }), " workspace-role floor. The API credential must also satisfy the endpoint's credential policy and OAuth scope where applicable. Manual draft execution requires ", _jsx(_components.strong, {
        children: "Write"
      }), " and a supported human credential. See ", _jsx(_components.a, {
        href: "/api-reference/authentication",
        children: "API authentication"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "workspace-owner",
      children: "Workspace owner"
    }), "\n", _jsx(_components.p, {
      children: "The workspace owner is an Admin with a fixed role, not another permission tier. Other Admins can manage the workspace and delete it."
    }), "\n", _jsx(_components.p, {
      children: "Organization owners and admins cannot be removed through a workspace's member list; change their organization role or membership first. If a removable owner of an organization workspace is removed, ownership transfers to the workspace's protected billing account, normally the organization's owner. That account cannot be removed from the workspace. The owner of a personal workspace cannot remove themselves."
    }), "\n", _jsx(_components.h2, {
      id: "organization-roles",
      children: "Organization roles"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Role"
          }), _jsx(_components.th, {
            children: "Access"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Owner"
            })
          }), _jsx(_components.td, {
            children: "Admin capabilities, plus transferring organization ownership; one owner per organization"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Admin"
            })
          }), _jsx(_components.td, {
            children: "Manage members and roles, organization settings, billing and seats; inherit Admin access to every organization workspace"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Member"
            })
          }), _jsx(_components.td, {
            children: "Work in workspaces they are granted; view the member directory when permitted; cannot administer the organization"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "On billing-enabled deployments, organization owners and admins create shared workspaces under an active team or Enterprise plan. On billing-disabled deployments, organization members may also create them, subject to deployment settings and permission-group restrictions."
    }), "\n", _jsx(_components.h2, {
      id: "invite-someone-to-a-workspace",
      children: "Invite someone to a workspace"
    }), "\n", _jsxs(_components.p, {
      children: ["Open ", _jsx(_components.strong, {
        children: "Invite teammates"
      }), " from the workspace header. For an organization workspace:"]
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Enter the ", _jsx(_components.strong, {
          children: "Emails"
        }), " to invite."]
      }), "\n", _jsxs(_components.li, {
        children: ["Select one or more ", _jsx(_components.strong, {
          children: "Workspaces"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Choose ", _jsx(_components.strong, {
          children: "Workspace access"
        }), ": ", _jsx(_components.strong, {
          children: "Read"
        }), ", ", _jsx(_components.strong, {
          children: "Write"
        }), ", or ", _jsx(_components.strong, {
          children: "Admin"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Choose ", _jsx(_components.strong, {
          children: "Organization membership"
        }), ": ", _jsx(_components.strong, {
          children: "Member"
        }), ", ", _jsx(_components.strong, {
          children: "Admin"
        }), ", or ", _jsx(_components.strong, {
          children: "External"
        }), "."]
      }), "\n", _jsx(_components.li, {
        children: "Send the invitation."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Only an organization owner or admin can grant organization Admin membership. A workspace Admin can grant workspace access without gaining organization billing authority."
    }), "\n", _jsx(_components.p, {
      children: "For an internal builder, choose Member with Write workspace access. For an external stakeholder who only needs visibility, choose External with Read access, subject to the eligibility rules below."
    }), "\n", _jsx(_components.h3, {
      id: "invite-someone-to-the-organization",
      children: "Invite someone to the organization"
    }), "\n", _jsxs(_components.p, {
      children: ["An organization-only invitation uses ", _jsx(_components.strong, {
        children: "Emails"
      }), " and ", _jsx(_components.strong, {
        children: "Role"
      }), ". It grants membership without selecting workspaces. Organization Members need a workspace grant to work there; Owners and Admins inherit workspace Admin access."]
    }), "\n", _jsx(_components.p, {
      children: "A Sim account can belong to at most one organization. An organization-only invitation to someone in another organization is rejected until they leave it. A workspace invitation can instead give them external access."
    }), "\n", _jsx(_components.h3, {
      id: "pending-invitations-and-revocation",
      children: "Pending invitations and revocation"
    }), "\n", _jsx(_components.p, {
      children: "Pending workspace invitations to the same person can combine selected workspaces into one invitation link. They accept the combined grants once."
    }), "\n", _jsxs(_components.p, {
      children: ["Revoking from a workspace's ", _jsx(_components.strong, {
        children: "Teammates"
      }), " list withdraws only that workspace's grant. Other grants remain pending; removing the last one cancels the invitation. Revoking from organization settings cancels the whole invitation and requires organization admin authority or Admin access to every workspace it covers."]
    }), "\n", _jsx(_components.h2, {
      id: "internal-and-external-membership",
      children: "Internal and external membership"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Internal members"
      }), " belong to the organization and use seats on billing-enabled team plans. ", _jsx(_components.strong, {
        children: "External collaborators"
      }), " have only the selected workspace grants. They do not join your organization, use one of its seats, or bring their own workspaces into it. They appear in the roster with an ", _jsx(_components.strong, {
        children: "External"
      }), " label and still have Read, Write, or Admin workspace access."]
    }), "\n", _jsx(_components.p, {
      children: "On Sim Cloud and other billing-enabled deployments:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "An external collaborator must already have paid Sim access through their own Pro or Max plan or membership in another paid organization. Otherwise, invite them as Member or Admin to add a seat."
      }), "\n", _jsx(_components.li, {
        children: "Someone already in another organization joins an invited workspace as external, rather than becoming an internal member of a second organization."
      }), "\n", _jsx(_components.li, {
        children: "Enterprise invitations require available fixed seat capacity. Team plans add a seat when a new internal member accepts."
      }), "\n", _jsx(_components.li, {
        children: "Inviting from a paid personal workspace can create an organization and convert the subscription to its team tier when the invitation is accepted."
      }), "\n", _jsx(_components.li, {
        children: "Existing shared workspaces remain accessible to current members after the organization plan lapses. New invitations are blocked until an eligible plan is restored."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Billing-disabled deployments do not require paid external access or paid seats. Workspace and organization authorization still applies."
    }), "\n", _jsxs(_components.p, {
      children: ["See ", _jsx(_components.a, {
        href: "/platform/costs",
        children: "Credits, billing and limits"
      }), " for credit pooling, spend controls, and current plan limits."]
    }), "\n", _jsx(_components.h2, {
      id: "joining-an-organization",
      children: "Joining an organization"
    }), "\n", _jsx(_components.p, {
      children: "The acceptance screen names the granted workspaces, membership role, seat consequence, and personal workspaces that will move. Review these before accepting an internal invitation:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "Every personal workspace you own moves into the organization, including archived workspaces."
      }), "\n", _jsx(_components.li, {
        children: "You keep Admin access to those workspaces. Organization Owners and Admins also gain Admin access through inheritance."
      }), "\n", _jsx(_components.li, {
        children: "Usage in the moved workspaces is attributed to the organization."
      }), "\n", _jsx(_components.li, {
        children: "Existing collaborators keep their workspace access as external collaborators; they do not join the organization or consume a seat as a side effect."
      }), "\n", _jsx(_components.li, {
        children: "The moved workspaces remain with the organization if you later leave or are removed."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "An external invitation grants only the invited workspace access. Your owned workspaces stay where they are."
    }), "\n", _jsx(_components.h3, {
      id: "removal-and-credential-effects",
      children: "Removal and credential effects"
    }), "\n", _jsx(_components.p, {
      children: "Removing an internal organization member revokes their organization workspace access and reassigns their workflows so deployed work can continue. Workspaces they brought into the organization remain there."
    }), "\n", _jsx(_components.p, {
      children: "Credentials backed by their personal identity, such as OAuth accounts and their personal environment keys, can stop resolving in those workspaces. The removal dialog identifies affected credentials before confirmation. Reconnect affected accounts with a remaining member, and move production secrets to workspace scope with appropriate grants."
    }), "\n", _jsx(_components.p, {
      children: "Removing a member's last organization workspace grant can also remove their organization membership and seat. Organization owners and admins retain inherited workspace access until their organization role or membership changes."
    }), "\n", _jsx(_components.h2, {
      id: "credential-access",
      children: "Credential access"
    }), "\n", _jsx(_components.p, {
      children: "Shared OAuth connections, service accounts, and workspace secrets have two credential roles:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Role"
          }), _jsx(_components.th, {
            children: "Access"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Member"
            })
          }), _jsx(_components.td, {
            children: "Use the credential in authorized workflows"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Admin"
            })
          }), _jsx(_components.td, {
            children: "Use, edit, delete, and share the credential"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Creators administer their credentials. Workspace Admins inherit Admin access to every shared credential; those inherited roles cannot be demoted in the credential's member list. Read and Write workspace members need an active credential grant to use a shared credential. Pending or revoked grants do not authorize use."
    }), "\n", _jsxs(_components.p, {
      children: ["For workspace secrets, Admin authority also allows revealing the value. A Credential Member can reveal it only when ", _jsx(_components.strong, {
        children: "Show value in logs and Chat"
      }), " is enabled. Personal secrets do not inherit workspace Admin access. Among values the execution actor may use, a workspace secret takes precedence over a personal secret with the same name; an inaccessible workspace value does not shadow an authorized personal value."]
    }), "\n", _jsxs(_components.p, {
      children: ["See ", _jsx(_components.a, {
        href: "/platform/credentials",
        children: "Secrets"
      }), " for management, runtime identity, and disclosure controls. ", _jsx(_components.a, {
        href: "/platform/connected-accounts",
        children: "Credential Groups"
      }), " use separate organization account-pool grants."]
    }), "\n", _jsx(_components.h2, {
      id: "permission-groups",
      children: "Permission groups"
    }), "\n", _jsxs(_components.p, {
      children: ["Enterprise-entitled organizations can restrict model providers, integrations, individual tools, deployments, invitations, and other platform actions with ", _jsx(_components.a, {
        href: "/platform/enterprise/access-control",
        children: "permission groups"
      }), ". A group restricts access; it does not grant workspace membership or a credential role."]
    }), "\n", _jsx(_components.p, {
      children: "Sim chooses one governing group for a person in each workspace: an explicit member group first, then an empty inheritance-mode group for that workspace, then the organization default. An empty explicit-membership group, including a SCIM-managed group, governs nobody. Removing the last member of an inheritance-mode group can broaden it to all workspace members."
    }), "\n", _jsx(_components.p, {
      children: "These restrictions govern human principals, including personal API keys and OAuth credentials, in the resource's owning workspace. A workspace API key has no user's group; it follows its workspace scope, allowed endpoint policies, and role ceiling. Creating or managing that key remains an authorized action."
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
