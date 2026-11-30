import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {Step, Steps} from '@/components/ui/steps';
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
      children: "A Snowflake connection holds your account host and how Sim signs in to it:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Option"
          }), _jsx(_components.th, {
            children: "What Sim stores"
          }), _jsx(_components.th, {
            children: "When to use it"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Service user (keyless, via Sim OIDC)"
            })
          }), _jsx(_components.td, {
            children: "Nothing secret: the account host only"
          }), _jsx(_components.td, {
            children: "Recommended where available. No token to rotate, expire, or leak."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Key pair (RSA private key)"
            })
          }), _jsx(_components.td, {
            children: "The user's private key"
          }), _jsx(_components.td, {
            children: "Any account, including organization connections and deployments without keyless support. Nothing expires, and the key works only for the user holding its public key."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Programmatic access token"
            })
          }), _jsx(_components.td, {
            children: "A programmatic access token (PAT)"
          }), _jsxs(_components.td, {
            children: ["Any account, and deployments without keyless support. The token belongs to one user; use ", _jsx(_components.code, {
              children: "ROLE_RESTRICTION"
            }), " to limit it to a role with the access your workflows need."]
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Sim stores the connection as one credential. Once it is added, every Snowflake block picks it from a dropdown — and the block's database, schema, table, warehouse, role, file-format, and procedure fields become pickers that list what the token can actually see."
    }), "\n", _jsx(_components.h2, {
      id: "keyless-service-user",
      children: "Set up a keyless service user"
    }), "\n", _jsxs(_components.p, {
      children: ["Snowflake's ", _jsx(_components.a, {
        href: "https://docs.snowflake.com/en/user-guide/workload-identity-federation",
        children: "workload identity federation"
      }), " lets a service user trust an OpenID Connect issuer instead of holding a password or token. Sim signs a short-lived token for your connection on every run, and Snowflake accepts it only for the service user created with Sim's issuer and this connection's subject."]
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In Sim, add a ", _jsx(_components.strong, {
            children: "Snowflake"
          }), " connection, choose ", _jsx(_components.strong, {
            children: "Service user (keyless, via Sim OIDC)"
          }), ", and enter the account host (", _jsx(_components.code, {
            children: "myorg-myaccount.snowflakecomputing.com"
          }), "). The dialog shows the issuer, audience, and subject for this connection, and the statement to run."]
        })
      }), _jsxs(Step, {
        children: [_jsx(_components.p, {
          children: "A user whose role can create users (for example USERADMIN) runs the statement from the dialog. If SIM_WORKFLOWS already exists, change the name in the statement you run and in the follow-up GRANT and ALTER commands below. It looks like this:"
        }), _jsx(_Fragment, {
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
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "CREATE"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " USER"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " SIM_WORKFLOWS"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "  WORKLOAD_IDENTITY "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " ("
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "    TYPE"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " ="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " OIDC"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "    ISSUER "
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
                  children: " '<issuer from the dialog>'"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "    SUBJECT"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " ="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " '<subject from the dialog>'"
                })]
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "  )"
                })
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "  TYPE"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " ="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " SERVICE"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ";"
                })]
              })]
            })
          })
        }), _jsxs(_components.p, {
          children: ["By default the audience is ", _jsx(_components.code, {
            children: "snowflakecomputing.com"
          }), ", Snowflake's default, so the statement needs no ", _jsx(_components.code, {
            children: "OIDC_AUDIENCE_LIST"
          }), ". That audience is shared by every Snowflake account, so Snowflake recommends one scoped to your account. To use one, enter it in the dialog's ", _jsx(_components.strong, {
            children: "Audience"
          }), " field (for example your account URL, up to 255 letters, digits, and ", _jsx(_components.code, {
            children: ". _ ~ : / ? # @ & + = % -"
          }), "), and the statement lists it:"]
        }), _jsx(_Fragment, {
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
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "    SUBJECT"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " ="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " '<subject from the dialog>'"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "    OIDC_AUDIENCE_LIST "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " ("
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "'<your audience>'"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ")"
                })]
              })]
            })
          })
        }), _jsxs(_components.p, {
          children: ["Snowflake can't change ", _jsx(_components.code, {
            children: "OIDC_AUDIENCE_LIST"
          }), " on an existing workload identity, so to change the audience later, recreate the user's workload identity with the new value, then reconnect in Sim with the same audience."]
        })]
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Grant the user a role with the access your workflows need and make it the default, for example ", _jsx(_components.code, {
            children: "GRANT ROLE SIM_WORKFLOW_ROLE TO USER SIM_WORKFLOWS;"
          }), " and ", _jsx(_components.code, {
            children: "ALTER USER SIM_WORKFLOWS SET DEFAULT_ROLE = SIM_WORKFLOW_ROLE;"
          }), ". If a network policy or authentication policy applies to the user, it must allow Sim's egress and workload identity."]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Save. Sim signs a token, sends it to your account's SQL API, and runs the same identity statement as for a token. Nothing is saved unless Snowflake accepts it."
        })
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Snowflake requires each issuer and subject pair to be unique in an account, and matches the subject exactly, so the service user trusts this connection and no other Sim credential. Reconnecting a keyless connection keeps its subject by default, so the service user keeps working; if you choose ", _jsx(_components.strong, {
        children: "Issue a new subject"
      }), ", update the user with the new one before saving."]
    }), "\n", _jsx(_components.h3, {
      id: "keyless-api-cli",
      children: "From the API or CLI"
    }), "\n", _jsxs(_components.p, {
      children: ["Run ", _jsx(_components.code, {
        children: "sim credentials keyless-subject snowflake-service-account"
      }), ", trust the printed subject as above, then add ", _jsx(_components.code, {
        children: "host"
      }), " (and ", _jsx(_components.code, {
        children: "audience"
      }), ", if you listed one in ", _jsx(_components.code, {
        children: "OIDC_AUDIENCE_LIST"
      }), ") to its ", _jsx(_components.code, {
        children: "keylessConfig"
      }), " and pass it to ", _jsx(_components.code, {
        children: "sim credentials create snowflake-service-account"
      }), ". See ", _jsx(_components.a, {
        href: "/cli/credentials",
        children: "the CLI credentials reference"
      }), " for the full two-step example; the proof expires after 24 hours and works only for the user who requested it. Sim holds an unsaved subject for you for 30 days, so a trust configuration that takes longer to apply still works: reopening the connect dialog offers the same subject, and ", _jsx(_components.code, {
        children: "--subject <subject>"
      }), " renews its proof from the CLI."]
    }), "\n", _jsx(_components.h3, {
      id: "self-hosted-deployments",
      children: "Self-hosted deployments"
    }), "\n", _jsxs(_components.p, {
      children: ["Keyless connections need ", _jsx(_components.code, {
        children: "WORKLOAD_IDENTITY_SIGNING_KEY"
      }), " set and an ", _jsx(_components.code, {
        children: "https"
      }), " issuer Snowflake can reach over the public internet. See ", _jsx(_components.a, {
        href: "/integrations/aws-credentials#self-hosted-deployments",
        children: "AWS credentials"
      }), " for the settings. Snowflake caches an issuer's signing keys for up to ", _jsx(_components.strong, {
        children: "60 minutes"
      }), ", so when rotating the signing key, publish the new key (", _jsx(_components.code, {
        children: "WORKLOAD_IDENTITY_PREVIOUS_KEY"
      }), ") at least 60 minutes before Sim starts signing with it. A shorter wait fails runs until Snowflake refreshes its cache."]
    }), "\n", _jsx(_components.h2, {
      id: "programmatic-access-token",
      children: "Use a programmatic access token"
    }), "\n", _jsx(_components.h3, {
      id: "prerequisites",
      children: "Prerequisites"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: ["A Snowflake user you can generate a token for. For another user or a service user, your role needs ", _jsx(_components.code, {
          children: "OWNERSHIP"
        }), " or ", _jsx(_components.code, {
          children: "MODIFY PROGRAMMATIC AUTHENTICATION METHODS"
        }), " on that user."]
      }), "\n", _jsxs(_components.li, {
        children: ["Your account host — the ", _jsx(_components.code, {
          children: "<account_identifier>.snowflakecomputing.com"
        }), " hostname, for example ", _jsx(_components.code, {
          children: "myorg-myaccount.snowflakecomputing.com"
        }), ". Snowsight shows it under ", _jsx(_components.strong, {
          children: "Account details"
        }), "."]
      }), "\n", _jsx(_components.li, {
        children: "A network policy covering the user, or an authentication policy that waives the requirement (see below)."
      }), "\n"]
    }), "\n", _jsxs(Callout, {
      type: "warn",
      children: [_jsxs(_components.p, {
        children: ["Snowflake's ", _jsx(_components.strong, {
          children: "network policy"
        }), " requirement varies by user type, and getting it wrong is the most common reason a token is rejected:"]
      }), _jsxs(_components.ul, {
        children: ["\n", _jsxs(_components.li, {
          children: [_jsx(_components.code, {
            children: "TYPE = PERSON"
          }), " — you can generate a token without a network policy, but the user ", _jsx(_components.strong, {
            children: "must"
          }), " be covered by one to authenticate with it."]
        }), "\n", _jsxs(_components.li, {
          children: [_jsx(_components.code, {
            children: "TYPE = SERVICE"
          }), " and ", _jsx(_components.code, {
            children: "TYPE = LEGACY_SERVICE"
          }), " — a network policy is required to generate ", _jsx(_components.strong, {
            children: "and"
          }), " to use a token."]
        }), "\n", _jsxs(_components.li, {
          children: [_jsx(_components.code, {
            children: "TYPE = SERVICE_AGENT"
          }), " — exempt; generate and use freely."]
        }), "\n"]
      }), _jsxs(_components.p, {
        children: ["If your account has no network policy, either create one (allowing Sim's egress) or set ", _jsx(_components.code, {
          children: "NETWORK_POLICY_EVALUATION = ENFORCED_NOT_REQUIRED"
        }), " on an authentication policy applied to the user."]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "creating-the-token",
      children: "Create the token"
    }), "\n", _jsx(_components.h4, {
      id: "option-1--snowsight",
      children: "Option 1 — Snowsight"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.strong, {
            children: "Governance & security"
          }), " → ", _jsx(_components.strong, {
            children: "Users & roles"
          }), " and select the user the workflow should run as"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Under ", _jsx(_components.strong, {
            children: "Programmatic access tokens"
          }), ", click ", _jsx(_components.strong, {
            children: "Generate new token"
          })]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Give it a name, select a role restriction, and set the expiry in days. Snowsight requires a role for service users; person users can choose any of their roles unless policy requires a restriction"
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Copy the token secret. Snowflake shows it ", _jsx(_components.strong, {
            children: "once"
          }), ", at creation"]
        })
      })]
    }), "\n", _jsx(_components.h4, {
      id: "option-2--sql",
      children: "Option 2 — SQL"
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
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "ALTER"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " USER"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " my_service_user "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "ADD"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " PROGRAMMATIC ACCESS TOKEN sim_workflows"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "  ROLE_RESTRICTION "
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
              children: " 'SIM_WORKFLOW_ROLE'"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "  DAYS_TO_EXPIRY "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " 90"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ";"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Without an authentication-policy override, ", _jsx(_components.code, {
        children: "DAYS_TO_EXPIRY"
      }), " defaults to 15 days and cannot exceed 365. A ", _jsx(_components.code, {
        children: "PAT_POLICY"
      }), " can change the default with ", _jsx(_components.code, {
        children: "DEFAULT_EXPIRY_IN_DAYS"
      }), " or lower the ceiling with ", _jsx(_components.code, {
        children: "MAX_EXPIRY_IN_DAYS"
      }), ". ", _jsx(_components.strong, {
        children: "A token can never be non-expiring"
      }), ", and the value cannot be changed after creation — to extend it, generate a new token and swap the credential in Sim. Plan the rotation when you create it."]
    }), "\n", _jsxs(_components.p, {
      children: ["Service users (", _jsx(_components.code, {
        children: "TYPE = SERVICE"
      }), ", ", _jsx(_components.code, {
        children: "LEGACY_SERVICE"
      }), ", or ", _jsx(_components.code, {
        children: "SERVICE_AGENT"
      }), ") ", _jsx(_components.strong, {
        children: "must"
      }), " set ", _jsx(_components.code, {
        children: "ROLE_RESTRICTION"
      }), ", unless an authentication policy exempts them. For person users it is optional but recommended: a restricted token can only ever act as that one role."]
    }), "\n", _jsxs(_components.p, {
      children: ["If an authentication policy applies to the user, ", _jsx(_components.code, {
        children: "'PROGRAMMATIC_ACCESS_TOKEN'"
      }), " must appear in its ", _jsx(_components.code, {
        children: "AUTHENTICATION_METHODS"
      }), " list, otherwise the token is refused."]
    }), "\n", _jsx(_components.h3, {
      id: "adding-the-credential-to-sim",
      children: "Add the credential to Sim"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Add a ", _jsx(_components.strong, {
            children: "Snowflake"
          }), " block to a workflow, open the credential dropdown, add a connection, and choose ", _jsx(_components.strong, {
            children: "Programmatic access token"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Enter the ", _jsx(_components.strong, {
            children: "account host"
          }), " (", _jsx(_components.code, {
            children: "myorg-myaccount.snowflakecomputing.com"
          }), ") and paste the ", _jsx(_components.strong, {
            children: "token"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Save. Sim verifies the credential by running ", _jsx(_components.code, {
            children: "SELECT CURRENT_USER(), CURRENT_ACCOUNT(), CURRENT_ROLE()"
          }), " over the SQL API — a metadata-only statement that needs no running warehouse. A wrong host is reported separately. Authentication failures can also mean an expired token, a blocking network policy, or unavailable SQL API access."]
        })
      })]
    }), "\n", _jsx(_components.p, {
      children: "The host and the token are encrypted before being stored, and the token is never returned to the browser — the block sends a credential id and Sim resolves it server-side. Keyless tokens are signed on Sim's servers at run time and never stored."
    }), "\n", _jsx(_components.h2, {
      id: "key-pair",
      children: "Use a key pair"
    }), "\n", _jsxs(_components.p, {
      children: ["Snowflake ", _jsx(_components.a, {
        href: "https://docs.snowflake.com/en/user-guide/key-pair-auth",
        children: "key-pair authentication"
      }), " lets a user sign in with an RSA key instead of a password or token. Sim stores the private key encrypted and, on every run, signs a JWT with it that Snowflake accepts for up to an hour, sent with the ", _jsx(_components.code, {
        children: "KEYPAIR_JWT"
      }), " token type of the ", _jsx(_components.a, {
        href: "https://docs.snowflake.com/en/developer-guide/sql-api/authenticating",
        children: "SQL API"
      }), "."]
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Generate an unencrypted 2048-bit key: ", _jsx(_components.code, {
            children: "openssl genrsa 2048 | openssl pkcs8 -topk8 -inform PEM -out rsa_key.p8 -nocrypt"
          }), ", then its public key: ", _jsx(_components.code, {
            children: "openssl rsa -in rsa_key.p8 -pubout -out rsa_key.pub"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Assign the public key to the user (without the PEM delimiter lines): ", _jsx(_components.code, {
            children: "ALTER USER SIM_WORKFLOWS SET RSA_PUBLIC_KEY = 'MIIBIjANBgkqh...';"
          }), ". Grant the user a role and set it as its default role."]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In Sim, add a Snowflake connection, choose ", _jsx(_components.strong, {
            children: "Key pair (RSA private key)"
          }), ", and enter the ", _jsx(_components.strong, {
            children: "account host"
          }), ", the ", _jsx(_components.strong, {
            children: "user"
          }), ", and the contents of ", _jsx(_components.code, {
            children: "rsa_key.p8"
          })]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Save. Sim signs a JWT and runs the same verification statement as for a token, so a wrong user, key, or host is reported before anything is saved."
        })
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["The JWT names the account from the host (its first label, such as ", _jsx(_components.code, {
        children: "MYORG-MYACCOUNT"
      }), " or the locator ", _jsx(_components.code, {
        children: "XY12345"
      }), " without region) and the user in uppercase. An account name with underscores works from either of its hostnames: ", _jsx(_components.code, {
        children: "myorg-my_account"
      }), " and ", _jsx(_components.code, {
        children: "myorg-my-account"
      }), " both sign in as ", _jsx(_components.code, {
        children: "MYORG-MY_ACCOUNT"
      }), ". To rotate, assign the new public key as ", _jsx(_components.code, {
        children: "RSA_PUBLIC_KEY_2"
      }), ", select ", _jsx(_components.strong, {
        children: "Reconnect"
      }), " in Sim with the new private key, then unset the old public key."]
    }), "\n", _jsx(_components.h2, {
      id: "using-the-credential-in-workflows",
      children: "Use the credential in workflows"
    }), "\n", _jsx(_components.p, {
      children: "Select the credential on any Snowflake block. You never enter the host again: every tool derives its endpoint from the host stored on the credential."
    }), "\n", _jsx(_components.p, {
      children: "With a credential selected, these fields become pickers backed by metadata-only statements:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Field"
          }), _jsx(_components.th, {
            children: "Lists"
          }), _jsx(_components.th, {
            children: "Needs"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Database"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SHOW DATABASES"
            })
          }), _jsx(_components.td, {
            children: "credential"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Schema"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SHOW SCHEMAS IN DATABASE"
            })
          }), _jsx(_components.td, {
            children: "database"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Table"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SHOW TABLES IN SCHEMA"
            })
          }), _jsx(_components.td, {
            children: "database, schema"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Warehouse"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SHOW WAREHOUSES"
            })
          }), _jsx(_components.td, {
            children: "credential"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Execution role"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "CURRENT_AVAILABLE_ROLES()"
            })
          }), _jsx(_components.td, {
            children: "credential"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Named file format"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SHOW FILE FORMATS IN SCHEMA"
            })
          }), _jsx(_components.td, {
            children: "database, schema"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Procedure"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SHOW PROCEDURES IN SCHEMA"
            })
          }), _jsx(_components.td, {
            children: "database, schema"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Pickers use the connection's effective role: its restricted role when set, otherwise the user's default role. They do not apply the execution role selected on the block. An empty list can indicate a privilege gap. Switch any field to advanced mode to type a name directly or reference an upstream block's output instead."
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Unload Data requires a table or view."
      }), " To export a query result, create a view or use ", _jsx(_components.code, {
        children: "CREATE TABLE AS SELECT"
      }), " through Execute SQL, then unload that object."]
    }), "\n", _jsx(_components.h2, {
      id: "rotating-and-revoking",
      children: "Rotate or revoke tokens"
    }), "\n", _jsxs(_components.p, {
      children: ["A token's expiry is fixed at creation. To rotate, generate a new token on the same user and select ", _jsx(_components.strong, {
        children: "Reconnect"
      }), " on the credential in Sim and paste the replacement — the old one stays valid until it expires, is disabled, or is removed. ", _jsx(_components.code, {
        children: "ALTER USER ... REMOVE PROGRAMMATIC ACCESS TOKEN <name>"
      }), " revokes immediately and cannot be undone."]
    }), "\n", _jsx(_components.h2, {
      id: "troubleshooting",
      children: "Troubleshooting"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Problem"
          }), _jsx(_components.th, {
            children: "What to check"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Keyless: \"Snowflake did not accept Sim's token\""
          }), _jsxs(_components.td, {
            children: ["No user in this account was created with exactly the issuer and subject from the dialog, the user is not ", _jsx(_components.code, {
              children: "TYPE = SERVICE"
            }), ", or a network or authentication policy blocks it. Run ", _jsx(_components.code, {
              children: "SHOW USER WORKLOAD IDENTITY AUTHENTICATION METHODS FOR USER SIM_WORKFLOWS"
            }), " to compare."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Keyless: error 099706 when creating the user"
          }), _jsxs(_components.td, {
            children: ["Another user in the account already has this issuer and subject. Find it with ", _jsx(_components.code, {
              children: "SHOW USER WORKLOAD IDENTITY AUTHENTICATION METHODS"
            }), " and remove it, or reconnect with a new subject."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Keyless: runs fail for up to an hour after a signing-key rotation"
          }), _jsxs(_components.td, {
            children: ["Snowflake had not yet seen the new key. Publish a new key at least 60 minutes before signing with it (see ", _jsx(_components.a, {
              href: "#self-hosted-deployments",
              children: "Self-hosted deployments"
            }), ")."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Keyless option missing"
          }), _jsx(_components.td, {
            children: "The deployment has no workload-identity signing key, or the connection belongs to an organization rather than a workspace. Use a key pair or a programmatic access token."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Key pair: \"Snowflake did not accept a token signed with this key\""
          }), _jsxs(_components.td, {
            children: ["The user's ", _jsx(_components.code, {
              children: "RSA_PUBLIC_KEY"
            }), " (or ", _jsx(_components.code, {
              children: "RSA_PUBLIC_KEY_2"
            }), ") is not this key's public key, the user name is wrong, or a network or authentication policy blocks it. Compare ", _jsx(_components.code, {
              children: "DESC USER SIM_WORKFLOWS"
            }), " (", _jsx(_components.code, {
              children: "RSA_PUBLIC_KEY_FP"
            }), ") with the key's fingerprint."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Key pair: the private key is refused"
          }), _jsxs(_components.td, {
            children: ["Sim needs an unencrypted PEM RSA private key of 2048 to 4096 bits. Convert an encrypted key with ", _jsx(_components.code, {
              children: "openssl pkcs8 -in rsa_key.p8 -nocrypt -out rsa_key_unencrypted.p8"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Lost token secret"
          }), _jsx(_components.td, {
            children: "Snowflake shows it only at creation. Generate a replacement and reconnect the credential in Sim."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Authentication fails"
          }), _jsx(_components.td, {
            children: "Check expiry or revocation, the user's network policy and Sim's egress, permitted authentication methods, role restriction, and SQL API access."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Wrong host"
          }), _jsxs(_components.td, {
            children: ["Use the account's Snowflake hostname (", _jsx(_components.code, {
              children: ".snowflakecomputing.com"
            }), ", or ", _jsx(_components.code, {
              children: ".snowflakecomputing.cn"
            }), " for accounts in China). Sim reports a host error separately when the verification endpoint returns ", _jsx(_components.code, {
              children: "404"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Empty picker"
          }), _jsx(_components.td, {
            children: "Check privileges under the token's effective role. The block's execution role is not applied to metadata pickers; use advanced mode to enter a name when appropriate."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "A second account is needed"
          }), _jsx(_components.td, {
            children: "Add another credential. Each token and stored host target one Snowflake account."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Token limit reached"
          }), _jsx(_components.td, {
            children: "Snowflake allows 15 unexpired PATs per user, including disabled tokens. Remove an unused token before creating another."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["See Snowflake's ", _jsx(_components.a, {
        href: "https://docs.snowflake.com/en/user-guide/programmatic-access-tokens",
        children: "PAT requirements and limits"
      }), ". Metadata pickers and the credential check use warehouse-free statements; data queries and other operations can have separate Snowflake costs."]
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
