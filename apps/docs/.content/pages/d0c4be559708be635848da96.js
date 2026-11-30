import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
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
      }), " mode, with one self-managed project per source. Teammates do not connect personal GitLab accounts. Sim matches their verified identity to the source's permission strategy on each search and read."]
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
            children: "Admin-uploaded email mapping and project grants"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Membership changes"
          }), _jsx(_components.td, {
            children: "Checked during the request"
          }), _jsx(_components.td, {
            children: "Admin updates the CSV files"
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
      }), ". Each source binds its host and project; a query cannot redirect the token elsewhere."]
    }), "\n", _jsx(_components.h2, {
      id: "add-a-project",
      children: "Add a project"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsx(_components.li, {
        children: "Create a read-only PAT with the chosen scopes and an appropriate expiry."
      }), "\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Settings → Sources → Add source → GitLab → Add project"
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
        children: "Add project"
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
        tabIndex: "0",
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
        tabIndex: "0",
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
      }), "\n", _jsx(_components.li, {
        children: "Use UTF-8 CSV, at most 4 MiB and 100,000 data rows per file. The full request must fit 10 MiB."
      }), "\n", _jsx(_components.li, {
        children: "Identical rows are deduplicated. Conflicting user-ID/email mappings and malformed rows are rejected."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "These grants are admin-managed authorization. A granted reader can search allowed non-confidential content; Sim does not infer that person's actual GitLab role, restrictions, or membership from the non-admin token. Update both files when access changes."
    }), "\n", _jsx(_components.h2, {
      id: "access-checks",
      children: "Access checks"
    }), "\n", _jsx(_components.p, {
      children: "The source token retrieves content. Administrator mode proves the reader's current GitLab identity from verified Sim email, then checks project/group membership and policy during the request. Unsupported restrictions fail closed."
    }), "\n", _jsx(_components.p, {
      children: "Non-admin mode uses saved source-local CSV grants and revalidates the token's current host/project identity. Confidential issues are excluded, including issues that became confidential after search."
    }), "\n", _jsx(_components.p, {
      children: "Reads recheck current settings, permissions, and metadata. A reference from another member, account, organization, project, or host cannot authorize a read. Live Search does not use a stored content or permission index."
    }), "\n", _jsx(_components.h2, {
      id: "update-permissions-or-rotate-the-token",
      children: "Update permissions or rotate the token"
    }), "\n", _jsx(_components.p, {
      children: "In project settings, replace either CSV file, retaining the other when appropriate. Sim validates the resulting pair before saving. Invalid or stale updates preserve saved grants. Removed readers lose access on the next operation."
    }), "\n", _jsx(_components.p, {
      children: "To rotate the PAT, supply its replacement in source settings. A blank token retains the saved token. Changing host, project, or permission strategy requires valid configuration for the new identity."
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
