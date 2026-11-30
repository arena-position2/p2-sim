import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    h3: "h3",
    li: "li",
    p: "p",
    pre: "pre",
    span: "span",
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
      children: ["Open ", _jsx(_components.strong, {
        children: "People"
      }), " in the organization sidebar to find a colleague or see who reports to whom. People appears when your organization has the feature enabled and you have access to its member directory. Organization owners and admins can also edit and import profiles."]
    }), "\n", _jsx(_components.h2, {
      id: "explore-the-org-chart",
      children: "Explore the org chart"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Org chart"
      }), " opens at ", _jsx(_components.strong, {
        children: "My position"
      }), ". Your manager appears above you and your direct reports appear below you. Select another person’s card to center the chart on them. To see their peers, select their manager and browse that manager’s direct reports."]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Use ", _jsx(_components.strong, {
          children: "Find a person"
        }), " to jump to someone by name, title, or email."]
      }), "\n", _jsx(_components.li, {
        children: "Select a name in the reporting path to move up the chain. Select the organization name to browse top-level teams."
      }), "\n", _jsxs(_components.li, {
        children: ["Use the report arrows to page through a large team. Use the zoom controls or ", _jsx(_components.strong, {
          children: "Fit chart"
        }), " to bring the current branch back into view."]
      }), "\n", _jsxs(_components.li, {
        children: ["Select the profile arrow on a card to open that person’s details. ", _jsx(_components.strong, {
          children: "View in org chart"
        }), " centers the chart on them. To share that position with another organization member, copy the page URL."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["When no reporting lines have been recorded, an admin can connect a directory, import people, or add a manager to a profile. If just one person has no reporting lines, their profile remains available, and ", _jsx(_components.strong, {
        children: "Explore a team"
      }), " opens a connected branch."]
    }), "\n", _jsx(_components.h2, {
      id: "find-and-edit-a-profile",
      children: "Find and edit a profile"
    }), "\n", _jsxs(_components.p, {
      children: ["Switch to ", _jsx(_components.strong, {
        children: "Directory"
      }), " to search by name, email, title, department, or location. Use ", _jsx(_components.strong, {
        children: "Filter → Department"
      }), " to narrow the list. Select a row to open the person’s profile, including their email, department, location, start date, managers, and direct reports. Profiles show up to 50 direct reports. For larger teams, use the link below the list to page through the full team in the chart."]
    }), "\n", _jsxs(_components.p, {
      children: ["Profiles managed by a directory show their source. Change their information in that directory. To update a manually managed profile as an admin, select ", _jsx(_components.strong, {
        children: "Edit"
      }), ", change the fields, and select ", _jsx(_components.strong, {
        children: "Save"
      }), ". To change a reporting line, choose an active member of the same organization as the manager. Sim rejects self-reporting and reporting loops. Suspended members are hidden from the directory and chart."]
    }), "\n", _jsx(_components.h2, {
      id: "keep-people-in-sync",
      children: "Keep People in sync"
    }), "\n", _jsxs(_components.p, {
      children: ["An organization admin can open ", _jsx(_components.strong, {
        children: "People → Directory sync"
      }), " and connect one authoritative directory. Use sync when you want future hires, team moves, manager changes, and departures to appear automatically."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Source"
          }), _jsx(_components.th, {
            children: "How to connect"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "SCIM provisioning"
            })
          }), _jsxs(_components.td, {
            children: ["Enable your organization's ", _jsx(_components.a, {
              href: "/platform/enterprise/scim",
              children: "SCIM provisioning connection"
            }), ", then select ", _jsx(_components.strong, {
              children: "SCIM provisioning"
            }), " in People. Map core ", _jsx(_components.code, {
              children: "title"
            }), ", enterprise ", _jsx(_components.code, {
              children: "department"
            }), ", and enterprise ", _jsx(_components.code, {
              children: "manager.value"
            }), ". The manager value is the manager's SCIM resource ID in the same connection."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Okta"
            })
          }), _jsxs(_components.td, {
            children: ["Enter your Okta organization domain and an ", _jsx(_components.a, {
              href: "https://developer.okta.com/docs/guides/create-an-api-token/main/",
              children: "API token"
            }), " that can read all intended users. Sim reads active users and resolves managers using the Okta user ID in ", _jsx(_components.code, {
              children: "profile.managerId"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Microsoft Entra ID"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.a, {
              href: "https://learn.microsoft.com/en-us/entra/identity-platform/quickstart-register-app",
              children: "Register an application"
            }), " in your Microsoft commercial-cloud tenant, grant the Microsoft Graph ", _jsx(_components.strong, {
              children: "application"
            }), " permission ", _jsx(_components.code, {
              children: "User.Read.All"
            }), ", and obtain admin consent. Enter the tenant ID, application (client) ID, and client secret ", _jsx(_components.strong, {
              children: "value"
            }), ". Sim obtains an access token when a sync needs to read Microsoft Graph and uses direct reports to build the chart."]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Select ", _jsx(_components.strong, {
        children: "Connect and sync"
      }), " to start the first refresh. Sim stores the Okta token or Entra client secret encrypted. Use ", _jsx(_components.strong, {
        children: "Update credentials"
      }), " and ", _jsx(_components.strong, {
        children: "Save and sync"
      }), " to rotate them for the same directory."]
    }), "\n", _jsx(_components.h3, {
      id: "who-appears",
      children: "Who appears"
    }), "\n", _jsx(_components.p, {
      children: "Okta and Entra can include colleagues who have never signed in to Sim. Directory-only people have profiles and reporting lines, including links to managers who also have no account. Appearing in People grants no login, membership, workspace access, or seat. If someone later joins this organization with the same email address, People shows a single profile. Suspended Sim members are hidden. SCIM uses the people already provisioned through the connected Sim provisioning service. Its account provisioning and deprovisioning rules still apply."
    }), "\n", _jsx(_components.p, {
      children: "The directory controls the name, title, department, and reporting line of the people it supplies. Okta and Entra also supply location. SCIM uses an address marked as a work address when one is available. Correct these fields in the source. Removing a manager upstream clears the source reporting line. An active person whose manager is absent from the directory appears without that manager. When an entry leaves the source, its directory-only profile disappears. An active Sim member can still appear with their manually recorded profile."
    }), "\n", _jsx(_components.h3, {
      id: "check-a-sync-or-recover-from-a-failure",
      children: "Check a sync or recover from a failure"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Directory sync"
      }), " shows when the last refresh succeeded and when the next one is due. Okta and Entra refresh hourly. A large directory can take several scheduler passes. The status shows the number of users read and whether Sim is reading people, resolving reporting lines, or publishing. ", _jsx(_components.strong, {
        children: "Sync now"
      }), " starts a refresh. ", _jsx(_components.strong, {
        children: "Continue sync"
      }), " processes more of an unfinished refresh. The scheduler checks every five minutes."]
    }), "\n", _jsx(_components.p, {
      children: "People keeps the last published chart visible until the full replacement passes validation. If a provider asks Sim to slow down, the status shows when the next attempt is allowed. Sim keeps its place and resumes from the last completed page. A refresh still unfinished after seven days restarts from the source on its next eligible run. An empty directory removes its entries only after a successful refresh."
    }), "\n", _jsx(_components.p, {
      children: "SCIM user changes queue a refresh for the next scheduler pass, including changes that arrive while a refresh is running. Sim reads locally provisioned profiles together and publishes their reporting lines in one update. When SCIM deactivates or removes someone, their directory-managed profile is hidden immediately."
    }), "\n", _jsxs(_components.p, {
      children: ["Disabling the SCIM provisioning connection pauses People updates and keeps the last published chart. Re-enable provisioning in organization settings to resume syncing. The sync action shows ", _jsx(_components.strong, {
        children: "Sync paused"
      }), " while provisioning is disabled."]
    }), "\n", _jsxs(_components.p, {
      children: ["After a failure, check the status for the cause. Correct invalid or duplicate email addresses and reporting loops in the source. Check credentials and directory permissions for an access failure. The status shows when Sim will retry automatically. After correcting a source error you can select ", _jsx(_components.strong, {
        children: "Retry sync"
      }), " immediately. For a provider cooldown, the button becomes available when the cooldown ends."]
    }), "\n", _jsxs(_components.p, {
      children: ["To stop syncing, select ", _jsx(_components.strong, {
        children: "Disconnect"
      }), ". This removes directory-only profiles and source-managed details. Existing Sim members and their manual profile data remain. Disconnect the current source before changing providers or tenants."]
    }), "\n", _jsxs(_components.p, {
      children: ["On self-hosted deployments, set ", _jsx(_components.code, {
        children: "PEOPLE=true"
      }), " on the Sim app and enable the cron service in Helm or Docker Compose. If you manage schedules yourself, call ", _jsx(_components.code, {
        children: "GET /api/cron/people-directory-sync"
      }), " every five minutes with your configured ", _jsx(_components.code, {
        children: "CRON_SECRET"
      }), " as a bearer token."]
    }), "\n", _jsx(_components.h2, {
      id: "run-a-one-time-import",
      children: "Run a one-time import"
    }), "\n", _jsxs(_components.p, {
      children: ["Open ", _jsx(_components.strong, {
        children: "People → Import"
      }), " and choose a source. Sim matches people to existing active members of this organization by email. Importing updates profile details and reporting lines for manually managed profiles. Membership and workspace access are managed separately. Use ", _jsx(_components.strong, {
        children: "Directory sync"
      }), " to include people without Sim accounts or keep future changes up to date."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Source"
          }), _jsx(_components.th, {
            children: "What you need"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Okta"
            })
          }), _jsxs(_components.td, {
            children: ["Your Okta organization domain, such as ", _jsx(_components.code, {
              children: "example.okta.com"
            }), ", and an API token with permission to read users. Sim reads active users and resolves managers from ", _jsx(_components.code, {
              children: "profile.managerId"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Microsoft Entra ID"
            })
          }), _jsxs(_components.td, {
            children: ["A Microsoft Graph access token for a work or school account in the Microsoft commercial cloud, with delegated ", _jsx(_components.code, {
              children: "User.Read.All"
            }), " permission. Sim reads enabled users and their managers."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "SCIM provisioning"
            })
          }), _jsxs(_components.td, {
            children: ["An active ", _jsx(_components.a, {
              href: "/platform/enterprise/scim",
              children: "provisioning connection"
            }), " with accounts already provisioned to Sim. Map core ", _jsx(_components.code, {
              children: "title"
            }), ", enterprise ", _jsx(_components.code, {
              children: "department"
            }), ", and enterprise ", _jsx(_components.code, {
              children: "manager.value"
            }), ". The manager value must be the manager’s SCIM User resource ID in the same connection."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Spreadsheet"
            })
          }), _jsxs(_components.td, {
            children: ["A CSV, TSV, or Excel file with an email column and at least one profile field. Use ", _jsx(_components.strong, {
              children: "Template"
            }), " for the supported column names."]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Select ", _jsx(_components.strong, {
        children: "Preview import"
      }), ", or choose a spreadsheet to preview it. Review the counts and warnings before selecting ", _jsx(_components.strong, {
        children: "Import"
      }), ". Skipped rows make no changes. If a provider supplies the same email for two accounts, Sim skips both. Sim also skips a row that assigns someone as their own manager. If another manager cannot be matched or a proposed reporting line would create a loop, Sim keeps the current manager and can still update other fields."]
    }), "\n", _jsx(_components.p, {
      children: "Okta and Entra tokens are used for the current import. If Okta, Entra, or provisioned SCIM profile data changes between preview and import, Sim asks you to preview again. Run another import when you want to bring in later directory changes. Missing or empty provider fields preserve the values already in Sim. To clear an old manager, edit the profile or use a spreadsheet."
    }), "\n", _jsx(_components.h2, {
      id: "prepare-a-spreadsheet",
      children: "Prepare a spreadsheet"
    }), "\n", _jsx(_components.p, {
      children: "Put the headers in the first row of the first worksheet. For example, this file updates two members and sets Alina as Rowan’s manager. Replace the sample emails with your members’ addresses."
    }), "\n", _jsx(_Fragment, {
      children: _jsx(_components.pre, {
        className: "shiki shiki-themes sim-light sim-dark",
        style: {
          "--shiki-light": "#1a1a1a",
          "--shiki-dark": "var(--docs-text)",
          "--shiki-light-bg": "#f3f3f3",
          "--shiki-dark-bg": "var(--docs-surface)"
        },
        children: _jsxs(_components.code, {
          children: [_jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "email,"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "title,"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "department,"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "manager_email"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "alina@example.com,"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "Engineering Manager,"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "Engineering,"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "rowan@example.com,"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "Product Engineer,"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "Engineering,"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "alina@example.com"
            })]
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Include only the columns you intend to update. A blank cell in an included column clears the existing value. In the example, the blank manager cell removes Alina’s manager. Omit the entire column to preserve that field for every row."
    }), "\n", _jsxs(_components.p, {
      children: ["The importer also recognizes ", _jsx(_components.code, {
        children: "mail"
      }), " and ", _jsx(_components.code, {
        children: "userPrincipalName"
      }), " from Entra and ", _jsx(_components.code, {
        children: "email"
      }), " and ", _jsx(_components.code, {
        children: "login"
      }), " from Okta. It falls back to the sign-in address when the primary email cell is blank. Use ", _jsx(_components.code, {
        children: "YYYY-MM-DD"
      }), " for a start date."]
    }), "\n", _jsxs(_components.p, {
      children: ["Files can be up to 5 MiB, with at most 100 named columns and 10,000 data rows. The 10,000-row limit applies to one-time imports. Use ", _jsx(_components.strong, {
        children: "Directory sync"
      }), " for a larger provider directory, or split a spreadsheet into smaller files and preview each one separately."]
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
