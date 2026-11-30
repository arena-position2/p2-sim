import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {Step, Steps} from '@/components/ui/steps';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    em: "em",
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
    children: [_jsx(_components.p, {
      children: "Connect Salesforce through an External Client App and a dedicated integration user. Sim supports client credentials and JWT bearer authentication; API calls use the selected integration user's profile and permission sets."
    }), "\n", _jsxs(_components.p, {
      children: ["An ", _jsx(_components.strong, {
        children: "API-only"
      }), " integration user cannot complete interactive OAuth. Both server-to-server flows support that user type."]
    }), "\n", _jsx(_components.p, {
      children: "Sim supports both server-to-server flows. Pick one:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Feature"
          }), _jsx(_components.th, {
            children: _jsx(_components.strong, {
              children: "Client credentials"
            })
          }), _jsx(_components.th, {
            children: _jsx(_components.strong, {
              children: "JWT bearer"
            })
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "What Sim stores"
          }), _jsxs(_components.td, {
            children: ["Consumer key + ", _jsx(_components.strong, {
              children: "consumer secret"
            })]
          }), _jsxs(_components.td, {
            children: ["Consumer key + ", _jsx(_components.strong, {
              children: "private key"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Who calls run as"
          }), _jsxs(_components.td, {
            children: ["The app's ", _jsx(_components.strong, {
              children: "Run As"
            }), " user"]
          }), _jsxs(_components.td, {
            children: ["The ", _jsx(_components.strong, {
              children: "username"
            }), " you name in Sim"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Salesforce setup"
          }), _jsx(_components.td, {
            children: "Enable Client Credentials Flow, set Run As"
          }), _jsx(_components.td, {
            children: "Upload a certificate, pre-authorize the user"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Pick it when"
          }), _jsx(_components.td, {
            children: "You want the simplest setup"
          }), _jsx(_components.td, {
            children: "Your security policy forbids shared secrets, or you want one app to serve several integration users"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Both flows authenticate the Salesforce tools as an integration user. The user's license and permissions determine which operations can succeed."
    }), "\n", _jsx(_components.h2, {
      id: "prerequisites",
      children: "Prerequisites"
    }), "\n", _jsxs(_components.p, {
      children: ["You need a Salesforce ", _jsx(_components.strong, {
        children: "admin"
      }), " to create the External Client App and the integration user. Every API call Sim makes runs with the integration user's permissions, so plan that user's profile and permission sets deliberately."]
    }), "\n", _jsx(_components.h2, {
      id: "setting-up-the-external-client-app",
      children: "Set up the External Client App"
    }), "\n", _jsx(_components.h3, {
      id: "1-create-a-dedicated-integration-user",
      children: "1. Create a dedicated integration user"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In Salesforce, go to ", _jsx(_components.strong, {
            children: "Setup"
          }), " → ", _jsx(_components.strong, {
            children: "Users"
          }), " → ", _jsx(_components.strong, {
            children: "New User"
          }), ". Set ", _jsx(_components.strong, {
            children: "License"
          }), " to ", _jsx(_components.strong, {
            children: "Salesforce Integration"
          }), " (an API-only license, where available in your org) and ", _jsx(_components.strong, {
            children: "Profile"
          }), " to ", _jsx(_components.strong, {
            children: "Minimum Access - API Only Integrations"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Create a permission set backed by the ", _jsx(_components.strong, {
            children: "Salesforce API Integration"
          }), " permission set license, grant it the object and field permissions your workflows need (least privilege), and assign it to the user"]
        })
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["If your org doesn't have Salesforce Integration licenses, any standard user with the ", _jsx(_components.strong, {
        children: "API Enabled"
      }), " permission works too — but a dedicated API-only user keeps the credential's access explicit and auditable."]
    }), "\n", _jsx(_components.h3, {
      id: "2-create-the-external-client-app",
      children: "2. Create the External Client App"
    }), "\n", _jsx(_components.p, {
      children: "External Client Apps are Salesforce's current-generation connected apps and the default way to create new OAuth apps."
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Go to ", _jsx(_components.strong, {
            children: "Setup"
          }), " → ", _jsx(_components.strong, {
            children: "External Client App Manager"
          }), " → ", _jsx(_components.strong, {
            children: "New External Client App"
          }), ", give the app a name and contact email, and keep it local to your org (not packaged for distribution)"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open the app's ", _jsx(_components.strong, {
            children: "Edit Settings"
          }), " → ", _jsx(_components.strong, {
            children: "API (Enable OAuth Settings)"
          }), " section and turn on ", _jsx(_components.strong, {
            children: "Enable OAuth"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Enter any placeholder ", _jsx(_components.strong, {
            children: "Callback URL"
          }), " (e.g. ", _jsx(_components.code, {
            children: "https://login.salesforce.com/services/oauth2/callback"
          }), ") — it's required by the form but unused by this flow"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Add the OAuth scopes ", _jsx(_components.strong, {
            children: "Manage user data via APIs (api)"
          }), " and ", _jsx(_components.strong, {
            children: "Access unique user identifiers (openid)"
          }), " — ", _jsx(_components.code, {
            children: "api"
          }), " is required for the flow, and ", _jsx(_components.code, {
            children: "openid"
          }), " lets Sim look up the integration user's name via the userinfo endpoint (the instance URL comes back in the token response itself)"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: [_jsx(_components.strong, {
            children: "Client credentials only:"
          }), " enable the ", _jsx(_components.strong, {
            children: "Client Credentials Flow"
          }), " in the OAuth settings and acknowledge the warning. Skip this if you're setting up JWT bearer — that flow has its own toggle (see below)"]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Create the app"
        })
      })]
    }), "\n", _jsx(_components.h3, {
      id: "3-configure-the-run-as-user",
      children: "3. Configure the Run As user"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open your app in ", _jsx(_components.strong, {
            children: "External Client App Manager"
          }), " and edit its ", _jsx(_components.strong, {
            children: "Policies"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Under ", _jsx(_components.strong, {
            children: "OAuth Policies"
          }), " → ", _jsx(_components.strong, {
            children: "Client Credentials Flow"
          }), ", set ", _jsx(_components.strong, {
            children: "Run As"
          }), " to the integration user from step 1, then save. That page holds only the Run As picker — the ", _jsx(_components.strong, {
            children: "Enable Client Credentials Flow"
          }), " checkbox itself lives in ", _jsx(_components.strong, {
            children: "Edit Settings"
          }), " → ", _jsx(_components.strong, {
            children: "OAuth Settings"
          }), ", where you set it in step 2"]
        })
      })]
    }), "\n", _jsx(_components.p, {
      children: "Every API call Sim makes executes with this user's permissions."
    }), "\n", _jsx(_components.h3, {
      id: "4-copy-the-consumer-key-and-secret",
      children: "4. Copy the consumer key and secret"
    }), "\n", _jsxs(_components.p, {
      children: ["Open the app's ", _jsx(_components.strong, {
        children: "Settings"
      }), " → ", _jsx(_components.strong, {
        children: "OAuth Settings"
      }), " and click ", _jsx(_components.strong, {
        children: "Consumer Key and Secret"
      }), " (Salesforce prompts for identity verification). Copy the ", _jsx(_components.strong, {
        children: "Consumer Key"
      }), " and ", _jsx(_components.strong, {
        children: "Consumer Secret"
      }), "."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "The Consumer Secret plus the Run As configuration is full API access as the integration user. Treat both values like passwords — do not commit them to source control or share them publicly. Sim encrypts them at rest."
      })
    }), "\n", _jsx(_components.h3, {
      id: "using-an-existing-connected-app-legacy",
      children: "Use an existing Connected App"
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Creating ", _jsx(_components.strong, {
          children: "new"
        }), " Connected Apps is blocked by default: Salesforce restricted creation as of Spring '26 — re-enabling it requires a request to Salesforce Support. Use an External Client App for new setups."]
      })
    }), "\n", _jsx(_components.p, {
      children: "If you already have a classic Connected App, it keeps working and the credential fields are identical — the token endpoint and Sim configuration don't change. Configure it the classic way:"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In ", _jsx(_components.strong, {
            children: "Setup"
          }), " → ", _jsx(_components.strong, {
            children: "App Manager"
          }), ", confirm the app has ", _jsx(_components.strong, {
            children: "Enable OAuth Settings"
          }), ", the ", _jsx(_components.strong, {
            children: "Manage user data via APIs (api)"
          }), " and ", _jsx(_components.strong, {
            children: "Access unique user identifiers (openid)"
          }), " scopes, and ", _jsx(_components.strong, {
            children: "Enable Client Credentials Flow"
          }), " checked"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["From ", _jsx(_components.strong, {
            children: "App Manager"
          }), ", open the app's ", _jsx(_components.strong, {
            children: "Manage"
          }), " page, click ", _jsx(_components.strong, {
            children: "Edit Policies"
          }), ", and set ", _jsx(_components.strong, {
            children: "Run As"
          }), " under ", _jsx(_components.strong, {
            children: "Client Credentials Flow"
          }), " to your integration user. Permitted Users policies don't apply to the Client Credentials Flow's execution user, so no pre-authorization is needed"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open the app with ", _jsx(_components.strong, {
            children: "View"
          }), " and click ", _jsx(_components.strong, {
            children: "Manage Consumer Details"
          }), " to copy the ", _jsx(_components.strong, {
            children: "Consumer Key"
          }), " and ", _jsx(_components.strong, {
            children: "Consumer Secret"
          })]
        })
      })]
    }), "\n", _jsx(_components.h3, {
      id: "using-the-jwt-bearer-flow-instead",
      children: "Use JWT bearer authentication"
    }), "\n", _jsxs(_components.p, {
      children: ["The JWT Bearer Flow authenticates with an uploaded certificate rather than a shared secret, and runs as a username you name in Sim rather than the app's Run As user. Set this up ", _jsx(_components.strong, {
        children: "instead of"
      }), " steps 3 and 4 above. Create the integration user and app as above, skipping the Client Credentials Flow toggle. Then configure JWT bearer below and find the My Domain host in step 5."]
    }), "\n", _jsxs(Steps, {
      children: [_jsxs(Step, {
        children: [_jsxs(_components.p, {
          children: ["Generate a key pair. ", _jsx(_components.code, {
            children: "server.key"
          }), " stays with Sim; ", _jsx(_components.code, {
            children: "server.crt"
          }), " is uploaded to Salesforce:"]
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
                  children: "openssl"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " req"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " -x509"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " -sha256"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " -nodes"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " -days"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: " 3650"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " -newkey"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " rsa:2048"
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
                  children: "  -keyout"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " server.key"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " -out"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " server.crt"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " -subj"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \"/CN=sim-salesforce\""
                })]
              })]
            })
          })
        }), _jsxs(_components.p, {
          children: ["Keep ", _jsx(_components.code, {
            children: "server.key"
          }), " somewhere safe — Sim stores it encrypted and never shows it again."]
        }), _jsx(Callout, {
          type: "warn",
          children: _jsxs(_components.p, {
            children: ["Salesforce requires an ", _jsx(_components.strong, {
              children: "RSA"
            }), " key of at least 2048 bits for this flow; an ECDSA key is rejected. The uploaded certificate must also stay under 4 KB, which a 2048-bit self-signed cert comfortably is."]
          })
        })]
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In ", _jsx(_components.strong, {
            children: "External Client App Manager"
          }), " → your app → ", _jsx(_components.strong, {
            children: "Edit Settings"
          }), " → ", _jsx(_components.strong, {
            children: "OAuth Settings"
          }), ", turn on ", _jsx(_components.strong, {
            children: "Enable OAuth"
          }), " (the JWT toggle does not appear until it is on), then ", _jsx(_components.strong, {
            children: "Enable JWT Bearer Flow"
          }), ", and use ", _jsx(_components.strong, {
            children: "Upload Files"
          }), " to upload ", _jsx(_components.code, {
            children: "server.crt"
          }), ". On a legacy Connected App the equivalent is ", _jsx(_components.strong, {
            children: "Use digital signatures"
          }), " with the same file"]
        })
      }), _jsxs(Step, {
        children: [_jsxs(_components.p, {
          children: ["Edit the app's ", _jsx(_components.strong, {
            children: "Policies"
          }), " → ", _jsx(_components.strong, {
            children: "OAuth Policies"
          }), " and set ", _jsx(_components.strong, {
            children: "Permitted Users"
          }), " to ", _jsx(_components.strong, {
            children: "Admin approved users are pre-authorized"
          })]
        }), _jsx(Callout, {
          type: "warn",
          children: _jsxs(_components.p, {
            children: ["This step is mandatory. The JWT flow requires prior approval of the app, and an API-only integration user can never grant that approval interactively — there is no UI for them to log in to. Without pre-authorization every token request fails with ", _jsx(_components.code, {
              children: "user hasn't approved this consumer"
            }), "."]
          })
        })]
      }), _jsxs(Step, {
        children: [_jsxs(_components.p, {
          children: ["Assign the integration user's ", _jsx(_components.strong, {
            children: "profile"
          }), " or a ", _jsx(_components.strong, {
            children: "permission set"
          }), " to the app, so that user is covered by the pre-authorization"]
        }), _jsx(Callout, {
          type: "warn",
          children: _jsxs(_components.p, {
            children: ["Assign it through the ", _jsx(_components.strong, {
              children: "profile"
            }), ", or through a ", _jsxs(_components.strong, {
              children: ["second permission set that does ", _jsx(_components.em, {
                children: "not"
              }), " carry the Salesforce API Integration permission set license"]
            }), ". A permission set backed by that license cannot hold an ", _jsx(_components.strong, {
              children: "Assigned Connected Apps"
            }), " / ", _jsx(_components.strong, {
              children: "Assigned External Client Apps"
            }), " section at all, so the app can never be assigned from the same permission set that grants the user its object access. Getting this wrong produces exactly the ", _jsx(_components.code, {
              children: "user hasn't approved this consumer"
            }), " failure this step exists to prevent."]
          })
        })]
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Copy the ", _jsx(_components.strong, {
            children: "Consumer Key"
          }), " as in step 4. There is no consumer secret to copy — the JWT flow doesn't use one"]
        })
      })]
    }), "\n", _jsx(_components.h3, {
      id: "5-find-your-my-domain-host",
      children: "5. Find your My Domain host"
    }), "\n", _jsxs(_components.p, {
      children: ["Go to ", _jsx(_components.strong, {
        children: "Setup"
      }), " and search for ", _jsx(_components.strong, {
        children: "My Domain"
      }), ". The host is required — Salesforce rejects the Client Credentials Flow at ", _jsx(_components.code, {
        children: "login.salesforce.com"
      }), " and ", _jsx(_components.code, {
        children: "test.salesforce.com"
      }), ". Depending on your org type it looks like:"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Production:"
        }), " ", _jsx(_components.code, {
          children: "yourorg.my.salesforce.com"
        })]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Sandbox:"
        }), " ", _jsx(_components.code, {
          children: "yourorg--sandboxname.sandbox.my.salesforce.com"
        })]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Developer Edition:"
        }), " ", _jsx(_components.code, {
          children: "yourorg.develop.my.salesforce.com"
        }), " (Salesforce appends ", _jsx(_components.code, {
          children: "-dev-ed"
        }), " only when it generated the name for you)"]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Sim also accepts other partitioned My Domain hosts (", _jsx(_components.code, {
        children: "scratch"
      }), ", ", _jsx(_components.code, {
        children: "demo"
      }), ", ", _jsx(_components.code, {
        children: "patch"
      }), ", ", _jsx(_components.code, {
        children: "trailblaze"
      }), ", ", _jsx(_components.code, {
        children: "free"
      }), ")."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Use the ", _jsx(_components.code, {
          children: "my.salesforce.com"
        }), " host, not the ", _jsx(_components.code, {
          children: "my.salesforce-setup.com"
        }), " host you see in the address bar while working in Setup, and not ", _jsx(_components.code, {
          children: "lightning.force.com"
        }), ". Government Cloud Plus domains (", _jsx(_components.code, {
          children: "*.my.salesforce.mil"
        }), ") are not currently supported."]
      })
    }), "\n", _jsx(_components.h2, {
      id: "permissions-instead-of-scopes",
      children: "Permissions and license limits"
    }), "\n", _jsxs(_components.p, {
      children: ["There's no scope picking beyond the ", _jsx(_components.strong, {
        children: "api"
      }), " and ", _jsx(_components.strong, {
        children: "openid"
      }), " scopes on the app — what the credential can actually do is the integration user's profile plus permission sets. In particular:"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Object and field access for every object your workflows read or write, plus ", _jsx(_components.strong, {
          children: "API Enabled"
        })]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Customize Application"
        }), " for tools that manage custom fields and custom objects (Tooling API) — a Minimum Access API-only user passes validation but fails these specific tools without it"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Run Reports"
        }), " and folder access for report and dashboard tools"]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "A permissions gap surfaces at run time as a Salesforce API error; fix it on the integration user's permission sets — no changes are needed in Sim."
    }), "\n", _jsxs(Callout, {
      type: "warn",
      children: [_jsxs(_components.p, {
        children: ["On the ", _jsx(_components.strong, {
          children: "Salesforce Integration"
        }), " (API-only) license specifically, SOQL and CRUD on standard objects are well supported, but two areas are not safe to assume:"]
      }), _jsxs(_components.ul, {
        children: ["\n", _jsxs(_components.li, {
          children: [_jsx(_components.strong, {
            children: "Reports and dashboards"
          }), " are unverified on this license. Salesforce documents neither a grant nor a prohibition. Test them in a sandbox before depending on them, and remember the user also needs access to the report or dashboard ", _jsx(_components.strong, {
            children: "folder"
          }), "."]
        }), "\n", _jsxs(_components.li, {
          children: [_jsx(_components.strong, {
            children: "Apex-related access requires separate verification."
          }), " Do not assume this license or its permission-set license can grant the Apex Class Access required by an operation. Custom field and object tools have their own ", _jsx(_components.strong, {
            children: "Customize Application"
          }), " requirement."]
        }), "\n"]
      }), _jsx(_components.p, {
        children: "If a workflow must run reports, verify them with the intended license in a sandbox, or use a standard-seat integration user with the required report and folder access."
      })]
    }), "\n", _jsx(_components.h2, {
      id: "adding-the-integration-user-app-to-sim",
      children: "Add the integration user app to Sim"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.strong, {
            children: "Integrations"
          }), " from your workspace sidebar"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Search for \"Salesforce\" and open it, then click ", _jsx(_components.strong, {
            children: "Add to Sim"
          }), " and choose ", _jsx(_components.strong, {
            children: "Add integration user app"
          })]
        })
      }), _jsxs(Step, {
        children: [_jsxs(_components.p, {
          children: ["In the ", _jsx(_components.strong, {
            children: "Add Salesforce integration user app"
          }), " dialog, pick the ", _jsx(_components.strong, {
            children: "Authentication method"
          }), " you configured. The dialog then asks only for that flow's fields:"]
        }), _jsxs(_components.ul, {
          children: ["\n", _jsxs(_components.li, {
            children: [_jsx(_components.strong, {
              children: "Client credentials"
            }), " — ", _jsx(_components.strong, {
              children: "Consumer key"
            }), " and ", _jsx(_components.strong, {
              children: "Consumer secret"
            })]
          }), "\n", _jsxs(_components.li, {
            children: [_jsx(_components.strong, {
              children: "JWT bearer"
            }), " — ", _jsx(_components.strong, {
              children: "Consumer key"
            }), ", the ", _jsx(_components.strong, {
              children: "Private key"
            }), " (paste the whole ", _jsx(_components.code, {
              children: "server.key"
            }), " file, ", _jsx(_components.code, {
              children: "-----BEGIN"
            }), " line included), and the ", _jsx(_components.strong, {
              children: "Run as username"
            }), " (the integration user's Salesforce username, e.g. ", _jsx(_components.code, {
              children: "integration.user@yourorg.com"
            }), ")"]
          }), "\n"]
        }), _jsxs(_components.p, {
          children: ["Then paste your ", _jsx(_components.strong, {
            children: "My Domain host"
          }), " (e.g. ", _jsx(_components.code, {
            children: "yourorg.my.salesforce.com"
          }), ") and optionally set a display name and description"]
        })]
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Add integration user app"
          }), ". Sim verifies the credentials by minting a real access token against your My Domain host. A host that doesn't resolve gets its own error message; every other misconfiguration surfaces as a general authentication error — re-check the values and the app's OAuth policies."]
        })
      })]
    }), "\n", _jsx(_components.h2, {
      id: "using-the-credential-in-workflows",
      children: "Use the credential in workflows"
    }), "\n", _jsx(_components.p, {
      children: "Add a Salesforce block to your workflow. In the credential dropdown, select the saved Salesforce integration user app. Configure the selected operation."
    }), "\n", _jsx(_components.p, {
      children: "The block calls your org's REST API with a freshly minted access token — the same requests as the OAuth flow, with access governed by the integration user's license and permissions."
    }), "\n", _jsx(_components.h2, {
      id: "token-behavior",
      children: "Token behavior"
    }), "\n", _jsxs(_components.p, {
      children: ["Neither flow returns a refresh token or ", _jsx(_components.code, {
        children: "expires_in"
      }), ". Opaque access-token lifetime follows Salesforce session policy; the documented default is two hours, with settings from 15 minutes to 24 hours. Sim caches tokens conservatively for at most 10 minutes and mints replacements. JWT-format access tokens can carry an ", _jsx(_components.code, {
        children: "exp"
      }), " claim that shortens that cache window. Connection or token failures can still stop a workflow."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Deactivating or freezing the integration user — the Run As user for client credentials, or the run-as username for JWT bearer — stops all token minting with an ", _jsx(_components.code, {
          children: "invalid_grant"
        }), " error, halting every workflow that uses the credential. Password policies that expire the user's API access have the same effect. Treat the integration user as production infrastructure."]
      })
    }), "\n", _jsx(_components.h2, {
      id: "troubleshooting-and-rotation",
      children: "Troubleshooting and rotation"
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
          children: [_jsxs(_components.td, {
            children: ["JWT: ", _jsx(_components.code, {
              children: "user hasn't approved this consumer"
            })]
          }), _jsxs(_components.td, {
            children: ["Set ", _jsx(_components.strong, {
              children: "Permitted Users"
            }), " to ", _jsx(_components.strong, {
              children: "Admin approved users are pre-authorized"
            }), " and assign the run-as user's profile or permitted permission set to the app. An API-only user cannot grant interactive approval."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: ["JWT: ", _jsx(_components.code, {
              children: "app_not_found"
            }), " or audience error"]
          }), _jsx(_components.td, {
            children: "Use the My Domain host for the org containing the app and that app's consumer key."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "JWT: invalid assertion or signature"
          }), _jsxs(_components.td, {
            children: ["Upload the certificate that matches the private key in Sim. Confirm that you pasted the private key rather than ", _jsx(_components.code, {
              children: "server.crt"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Passphrase-protected key"
          }), _jsxs(_components.td, {
            children: ["Sim has no passphrase field. Decrypt it first with ", _jsx(_components.code, {
              children: "openssl rsa -in server.pass.key -out server.key"
            }), ". PKCS#1 (", _jsx(_components.code, {
              children: "BEGIN RSA PRIVATE KEY"
            }), ") and PKCS#8 (", _jsx(_components.code, {
              children: "BEGIN PRIVATE KEY"
            }), ") PEM containers are accepted."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Client credentials: authentication rejected"
          }), _jsxs(_components.td, {
            children: ["Enable the flow in the app's settings and configure an active ", _jsx(_components.strong, {
              children: "Run As"
            }), " user in its policies. Check the consumer key and secret."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "A tool fails after connection succeeds"
          }), _jsxs(_components.td, {
            children: ["Grant the integration user the needed object/field permissions, ", _jsx(_components.strong, {
              children: "Customize Application"
            }), " for schema tools, or ", _jsx(_components.strong, {
              children: "Run Reports"
            }), " plus folder access for reports."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "The integration user is frozen or deactivated"
          }), _jsx(_components.td, {
            children: "Reactivate it or choose an active integration user. Change the app's Run As policy for client credentials; for JWT, reconnect with the new username and pre-authorize that user."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["For client credentials, rotate the consumer secret in the app's OAuth settings (", _jsx(_components.strong, {
        children: "Consumer Key and Secret"
      }), ", or ", _jsx(_components.strong, {
        children: "Manage Consumer Details"
      }), " for a legacy app). For JWT bearer, generate a matching key/certificate pair and replace the uploaded certificate and stored private key together. In Sim, open the saved credential under ", _jsx(_components.strong, {
        children: "Integrations"
      }), ", select ", _jsx(_components.strong, {
        children: "Reconnect"
      }), ", and restate the authentication method and required fields. Stored secrets are not returned to populate the dialog."]
    }), "\n", _jsxs(_components.p, {
      children: ["See Salesforce's ", _jsx(_components.a, {
        href: "https://developer.salesforce.com/docs/platform/sfdx-dev/guide/sfdx-dev-auth-eca.html",
        children: "External Client App setup"
      }), " and ", _jsx(_components.a, {
        href: "https://developer.salesforce.com/docs/platform/api-rest/guide/intro-oauth-and-connected-apps.html",
        children: "OAuth app guidance"
      }), "."]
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
