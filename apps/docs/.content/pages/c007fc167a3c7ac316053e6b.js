import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {Step, Steps} from '@/components/ui/steps';
import {Tab, Tabs} from '@/components/ui/tabs';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    h3: "h3",
    h4: "h4",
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
    children: [_jsx(_components.p, {
      children: "On a self-hosted deployment with billing disabled, enable enterprise features through environment variables. Then create an organization and attach its workspaces: branding, PII redaction, permission groups, custom blocks, data drains, and organization audit scope depend on the organization that owns a workspace."
    }), "\n", _jsx(_components.p, {
      children: "This guide covers the standard billing-disabled configuration. If billing is enabled, subscription gates apply and instance-organization variables are ignored."
    }), "\n", _jsx(_components.h2, {
      id: "enable-the-feature-set",
      children: "Enable the feature set"
    }), "\n", _jsx(_components.p, {
      children: "Set both the server flag and its browser twin, then restart the application:"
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
              children: "ENTERPRISE_ENABLED"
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
              children: "true"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "NEXT_PUBLIC_ENTERPRISE_ENABLED"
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
              children: "true"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["The server flag controls access and the server-resolved workspace settings. The browser twin also enables controls that read browser configuration directly, including SSO on the login page and the Function block's ", _jsx(_components.strong, {
        children: "Sandbox"
      }), " selector. On a Compose install or source checkout, ", _jsx(_components.code, {
        children: "bunx sim-setup doctor"
      }), " reports mismatched twins. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/verify",
        children: "Verify your install"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "Individual flags override the master switch. For example, to enable the suite with data drains disabled:"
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
              children: "ENTERPRISE_ENABLED"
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
              children: "true"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "NEXT_PUBLIC_ENTERPRISE_ENABLED"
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
              children: "true"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "DATA_DRAINS_ENABLED"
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
              children: "false"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "NEXT_PUBLIC_DATA_DRAINS_ENABLED"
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
              children: "false"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["You can also leave the master switch unset and enable individual features. The ", _jsx(_components.a, {
        href: "#feature-flag-reference",
        children: "feature flag reference"
      }), " lists them all."]
    }), "\n", _jsx(_components.h2, {
      id: "choose-an-organization-model",
      children: "Choose an organization model"
    }), "\n", _jsx(_components.h3, {
      id: "one-organization-for-the-instance",
      children: "One organization for the instance"
    }), "\n", _jsx(_components.p, {
      children: "Use this when everyone on the deployment belongs to the same company. Set the instance organization's name:"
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
        children: _jsx(_components.code, {
          children: _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "INSTANCE_ORG_NAME"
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
              children: "\"Acme Inc\""
            })]
          })
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "New accounts join it at signup, and their workspaces are created as organization-owned. Optionally set its slug and an existing account to own it:"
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
              children: "INSTANCE_ORG_SLUG"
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
              children: "acme-inc"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "INSTANCE_ORG_OWNER_EMAIL"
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
              children: "admin@acme.com"
            })]
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "The organization is created on the first signup after enabling this mode. If the owner email is unset or does not match an existing account, the account that triggers creation becomes the owner. Transfer ownership later through the Admin API if needed. Creation is idempotent across replicas."
    }), "\n", _jsx(_components.h4, {
      id: "backfill-existing-accounts-and-workspaces",
      children: "Backfill existing accounts and workspaces"
    }), "\n", _jsxs(_components.p, {
      children: ["Setting ", _jsx(_components.code, {
        children: "INSTANCE_ORG_NAME"
      }), " does not move existing accounts or workspaces. Run the consolidation script from the repository root. If the organization does not exist yet, provide an owner email that matches an ", _jsx(_components.strong, {
        children: "existing Sim account"
      }), ":"]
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
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "# Preview the changes"
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "DATABASE_URL"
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
              children: "..."
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "INSTANCE_ORG_NAME="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\"Acme Inc\""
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
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "INSTANCE_ORG_OWNER_EMAIL=admin@acme.com "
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
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "  bun"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " run"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " apps/sim/scripts/consolidate-users-into-organization.ts"
            })]
          }), "\n", _jsx(_components.span, {
            className: "line"
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "# Apply the same changes"
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "DATABASE_URL"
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
              children: "..."
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "INSTANCE_ORG_NAME="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\"Acme Inc\""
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
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "INSTANCE_ORG_OWNER_EMAIL=admin@acme.com "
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
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "  bun"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " run"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " apps/sim/scripts/consolidate-users-into-organization.ts"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --apply"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["The script adds accounts to the organization and attaches their workspaces. It is a dry run unless you pass ", _jsx(_components.code, {
        children: "--apply"
      }), ", and is safe to rerun. Accounts already in another organization are reported and skipped because an account can belong to only one organization. When the instance organization already exists, the script uses its current owner."]
    }), "\n", _jsx(_components.h3, {
      id: "separate-organizations-managed-through-the-admin-api",
      children: "Separate organizations managed through the Admin API"
    }), "\n", _jsxs(_components.p, {
      children: ["Leave ", _jsx(_components.code, {
        children: "INSTANCE_ORG_NAME"
      }), " unset when one deployment serves multiple teams. Create organizations, add members, and attach workspaces through the Admin API."]
    }), "\n", _jsx(_components.p, {
      children: "Generate an admin key once:"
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
        children: _jsx(_components.code, {
          children: _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "openssl"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " rand"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -hex"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " 32"
            })]
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Persist that value as ", _jsx(_components.code, {
        children: "ADMIN_API_KEY"
      }), " in the ", _jsx(_components.strong, {
        children: "application's environment"
      }), ", then restart the application. Use the same value in the shell or client issuing the following requests:"]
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
        children: _jsx(_components.code, {
          children: _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "ADMIN_API_KEY"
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
              children: "'<the-same-key-configured-on-the-application>'"
            })]
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Generating or assigning a value in the caller's shell does not configure the running application. Requests use the exact ", _jsx(_components.code, {
        children: "x-admin-key"
      }), " header."]
    }), "\n", _jsxs(Steps, {
      children: [_jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "create-an-organization",
          children: "Create an organization"
        }), _jsx(_components.p, {
          children: "The owner account must exist and must not belong to another organization."
        }), _jsx(_Fragment, {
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
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "curl"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " -X"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " POST"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " https://sim.example.com/api/v1/admin/organizations"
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
                  children: "  -H"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \"x-admin-key: "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$ADMIN_API_KEY"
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
                  children: "  -H"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \"Content-Type: application/json\""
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
                  children: "  -d"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " '{\"name\": \"Acme Inc\", \"ownerId\": \"user_123\", \"slug\": \"acme-inc\"}'"
                })]
              })]
            })
          })
        }), _jsxs(_components.p, {
          children: ["Use the returned organization ID as ", _jsx(_components.code, {
            children: "ORG_ID"
          }), " in subsequent commands. Creating the organization does not attach a workspace."]
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "add-members",
          children: "Add members"
        }), _jsx(_Fragment, {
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
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "curl"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " -X"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " POST"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " https://sim.example.com/api/v1/admin/organizations/"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$ORG_ID"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "/members"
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
                  children: "  -H"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \"x-admin-key: "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$ADMIN_API_KEY"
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
                  children: "  -H"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \"Content-Type: application/json\""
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
                  children: "  -d"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " '{\"userId\": \"user_456\", \"role\": \"member\"}'"
                })]
              })]
            })
          })
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "attach-a-workspace",
          children: "Attach a workspace"
        }), _jsx(_components.p, {
          children: "Enterprise settings apply only to workspaces the organization owns. Generate a fresh UUID for each new move. From the repository root:"
        }), _jsx(_Fragment, {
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
                  children: "OPERATION_ID"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "=$("
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "bun"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " -e"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " 'import { generateId } from \"@sim/utils/id\"; process.stdout.write(generateId())'"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ")"
                })]
              }), "\n", _jsx(_components.span, {
                className: "line"
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "curl"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " -X"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " POST"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " https://sim.example.com/api/v1/admin/dashboard/workspaces/"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$WORKSPACE_ID"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "/move"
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
                  children: "  -H"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \"x-admin-key: "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$ADMIN_API_KEY"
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
                  children: "  -H"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \"Content-Type: application/json\""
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
                  children: "  -d"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \"{"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "\\\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "operationId"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "\\\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: ": "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "\\\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$OPERATION_ID"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "\\\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: ", "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "\\\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "destinationOrganizationId"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "\\\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: ": "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "\\\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$ORG_ID"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "\\\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "}\""
                })]
              })]
            })
          })
        }), _jsxs(_components.p, {
          children: ["Keep the same ", _jsx(_components.code, {
            children: "OPERATION_ID"
          }), " when retrying this move; generate a new one only for a new operation. Inspect ", _jsx(_components.code, {
            children: "data.followUpJobs"
          }), " in the response for pending or failed follow-up work. Check it again with:"]
        }), _jsx(_Fragment, {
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
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "curl"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \"https://sim.example.com/api/v1/admin/dashboard/workspaces/"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$WORKSPACE_ID"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "/move-operations/"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$OPERATION_ID"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "?destinationOrganizationId="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$ORG_ID"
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
                  children: "  -H"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \"x-admin-key: "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$ADMIN_API_KEY"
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
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "configure-organization-settings",
          children: "Configure organization settings"
        }), _jsx(_components.p, {
          children: "Use the Settings UI or these API requests:"
        }), _jsxs(Tabs, {
          items: ['Branding', 'Data retention', 'Session policy'],
          children: [_jsx(Tab, {
            value: "Branding",
            children: _jsx(_Fragment, {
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
                        "--shiki-light": "#854D0E",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "curl"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#0E7490",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: " -X"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " PATCH"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " https://sim.example.com/api/v1/admin/organizations/"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#0E7490",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: "$ORG_ID"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "/whitelabel"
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
                      children: "  -H"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: " \"x-admin-key: "
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#0E7490",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: "$ADMIN_API_KEY"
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
                      children: "  -H"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: " \"Content-Type: application/json\""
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
                      children: "  -d"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: " '{\"brandName\": \"Acme AI\", \"hidePoweredBySim\": true}'"
                    })]
                  })]
                })
              })
            })
          }), _jsx(Tab, {
            value: "Data retention",
            children: _jsx(_Fragment, {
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
                        "--shiki-light": "#854D0E",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "curl"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#0E7490",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: " -X"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " PATCH"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " https://sim.example.com/api/v1/admin/organizations/"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#0E7490",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: "$ORG_ID"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "/data-retention"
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
                      children: "  -H"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: " \"x-admin-key: "
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#0E7490",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: "$ADMIN_API_KEY"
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
                      children: "  -H"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: " \"Content-Type: application/json\""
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
                      children: "  -d"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: " '{\"logRetentionHours\": 2160}'"
                    })]
                  })]
                })
              })
            })
          }), _jsx(Tab, {
            value: "Session policy",
            children: _jsx(_Fragment, {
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
                        "--shiki-light": "#854D0E",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "curl"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#0E7490",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: " -X"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " PATCH"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " https://sim.example.com/api/v1/admin/organizations/"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#0E7490",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: "$ORG_ID"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "/session-policy"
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
                      children: "  -H"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: " \"x-admin-key: "
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#0E7490",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: "$ADMIN_API_KEY"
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
                      children: "  -H"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: " \"Content-Type: application/json\""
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
                      children: "  -d"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: " '{\"maxSessionHours\": 168, \"idleTimeoutHours\": 48}'"
                    })]
                  })]
                })
              })
            })
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["When invitations are disabled with ", _jsx(_components.code, {
        children: "DISABLE_INVITATIONS"
      }), " and ", _jsx(_components.code, {
        children: "NEXT_PUBLIC_DISABLE_INVITATIONS"
      }), ", use the Admin API to manage organization membership and workspace access. Internal members join the organization. External workspace members receive access to a specific workspace without joining the organization."]
    }), "\n", _jsx(_components.h3, {
      id: "read-audit-logs-and-permission-groups",
      children: "Read audit logs and permission groups"
    }), "\n", _jsx(_components.p, {
      children: "Admin-key reads do not require an organization or Enterprise subscription:"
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
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "# Deployment audit entries, with filters also available in the UI"
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "curl"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \"https://sim.example.com/api/v1/admin/audit-logs?limit=50&workspaceId="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$WORKSPACE_ID"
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
              children: "  -H"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \"x-admin-key: "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$ADMIN_API_KEY"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
            })]
          }), "\n", _jsx(_components.span, {
            className: "line"
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "# One audit entry"
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "curl"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \"https://sim.example.com/api/v1/admin/audit-logs/"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$AUDIT_LOG_ID"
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
              children: "  -H"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \"x-admin-key: "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$ADMIN_API_KEY"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
            })]
          }), "\n", _jsx(_components.span, {
            className: "line"
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "# Permission groups, optionally scoped to an organization"
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "curl"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \"https://sim.example.com/api/v1/admin/access-control?organizationId="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$ORG_ID"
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
              children: "  -H"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \"x-admin-key: "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$ADMIN_API_KEY"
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
      children: ["The organization-scoped ", _jsx(_components.code, {
        children: "/api/v1/audit-logs"
      }), " endpoint uses an API key whose owner is an organization admin or owner. Use the admin endpoint when no organization exists yet. See ", _jsx(_components.a, {
        href: "/platform/enterprise/audit-logs",
        children: "Audit logs"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "delete-an-organization",
      children: "Delete an organization"
    }), "\n", _jsx(_components.p, {
      children: "Deleting an organization removes its memberships, invitations, permission groups, and organization settings. Its workspaces are detached and survive. A non-terminal subscription prevents deletion; cancel it first."
    }), "\n", _jsx(_components.p, {
      children: "Confirm the target by passing its exact slug:"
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
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "curl"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -X"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " DELETE"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \"https://sim.example.com/api/v1/admin/organizations/"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$ORG_ID"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "?confirmSlug=acme-inc\""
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
              children: "  -H"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \"x-admin-key: "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$ADMIN_API_KEY"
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
    }), "\n", _jsx(_components.h2, {
      id: "schedule-the-background-jobs",
      children: "Schedule the background jobs"
    }), "\n", _jsx(_components.p, {
      children: "Configure a scheduler to call the maintenance endpoints. Generate a cron secret:"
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
        children: _jsx(_components.code, {
          children: _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "openssl"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " rand"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -hex"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " 32"
            })]
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Persist the same value as ", _jsx(_components.code, {
        children: "CRON_SECRET"
      }), " on the application and its scheduler. Each endpoint requires ", _jsx(_components.code, {
        children: "Authorization: Bearer <CRON_SECRET>"
      }), " and returns ", _jsx(_components.code, {
        children: "401"
      }), " if the secret is unset or does not match."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Feature"
          }), _jsx(_components.th, {
            children: "Endpoint"
          }), _jsx(_components.th, {
            children: "Suggested schedule"
          }), _jsx(_components.th, {
            children: "Included in Helm and production Compose schedules"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Data drains"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GET /api/cron/run-data-drains"
            })
          }), _jsx(_components.td, {
            children: "Hourly"
          }), _jsx(_components.td, {
            children: "Yes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "SCIM reconciliation"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GET /api/cron/scim-reconcile"
            })
          }), _jsx(_components.td, {
            children: "Hourly"
          }), _jsx(_components.td, {
            children: "Yes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Retention: logs"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GET /api/logs/cleanup"
            })
          }), _jsx(_components.td, {
            children: "Daily"
          }), _jsx(_components.td, {
            children: "No"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Retention: soft deletes"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GET /api/cron/cleanup-soft-deletes"
            })
          }), _jsx(_components.td, {
            children: "Daily"
          }), _jsx(_components.td, {
            children: "No"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Retention: Chat tasks"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GET /api/cron/cleanup-tasks"
            })
          }), _jsx(_components.td, {
            children: "Daily"
          }), _jsx(_components.td, {
            children: "No"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Retention: file versions"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GET /api/cron/cleanup-file-versions"
            })
          }), _jsx(_components.td, {
            children: "Daily"
          }), _jsx(_components.td, {
            children: "No"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "OAuth token cleanup"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GET /api/cron/cleanup-oauth-tokens"
            })
          }), _jsx(_components.td, {
            children: "Hourly"
          }), _jsx(_components.td, {
            children: "Yes"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Included schedules still require the cron service to be configured and running. For an external scheduler, a request looks like:"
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
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "curl"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -H"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \"Authorization: Bearer "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$CRON_SECRET"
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
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "  https://sim.example.com/api/logs/cleanup"
            })
          })]
        })
      })
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Configuring retention windows and enabling deletion are separate actions. Set ", _jsx(_components.code, {
          children: "DATA_RETENTION_ENABLED=true"
        }), " to allow retention cleanup, and schedule the four retention endpoints yourself, for example through Helm's ", _jsx(_components.code, {
          children: "cronjobs.jobs"
        }), ". Neither the flag alone nor the shipped cron schedules expire retained product data. Billing-disabled deployments use only explicitly configured windows, without hosted-plan defaults."]
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Retention and data-drain work use the configured job backend. Without Trigger.dev, they have in-process execution paths; with Trigger.dev configured, external workers run the jobs. SCIM reconciliation runs directly through its authenticated cron endpoint and does not require Trigger.dev. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/background-jobs",
        children: "Background jobs"
      }), " for operational setup and ", _jsx(_components.a, {
        href: "/platform/enterprise/data-retention",
        children: "Data retention"
      }), " for effective policy."]
    }), "\n", _jsxs(_components.p, {
      children: ["OAuth token cleanup removes expired and revoked credentials independently of sign-in activity. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/authentication#sign-in-with-sim",
        children: "Sign in with Sim"
      }), " for provider configuration."]
    }), "\n", _jsx(_components.h2, {
      id: "feature-flag-reference",
      children: "Feature flag reference"
    }), "\n", _jsxs(_components.p, {
      children: ["Explicit individual flags override the master switch, including when set to ", _jsx(_components.code, {
        children: "false"
      }), ". With billing disabled and no enterprise flags set, custom branding, session policies, and the Sim Mailer inbox remain enabled by default. Other features require opt-in."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Feature"
          }), _jsx(_components.th, {
            children: "Server variable"
          }), _jsx(_components.th, {
            children: "Browser variable"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Enterprise suite"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "ENTERPRISE_ENABLED"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "NEXT_PUBLIC_ENTERPRISE_ENABLED"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Organizations"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "ORGANIZATIONS_ENABLED"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "NEXT_PUBLIC_ORGANIZATIONS_ENABLED"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Permission groups"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "ACCESS_CONTROL_ENABLED"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "NEXT_PUBLIC_ACCESS_CONTROL_ENABLED"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "SAML and OIDC sign-in"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SSO_ENABLED"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "NEXT_PUBLIC_SSO_ENABLED"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Directory provisioning"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SCIM_ENABLED"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "NEXT_PUBLIC_SCIM_ENABLED"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Custom branding — enabled by default"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "WHITELABELING_ENABLED"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "NEXT_PUBLIC_WHITELABELING_ENABLED"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Audit logs"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "AUDIT_LOGS_ENABLED"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "NEXT_PUBLIC_AUDIT_LOGS_ENABLED"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Insights"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "USAGE_MONITORING_ENABLED"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "NEXT_PUBLIC_USAGE_MONITORING_ENABLED"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Custom blocks"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "CUSTOM_BLOCKS_ENABLED"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "NEXT_PUBLIC_CUSTOM_BLOCKS_ENABLED"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Session policies — enabled by default"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SESSION_POLICIES_ENABLED"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "NEXT_PUBLIC_SESSION_POLICIES_ENABLED"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Retention deletion"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "DATA_RETENTION_ENABLED"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "NEXT_PUBLIC_DATA_RETENTION_ENABLED"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Data drains"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "DATA_DRAINS_ENABLED"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "NEXT_PUBLIC_DATA_DRAINS_ENABLED"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Credential groups"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "CREDENTIAL_GROUPS"
            })
          }), _jsx(_components.td, {
            children: "—"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Workspace forks"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "FORKING_ENABLED"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "NEXT_PUBLIC_FORKING_ENABLED"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Sim Mailer inbox — enabled by default"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "INBOX_ENABLED"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "NEXT_PUBLIC_INBOX_ENABLED"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Sandboxes"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SANDBOXES_ENABLED"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "NEXT_PUBLIC_SANDBOXES_ENABLED"
            })
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "sandbox-readiness",
      children: "Sandbox readiness"
    }), "\n", _jsxs(_components.p, {
      children: ["A Sandbox entitlement also requires a remote execution provider with credentials and an immutable Function base image. Until the server verifies readiness, the Function block offers no ", _jsx(_components.strong, {
        children: "Shell"
      }), " language, and ", _jsx(_components.strong, {
        children: "Settings → Sandboxes"
      }), " shows an upgrade notice instead of a sandbox list."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "NEXT_PUBLIC_SANDBOXES_ENABLED"
      }), " exposes the Function block's ", _jsx(_components.strong, {
        children: "Sandbox"
      }), " selector; it asserts readiness rather than checking it. Set it only after configuring the selected provider and Function base. ", _jsx(_components.code, {
        children: "bunx sim-setup doctor"
      }), " compares it with provider readiness."]
    }), "\n", _jsxs(_components.p, {
      children: ["JavaScript without ", _jsx(_components.code, {
        children: "import"
      }), ", ", _jsx(_components.code, {
        children: "require"
      }), ", a selected sandbox, or a sandbox file-path reference runs in local Node child workers in the app container when Sandbox flags are off. Python, Shell, JavaScript with external imports, and selected custom Sandboxes require the remote Function base and fail with a configuration error until it is ready. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/sandboxes",
        children: "Sandboxes"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "verify-the-setup",
      children: "Verify the setup"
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
            children: "A settings section is missing"
          }), _jsx(_components.td, {
            children: "Check its server flag and restart the app after changing environment variables. These values load at boot; a rebuild is not needed."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "The login page has no SSO option, or Function has no Sandbox selector"
          }), _jsxs(_components.td, {
            children: ["Set the matching ", _jsx(_components.code, {
              children: "NEXT_PUBLIC_"
            }), " flag. Run ", _jsx(_components.code, {
              children: "bunx sim-setup doctor"
            }), " to check twins and Sandbox readiness."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Settings → Sandboxes"
            }), " shows an upgrade notice"]
          }), _jsx(_components.td, {
            children: "Check Sandbox entitlement, provider credentials, and the immutable Function base."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "An enabled feature has no effect in a workspace"
          }), _jsx(_components.td, {
            children: "Confirm that the workspace belongs to an organization. Use the backfill or workspace move procedure if needed."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Retention deletes nothing"
          }), _jsxs(_components.td, {
            children: ["Check ", _jsx(_components.code, {
              children: "DATA_RETENTION_ENABLED"
            }), ", explicit windows, scheduler requests, and ", _jsx(_components.code, {
              children: "CRON_SECRET"
            }), "."]
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "To inspect workspace ownership:"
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
        children: _jsx(_components.code, {
          children: _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "SELECT"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " id, "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "name"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ", workspace_mode, organization_id "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "FROM"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " workspace;"
            })]
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["A workspace with ", _jsx(_components.code, {
        children: "personal"
      }), " mode or a null ", _jsx(_components.code, {
        children: "organization_id"
      }), " does not inherit organization branding, PII redaction, permission groups, or drains."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/environment-variables",
          children: "Environment variables"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/sso",
          children: "Single sign-on"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/access-control",
          children: "Permission groups"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/permissions",
          children: "Roles and permissions"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/workspaces",
          children: "Workspaces"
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
