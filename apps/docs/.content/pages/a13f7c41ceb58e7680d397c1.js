import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import __docsImage0 from "@/public/static/enterprise/entra/connection.png";
import __docsImage1 from "@/public/static/enterprise/entra/scope.png";
import __docsImage2 from "@/public/static/enterprise/entra/provision-user.png";
import {Callout} from '@/components/ui/callout';
import {Step, Steps} from '@/components/ui/steps';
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
      children: ["Use a non-gallery enterprise application in Microsoft Entra ID to create, update, and deactivate Sim organization members. Configure ", _jsx(_components.a, {
        href: "/platform/enterprise/sso",
        children: "single sign-on"
      }), " separately for authentication."]
    }), "\n", _jsx(_components.h2, {
      id: "before-you-start",
      children: "Before you start"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "On Sim Cloud, use an Enterprise organization. Use an organization owner or admin account to configure provisioning."
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/platform/enterprise/verified-domains",
          children: "Verify each provisioned email domain"
        }), "."]
      }), "\n", _jsx(_components.li, {
        children: "Use an Entra administrator who can create enterprise applications and manage provisioning."
      }), "\n", _jsxs(_components.li, {
        children: ["Make Sim reachable by Entra over HTTPS. Self-hosted deployments must meet the ", _jsx(_components.a, {
          href: "/platform/enterprise/scim#deployment-and-upgrades",
          children: "SCIM rollout requirements"
        }), "."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Automated user provisioning is available with Entra ID Free. Group provisioning and group-based application assignment require P1 or higher. See ", _jsx(_components.a, {
        href: "https://learn.microsoft.com/en-us/entra/fundamentals/licensing",
        children: "Microsoft licensing"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "Start with dedicated test accounts. Provisioned members use a seat and receive workspace access through mappings or existing grants."
    }), "\n", _jsxs(_components.p, {
      children: ["An existing SAML or OIDC sign-in setup can remain in place. Use the same account email for authentication and provisioning, and review app assignments if they use separate enterprise applications. See ", _jsx(_components.a, {
        href: "/platform/enterprise/scim#plan-membership-and-access",
        children: "Plan membership and access"
      }), " for the distinction between sign-in, organization membership, workspace access, and permission policy."]
    }), "\n", _jsx(_components.h2, {
      id: "connect-entra-to-sim",
      children: "Connect Entra to Sim"
    }), "\n", _jsxs(Steps, {
      children: [_jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "enable-provisioning-in-sim",
          children: "Enable provisioning in Sim"
        }), _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.strong, {
            children: "Settings → Organization → Single sign-on → Provisioning"
          }), " and enable ", _jsx(_components.strong, {
            children: "Enable directory provisioning"
          }), ". Copy ", _jsx(_components.strong, {
            children: "Connection → Base URL"
          }), ". Under ", _jsx(_components.strong, {
            children: "Tokens"
          }), ", choose an expiry and select ", _jsx(_components.strong, {
            children: "Issue token"
          }), ". Copy the token before closing its dialog; Sim shows it once."]
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "create-the-enterprise-application",
          children: "Create the enterprise application"
        }), _jsxs(_components.p, {
          children: ["In Entra, open ", _jsx(_components.strong, {
            children: "Enterprise applications → New application → Create your own application"
          }), ". Name the app, for example ", _jsx(_components.strong, {
            children: "Sim provisioning"
          }), ", choose ", _jsx(_components.strong, {
            children: "Integrate any other application you don't find in the gallery (Non-gallery)"
          }), ", and select ", _jsx(_components.strong, {
            children: "Create"
          }), "."]
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "configure-the-connection",
          children: "Configure the connection"
        }), _jsxs(_components.p, {
          children: ["Open the app's ", _jsx(_components.strong, {
            children: "Provisioning"
          }), " page, select ", _jsx(_components.strong, {
            children: "New configuration"
          }), ", and choose ", _jsx(_components.strong, {
            children: "Bearer authentication"
          }), "."]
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
                  children: "Tenant URL"
                })
              }), _jsxs(_components.td, {
                children: ["Sim's HTTPS Base URL ending in ", _jsx(_components.code, {
                  children: "/api/scim/v2"
                })]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Secret token"
                })
              }), _jsxs(_components.td, {
                children: ["Your Sim token, without a ", _jsx(_components.code, {
                  children: "Bearer "
                }), " prefix"]
              })]
            })]
          })]
        }), _jsxs(_components.p, {
          children: ["Select ", _jsx(_components.strong, {
            children: "Test connection"
          }), ", then ", _jsx(_components.strong, {
            children: "Create"
          }), " after it succeeds. Entra adds the bearer prefix. A successful test confirms connectivity and authentication; a test assignment verifies provisioning."]
        }), _jsx(Image, {
          src: __docsImage0,
          alt: "Entra Bearer authentication fields with a redacted Tenant URL and masked Secret token",
          width: 808,
          height: 305,
          maxWidth: "xl",
          className: "mx-auto h-auto w-full"
        }), _jsx(Callout, {
          type: "info",
          children: _jsxs(_components.p, {
            children: ["In Entra's legacy provisioning experience, choose ", _jsx(_components.strong, {
              children: "Automatic"
            }), ", enter the same values under ", _jsx(_components.strong, {
              children: "Admin Credentials"
            }), ", test, and save. See ", _jsx(_components.a, {
              href: "https://learn.microsoft.com/en-us/entra/identity/app-provisioning/use-scim-to-provision-users-and-groups",
              children: "Microsoft SCIM configuration"
            }), "."]
          })
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "set-scope-and-attribute-mappings",
          children: "Set scope and attribute mappings"
        }), _jsxs(_components.p, {
          children: ["In the configuration's ", _jsx(_components.strong, {
            children: "Properties"
          }), ", keep ", _jsx(_components.strong, {
            children: "Scope"
          }), " set to ", _jsx(_components.strong, {
            children: "Sync only assigned users and groups"
          }), ". Review accidental deletion protection before broadening the rollout."]
        }), _jsxs(_components.p, {
          children: ["Under ", _jsx(_components.strong, {
            children: "Users and groups → Add user/group"
          }), ", choose a test account and select ", _jsx(_components.strong, {
            children: "Assign"
          }), ". On the Free plan, assign accounts individually."]
        }), _jsxs(_components.p, {
          children: ["Under ", _jsx(_components.strong, {
            children: "Attribute mapping"
          }), ", review the user mappings:"]
        }), _jsxs(_components.table, {
          children: [_jsx(_components.thead, {
            children: _jsxs(_components.tr, {
              children: [_jsx(_components.th, {
                children: "Entra attribute"
              }), _jsx(_components.th, {
                children: "SCIM attribute"
              })]
            })
          }), _jsxs(_components.tbody, {
            children: [_jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.code, {
                  children: "userPrincipalName"
                })
              }), _jsxs(_components.td, {
                children: [_jsx(_components.code, {
                  children: "userName"
                }), ", retained as the matching attribute"]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.code, {
                  children: "mail"
                })
              }), _jsx(_components.td, {
                children: "Work email"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.code, {
                  children: "displayName"
                })
              }), _jsx(_components.td, {
                children: _jsx(_components.code, {
                  children: "displayName"
                })
              })]
            })]
          })]
        }), _jsxs(_components.p, {
          children: ["Use an email in a verified Sim domain. If the UPN differs from the account email, adjust mappings before provisioning. When ", _jsx(_components.strong, {
            children: "Mail"
          }), " is empty, Entra omits the work email and Sim uses ", _jsx(_components.code, {
            children: "userName"
          }), " as the account email; that UPN must be a valid email address in a verified domain."]
        }), _jsx(Image, {
          src: __docsImage1,
          alt: "Entra Properties showing assigned-only provisioning scope, accidental deletion protection, and Skip out of scope deletions disabled",
          width: 810,
          height: 250,
          maxWidth: "xl",
          className: "mx-auto h-auto w-full"
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "verify-the-user-lifecycle",
      children: "Verify the user lifecycle"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Provision on demand"
        }), ", search for the assigned test account, and select ", _jsx(_components.strong, {
          children: "Provision"
        }), ". Inspect the import, scope, matching, and action results."]
      }), "\n", _jsxs(_components.li, {
        children: ["In Sim, confirm the member under ", _jsx(_components.strong, {
          children: "Organization → Members"
        }), " and successful requests under ", _jsx(_components.strong, {
          children: "Single sign-on → Provisioning → Activity"
        }), "."]
      }), "\n", _jsx(_components.li, {
        children: "Change its display name in Entra and provision again. Confirm the new name in Sim. An unchanged repeat should report that source and target already match."
      }), "\n", _jsx(_components.li, {
        children: "Remove the app assignment, then provision that account on demand again. Confirm Sim deactivates the member."
      }), "\n", _jsx(_components.li, {
        children: "Reassign and provision it to verify reactivation of the same account. Assignment changes can take a few minutes to reach provisioning."
      }), "\n"]
    }), "\n", _jsx(Image, {
      src: __docsImage2,
      alt: "Successful Entra on-demand import, scope, matching, and action checks with account details redacted",
      width: 812,
      height: 626,
      maxWidth: "xl",
      className: "mx-auto h-auto w-full"
    }), "\n", _jsx(_components.h3, {
      id: "deactivation-and-directory-deletion",
      children: "Deactivation and directory deletion"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Entra change"
          }), _jsx(_components.th, {
            children: "Provisioning behavior"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "App unassignment"
          }), _jsx(_components.td, {
            children: "Deactivates the Sim member. Entra then stops managing the account and does not send a later directory deletion."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Soft deletion while still managed"
          }), _jsx(_components.td, {
            children: "Deactivates the Sim member."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Permanent deletion while still managed"
          }), _jsxs(_components.td, {
            children: ["Sends SCIM ", _jsx(_components.code, {
              children: "DELETE"
            }), ", which removes organization membership. Entra normally permanently deletes accounts 30 days after soft deletion; an administrator can purge earlier."]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Sim deactivation suspends access while retaining membership, ownership, and the seat. See ", _jsx(_components.a, {
        href: "https://learn.microsoft.com/en-us/entra/identity/app-provisioning/how-provisioning-works#deprovisioning",
        children: "Microsoft's deprovisioning lifecycle"
      }), " and ", _jsx(_components.a, {
        href: "/platform/enterprise/scim#what-it-does",
        children: "Sim's lifecycle behavior"
      }), "."]
    }), "\n", _jsx(Callout, {
      type: "info",
      children: _jsxs(_components.p, {
        children: ["Disabled or deleted Entra accounts do not appear in on-demand search. Start automatic provisioning and finish the initial cycle before testing those changes through a scheduled cycle. See ", _jsx(_components.a, {
          href: "https://learn.microsoft.com/en-us/entra/identity/app-provisioning/provision-on-demand",
          children: "Microsoft on-demand limitations"
        }), "."]
      })
    }), "\n", _jsx(_components.h2, {
      id: "provision-groups-and-verify-access",
      children: "Provision groups and verify access"
    }), "\n", _jsxs(_components.p, {
      children: ["With P1 or higher, create a security group with ", _jsx(_components.strong, {
        children: "Assigned"
      }), " membership and add test accounts as direct members. Assign it under ", _jsx(_components.strong, {
        children: "Users and groups"
      }), ". Review ", _jsx(_components.strong, {
        children: "Attribute mapping"
      }), " and keep group provisioning enabled. Create the target workspace and a dedicated permission group in Sim, configuring that policy's restrictions and workspace scope before mapping it."]
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Run ", _jsx(_components.strong, {
          children: "Provision on demand"
        }), " for one group and select up to five test members, or wait for a scheduled cycle. Nested membership is unsupported; see ", _jsx(_components.a, {
          href: "https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/assign-user-or-group-access-portal",
          children: "Microsoft group assignment"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Once the group appears under ", _jsx(_components.strong, {
          children: "Single sign-on → Provisioning → Group mappings"
        }), " in Sim, add a ", _jsx(_components.strong, {
          children: "Workspace"
        }), " mapping and a ", _jsx(_components.strong, {
          children: "Permission group"
        }), " mapping to the policy created above. Confirm both workspace access and policy restrictions. A permission-group mapping alone does not grant workspace access; an organization-admin mapping is a separate privilege."]
      }), "\n", _jsxs(_components.li, {
        children: ["For automatic policy matching, enable ", _jsx(_components.strong, {
          children: "Provisioning rules → Manage rules → Match permission groups by name"
        }), ". Names must match an existing non-default Sim permission group exactly, including case. Select ", _jsx(_components.strong, {
          children: "Reconcile now"
        }), " for groups already synced. Sim does not create the permission group."]
      }), "\n", _jsxs(_components.li, {
        children: ["Remove a test member from the group while retaining a separate direct app assignment. After synchronization, confirm the directory workspace grant is withdrawn while the account remains active. Check the ", _jsx(_components.a, {
          href: "/platform/enterprise/scim#how-access-is-withdrawn",
          children: "fallback policy"
        }), " on any workspace the person can still access."]
      }), "\n", _jsx(_components.li, {
        children: "Add the member back and verify access and restrictions return."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Read ", _jsx(_components.a, {
        href: "/platform/enterprise/scim#how-access-is-withdrawn",
        children: "How access is withdrawn"
      }), " before mapping groups that overlap manual access."]
    }), "\n", _jsx(_components.h2, {
      id: "start-automatic-provisioning",
      children: "Start automatic provisioning"
    }), "\n", _jsxs(_components.p, {
      children: ["After testing, return to the provisioning ", _jsx(_components.strong, {
        children: "Overview"
      }), " and select ", _jsx(_components.strong, {
        children: "Start provisioning"
      }), ". Wait for the initial cycle and inspect ", _jsx(_components.strong, {
        children: "Provisioning logs"
      }), " for failures. Subsequent cycles normally run about every 40 minutes; changes are not immediate. See ", _jsx(_components.a, {
        href: "https://learn.microsoft.com/en-us/entra/identity/app-provisioning/how-provisioning-works",
        children: "Microsoft's provisioning lifecycle"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "Keep the scope limited to assigned accounts and groups. Use on-demand provisioning for small tests, and regular cycles for directory disablement or deletion."
    }), "\n", _jsxs(_components.p, {
      children: ["Leave the job running during a scheduled lifecycle test. ", _jsx(_components.strong, {
        children: "Restart provisioning"
      }), " clears its change watermark and starts another initial cycle; changing mappings or scoping filters also resets it. Wait for the incremental cycle and inspect the account's log before changing more settings."]
    }), "\n", _jsx(_components.h2, {
      id: "rotate-a-token",
      children: "Rotate a token"
    }), "\n", _jsxs(_components.p, {
      children: ["Issue a replacement token in Sim while the current one remains active. In Entra's provisioning configuration, open ", _jsx(_components.strong, {
        children: "Connectivity"
      }), ", replace ", _jsx(_components.strong, {
        children: "Secret token"
      }), ", select ", _jsx(_components.strong, {
        children: "Test connection"
      }), ", and save. Confirm a successful provisioning request before revoking the old token. Sim allows two active tokens for overlapping rotation."]
    }), "\n", _jsx(_components.h2, {
      id: "troubleshooting",
      children: "Troubleshooting"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Symptom"
          }), _jsx(_components.th, {
            children: "Check"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Connection test fails"
          }), _jsx(_components.td, {
            children: "Enter the token alone. Check the full HTTPS Tenant URL, token expiry, and Sim provisioning switch."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Account is out of scope"
          }), _jsx(_components.td, {
            children: "Check app assignment, provisioning scope, and scoping filters. Allow time for assignment propagation."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "User creation fails"
          }), _jsx(_components.td, {
            children: "Verify the domain, available seats, and whether the account belongs to another Sim organization. Check mapped UPN and work email."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: ["Repeat provisioning is ", _jsx(_components.strong, {
              children: "Skipped"
            })]
          }), _jsxs(_components.td, {
            children: ["Inspect its reason. ", _jsx(_components.strong, {
              children: "RedundantExport"
            }), " means source and target already match."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Disablement or deletion has not reached Sim"
          }), _jsxs(_components.td, {
            children: ["Inspect the scheduled log, ", _jsx(_components.code, {
              children: "IsSoftDeleted"
            }), " mapping to ", _jsx(_components.code, {
              children: "active"
            }), ", enabled ", _jsx(_components.strong, {
              children: "Update"
            }), " actions, and accidental deletion protection. Confirm ", _jsx(_components.strong, {
              children: "Skip out of scope deletions"
            }), " is disabled. A connection test does not verify lifecycle changes."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Group assignment is unavailable"
          }), _jsx(_components.td, {
            children: "Check licensing. Free supports individual assignment; group assignment and provisioning require an upgrade."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Member has no workspace access"
          }), _jsx(_components.td, {
            children: "Provision the directory group and add a Sim workspace mapping. User provisioning adds organization membership."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Member has access but the expected policy does not apply"
          }), _jsxs(_components.td, {
            children: ["Check ", _jsx(_components.strong, {
              children: "Group mappings"
            }), " for unassigned members. Resolve overlapping membership or workspace scope under ", _jsx(_components.strong, {
              children: "Permission groups"
            }), ", then select ", _jsx(_components.strong, {
              children: "Reconcile now"
            }), ". For name matching, also check the exact group name."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "A removed mapping returns"
          }), _jsxs(_components.td, {
            children: ["Turn off name matching or use different names before removing a same-name mapping. See ", _jsx(_components.a, {
              href: "/platform/enterprise/scim#map-directory-groups",
              children: "mapping behavior"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "A disabled member still uses a seat"
          }), _jsx(_components.td, {
            children: "Deactivation suspends access; organization removal is separate."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Use Entra's ", _jsx(_components.strong, {
        children: "Provisioning logs"
      }), " and Sim's ", _jsx(_components.strong, {
        children: "Provisioning → Activity"
      }), ". Invalid or revoked tokens appear only in Entra because Sim cannot associate them with a connection."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/scim",
          children: "Directory provisioning"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/sso",
          children: "Single sign-on"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/verified-domains",
          children: "Verified domains"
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
