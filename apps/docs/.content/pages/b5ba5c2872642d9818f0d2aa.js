import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import __docsImage0 from "@/public/static/enterprise/okta/api-integration.png";
import __docsImage1 from "@/public/static/enterprise/okta/provisioning-actions.png";
import __docsImage2 from "@/public/static/enterprise/okta/group-push.png";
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
      children: ["Connect an Okta SCIM 2.0 integration to create, update, and deactivate Sim organization members. Configure ", _jsx(_components.a, {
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
        children: "Use an Okta administrator with access to application provisioning."
      }), "\n", _jsxs(_components.li, {
        children: ["Make the Sim deployment reachable by Okta over HTTPS. Self-hosted deployments must meet the ", _jsx(_components.a, {
          href: "/platform/enterprise/scim#deployment-and-upgrades",
          children: "SCIM rollout requirements"
        }), "."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Start with a test account and a dedicated group. Provisioned members use a seat and receive workspace access through mappings or existing grants."
    }), "\n", _jsxs(_components.p, {
      children: ["Keep an existing SAML or OIDC sign-in integration when adding provisioning. If provisioning uses a separate Okta app, assign the intended users to both apps and map the same account email. App assignment, pushed group membership, workspace access, and permission policy are separate controls; see ", _jsx(_components.a, {
        href: "/platform/enterprise/scim#plan-membership-and-access",
        children: "Plan membership and access"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "choose-an-integration",
      children: "Choose an integration"
    }), "\n", _jsx(_components.p, {
      children: "SCIM support depends on how the Okta app was created:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Integration"
          }), _jsx(_components.th, {
            children: "SCIM setup"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: ["OIDC app created with the newer ", _jsx(_components.strong, {
              children: "Okta Integration Wizard"
            })]
          }), _jsx(_components.td, {
            children: "Can support SCIM; follow the instructions for that creation experience"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: ["OIDC app created with ", _jsx(_components.strong, {
              children: "Classic experience"
            })]
          }), _jsx(_components.td, {
            children: "Does not support adding SCIM; use a separate provisioning integration"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: ["Custom SAML or SWA app created with ", _jsx(_components.strong, {
              children: "Classic experience"
            })]
          }), _jsxs(_components.td, {
            children: ["Enable SCIM under ", _jsx(_components.strong, {
              children: "General → App Settings → Provisioning"
            }), ", then configure its SCIM fields"]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["See ", _jsx(_components.a, {
        href: "https://help.okta.com/en-us/Content/Topics/apps/apps_app_integration_wizard_scim.htm",
        children: "Okta's custom-app SCIM instructions"
      }), ". If the provisioning option is missing, confirm that the feature is enabled for your Okta organization."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: [_jsx(_components.a, {
          href: "https://support.okta.com/help/s/article/What-are-SCIM-20-Test-Apps?language=en_US",
          children: "Okta limits SCIM Test Apps to development and testing"
        }), ". Use a supported custom app for production; the Header Auth Test App walkthrough and screenshots below are for evaluation. This guide does not establish a published or certified Sim OIN integration."]
      })
    }), "\n", _jsx(_components.h3, {
      id: "connect-a-supported-custom-app",
      children: "Connect a supported custom app"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["In Sim, open ", _jsx(_components.strong, {
          children: "Settings → Organization → Single sign-on → Provisioning"
        }), " and enable ", _jsx(_components.strong, {
          children: "Enable directory provisioning"
        }), ". Copy ", _jsx(_components.strong, {
          children: "Connection → Base URL"
        }), ", choose a token expiry under ", _jsx(_components.strong, {
          children: "Tokens"
        }), ", and select ", _jsx(_components.strong, {
          children: "Issue token"
        }), ". Copy it before closing the dialog; it is shown once."]
      }), "\n", _jsxs(_components.li, {
        children: ["In the supported Okta app, enable SCIM. For a Classic SAML or SWA app, open ", _jsx(_components.strong, {
          children: "General → App Settings → Edit"
        }), ", set ", _jsx(_components.strong, {
          children: "Provisioning"
        }), " to ", _jsx(_components.strong, {
          children: "SCIM"
        }), ", and save."]
      }), "\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Provisioning → Integration"
        }), " and configure ", _jsx(_components.strong, {
          children: "SCIM connector base URL"
        }), " with Sim's Base URL. Set ", _jsx(_components.strong, {
          children: "Unique identifier field for users"
        }), " to ", _jsx(_components.code, {
          children: "userName"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Enable the supported push actions needed for your deployment: ", _jsx(_components.strong, {
          children: "Push New Users"
        }), ", ", _jsx(_components.strong, {
          children: "Push Profile Updates"
        }), ", and ", _jsx(_components.strong, {
          children: "Push Groups"
        }), " for group-based access."]
      }), "\n", _jsxs(_components.li, {
        children: ["Select ", _jsx(_components.strong, {
          children: "HTTP Header"
        }), " authentication. In the Classic custom app's ", _jsx(_components.strong, {
          children: "Authorization"
        }), " field, enter ", _jsx(_components.code, {
          children: "Bearer <your-sim-token>"
        }), ". This is a Sim-issued token, not an Okta API token. Other creation experiences may label the credential field differently."]
      }), "\n", _jsxs(_components.li, {
        children: ["Test and save the connection. Under ", _jsx(_components.strong, {
          children: "Provisioning → To App"
        }), ", enable user creation, attribute updates, and deactivation. Leave password synchronization disabled."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Use an application username and primary email in a domain verified by Sim. If Okta usernames differ from email addresses, review the attribute mappings before assigning members. Then complete the lifecycle and group checks below."
    }), "\n", _jsx(_components.h2, {
      id: "evaluate-with-the-header-auth-test-app",
      children: "Evaluate with the Header Auth Test App"
    }), "\n", _jsxs(_components.p, {
      children: ["These steps use Okta's ", _jsx(_components.a, {
        href: "https://developer.okta.com/docs/guides/scim-provisioning-integration-connect/main/",
        children: "private SCIM template guide"
      }), ". The screenshots show the Test App configuration."]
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
          }), ". Copy the token before closing its dialog."]
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "add-the-evaluation-app",
          children: "Add the evaluation app"
        }), _jsxs(_components.p, {
          children: ["In Okta, open ", _jsx(_components.strong, {
            children: "Applications and Resources → Applications → Browse App Catalog"
          }), ". Search for ", _jsx(_components.strong, {
            children: "SCIM 2.0 Test App (Header Auth)"
          }), ", select ", _jsx(_components.strong, {
            children: "Add Integration"
          }), ", and name it, for example ", _jsx(_components.strong, {
            children: "Sim provisioning evaluation"
          }), "."]
        }), _jsxs(_components.p, {
          children: ["For a provisioning-only app, hide its icon from members and turn off automatic sign-in from the landing page. Under ", _jsx(_components.strong, {
            children: "Sign-On Options"
          }), ", choose ", _jsx(_components.strong, {
            children: "Secure Web Authentication"
          }), ", use your Sim HTTPS login URL, and set ", _jsx(_components.strong, {
            children: "Application username format"
          }), " to ", _jsx(_components.strong, {
            children: "Email"
          }), ". Complete setup. These template options do not configure Sim SSO."]
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "configure-api-integration",
          children: "Configure API integration"
        }), _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.strong, {
            children: "Provisioning → Integration → Configure API Integration"
          }), " and select ", _jsx(_components.strong, {
            children: "Enable API integration"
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
                  children: "Base URL"
                })
              }), _jsxs(_components.td, {
                children: ["Sim's HTTPS URL ending in ", _jsx(_components.code, {
                  children: "/api/scim/v2"
                })]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "API Token"
                })
              }), _jsxs(_components.td, {
                children: [_jsx(_components.code, {
                  children: "Bearer <your-sim-token>"
                }), " — include the prefix and a space"]
              })]
            })]
          })]
        }), _jsxs(_components.p, {
          children: ["Select ", _jsx(_components.strong, {
            children: "Test API Credentials"
          }), ", then save. The Header Auth template sends ", _jsx(_components.strong, {
            children: "API Token"
          }), " as the complete ", _jsx(_components.code, {
            children: "Authorization"
          }), " header. Entering the token alone produces ", _jsx(_components.strong, {
            children: "A bearer token is required"
          }), "."]
        }), _jsx(Image, {
          src: __docsImage0,
          alt: "Header Auth Test App API integration showing a successful credential test, a redacted Base URL, and a masked token",
          width: 1001,
          height: 678,
          maxWidth: "xl",
          className: "mx-auto h-auto w-full"
        }), _jsx(_components.p, {
          children: "A successful credential test confirms connectivity and authentication. Assign a test account to verify provisioning itself."
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "enable-provisioning-actions",
          children: "Enable provisioning actions"
        }), _jsxs(_components.p, {
          children: ["Under ", _jsx(_components.strong, {
            children: "Provisioning → To App → Edit"
          }), ", enable ", _jsx(_components.strong, {
            children: "Create Users"
          }), ", ", _jsx(_components.strong, {
            children: "Update User Attributes"
          }), ", and ", _jsx(_components.strong, {
            children: "Deactivate Users"
          }), ", then save. Leave ", _jsx(_components.strong, {
            children: "Sync Password"
          }), " disabled; Sim does not synchronize passwords through SCIM."]
        }), _jsx(_components.p, {
          children: "Use a verified-domain email for both the application username and primary email. Review mappings if Okta usernames differ from email addresses."
        }), _jsx(Image, {
          src: __docsImage1,
          alt: "Header Auth Test App actions with user creation, attribute updates, and deactivation enabled, and password synchronization disabled",
          width: 1001,
          height: 832,
          maxWidth: "xl",
          className: "mx-auto h-auto w-full"
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "verify-the-user-lifecycle",
      children: "Verify the user lifecycle"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Assign a test account from ", _jsx(_components.strong, {
          children: "Assignments"
        }), ". Confirm it appears in Sim's organization and ", _jsx(_components.strong, {
          children: "Provisioning → Activity"
        }), " shows successful requests."]
      }), "\n", _jsxs(_components.li, {
        children: ["Update ", _jsx(_components.strong, {
          children: "Display name"
        }), " in Okta and confirm the change in Sim. Sim uses mapped ", _jsx(_components.code, {
          children: "displayName"
        }), ", falling back to the structured name when omitted."]
      }), "\n", _jsx(_components.li, {
        children: "If the account belongs to a pushed group, remove it from that group and confirm the downstream removal before unassigning the app."
      }), "\n", _jsx(_components.li, {
        children: "Unassign the account and confirm Sim marks it deactivated."
      }), "\n", _jsx(_components.li, {
        children: "Reassign it and confirm the existing member becomes active again."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Okta sends deactivation, not SCIM user ", _jsx(_components.code, {
        children: "DELETE"
      }), ". Sim suspends access while retaining organization membership, ownership, and the seat. Removing organization membership is a separate offboarding action. See ", _jsx(_components.a, {
        href: "/platform/enterprise/scim#what-it-does",
        children: "Sim deactivation behavior"
      }), " and ", _jsx(_components.a, {
        href: "https://help.okta.com/en-us/Content/Topics/users-groups-profiles/app-assignments-group-push.htm",
        children: "Okta's offboarding order"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "push-groups-and-verify-access",
      children: "Push groups and verify access"
    }), "\n", _jsx(_components.p, {
      children: "Use separate groups for app assignment and Group Push; Okta does not support using the same group for both. Assign accounts to the app first."
    }), "\n", _jsxs(_components.p, {
      children: ["For example, use ", _jsx(_components.code, {
        children: "Sim users"
      }), " to assign the app and ", _jsx(_components.code, {
        children: "Finance"
      }), " as the pushed group. Create a dedicated permission group in Sim with the restrictions and workspace scope Finance members need. A pushed directory group does not create that policy or its workspaces."]
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Under ", _jsx(_components.strong, {
          children: "Push Groups → Find groups by name"
        }), ", select the group."]
      }), "\n", _jsxs(_components.li, {
        children: ["Leave ", _jsx(_components.strong, {
          children: "Push group memberships immediately"
        }), " enabled. For a new downstream group, save with ", _jsx(_components.strong, {
          children: "Create Group"
        }), " selected."]
      }), "\n", _jsxs(_components.li, {
        children: ["In Sim, open ", _jsx(_components.strong, {
          children: "Single sign-on → Provisioning → Group mappings"
        }), ". Add a ", _jsx(_components.strong, {
          children: "Workspace"
        }), " mapping at the intended level and a ", _jsx(_components.strong, {
          children: "Permission group"
        }), " mapping to the policy created above. A permission-group mapping alone does not grant workspace access. You can also map the organization admin role when that is intended."]
      }), "\n", _jsxs(_components.li, {
        children: ["To match policies automatically, enable ", _jsx(_components.strong, {
          children: "Provisioning rules → Manage rules → Match permission groups by name"
        }), ". The pushed name must exactly match an existing non-default Sim permission group, including case. Select ", _jsx(_components.strong, {
          children: "Reconcile now"
        }), " for groups already synced. Workspace access still needs its own mapping or existing grant."]
      }), "\n", _jsxs(_components.li, {
        children: ["Confirm a test member gains workspace access and the expected policy restrictions. Remove it from the pushed group while keeping its app assignment, then verify both directory-grant withdrawal and the ", _jsx(_components.a, {
          href: "/platform/enterprise/scim#how-access-is-withdrawn",
          children: "fallback policy"
        }), " on any workspace it can still access. Add it back and verify access returns without another account being created."]
      }), "\n"]
    }), "\n", _jsx(Image, {
      src: __docsImage2,
      alt: "Header Auth Test App Group Push selecting an engineering group and Create Group for the downstream group",
      width: 1001,
      height: 927,
      maxWidth: "xl",
      className: "mx-auto h-auto w-full"
    }), "\n", _jsxs(_components.p, {
      children: ["With ", _jsx(_components.strong, {
        children: "Lock managed membership"
      }), " enabled, Sim blocks manual invitations and grants for provisioned members. Read ", _jsx(_components.a, {
        href: "/platform/enterprise/scim#how-access-is-withdrawn",
        children: "How access is withdrawn"
      }), " before mapping groups that overlap existing manual access."]
    }), "\n", _jsx(_components.h2, {
      id: "rotate-a-token",
      children: "Rotate a token"
    }), "\n", _jsxs(_components.p, {
      children: ["Issue a replacement token in Sim while the current one remains active. Update the chosen integration's credential field. For the Header Auth template, replace ", _jsx(_components.strong, {
        children: "Provisioning → Integration → API Token"
      }), " with ", _jsx(_components.code, {
        children: "Bearer <new-token>"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "Test credentials, save, and confirm a successful provisioning request before revoking the old token. Sim allows two active tokens for overlapping rotation."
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
            children: "Credential test fails"
          }), _jsxs(_components.td, {
            children: ["For Header Auth, include ", _jsx(_components.code, {
              children: "Bearer "
            }), ". Check the complete HTTPS URL, token expiry, provisioning switch, and network reachability."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "User creation fails"
          }), _jsx(_components.td, {
            children: "Verify the email domain, available seats, and whether the account belongs to another Sim organization."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Member has no workspace access"
          }), _jsx(_components.td, {
            children: "Push the group and add a workspace mapping. App assignment creates organization membership."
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
            children: "Name or membership updates do not arrive"
          }), _jsx(_components.td, {
            children: "Check app assignment, provisioning actions, attribute mappings, and Group Push status."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "A pushed group is missing members"
          }), _jsxs(_components.td, {
            children: ["Confirm those accounts are active and successfully assigned to the app. After activation, repush the group; see ", _jsx(_components.a, {
              href: "https://help.okta.com/en-us/Content/Topics/users-groups-profiles/usgp-group-push-troubleshoot.htm",
              children: "Okta Group Push troubleshooting"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "A deactivated member still uses a seat"
          }), _jsx(_components.td, {
            children: "Deactivation suspends access; remove organization membership to complete that offboarding step."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.strong, {
        children: "View Logs"
      }), " in the Okta app and ", _jsx(_components.strong, {
        children: "Provisioning → Activity"
      }), " in Sim. Invalid or revoked tokens appear only in Okta because Sim cannot associate them with a connection."]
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
