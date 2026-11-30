import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import __docsImage0 from "@/public/static/enterprise/scim-group-mappings.png";
import {Callout} from '@/components/ui/callout';
import {Step, Steps} from '@/components/ui/steps';
import {Image} from '@/components/ui/image';
import {Tab, Tabs} from '@/components/ui/tabs';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    h3: "h3",
    li: "li",
    p: "p",
    pre: "pre",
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
      children: "Directory provisioning uses SCIM 2.0, a standard protocol for syncing accounts, to create, update, and deactivate organization members from your identity provider. Map directory groups to workspace access, permission groups, or the organization admin role."
    }), "\n", _jsxs(_components.p, {
      children: ["Configure ", _jsx(_components.a, {
        href: "/platform/enterprise/sso",
        children: "SSO"
      }), " separately for authentication. SCIM can manage membership without a saved SSO provider."]
    }), "\n", _jsx(_components.h2, {
      id: "before-you-start",
      children: "Before you start"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "On Sim Cloud, use an Enterprise organization and an organization owner or admin account."
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/platform/enterprise/verified-domains",
          children: "Verify every email domain"
        }), " you will provision. Sim refuses account creation or an email change to an unverified domain."]
      }), "\n", _jsxs(_components.li, {
        children: ["On self-hosted deployments, enable SSO to reach ", _jsx(_components.strong, {
          children: "Single sign-on → Provisioning"
        }), ", and enable SCIM. The enterprise master pair enables both; individual setup uses ", _jsx(_components.code, {
          children: "SSO_ENABLED"
        }), ", ", _jsx(_components.code, {
          children: "NEXT_PUBLIC_SSO_ENABLED"
        }), ", ", _jsx(_components.code, {
          children: "SCIM_ENABLED"
        }), ", and ", _jsx(_components.code, {
          children: "NEXT_PUBLIC_SCIM_ENABLED"
        }), ". See ", _jsx(_components.a, {
          href: "/platform/enterprise/sso#self-hosted-setup",
          children: "Self-hosted SSO setup"
        }), " and ", _jsx(_components.a, {
          href: "#deployment-and-upgrades",
          children: "Deployment and upgrades"
        }), "."]
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "plan-membership-and-access",
      children: "Plan membership and access"
    }), "\n", _jsx(_components.p, {
      children: "If your organization already uses SAML or OIDC, keep that sign-in configuration. SCIM adds directory synchronization alongside it. Configure these four controls separately:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Control"
          }), _jsx(_components.th, {
            children: "What it decides"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "SSO"
          }), _jsx(_components.td, {
            children: "How a person authenticates. Use the same account email in SSO and provisioning."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "SCIM user provisioning"
          }), _jsx(_components.td, {
            children: "Whether the person is an organization member and whether their account is active."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Workspace mapping"
          }), _jsx(_components.td, {
            children: "Which workspace the person can access, at Read, Write, or Admin level."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Permission-group mapping"
          }), _jsx(_components.td, {
            children: "Which models, integrations, and actions the person can use in the permission group's selected workspaces. It does not grant workspace access."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Create the workspaces and ", _jsx(_components.a, {
        href: "/platform/enterprise/access-control#create-and-configure-a-group",
        children: "permission groups"
      }), " in Sim before mapping directory groups. For example, map a pushed ", _jsx(_components.code, {
        children: "Finance"
      }), " group to ", _jsx(_components.strong, {
        children: "Finance workspace → Write"
      }), " and to a dedicated ", _jsx(_components.strong, {
        children: "Finance policy"
      }), " permission group scoped to that workspace. These can be two mappings on the same directory group."]
    }), "\n", _jsxs(_components.p, {
      children: ["Configure a restrictive organization default permission group for people who retain workspace access after leaving a mapped policy group. Sim selects one governing policy per person and workspace; it does not intersect every policy attached to their directory groups. Review ", _jsx(_components.a, {
        href: "/platform/enterprise/access-control#general",
        children: "policy selection and conflicts"
      }), " before rolling out overlapping groups."]
    }), "\n", _jsx(_components.h2, {
      id: "what-it-does",
      children: "What it does"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Directory request"
          }), _jsx(_components.th, {
            children: "Sim behavior"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Provision a person"
          }), _jsx(_components.td, {
            children: "Creates or links an account and adds new organization members as Members. Workspace access requires a mapping or existing grant."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Update name or email"
          }), _jsx(_components.td, {
            children: "Updates the account. An email change ends its sessions and OAuth grants."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Deactivate a person"
          }), _jsx(_components.td, {
            children: "Suspends sign-in and personal API keys, and blocks scheduled runs or triggers acting as that person. Ownership, credentials, grants, and workspace history are retained. Shared workspace keys keep working."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Reactivate a person"
          }), _jsx(_components.td, {
            children: "Lifts the suspension. Current group memberships and mappings govern directory access."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: ["Send SCIM ", _jsx(_components.code, {
              children: "DELETE"
            })]
          }), _jsx(_components.td, {
            children: "Removes organization membership, ends sessions and OAuth grants, deletes personal API keys, and reassigns owned resources. The Sim account survives."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Add or remove group membership"
          }), _jsx(_components.td, {
            children: "Applies or withdraws the group's mapped access."
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Deactivation itself does not withdraw grants. Group or mapping changes can still withdraw access and reassign ownership while someone is suspended. A deactivated member keeps their seat until removed from the organization."
    }), "\n", _jsx(_components.p, {
      children: "Deactivation stops the person's active Chat runs. Reactivation permits new runs; it does not resume runs stopped during suspension."
    }), "\n", _jsx(_components.p, {
      children: "Deactivation deletes the member's sessions and stops personal API-key authentication when it completes. Organization security-version invalidation reaches cached browser sessions on other application instances within up to 60 seconds."
    }), "\n", _jsx(_components.p, {
      children: "Sim refuses directory suspension or removal of an organization owner. Transfer ownership in Sim first."
    }), "\n", _jsx(_components.h3, {
      id: "match-an-existing-account",
      children: "Match an existing account"
    }), "\n", _jsx(_components.p, {
      children: "Sim links an account already in your organization or in no organization, using its verified-domain email. An account in another organization causes a conflict: a Sim account can belong to only one organization, so remove it there before provisioning here."
    }), "\n", _jsx(_components.p, {
      children: "New members follow the organization's seat policy. Fixed-seat plans reject a join when full; add seats and let the provider retry. Team seat policies grow the billed seat count with membership. Cloud SCIM availability still requires Enterprise."
    }), "\n", _jsx(_components.h2, {
      id: "enable-provisioning",
      children: "Enable provisioning"
    }), "\n", _jsxs(Steps, {
      children: [_jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "verify-domains",
          children: "Verify domains"
        }), _jsxs(_components.p, {
          children: ["Verify each provisioned email domain under ", _jsx(_components.strong, {
            children: "Settings → Organization → Single sign-on → Domains"
          }), ". This prevents a directory from claiming addresses its organization does not own."]
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "enable-the-connection",
          children: "Enable the connection"
        }), _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.strong, {
            children: "Single sign-on → Provisioning"
          }), " and turn on ", _jsx(_components.strong, {
            children: "Enable directory provisioning"
          }), ". Copy the ", _jsx(_components.strong, {
            children: "Base URL"
          }), " under ", _jsx(_components.strong, {
            children: "Connection"
          }), ":"]
        }), _jsx(_components.pre, {
          "data-language": "text",
          "data-code": "https://<your-sim-domain>/api/scim/v2",
          children: _jsx(_components.code, {
            children: "https://<your-sim-domain>/api/scim/v2\n"
          })
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "issue-a-token",
          children: "Issue a token"
        }), _jsxs(_components.p, {
          children: ["Under ", _jsx(_components.strong, {
            children: "Tokens"
          }), ", choose ", _jsx(_components.strong, {
            children: "Never expires"
          }), ", ", _jsx(_components.strong, {
            children: "Expires in 90 days"
          }), ", or ", _jsx(_components.strong, {
            children: "Expires in 1 year"
          }), ", then select ", _jsx(_components.strong, {
            children: "Issue token"
          }), ". Copy the token before closing the dialog; Sim shows it once."]
        }), _jsx(_components.p, {
          children: "At most two tokens can be active. To rotate, issue a replacement, update the provider, confirm a successful provisioning request, then revoke the old token."
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "configure-the-provider",
          children: "Configure the provider"
        }), _jsxs(Tabs, {
          items: ['Okta', 'Microsoft Entra ID', 'OneLogin', 'JumpCloud'],
          children: [_jsxs(Tab, {
            value: "Okta",
            children: [_jsxs(_components.p, {
              children: ["Follow ", _jsx(_components.a, {
                href: "/platform/enterprise/scim/okta",
                children: "Okta provisioning"
              }), " for integration selection, setup, and lifecycle checks. The evaluation ", _jsx(_components.strong, {
                children: "SCIM 2.0 Test App (Header Auth)"
              }), " template expects the complete ", _jsx(_components.code, {
                children: "Authorization"
              }), " header in ", _jsx(_components.strong, {
                children: "API Token"
              }), ":"]
            }), _jsx(_components.pre, {
              "data-language": "text",
              "data-code": "Bearer <your-sim-token>",
              children: _jsx(_components.code, {
                children: "Bearer <your-sim-token>\n"
              })
            }), _jsx(_components.p, {
              children: "Classic OIDC apps need a separate provisioning integration; OIDC apps created in the newer Okta Integration Wizard can support SCIM. The guide separates evaluation templates from production integration requirements. Keep app-assignment groups separate from Group Push groups."
            }), _jsxs(_components.p, {
              children: ["Okta sends deactivation rather than SCIM user ", _jsx(_components.code, {
                children: "DELETE"
              }), ", so offboarding suspends access while retaining membership and the seat."]
            })]
          }), _jsxs(Tab, {
            value: "Microsoft Entra ID",
            children: [_jsxs(_components.p, {
              children: ["Follow ", _jsx(_components.a, {
                href: "/platform/enterprise/scim/entra",
                children: "Microsoft Entra provisioning"
              }), " to create a non-gallery application, configure ", _jsx(_components.strong, {
                children: "Bearer authentication"
              }), ", and test assigned users before starting the automatic job."]
            }), _jsxs(_components.p, {
              children: ["Use the Sim Base URL as ", _jsx(_components.strong, {
                children: "Tenant URL"
              }), ". Enter the token alone in ", _jsx(_components.strong, {
                children: "Secret token"
              }), ", without ", _jsx(_components.code, {
                children: "Bearer "
              }), ". User provisioning is available with Entra ID Free; group provisioning requires P1 or higher."]
            }), _jsxs(_components.p, {
              children: ["Entra's incremental cycles normally run about every 40 minutes. Unassignment and soft deletion deactivate a Sim member; permanent deletion can send SCIM ", _jsx(_components.code, {
                children: "DELETE"
              }), " while the provisioning job still manages the account. See the guide for the 30-day directory deletion window, early purge, and on-demand limits."]
            })]
          }), _jsxs(Tab, {
            value: "OneLogin",
            children: [_jsxs(_components.p, {
              children: ["Add ", _jsx(_components.strong, {
                children: "SCIM Provisioner with SAML (SCIM v2 Core)"
              }), ". Use version 2.0; Sim does not support SCIM 1.1."]
            }), _jsxs(_components.table, {
              children: [_jsx(_components.thead, {
                children: _jsxs(_components.tr, {
                  children: [_jsx(_components.th, {
                    children: "Field"
                  }), _jsx(_components.th, {
                    children: "Value"
                  })]
                })
              }), _jsxs(_components.tbody, {
                children: [_jsxs(_components.tr, {
                  children: [_jsx(_components.td, {
                    children: _jsx(_components.strong, {
                      children: "SCIM Base URL"
                    })
                  }), _jsx(_components.td, {
                    children: _jsx(_components.code, {
                      children: "https://<your-sim-domain>/api/scim/v2"
                    })
                  })]
                }), _jsxs(_components.tr, {
                  children: [_jsx(_components.td, {
                    children: _jsx(_components.strong, {
                      children: "SCIM Bearer Token"
                    })
                  }), _jsx(_components.td, {
                    children: "Your Sim token"
                  })]
                })]
              })]
            }), _jsxs(_components.p, {
              children: ["In ", _jsx(_components.strong, {
                children: "Parameters"
              }), ", map ", _jsx(_components.code, {
                children: "scimusername"
              }), " to the account's email. Confirm that ", _jsx(_components.strong, {
                children: "SCIM JSON Template"
              }), " uses ", _jsx(_components.code, {
                children: "urn:ietf:params:scim:schemas:core:2.0:User"
              }), " and sends the email as ", _jsx(_components.code, {
                children: "userName"
              }), " or in ", _jsx(_components.code, {
                children: "emails"
              }), ". Save, enable the API connection, then enable provisioning. See ", _jsx(_components.a, {
                href: "https://onelogin.service-now.com/kb?id=kb_article_view&sysparm_article=KB0013904",
                children: "OneLogin custom connectors"
              }), "."]
            }), _jsxs(_components.p, {
              children: ["Choose the deletion behavior: ", _jsx(_components.strong, {
                children: "Suspend"
              }), " suspends the Sim account; ", _jsx(_components.strong, {
                children: "Delete"
              }), " removes organization membership. If administrative approval is enabled, approve pending actions before expecting synchronization. See ", _jsx(_components.a, {
                href: "https://developers.onelogin.com/docs/scim/test-your-scim/",
                children: "OneLogin provisioning tests"
              }), "."]
            })]
          }), _jsxs(Tab, {
            value: "JumpCloud",
            children: [_jsxs(_components.p, {
              children: ["Open the application's ", _jsx(_components.strong, {
                children: "Provisioning"
              }), " tab and configure ", _jsx(_components.strong, {
                children: "Custom SCIM"
              }), ". Use an existing application, a custom SAML application, or a URL Bookmark for provisioning without SAML."]
            }), _jsxs(_components.table, {
              children: [_jsx(_components.thead, {
                children: _jsxs(_components.tr, {
                  children: [_jsx(_components.th, {
                    children: "Field"
                  }), _jsx(_components.th, {
                    children: "Value"
                  })]
                })
              }), _jsxs(_components.tbody, {
                children: [_jsxs(_components.tr, {
                  children: [_jsx(_components.td, {
                    children: _jsx(_components.strong, {
                      children: "Base URL"
                    })
                  }), _jsx(_components.td, {
                    children: _jsx(_components.code, {
                      children: "https://<your-sim-domain>/api/scim/v2"
                    })
                  })]
                }), _jsxs(_components.tr, {
                  children: [_jsxs(_components.td, {
                    children: [_jsx(_components.strong, {
                      children: "Token"
                    }), " or ", _jsx(_components.strong, {
                      children: "Token Key"
                    })]
                  }), _jsx(_components.td, {
                    children: "Your Sim token"
                  })]
                }), _jsxs(_components.tr, {
                  children: [_jsx(_components.td, {
                    children: _jsx(_components.strong, {
                      children: "Test User Email"
                    })
                  }), _jsx(_components.td, {
                    children: "An unused address in a domain verified by your Sim organization"
                  })]
                })]
              })]
            }), _jsxs(_components.p, {
              children: ["Select ", _jsx(_components.strong, {
                children: "Test Connection"
              }), ", enable group management if you will map groups, then select ", _jsx(_components.strong, {
                children: "Activate"
              }), ". Activation creates and deletes a test account and, with group management enabled, a test group. The test email must not already exist in Sim. See ", _jsx(_components.a, {
                href: "https://jumpcloud.com/support/provision-and-manage-users-and-groups-in-apps-using-custom-scim-identity-management-integration",
                children: "JumpCloud custom SCIM"
              }), "."]
            })]
          })]
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "map-directory-groups",
          children: "Map directory groups"
        }), _jsxs(_components.p, {
          children: ["Under ", _jsx(_components.strong, {
            children: "Provisioning → Group mappings"
          }), ", map each synced group to one or more targets:"]
        }), _jsxs(_components.ul, {
          children: ["\n", _jsxs(_components.li, {
            children: ["A ", _jsx(_components.strong, {
              children: "Permission group"
            }), ", which governs models, integrations, and capabilities in its selected workspaces. Create and configure it in Sim first; this mapping does not grant workspace access."]
          }), "\n", _jsxs(_components.li, {
            children: ["A ", _jsx(_components.strong, {
              children: "Workspace"
            }), ", with ", _jsx(_components.strong, {
              children: "Read"
            }), ", ", _jsx(_components.strong, {
              children: "Write"
            }), ", or ", _jsx(_components.strong, {
              children: "Admin"
            }), " access."]
          }), "\n", _jsxs(_components.li, {
            children: ["The ", _jsx(_components.strong, {
              children: "Organization admin"
            }), " role."]
          }), "\n"]
        }), _jsx(_components.p, {
          children: "When multiple groups grant the same workspace at different levels, the strongest grant wins. The organization's default permission group cannot be a mapping target."
        }), _jsx(Callout, {
          type: "warn",
          children: _jsx(_components.p, {
            children: "Mapping a permission group permanently switches it to explicit membership: it applies only to its members, and an empty mapped group applies to nobody. A group that previously applied to everyone in its workspaces stops doing so when mapped. Use permission groups created for directory membership rather than existing organization-wide groups."
          })
        }), _jsxs(_components.p, {
          children: ["Under ", _jsx(_components.strong, {
            children: "Provisioning rules → Manage rules"
          }), ", ", _jsx(_components.strong, {
            children: "Match permission groups by name"
          }), " maps new or renamed directory groups to existing non-default permission groups with an exact, case-sensitive name match. Sim does not create permission groups. These mappings are labeled ", _jsx(_components.strong, {
            children: "Automatic"
          }), ". A rename updates automatic mappings and preserves manually added ones."]
        }), _jsxs(_components.p, {
          children: ["For groups already synced before enabling name matching, select ", _jsx(_components.strong, {
            children: "Reconcile now"
          }), " or wait for scheduled reconciliation."]
        }), _jsxs(_components.p, {
          children: ["Turning off name matching stops future automatic matching; it does not remove existing mappings. Before removing a mapping whose target still has the same name, turn off ", _jsx(_components.strong, {
            children: "Match permission groups by name"
          }), " or change the names so they no longer match. Otherwise a later group push or reconciliation can recreate it. A manually added mapping keeps its target when the directory group is renamed."]
        }), _jsxs(_components.p, {
          children: ["A person can belong to only one explicit permission group for a given workspace. A conflicting policy assignment can be skipped even when the directory group itself synchronizes successfully. ", _jsx(_components.strong, {
            children: "Group mappings"
          }), " shows how many directory members are not assigned to each mapped policy. Open ", _jsx(_components.strong, {
            children: "Permission groups"
          }), ", resolve the overlapping membership or workspace scope, then select ", _jsx(_components.strong, {
            children: "Reconcile now"
          }), ". Confirm the warning clears and the person's effective restrictions are correct."]
        }), _jsx(Image, {
          src: __docsImage0,
          alt: "Directory group mappings with an automatic permission-group match, workspace access, and a warning for an unassigned policy membership",
          width: 769,
          height: 314,
          variant: "detail"
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "how-access-is-withdrawn",
      children: "How access is withdrawn"
    }), "\n", _jsx(_components.p, {
      children: "Sim tracks grants made through directory mappings. Removing a member from a group or removing its mapping withdraws the tracked access."
    }), "\n", _jsx(_components.p, {
      children: "Other directory mappings and independent access can still keep the person in a workspace. Removing a permission-group membership changes their governing policy; it does not remove workspace access. Sim then uses another applicable workspace policy, the organization default, or no permission-group restrictions if neither exists. An empty mapped group applies to nobody and never turns into an all-members policy. Verify both workspace access and the fallback policy when testing a removal."
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Lock managed membership"
      }), " is enabled by default on a new connection. It makes the directory authoritative for provisioned members: Sim refuses manual invitations, workspace grants, workspace role changes, and organization role changes for them. Manual access already held when a mapping begins covering it becomes directory-managed and is withdrawn with that mapping. Administrators can still remove access in an emergency."]
    }), "\n", _jsxs(_components.p, {
      children: ["The lock does not prevent editing permission-group membership directly in Sim. A manual removal can be restored by reconciliation, and a manual addition to an overlapping policy can block a directory assignment. Manage mapped policy membership through the directory and check ", _jsx(_components.strong, {
        children: "Group mappings"
      }), " for unassigned members after resolving conflicts."]
    }), "\n", _jsxs(_components.p, {
      children: ["With locking off, prior manual workspace access is preserved. If a member had manual Read access and a directory mapping raises it to Admin, removing the mapping restores Read. A role manually raised above the directory's level also remains. ", _jsx(_components.a, {
        href: "#deployment-and-upgrades",
        children: "Older grants have a baseline limitation"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "You can manually invite people the directory does not manage. For managed members with locking on, grant access through directory groups."
    }), "\n", _jsx(_components.h2, {
      id: "provisioning-and-sso-together",
      children: "Provisioning and SSO together"
    }), "\n", _jsx(_components.p, {
      children: "An active provisioned member can authenticate through SSO configured for the same verified domain. Both systems resolve to the same account."
    }), "\n", _jsxs(_components.p, {
      children: ["To prevent SSO from adding new organization members, enable ", _jsx(_components.strong, {
        children: "Provisioning rules → Manage rules → Disable just-in-time provisioning"
      }), ". While the SCIM connection is active and entitled, this overrides ", _jsx(_components.strong, {
        children: "Sign-in → First sign-in → Automatic"
      }), ". Existing members can still sign in, including members added by invitation; they do not all have to be SCIM-provisioned."]
    }), "\n", _jsx(_components.h2, {
      id: "inspect-activity-and-reconcile-access",
      children: "Inspect activity and reconcile access"
    }), "\n", _jsxs(_components.p, {
      children: ["Connection switches, rules, tokens, and mappings save immediately. ", _jsx(_components.strong, {
        children: "Provisioning"
      }), " has no page-level Save button."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Provisioning → Activity"
      }), " shows recent authenticated requests, their status, and failure details. A wrong, expired, or revoked token cannot be associated with a connection, so its authentication error appears only in the provider's logs."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Reconcile now"
      }), " reapplies stored group memberships, mappings, and changed connection rules. It does not fetch changes from Okta or Entra. If a directory change has not reached Sim, inspect the provider's provisioning job and retry or repush there first."]
    }), "\n", _jsxs(_components.p, {
      children: ["For scheduled reconciliation, call ", _jsx(_components.code, {
        children: "GET /api/cron/scim-reconcile"
      }), " with the configured ", _jsx(_components.code, {
        children: "CRON_SECRET"
      }), ". Helm and production Docker Compose include an hourly schedule when their cron service is configured and running. This endpoint runs directly; it does not require Trigger.dev. See ", _jsx(_components.a, {
        href: "/platform/enterprise/self-hosted#schedule-the-background-jobs",
        children: "Background schedules"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "disable-provisioning",
      children: "Disable provisioning"
    }), "\n", _jsx(_components.p, {
      children: "Turning the connection off stops synchronization; it does not reverse suspension or prior access changes. Deactivated members stay deactivated. To restore an account without the directory, remove it from the organization and invite it again."
    }), "\n", _jsxs(_components.p, {
      children: ["While the connection is disabled, ", _jsx(_components.strong, {
        children: "Lock managed membership"
      }), " and ", _jsx(_components.strong, {
        children: "Disable just-in-time provisioning"
      }), " no longer apply. Manual membership changes and the SSO provider's first-sign-in setting govern those operations again. Review them before disabling the connection; disabling synchronization is not an offboarding action."]
    }), "\n", _jsx(_components.h2, {
      id: "deployment-and-upgrades",
      children: "Deployment and upgrades"
    }), "\n", _jsx(_components.p, {
      children: "Apply database migrations before the new application code. The SCIM tables and suspension fields are additive, allowing older code to run against the expanded schema during rollout."
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Keep ", _jsx(_components.code, {
          children: "SCIM_ENABLED=false"
        }), " and ", _jsx(_components.code, {
          children: "NEXT_PUBLIC_SCIM_ENABLED=false"
        }), " until all older application instances and workers are drained. Older code does not enforce SCIM suspension or explicit permission-group membership. These explicit flags also override the hosted default."]
      })
    }), "\n", _jsx(_components.p, {
      children: "After SCIM has suspended accounts or established managed access, rolling back to code that predates SCIM is unsafe: it cannot enforce those restrictions. Disabling synchronization does not undo suspension or restore earlier membership semantics."
    }), "\n", _jsxs(_components.p, {
      children: ["Migration ", _jsx(_components.code, {
        children: "0325_scim_manual_workspace_baseline"
      }), " tracks prior manual workspace access, but cannot reconstruct levels overwritten by older SCIM code. Review existing directory-owned grants before withdrawing mappings with locking off. Restore prior manual access explicitly where needed."]
    }), "\n", _jsx(_components.h2, {
      id: "protocol-reference",
      children: "Protocol reference"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Item"
          }), _jsx(_components.th, {
            children: "Contract"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Base URL"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "https://<your-sim-domain>/api/scim/v2"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Authentication"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "Authorization: Bearer <token>"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Resources"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "/Users"
            }), ", ", _jsx(_components.code, {
              children: "/Groups"
            }), ", ", _jsx(_components.code, {
              children: "/ServiceProviderConfig"
            }), ", ", _jsx(_components.code, {
              children: "/ResourceTypes"
            }), ", ", _jsx(_components.code, {
              children: "/Schemas"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Filters"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "eq"
            }), " only, up to 10 terms joined by ", _jsx(_components.code, {
              children: "and"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "User filter fields"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "id"
            }), ", ", _jsx(_components.code, {
              children: "userName"
            }), ", ", _jsx(_components.code, {
              children: "externalId"
            }), ", ", _jsx(_components.code, {
              children: "emails.value"
            }), ", ", _jsx(_components.code, {
              children: "emails[type eq \"work\"].value"
            }), ", ", _jsx(_components.code, {
              children: "active"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Group filter fields"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "id"
            }), ", ", _jsx(_components.code, {
              children: "displayName"
            }), ", ", _jsx(_components.code, {
              children: "externalId"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Request rate"
          }), _jsx(_components.td, {
            children: "Sustained 1,500 requests per minute per connection; burst capacity 3,000"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Request body"
          }), _jsx(_components.td, {
            children: "Maximum 1,000,000 bytes (1 MB)"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Group membership"
          }), _jsx(_components.td, {
            children: "Maximum 5,000 members per group"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "List page"
          }), _jsx(_components.td, {
            children: "Maximum 100 resources per request"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Sim stores and returns ", _jsx(_components.code, {
        children: "userName"
      }), " in lowercase. Group display names are unique within a connection, ignoring case. Unmodeled top-level attributes and custom schema extensions are retained; a ", _jsx(_components.code, {
        children: "PUT"
      }), " preserves those it omits. Passwords are neither stored nor returned. Sim controls ", _jsx(_components.code, {
        children: "id"
      }), ", ", _jsx(_components.code, {
        children: "meta"
      }), ", and group membership."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/sso",
          children: "Single sign-on"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/verified-domains",
          children: "Verified domains"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/scim/okta",
          children: "Okta provisioning"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/scim/entra",
          children: "Microsoft Entra provisioning"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/access-control",
          children: "Permission groups"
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
