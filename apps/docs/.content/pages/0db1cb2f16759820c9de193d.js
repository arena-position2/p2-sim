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
      children: ["GitLab Search uses ", _jsx(_components.strong, {
        children: "Service account"
      }), " mode, with a self-managed project or group per source. Teammates do not connect personal GitLab accounts. Sim matches their verified identity to the source's permission strategy on each search and read."]
    }), "\n", _jsx(_components.h2, {
      id: "choose-a-permission-strategy",
      children: "Choose a permission strategy"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Requirement"
          }), _jsx(_components.th, {
            children: "Administrator token"
          }), _jsx(_components.th, {
            children: "Non-admin token"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Token owner"
          }), _jsx(_components.td, {
            children: "Active instance administrator"
          }), _jsx(_components.td, {
            children: "Account that can read the project's content"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "PAT scopes"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "read_api"
            }), "; ", _jsx(_components.code, {
              children: "admin_mode"
            }), " when Admin Mode is enabled"]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "read_api"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Reader authorization"
          }), _jsx(_components.td, {
            children: "Current GitLab identity, membership, roles, and supported restrictions"
          }), _jsx(_components.td, {
            children: "Email mapping and project grants supplied by your organization"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Membership changes"
          }), _jsx(_components.td, {
            children: "Checked during the request"
          }), _jsx(_components.td, {
            children: "After the next successful CSV update"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Confidential issues"
          }), _jsx(_components.td, {
            children: "Only when supported permissions allow the reader"
          }), _jsx(_components.td, {
            children: "Always excluded"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "The administrator path requires self-managed GitLab 17.4 or later and its administrator identity/settings APIs. A project Maintainer or group Owner is not an instance administrator. Non-admin mode does not require those administrator APIs."
    }), "\n", _jsxs(_components.p, {
      children: ["The instance must be reachable from the Sim server and pass outbound-request protections. Use the self-managed host, not ", _jsx(_components.code, {
        children: "gitlab.com"
      }), ". Each source binds its host and selected project or group; a query cannot redirect the token elsewhere."]
    }), "\n", _jsx(_components.h2, {
      id: "add-a-project",
      children: "Add a project"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsx(_components.li, {
        children: "Create a read-only PAT with the chosen scopes and an appropriate expiry."
      }), "\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Settings → Sources → Add source → GitLab → Add connection"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Choose ", _jsx(_components.strong, {
          children: "Administrator token"
        }), " or ", _jsx(_components.strong, {
          children: "Non-admin token"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Enter the token, self-managed ", _jsx(_components.strong, {
          children: "Host"
        }), ", and exact ", _jsx(_components.strong, {
          children: "Project"
        }), " path or numeric ID."]
      }), "\n", _jsx(_components.li, {
        children: "Choose content and filters. Non-admin mode requires both CSV files below."
      }), "\n", _jsx(_components.li, {
        children: "Save, then have a permitted teammate search and read known content. Repeat with a teammate who has no grant."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.strong, {
        children: "Add connection"
      }), " again for another project. There is no initial sync. Organization membership and a matching verified email are required, but membership alone does not grant project access."]
    }), "\n", _jsx(_components.h2, {
      id: "resource-settings",
      children: "Resource settings"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Setting"
          }), _jsx(_components.th, {
            children: "Effect"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Content"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Wiki & Issues"
            }), " by default; the broader choice includes code and merge requests."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Branch / tag"
          }), _jsx(_components.td, {
            children: "Code uses the selected ref; blank uses the default branch."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Path prefix / file extensions"
          }), _jsx(_components.td, {
            children: "Restrict code results."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Issue state"
          }), _jsx(_components.td, {
            children: "Restricts issues."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Issue labels"
          }), _jsx(_components.td, {
            children: "Every configured label must match."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Milestone"
          }), _jsx(_components.td, {
            children: "Exact issue milestone title."
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Sim checks returned content against these restrictions independently of the query. Available search APIs depend on the GitLab version and enabled search capabilities. Unsupported searches are reported explicitly."
    }), "\n", _jsx(_components.h2, {
      id: "add-a-group",
      children: "Add a group"
    }), "\n", _jsxs(_components.p, {
      children: ["Choose ", _jsx(_components.strong, {
        children: "Group"
      }), " in the source's ", _jsx(_components.strong, {
        children: "Scope"
      }), " field and enter the numeric group ID or full group path. Enable ", _jsx(_components.strong, {
        children: "Include subgroups"
      }), " only if descendant projects should be included. Sim supports up to ", _jsx(_components.strong, {
        children: "50,000 projects"
      }), " visible to the source token, subject to the CSV limits below and a 16 MiB limit for saved project IDs and paths. Projects shared from outside the group are excluded."]
    }), "\n", _jsx(_components.p, {
      children: "Discovery reads 100 projects per page and must finish within five minutes. GitLab's configured offset and rate limits still apply; choose narrower groups if the instance cannot return the complete listing within these limits. Sim also handles listings without total-count headers, which GitLab can omit above 10,000 results."
    }), "\n", _jsx(_components.p, {
      children: "The same permission strategies apply. Group membership alone never grants access to every project: administrator mode checks each project's current permissions, and non-admin mode requires a CSV grant for each project and reader. The source token must be able to read every project you want to search."
    }), "\n", _jsx(_components.p, {
      children: "In CSV mode, each successful upload rediscovers the group's projects and replaces all grants atomically. Newly discovered projects become searchable only for users explicitly listed in the uploaded CSV. Updating and saving source settings also refreshes discovery. A failed discovery or stale revision preserves the previous configuration and grants. If a group configured by path is renamed, save the new path and an updated project-permissions CSV together in source settings. Numeric group IDs remain valid across renames."
    }), "\n", _jsx(_components.p, {
      children: "In CSV mode, search uses GitLab's group search API and checks each result against the saved projects and reader grants. Group code search requires Advanced Search or Exact Code Search; group wiki search requires Advanced Search. Unsupported scopes fall back to project search. A configured branch/tag, date filters, or administrator-token mode also use project search where needed. Each request visits a bounded number of pages; continuation cursors cover the remainder. Targeting a project narrows the request."
    }), "\n", _jsxs(_components.p, {
      children: ["Group search stops at 10,000 candidates per content type to respect GitLab's Advanced Search window. Sim marks this as partial and asks you to narrow the query or target a project. This candidate limit applies before permission filtering. Renamed or moved projects are blocked until a successful refresh; projects outside the configured group remain excluded. See GitLab's ", _jsx(_components.a, {
        href: "https://docs.gitlab.com/api/search/",
        children: "search capabilities and pagination limits"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["To expand an existing deployment, create a ", _jsx(_components.strong, {
        children: "separate group source"
      }), " after the application deployment finishes. Keep the working project source and its CI variables unchanged while validating the group. Give the group job its new ", _jsx(_components.code, {
        children: "SIM_SOURCE_ID"
      }), ", then pause the old source after confirming the wider setup. Regular knowledge-base ingestion remains project-scoped."]
    }), "\n", _jsx(_components.p, {
      children: "An organization admin can add more groups without contacting Sim:"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Settings → Sources → GitLab → Add connection"
        }), ", choose ", _jsx(_components.strong, {
          children: "Scope → Group"
        }), ", and enter the group ID and matching ", _jsx(_components.strong, {
          children: "Include subgroups"
        }), " setting."]
      }), "\n", _jsx(_components.li, {
        children: "Supply a token with access to that group and both permission CSVs, then save. For a large group, start with a small valid subset of grants and use CI to upload the full snapshot before expanding access to the wider team."
      }), "\n", _jsxs(_components.li, {
        children: ["Open the saved connection and copy ", _jsx(_components.strong, {
          children: "Source ID"
        }), ". It is also the final segment of ", _jsx(_components.code, {
          children: "/o/<organizationId>/settings/integrations/sources/<sourceId>"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Create a CI job for that group using its new ", _jsx(_components.code, {
          children: "SIM_SOURCE_ID"
        }), " and matching ", _jsx(_components.code, {
          children: "--group"
        }), " value. Reuse ", _jsx(_components.code, {
          children: "SIM_ORG_ID"
        }), " and the admin-owned ", _jsx(_components.code, {
          children: "SIM_API_KEY"
        }), "; leave existing groups' jobs unchanged."]
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "non-admin-csv-permissions",
      children: "Non-admin CSV permissions"
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.strong, {
        children: "Download template"
      }), " beside each field, replace the examples, and upload both files."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "User mapping"
      }), " maps numeric GitLab user IDs to verified Sim emails:"]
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
              children: "user_id,"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "email"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "123,"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "alice@example.com"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "456,"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "bob@example.com"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Project permissions"
      }), " grants mapped users access to the project:"]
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
              children: "project_path,"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "user_id"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "engineering/platform,"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "123"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "engineering/platform,"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "456"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Use the full namespace path even if ", _jsx(_components.strong, {
        children: "Project"
      }), " contains a numeric ID. Include inherited members explicitly. A grant without an email mapping grants nothing; rows for other projects cannot expand this source."]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "Each file has exactly two columns in the shown order and at least one data row. Template headers or headerless data are accepted."
      }), "\n", _jsxs(_components.li, {
        children: ["Use UTF-8 CSV. Manual uploads accept ", _jsx(_components.strong, {
          children: "8 MiB and 500,000 data rows per file"
        }), ". The existing single-request API also requires the complete JSON body to fit ", _jsx(_components.strong, {
          children: "10 MiB"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["For larger files, use the ", _jsx(_components.a, {
          href: "#automate-updates-with-gitlab-ci",
          children: "CI uploader"
        }), ": up to ", _jsx(_components.strong, {
          children: "500,000 user records"
        }), ", ", _jsx(_components.strong, {
          children: "5,000,000 project-permission records"
        }), ", and ", _jsx(_components.strong, {
          children: "1 GiB across both CSVs"
        }), ", uploaded in at most ", _jsx(_components.strong, {
          children: "4,096 parts"
        }), ". Counts include duplicate data records; saved mappings and grants are deduplicated."]
      }), "\n", _jsx(_components.li, {
        children: "Identical rows are deduplicated. Conflicting user-ID/email mappings and malformed rows are rejected."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["In this example, Alice can search ", _jsx(_components.code, {
        children: "engineering/platform"
      }), " because the files link GitLab user ", _jsx(_components.code, {
        children: "123"
      }), " to both that project and ", _jsx(_components.code, {
        children: "alice@example.com"
      }), ". Sim checks that Alice is a current organization member and that her verified Sim email uniquely matches the grant. It checks again when she opens a result. GitLab receives the request under the source's read-only service account; Alice does not sign in to GitLab or authorize Sim individually."]
    }), "\n", _jsx(_components.p, {
      children: "Saving the CSVs grants the access listed in them. Changing a membership in GitLab alone does not change these grants. Replace the CSVs to add or revoke access; the change applies to the next search or read without re-indexing."
    }), "\n", _jsx(_components.h3, {
      id: "export-both-csvs-from-gitlab",
      children: "Export both CSVs from GitLab"
    }), "\n", _jsxs(_components.p, {
      children: ["Download ", _jsx(_components.a, {
        href: "/static/examples/gitlab/export-permissions.py",
        children: "export-permissions.py"
      }), " and save it as ", _jsx(_components.code, {
        children: "ci/export-gitlab-permissions.py"
      }), " in your repository. It uses Python 3.10 or later with no extra packages and exports a project or group per run."]
    }), "\n", _jsxs(_components.p, {
      children: ["Use GitLab 17.4 or later and an internal export token with ", _jsx(_components.code, {
        children: "read_api"
      }), " and permission to see all members of each selected project, their primary emails, and confirmation status. Keep this token in a masked, protected CI variable named ", _jsx(_components.code, {
        children: "GITLAB_EXPORT_TOKEN"
      }), ". It stays in your CI job; Sim receives the CSVs. The source's separate read-only PAT continues to retrieve content."]
    }), "\n", _jsx(_components.p, {
      children: "The exporter makes only these GitLab API requests:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Endpoint"
          }), _jsx(_components.th, {
            children: "Purpose"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GET /api/v4/groups/:id"
            })
          }), _jsxs(_components.td, {
            children: ["Resolve a group identity when using ", _jsx(_components.code, {
              children: "--group"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GET /api/v4/groups/:id/projects"
            })
          }), _jsx(_components.td, {
            children: "Page through group projects, excluding shared projects; include subgroups only when requested."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GET /api/v4/projects/:id"
            })
          }), _jsx(_components.td, {
            children: "Resolve the numeric ID and full project path."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GET /api/v4/projects/:id/members/all"
            })
          }), _jsx(_components.td, {
            children: "Page through visible direct, inherited, and invited-group members, 100 at a time."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GET /api/v4/users/:id"
            })
          }), _jsx(_components.td, {
            children: "Read each eligible member's account state, email confirmation, and primary email."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["GitLab documents ", _jsx(_components.a, {
        href: "https://docs.gitlab.com/api/project_members/#list-all-members-of-a-project",
        children: "membership visibility"
      }), " and ", _jsx(_components.a, {
        href: "https://docs.gitlab.com/api/users/#retrieve-a-single-user",
        children: "user profile fields"
      }), ". The ", _jsx(_components.code, {
        children: "read_api"
      }), " scope alone does not grant access to private emails. The export token needs that directory permission too. Profiles without a valid ", _jsx(_components.code, {
        children: "confirmed_at"
      }), " timestamp are excluded. If an eligible reader's primary email is unavailable, the script stops; it never substitutes a public email. Confirm the exported emails match your teammates' verified Sim emails."]
    }), "\n", _jsxs(_components.p, {
      children: ["With ", _jsx(_components.code, {
        children: "GITLAB_EXPORT_TOKEN"
      }), " set in the environment, run:"]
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
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "python3"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ci/export-gitlab-permissions.py"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " \\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  --gitlab-url"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " https://gitlab.example.com"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " \\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  --project"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " engineering/platform"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " \\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  --output-dir"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " gitlab-permissions"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["For a group, replace ", _jsx(_components.code, {
        children: "--project engineering/platform"
      }), " with ", _jsx(_components.code, {
        children: "--group engineering"
      }), ". Add ", _jsx(_components.code, {
        children: "--include-subgroups"
      }), " only when the Sim source has the same setting. Both CSVs cover the whole group: users appear once in ", _jsx(_components.code, {
        children: "users.csv"
      }), ", and ", _jsx(_components.code, {
        children: "project-permissions.csv"
      }), " contains a row for each project/user grant. Projects without eligible readers contribute no grants. If the entire export has no readers, pause the source instead of uploading empty files."]
    }), "\n", _jsxs(_components.p, {
      children: ["This creates ", _jsx(_components.code, {
        children: "gitlab-permissions/users.csv"
      }), " and ", _jsx(_components.code, {
        children: "gitlab-permissions/project-permissions.csv"
      }), ". Numeric project IDs are also accepted. The output directory must not already exist. Both files are published together after the export completes and passes validation."]
    }), "\n", _jsx(_components.p, {
      children: "The export includes active, unlocked human members with Reporter access or higher. It excludes Guests, Planners, bots, and memberships expiring today or earlier in UTC. It does not infer access from public/internal visibility, administrator or Auditor privileges, or custom permissions below Reporter. GitLab policies such as SSO or external authorization are not represented by these CSVs. Review the grants against your organization's access requirements before uploading them."
    }), "\n", _jsxs(_components.p, {
      children: ["Requests run serially, paced at 60 per minute by default. Set ", _jsx(_components.code, {
        children: "--requests-per-minute"
      }), " to change this export-job ceiling; it does not configure live Search traffic. Each run reads each project's identity and membership pages, plus one profile request per distinct candidate reader. Group exports also read the group identity and project listing. The request ceiling applies across the entire export. API errors, hidden emails, identity conflicts, inconsistent pagination totals (when GitLab provides them), and oversized exports stop the job without publishing either file. Run exports after bulk membership updates finish; paginated API reads are not a point-in-time snapshot."]
    }), "\n", _jsx(_components.p, {
      children: "Large exports can take hours. For example, 50,000 projects require at least 100,000 project and membership requests, before listing and profile requests: over 27 hours at the default ceiling. Set the CI job timeout and schedule accordingly, or use smaller groups. Agree any higher request rate with your GitLab administrator. CSV files are written incrementally and published only when the complete export succeeds."
    }), "\n", _jsx(_components.h2, {
      id: "access-checks",
      children: "Access checks"
    }), "\n", _jsx(_components.p, {
      children: "The source token retrieves content. Administrator mode proves the reader's current GitLab identity from verified Sim email, then checks project/group membership and policy during the request. Unsupported restrictions fail closed."
    }), "\n", _jsx(_components.p, {
      children: "Non-admin mode uses saved source-local CSV grants and revalidates the token's current host/project identity. Confidential issues are excluded, including issues that became confidential after search."
    }), "\n", _jsx(_components.p, {
      children: "Reads recheck current settings, permissions, and metadata. A reference from another member, account, organization, project, or host cannot authorize a read. Sim fetches content live from GitLab. In CSV mode, Sim stores the uploaded mappings and resulting project grants."
    }), "\n", _jsx(_components.h2, {
      id: "update-permissions-or-rotate-the-token",
      children: "Update permissions or rotate the token"
    }), "\n", _jsx(_components.p, {
      children: "For manually uploaded CSVs, source settings can replace either file while retaining the other. For a large snapshot uploaded through CI, use the CI uploader to replace both files together. Sim validates the resulting pair before publishing it. Invalid or stale updates preserve saved grants. Removed readers lose access on the next operation."
    }), "\n", _jsx(_components.p, {
      children: "To rotate the PAT, supply its replacement in source settings. A blank token retains the saved token. Saving settings without replacing CSVs preserves the uploaded permissions. Changing host, scope, or permission strategy requires valid configuration for the new identity."
    }), "\n", _jsx(_components.h3, {
      id: "automate-updates-with-gitlab-ci",
      children: "Automate updates with GitLab CI"
    }), "\n", _jsxs(_components.p, {
      children: ["After an admin configures a source in ", _jsx(_components.strong, {
        children: "Non-admin token"
      }), " mode, a job can ", _jsx(_components.a, {
        href: "/api-reference/organizations/getSearchSourcePermissions",
        children: "read its revision"
      }), ", export current permissions, and upload both CSVs. Copy ", _jsx(_components.strong, {
        children: "Source ID"
      }), " from the saved connection into ", _jsx(_components.code, {
        children: "SIM_SOURCE_ID"
      }), "; copy ", _jsx(_components.code, {
        children: "SIM_ORG_ID"
      }), " from ", _jsx(_components.code, {
        children: "/o/<organizationId>/settings/integrations/sources/<sourceId>"
      }), ". Set ", _jsx(_components.code, {
        children: "SIM_BASE_URL"
      }), " to your Sim origin (for hosted Sim, ", _jsx(_components.code, {
        children: "https://www.sim.ai"
      }), ")."]
    }), "\n", _jsxs(_components.p, {
      children: ["Store an organization admin's ", _jsx(_components.a, {
        href: "/api-reference/authentication",
        children: "personal Sim API key"
      }), " with ", _jsx(_components.a, {
        href: "/api-reference/authentication#key-access",
        children: _jsx(_components.strong, {
          children: "Full access"
        })
      }), " as a ", _jsx(_components.a, {
        href: "https://docs.gitlab.com/ci/variables/",
        children: "masked, protected GitLab CI variable"
      }), " named ", _jsx(_components.code, {
        children: "SIM_API_KEY"
      }), ". A personal key inherits its owner's access; a read-only key can read the revision but not replace the CSVs. Permission uploads cannot change the GitLab PAT, host, or configured scope."]
    }), "\n", _jsxs(_components.p, {
      children: ["Commit ", _jsx(_components.a, {
        href: "#export-both-csvs-from-gitlab",
        children: "the exporter above"
      }), " at ", _jsx(_components.code, {
        children: "ci/export-gitlab-permissions.py"
      }), " and ", _jsx(_components.a, {
        href: "/static/examples/gitlab/upload-permissions.py",
        children: "upload-permissions.py"
      }), " at ", _jsx(_components.code, {
        children: "ci/upload-permissions.py"
      }), ". Both use Python 3.10 or later with no extra packages. Set ", _jsx(_components.code, {
        children: "GITLAB_EXPORT_TOKEN"
      }), ", ", _jsx(_components.code, {
        children: "GITLAB_PROJECT"
      }), " (full path or numeric ID), and the Sim variables above. This example uses ", _jsx(_components.code, {
        children: "CI_SERVER_URL"
      }), " for the GitLab host and runs on a schedule against a protected branch. Choose the schedule based on how quickly permission changes must reach Sim."]
    }), "\n", _jsx(_components.p, {
      children: "The uploader stages the files on the runner, then sends CSV parts of at most 5,000 records and 1 MiB. Allow temporary disk space for the CSV pair and another copy for staging. Sim validates each part and publishes the complete pair atomically only if the original revision still matches. Searches keep using the previous permissions during the upload."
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
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "sync_gitlab_permissions"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  image"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " alpine:3.22"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  timeout"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " 2 days"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  resource_group"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \"sim-permissions-$SIM_SOURCE_ID\""
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  rules"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "    -"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " if"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " '$CI_PIPELINE_SOURCE == \"schedule\" && $CI_COMMIT_REF_PROTECTED == \"true\"'"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  before_script"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "    -"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " apk add --no-cache ca-certificates curl jq python3"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  script"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "    -"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " |"
            })]
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "      set -eu"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "      umask 077"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "      export_root=$(mktemp -d)"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "      trap 'rm -rf \"$export_root\"' EXIT"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "      url=\"${SIM_BASE_URL%/}/api/v2/organizations/$SIM_ORG_ID/search/sources/$SIM_SOURCE_ID/permissions\""
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "      auth=\"X-API-Key: $SIM_API_KEY\""
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "      current=$(curl --fail --silent --show-error -H \"$auth\" \"$url\")"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "      revision=$(printf '%s' \"$current\" | jq -er '.data.revision')"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "      python3 ci/export-gitlab-permissions.py \\"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "        --gitlab-url \"$CI_SERVER_URL\" --project \"$GITLAB_PROJECT\" \\"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "        --output-dir \"$export_root/permissions\" --requests-per-minute 60"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "      python3 ci/upload-permissions.py --provider gitlab \\"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "        --expected-revision \"$revision\" \\"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "        --user-mapping \"$export_root/permissions/users.csv\" \\"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "        --project-permissions \"$export_root/permissions/project-permissions.csv\""
            })
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Adjust the ", _jsx(_components.a, {
        href: "https://docs.gitlab.com/ci/yaml/#timeout",
        children: "job timeout"
      }), " to the export's expected duration and ensure the ", _jsx(_components.a, {
        href: "https://docs.gitlab.com/ci/runners/configure_runners/#set-the-maximum-job-timeout",
        children: "runner's maximum timeout"
      }), " permits it. Two days is an example, not a completion guarantee. Keep the default export ceiling of 60 requests per minute unless your GitLab administrator approves a different rate."]
    }), "\n", _jsx(_components.p, {
      children: "For a group source, keep the same revision/read/upload steps and replace only the exporter command above:"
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
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "python3"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ci/export-gitlab-permissions.py"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " \\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  --gitlab-url"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$CI_SERVER_URL"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --group"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$GITLAB_GROUP"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " \\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  --output-dir"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$export_root"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "/permissions\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --requests-per-minute"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " 60"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Set ", _jsx(_components.code, {
        children: "GITLAB_GROUP"
      }), " to the configured group's full path or numeric ID. Add ", _jsx(_components.code, {
        children: "--include-subgroups"
      }), " if enabled in Sim. The existing ", _jsx(_components.code, {
        children: "--project"
      }), " command, CSV headers, source IDs, and revision checks are unchanged. The ", _jsx(_components.a, {
        href: "/api-reference/organizations/replaceSearchSourcePermissions",
        children: "single-request replacement API"
      }), " remains available within its original limits. Grants for projects outside the configured group are rejected; a reused path with a different project ID requires a new connection."]
    }), "\n", _jsxs(_components.p, {
      children: ["A successful update returns the new revision. The uploader retries identical part and completion requests after transient connection errors, ", _jsx(_components.code, {
        children: "429"
      }), ", or server errors, honoring ", _jsx(_components.code, {
        children: "Retry-After"
      }), ". It never substitutes a newer revision. On a conflict, rerun the job from the revision read and export so the files reflect current permissions. Interrupted imports expire; they do not replace the previous grants. If the connection drops after completion, the update may already have succeeded."]
    }), "\n", _jsxs(_components.p, {
      children: ["An invalid or header-only export leaves the previous grants in place. Alert on failed jobs so revocations aren't missed. If the source should have no readers, choose ", _jsx(_components.strong, {
        children: "Pause search"
      }), " in the source settings. You can update the grants while the source is paused, then resume search when the grants are correct."]
    }), "\n", _jsx(_components.h2, {
      id: "manage-sources-from-the-cli",
      children: "Manage sources from the CLI"
    }), "\n", _jsxs(_components.p, {
      children: ["Organization admins can also configure sources with the ", _jsx(_components.a, {
        href: "/cli/organizations",
        children: "Sim CLI"
      }), ". Use a personal Sim API key with Full access, or an OAuth login with the required API scopes. Workspace API keys cannot administer organization sources."]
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
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " organizations"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " search"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " sources"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " list"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --organization"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$SIM_ORG_ID"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " organizations"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " search"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " sources"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " get"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$SIM_SOURCE_ID"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --organization"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$SIM_ORG_ID"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["The returned ", _jsx(_components.code, {
        children: "id"
      }), " is ", _jsx(_components.code, {
        children: "SIM_SOURCE_ID"
      }), ". Creating an additional group requires a separate source and CI job targeting that ID. Existing sources and CI upload commands remain unchanged."]
    }), "\n", _jsx(_components.p, {
      children: "For a new source, prepare the shared configuration once, then create the connection:"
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
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " organizations"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " search"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " sources"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " prepare"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --organization"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$SIM_ORG_ID"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " \\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  --connector-type"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " gitlab"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --access-mode"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " admin"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " organizations"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " search"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " sources"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " create"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --organization"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$SIM_ORG_ID"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " \\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  --connector-type"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " gitlab"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --access-mode"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " admin"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --api-key"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " @gitlab-pat.txt"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " \\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  --source-config"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " @source-config.json"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --permission-config"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " @permission-config.json"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Use the same host, project/group selection, and permission strategy as Settings. ", _jsx(_components.code, {
        children: "source-config.json"
      }), " contains the complete source configuration. ", _jsx(_components.code, {
        children: "permission-config.json"
      }), " contains ", _jsx(_components.code, {
        children: "provider: \"gitlab\""
      }), ", ", _jsx(_components.code, {
        children: "mode: \"csv\""
      }), ", and both CSVs as ", _jsx(_components.code, {
        children: "{ \"filename\": \"...\", \"content\": \"...\" }"
      }), " under ", _jsx(_components.code, {
        children: "userMapping"
      }), " and ", _jsx(_components.code, {
        children: "projectPermissions"
      }), ". For large exports, create the source using a valid subset of grants, then upload the full snapshot. The ", _jsx(_components.a, {
        href: "/api-reference/organizations/createSearchSource",
        children: "create API reference"
      }), " describes every field. Keep PAT files and permission files out of version control."]
    }), "\n", _jsxs(_components.p, {
      children: ["To change a group, read the source first, edit the complete configuration, and supply matching CSVs with the current permission revision. To rotate only the GitLab PAT, use ", _jsx(_components.code, {
        children: "sim organizations search sources update <sourceId> --organization <organizationId> --api-key @replacement-pat.txt --permission-config '{\"provider\":\"gitlab\",\"mode\":\"csv\",\"expectedRevision\":<revision>}' --yes"
      }), ". Omitted CSVs retain their grants; a successful rotation advances the revision. Use ", _jsx(_components.code, {
        children: "--status paused --yes"
      }), " or ", _jsx(_components.code, {
        children: "--status active --yes"
      }), " to pause or resume. Neither action changes the source ID. Integration approval remains a separate organization setting."]
    }), "\n", _jsx(_components.p, {
      children: "The CLI can replace the Python uploader in an existing CI job:"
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
          children: [_jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "# Pin before running the GitLab export."
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "REVISION"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "$("
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " organizations"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " search"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " sources"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " permissions"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " get"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$SIM_SOURCE_ID"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\" "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  --organization"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$SIM_ORG_ID"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\" "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "--output"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " json"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " |"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " jq"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -er"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " '.revision'"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ")"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
            })]
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "# Run export-permissions.py here to generate both CSVs."
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " organizations"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " search"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " sources"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " permissions"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " upload"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$SIM_SOURCE_ID"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " \\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  --organization"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$SIM_ORG_ID"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --provider"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " gitlab"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --expected-revision"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$REVISION"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " \\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  --user-mapping"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " users.csv"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --project-permissions"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " project-permissions.csv"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --yes"
            })]
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "This uses the same staged-import limits, revision checks, and atomic activation as the Python uploader. A conflict requires a new export; the command never fetches a newer revision to overwrite it. Personal OAuth consent and GitLab token issuance still happen in their respective services."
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
            children: "Administrator token required"
          }), _jsxs(_components.td, {
            children: ["Use an instance-admin PAT, or select ", _jsx(_components.strong, {
              children: "Non-admin token"
            }), " and upload both CSVs."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Host/project unreachable"
          }), _jsx(_components.td, {
            children: "Check host, server connectivity/outbound rules, project identity, and token access."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "No results"
          }), _jsx(_components.td, {
            children: "Check verified Sim email, membership, GitLab identity/role or CSV grant, content scope, and query."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Confidential issue missing"
          }), _jsx(_components.td, {
            children: "Expected in CSV mode; otherwise check the reader's supported permissions."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "CSV upload fails"
          }), _jsx(_components.td, {
            children: "Correct reported rows and size limits; saved grants remain in effect."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Permissions cannot be verified"
          }), _jsx(_components.td, {
            children: "Check the reported restriction. Do not broaden access to bypass verification."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Search type unavailable"
          }), _jsx(_components.td, {
            children: "Check instance version and capabilities; connection alone does not enable every endpoint."
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/knowledgebase/connectors",
          children: "Knowledge-base connectors"
        }), " — separate ingestion and permission maintenance"]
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
