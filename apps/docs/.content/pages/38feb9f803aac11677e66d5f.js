import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Step, Steps} from '@/components/ui/steps';
import {Tabs, Tab} from '@/components/ui/tabs';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    h3: "h3",
    h4: "h4",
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
    children: [_jsx(_components.p, {
      children: "Register provider apps for the OAuth integrations your team uses. API-key blocks take member-supplied keys; service-account connections have their own configuration. Sim login providers are separate from integration connections, even when they share client credentials."
    }), "\n", _jsx(_components.h2, {
      id: "prerequisites",
      children: "Prerequisites"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Serve Sim at a stable public origin and set ", _jsx(_components.code, {
          children: "NEXT_PUBLIC_APP_URL"
        }), " and ", _jsx(_components.code, {
          children: "BETTER_AUTH_URL"
        }), " to match."]
      }), "\n", _jsx(_components.li, {
        children: "Have permission to register an app and grant the required provider permissions."
      }), "\n", _jsx(_components.li, {
        children: "Use the deployment's secret store or env files for client secrets."
      }), "\n", _jsx(_components.li, {
        children: "For webhook triggers, make Sim reachable from the provider's servers. Polling triggers instead require the scheduler."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Each OAuth connector has a provider ID. Its callback is:"
    }), "\n", _jsx(_Fragment, {
      children: _jsx(_components.pre, {
        className: "shiki shiki-themes sim-light sim-dark",
        style: {
          "--shiki-light": "#1a1a1a",
          "--shiki-dark": "var(--docs-text)",
          "--shiki-light-bg": "#f3f3f3",
          "--shiki-dark-bg": "var(--docs-surface)"
        },
        children: _jsx(_components.code, {
          children: _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "https://<your-sim-domain>/api/auth/oauth2/callback/<provider-id>"
            })
          })
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Register the exact scheme, hostname, port, and path. Use no trailing slash. A provider that permits several callbacks can share one app across connectors or environments; GitHub Search's installation setup requires a separate app per deployment origin."
    }), "\n", _jsx(_components.h2, {
      id: "setup",
      children: "Set up an OAuth client"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["\n", _jsx(_components.p, {
          children: "Set your public origin:"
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
                  children: "NEXT_PUBLIC_APP_URL"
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
                  children: "https://sim.yourdomain.com"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "BETTER_AUTH_URL"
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
                  children: "https://sim.yourdomain.com"
                })]
              })]
            })
          })
        }), "\n"]
      }), "\n", _jsxs(_components.li, {
        children: ["\n", _jsx(_components.p, {
          children: "Register the provider app and each connector callback you need. Configure provider-side APIs, permissions, consent, and distribution using the sections below."
        }), "\n"]
      }), "\n", _jsxs(_components.li, {
        children: ["\n", _jsxs(_components.p, {
          children: ["Store the matching client ID/secret and restart the app. With Compose, recreate the app container after editing ", _jsx(_components.code, {
            children: ".env"
          }), "; a running process does not reread credentials."]
        }), "\n"]
      }), "\n", _jsxs(_components.li, {
        children: ["\n", _jsx(_components.p, {
          children: "Connect an account from the integration and confirm it returns to Sim with the account listed. Test an operation using that connection."
        }), "\n"]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["For Kubernetes, use the configured ", _jsx(_components.a, {
        href: "/platform/self-hosting/kubernetes#secret-stores",
        children: "secret strategy"
      }), ": inline ", _jsx(_components.code, {
        children: "app.env"
      }), " becomes a chart-managed Secret; an existing Secret must contain the standard env keys; ESO requires ", _jsx(_components.code, {
        children: "externalSecrets.remoteRefs.app"
      }), " mappings and suppresses the inline Secret. Do not commit credentials to a values file. Explicit ", _jsx(_components.code, {
        children: "app.env"
      }), " credentials in existing-Secret mode are inlined into pod specs."]
    }), "\n", _jsx(_components.p, {
      children: "When changing an organization's saved OAuth provider configuration or scopes, an organization admin updates that configuration and affected members reconnect. Changing server variables alone does not replace an organization's saved provider settings."
    }), "\n", _jsx(_components.h2, {
      id: "provider-reference",
      children: "Provider reference"
    }), "\n", _jsxs(_components.p, {
      children: ["Every provider ID below uses the callback format above unless its section specifies another flow. Integration references contain operation-specific requirements and their ", _jsx(_components.strong, {
        children: "OAuth Scopes"
      }), " sections."]
    }), "\n", _jsx(_components.h3, {
      id: "google",
      children: "Google"
    }), "\n", _jsxs(_components.p, {
      children: ["Use one web OAuth client for the enabled Google services. The same client variables can also provide ", _jsx(_components.strong, {
        children: "Sign in with Google"
      }), "; register ", _jsx(_components.code, {
        children: "/api/auth/callback/google"
      }), " separately if you use it."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Environment variables"
          }), _jsx(_components.th, {
            children: "Provider IDs"
          })]
        })
      }), _jsx(_components.tbody, {
        children: _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "GOOGLE_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "GOOGLE_CLIENT_SECRET"
            })]
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "google-email"
            }), ", ", _jsx(_components.code, {
              children: "google-drive"
            }), ", ", _jsx(_components.code, {
              children: "google-sheets"
            }), ", ", _jsx(_components.code, {
              children: "google-docs"
            }), ", ", _jsx(_components.code, {
              children: "google-calendar"
            }), ", ", _jsx(_components.code, {
              children: "google-contacts"
            }), ", ", _jsx(_components.code, {
              children: "google-forms"
            }), ", ", _jsx(_components.code, {
              children: "google-tasks"
            }), ", ", _jsx(_components.code, {
              children: "google-meet"
            }), ", ", _jsx(_components.code, {
              children: "google-groups"
            }), ", ", _jsx(_components.code, {
              children: "google-chat"
            }), ", ", _jsx(_components.code, {
              children: "google-ads"
            }), ", ", _jsx(_components.code, {
              children: "google-bigquery"
            }), ", ", _jsx(_components.code, {
              children: "google-vault"
            }), ", ", _jsx(_components.code, {
              children: "vertex-ai"
            })]
          })]
        })
      })]
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Select your project in ", _jsx(_components.a, {
          href: "https://console.cloud.google.com/",
          children: "Google Cloud Console"
        }), ". Under ", _jsx(_components.strong, {
          children: "APIs & Services → Library"
        }), ", enable the APIs for your services. Gmail, Drive, Calendar, and Meet use ", _jsx(_components.strong, {
          children: "Gmail API"
        }), ", ", _jsx(_components.strong, {
          children: "Google Drive API"
        }), ", ", _jsx(_components.strong, {
          children: "Google Calendar API"
        }), ", and ", _jsx(_components.strong, {
          children: "Google Meet REST API"
        }), ", respectively. For native Google Sheets reads through Drive, also enable the ", _jsx(_components.strong, {
          children: "Google Sheets API"
        }), "; see ", _jsx(_components.a, {
          href: "https://developers.google.com/workspace/sheets/api/quickstart/nodejs#enable_the_api",
          children: "Google's API enablement instructions"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Google Auth platform → Branding"
        }), " and enter the app name and contact details. Under ", _jsx(_components.strong, {
          children: "Audience"
        }), ", choose ", _jsx(_components.strong, {
          children: "Internal"
        }), " only for your Workspace organization; otherwise choose ", _jsx(_components.strong, {
          children: "External"
        }), " and add test users while testing."]
      }), "\n", _jsxs(_components.li, {
        children: ["Configure ", _jsx(_components.strong, {
          children: "Data Access → Add or remove scopes"
        }), " for external use. Sensitive/restricted scopes can require provider verification. Follow ", _jsx(_components.a, {
          href: "https://developers.google.com/workspace/guides/configure-oauth-consent",
          children: "Google's consent guidance"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Google Auth platform → Clients → Create client"
        }), ", select ", _jsx(_components.strong, {
          children: "Web application"
        }), ", and add each enabled connector's callback under ", _jsx(_components.strong, {
          children: "Authorized redirect URIs"
        }), ". Add callbacks to an existing client if the deployment already uses one. See ", _jsx(_components.a, {
          href: "https://developers.google.com/workspace/guides/create-credentials#web-application",
          children: "Google web credentials"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Store ", _jsx(_components.code, {
          children: "GOOGLE_CLIENT_ID"
        }), " and ", _jsx(_components.code, {
          children: "GOOGLE_CLIENT_SECRET"
        }), ", restart Sim, and connect each service separately. Workspace administrators may need to approve the app."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "For example, Gmail and Drive require both callbacks:"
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
              children: "https://sim.yourdomain.com/api/auth/oauth2/callback/google-email"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "https://sim.yourdomain.com/api/auth/oauth2/callback/google-drive"
            })
          })]
        })
      })
    }), "\n", _jsx(_components.h4, {
      id: "member-account-scopes",
      children: "Member-account scopes"
    }), "\n", _jsx(_components.p, {
      children: "These are the full Google member scope sets for the Search services below. Their connections also support workflow actions, so requested scopes can be broader than Search's read-only operations. The same Google identity does not imply the same grant for another service."
    }), "\n", _jsxs(Tabs, {
      items: ['Gmail', 'Drive', 'Calendar', 'Meet'],
      children: [_jsxs(Tab, {
        value: "Gmail",
        children: [_jsxs(_components.p, {
          children: ["Callback: ", _jsx(_components.code, {
            children: "/api/auth/oauth2/callback/google-email"
          }), "."]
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
              children: [_jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "openid"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "https://www.googleapis.com/auth/userinfo.email"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "https://www.googleapis.com/auth/userinfo.profile"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "https://www.googleapis.com/auth/gmail.send"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "https://www.googleapis.com/auth/gmail.modify"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "https://www.googleapis.com/auth/gmail.labels"
                })
              })]
            })
          })
        })]
      }), _jsxs(Tab, {
        value: "Drive",
        children: [_jsxs(_components.p, {
          children: ["Callback: ", _jsx(_components.code, {
            children: "/api/auth/oauth2/callback/google-drive"
          }), "."]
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
              children: [_jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "openid"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "https://www.googleapis.com/auth/userinfo.email"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "https://www.googleapis.com/auth/userinfo.profile"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "https://www.googleapis.com/auth/drive.file"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "https://www.googleapis.com/auth/drive"
                })
              })]
            })
          })
        })]
      }), _jsxs(Tab, {
        value: "Calendar",
        children: [_jsxs(_components.p, {
          children: ["Callback: ", _jsx(_components.code, {
            children: "/api/auth/oauth2/callback/google-calendar"
          }), "."]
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
              children: [_jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "openid"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "https://www.googleapis.com/auth/userinfo.email"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "https://www.googleapis.com/auth/userinfo.profile"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "https://www.googleapis.com/auth/calendar"
                })
              })]
            })
          })
        })]
      }), _jsxs(Tab, {
        value: "Meet",
        children: [_jsxs(_components.p, {
          children: ["Callback: ", _jsx(_components.code, {
            children: "/api/auth/oauth2/callback/google-meet"
          }), "."]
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
              children: [_jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "openid"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "https://www.googleapis.com/auth/userinfo.email"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "https://www.googleapis.com/auth/userinfo.profile"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "https://www.googleapis.com/auth/meetings.space.created"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "https://www.googleapis.com/auth/meetings.space.readonly"
                })
              })]
            })
          })
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Other Google connectors declare their current scopes in their integration reference. Google Search service-account sources use separate domain-wide delegation scopes; those do not replace each member's OAuth connection. Configure delegation using the ", _jsx(_components.a, {
        href: "/search/gmail",
        children: "Gmail"
      }), ", ", _jsx(_components.a, {
        href: "/search/google-drive",
        children: "Drive"
      }), ", and ", _jsx(_components.a, {
        href: "/search/google-calendar",
        children: "Calendar"
      }), " source guides. Meet member Search does not require a service account."]
    }), "\n", _jsx(_components.h3, {
      id: "microsoft",
      children: "Microsoft"
    }), "\n", _jsxs(_components.p, {
      children: ["Use one ", _jsx(_components.a, {
        href: "https://learn.microsoft.com/en-us/entra/identity-platform/quickstart-register-app",
        children: "Entra app registration"
      }), " for the enabled Microsoft connectors:"]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Environment variables"
          }), _jsx(_components.th, {
            children: "Provider IDs"
          })]
        })
      }), _jsx(_components.tbody, {
        children: _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "MICROSOFT_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "MICROSOFT_CLIENT_SECRET"
            })]
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "outlook"
            }), ", ", _jsx(_components.code, {
              children: "onedrive"
            }), ", ", _jsx(_components.code, {
              children: "sharepoint"
            }), ", ", _jsx(_components.code, {
              children: "microsoft-teams"
            }), ", ", _jsx(_components.code, {
              children: "microsoft-excel"
            }), ", ", _jsx(_components.code, {
              children: "microsoft-word"
            }), ", ", _jsx(_components.code, {
              children: "microsoft-planner"
            }), ", ", _jsx(_components.code, {
              children: "microsoft-powerbi"
            }), ", ", _jsx(_components.code, {
              children: "microsoft-dataverse"
            }), ", ", _jsx(_components.code, {
              children: "microsoft-ad"
            }), ", ", _jsx(_components.code, {
              children: "microsoft-intune"
            })]
          })]
        })
      })]
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Create or select the app under ", _jsx(_components.strong, {
          children: "Entra ID → App registrations"
        }), ". Choose the account types appropriate for the connectors you will use."]
      }), "\n", _jsxs(_components.li, {
        children: ["Under ", _jsx(_components.strong, {
          children: "Authentication"
        }), ", register each connector callback as a ", _jsx(_components.strong, {
          children: "Web"
        }), " redirect URI. If using Sim login, also register ", _jsx(_components.code, {
          children: "/api/auth/callback/microsoft"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Under ", _jsx(_components.strong, {
          children: "API permissions → Add a permission"
        }), ", select the resource API and its ", _jsx(_components.strong, {
          children: "Delegated permissions"
        }), ". Configure the scopes below; grant tenant admin consent when the permission requires it. These are member connections, not application/service-principal permissions. See ", _jsx(_components.a, {
          href: "https://learn.microsoft.com/en-us/entra/identity-platform/quickstart-configure-app-access-web-apis",
          children: "Microsoft API permissions"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Create a client secret, store its value as ", _jsx(_components.code, {
          children: "MICROSOFT_CLIENT_SECRET"
        }), ", and store the application client ID as ", _jsx(_components.code, {
          children: "MICROSOFT_CLIENT_ID"
        }), ". Restart Sim and connect each service."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Every connector below requests ", _jsx(_components.code, {
        children: "openid"
      }), ", ", _jsx(_components.code, {
        children: "profile"
      }), ", ", _jsx(_components.code, {
        children: "email"
      }), ", and ", _jsx(_components.code, {
        children: "offline_access"
      }), ", plus its resource scopes:"]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Provider ID"
          }), _jsx(_components.th, {
            children: "Additional delegated scopes"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "outlook"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mail.ReadWrite"
            }), ", ", _jsx(_components.code, {
              children: "Mail.ReadBasic"
            }), ", ", _jsx(_components.code, {
              children: "Mail.Read"
            }), ", ", _jsx(_components.code, {
              children: "Mail.Send"
            }), ", ", _jsx(_components.code, {
              children: "Calendars.ReadWrite"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "onedrive"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Files.Read"
            }), ", ", _jsx(_components.code, {
              children: "Files.ReadWrite"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "sharepoint"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Sites.Read.All"
            }), ", ", _jsx(_components.code, {
              children: "Sites.ReadWrite.All"
            }), ", ", _jsx(_components.code, {
              children: "Sites.Manage.All"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "microsoft-teams"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "User.Read"
            }), ", ", _jsx(_components.code, {
              children: "Chat.Read"
            }), ", ", _jsx(_components.code, {
              children: "Chat.ReadWrite"
            }), ", ", _jsx(_components.code, {
              children: "Chat.ReadBasic"
            }), ", ", _jsx(_components.code, {
              children: "ChatMessage.Send"
            }), ", ", _jsx(_components.code, {
              children: "Channel.ReadBasic.All"
            }), ", ", _jsx(_components.code, {
              children: "ChannelMessage.Send"
            }), ", ", _jsx(_components.code, {
              children: "ChannelMessage.Read.All"
            }), ", ", _jsx(_components.code, {
              children: "ChannelMessage.ReadWrite"
            }), ", ", _jsx(_components.code, {
              children: "ChannelMember.Read.All"
            }), ", ", _jsx(_components.code, {
              children: "Group.Read.All"
            }), ", ", _jsx(_components.code, {
              children: "Group.ReadWrite.All"
            }), ", ", _jsx(_components.code, {
              children: "Team.ReadBasic.All"
            }), ", ", _jsx(_components.code, {
              children: "TeamMember.Read.All"
            }), ", ", _jsx(_components.code, {
              children: "Files.Read"
            }), ", ", _jsx(_components.code, {
              children: "Sites.Read.All"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "microsoft-excel"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Files.Read"
            }), ", ", _jsx(_components.code, {
              children: "Files.ReadWrite"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "microsoft-word"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Files.Read"
            }), ", ", _jsx(_components.code, {
              children: "Files.ReadWrite"
            }), ", ", _jsx(_components.code, {
              children: "Files.Read.All"
            }), ", ", _jsx(_components.code, {
              children: "Files.ReadWrite.All"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "microsoft-planner"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Group.ReadWrite.All"
            }), ", ", _jsx(_components.code, {
              children: "Group.Read.All"
            }), ", ", _jsx(_components.code, {
              children: "Tasks.ReadWrite"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "microsoft-powerbi"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "https://analysis.windows.net/powerbi/api/Workspace.Read.All"
            }), ", ", _jsx(_components.code, {
              children: "https://analysis.windows.net/powerbi/api/Report.Read.All"
            }), ", ", _jsx(_components.code, {
              children: "https://analysis.windows.net/powerbi/api/Dataset.ReadWrite.All"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "microsoft-dataverse"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "https://dynamics.microsoft.com/user_impersonation"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "microsoft-ad"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "User.ReadWrite.All"
            }), ", ", _jsx(_components.code, {
              children: "Group.ReadWrite.All"
            }), ", ", _jsx(_components.code, {
              children: "GroupMember.ReadWrite.All"
            }), ", ", _jsx(_components.code, {
              children: "LicenseAssignment.Read.All"
            }), ", ", _jsx(_components.code, {
              children: "LicenseAssignment.ReadWrite.All"
            }), ", ", _jsx(_components.code, {
              children: "UserAuthenticationMethod.ReadWrite.All"
            }), ", ", _jsx(_components.code, {
              children: "AuditLog.Read.All"
            }), ", ", _jsx(_components.code, {
              children: "Application.Read.All"
            }), ", ", _jsx(_components.code, {
              children: "AppRoleAssignment.ReadWrite.All"
            }), ", ", _jsx(_components.code, {
              children: "RoleManagement.ReadWrite.Directory"
            }), ", ", _jsx(_components.code, {
              children: "Device.Read.All"
            }), ", ", _jsx(_components.code, {
              children: "Policy.Read.All"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "microsoft-intune"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "DeviceManagementManagedDevices.Read.All"
            }), ", ", _jsx(_components.code, {
              children: "DeviceManagementConfiguration.Read.All"
            }), ", ", _jsx(_components.code, {
              children: "DeviceManagementManagedDevices.PrivilegedOperations.All"
            })]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["For Power BI, use its Web callback and organizational account from the home tenant. The ", _jsx(_components.code, {
        children: "https://analysis.windows.net/powerbi/api/"
      }), " prefix is part of the requested resource scopes. Power BI uses a separate connection from Microsoft Graph; Credential Groups and service-principal authentication are unsupported in this version. See ", _jsx(_components.a, {
        href: "/integrations/powerbi",
        children: "Power BI"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["For Dataverse/Dynamics 365, add ", _jsx(_components.strong, {
        children: "Dynamics CRM → Delegated permissions → user_impersonation"
      }), ". The table shows the legacy Dynamics resource scope; environment-specific Dataverse connections request that environment's resource scope. Azure AD, Intune, Teams, and Planner permissions can require tenant-admin consent. Reconnect existing accounts after adding scopes."]
    }), "\n", _jsx(_components.h3, {
      id: "atlassian",
      children: "Atlassian"
    }), "\n", _jsx(_components.p, {
      children: "Configure Confluence and Jira with their respective OAuth credentials and callbacks. A personal/member OAuth app is separate from an Atlassian service-account credential used to restrict a Search source."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Service"
          }), _jsx(_components.th, {
            children: "Environment variables"
          }), _jsx(_components.th, {
            children: "Callback"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Confluence"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "CONFLUENCE_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "CONFLUENCE_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/auth/oauth2/callback/confluence"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Jira"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "JIRA_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "JIRA_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/auth/oauth2/callback/jira"
            })
          })]
        })]
      })]
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["In the ", _jsx(_components.a, {
          href: "https://developer.atlassian.com/console/myapps/",
          children: "Atlassian developer console"
        }), ", create or select an ", _jsx(_components.strong, {
          children: "OAuth 2.0 integration"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Under ", _jsx(_components.strong, {
          children: "Authorization → OAuth 2.0 (3LO)"
        }), ", register the callback for the service using the exact Sim origin."]
      }), "\n", _jsxs(_components.li, {
        children: ["Under ", _jsx(_components.strong, {
          children: "Permissions"
        }), ", add the corresponding Confluence/Jira API scopes below, including ", _jsx(_components.strong, {
          children: "User Identity API → read:me"
        }), ". Sim requests ", _jsx(_components.code, {
          children: "offline_access"
        }), " for refresh tokens."]
      }), "\n", _jsxs(_components.li, {
        children: ["Enable sharing under ", _jsx(_components.strong, {
          children: "Distribution"
        }), " so members other than the app owner can connect."]
      }), "\n", _jsxs(_components.li, {
        children: ["Store the service's client ID/secret from ", _jsx(_components.strong, {
          children: "Settings"
        }), ", restart Sim, and connect from ", _jsx(_components.strong, {
          children: "Integrations"
        }), ", selecting the intended site. After changing client/scopes, update the organization's provider configuration and reconnect affected accounts."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["These are the full member connection scope sets. They include workflow writes; Search itself uses read operations. Jira's list includes Service Management and Assets permissions. Service-account read scopes from Search do not replace this app configuration. See ", _jsx(_components.a, {
        href: "https://developer.atlassian.com/cloud/confluence/oauth-2-3lo-apps/",
        children: "Confluence OAuth"
      }), " and ", _jsx(_components.a, {
        href: "https://developer.atlassian.com/cloud/jira/platform/oauth-2-3lo-apps/",
        children: "Jira OAuth"
      }), "."]
    }), "\n", _jsxs(Tabs, {
      items: ['Confluence', 'Jira'],
      children: [_jsx(Tab, {
        value: "Confluence",
        children: _jsx(_Fragment, {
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
                  children: "read:confluence-content.all"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:confluence-space.summary"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:space:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "write:confluence-content"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "write:confluence-space"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "write:confluence-file"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:page:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "write:page:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:comment:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "write:comment:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "delete:comment:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "delete:attachment:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "delete:page:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:label:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "write:label:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:attachment:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "write:attachment:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "search:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:me"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "offline_access"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:hierarchical-content:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:content.metadata:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:user:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:confluence-user"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:group:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:task:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "write:task:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "write:space:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "delete:space:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:blogpost:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "write:blogpost:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "delete:blogpost:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:content.property:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "write:content.property:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:space.property:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "write:space.property:confluence"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:space.permission:confluence"
                })
              })]
            })
          })
        })
      }), _jsx(Tab, {
        value: "Jira",
        children: _jsx(_Fragment, {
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
                  children: "read:jira-user"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:jira-work"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "write:jira-work"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:me"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "offline_access"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:issue.vote:jira"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:user:jira"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "delete:issue:jira"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "delete:comment:jira"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "delete:attachment:jira"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "delete:issue-worklog:jira"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "delete:issue-link:jira"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:servicedesk-request"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "write:servicedesk-request"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "manage:servicedesk-customer"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:servicedesk:jira-service-management"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:requesttype:jira-service-management"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:request:jira-service-management"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "write:request:jira-service-management"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:request.comment:jira-service-management"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "write:request.comment:jira-service-management"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:servicedesk.customer:jira-service-management"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "write:servicedesk.customer:jira-service-management"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:organization:jira-service-management"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "write:organization:jira-service-management"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:servicedesk.organization:jira-service-management"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "write:servicedesk.organization:jira-service-management"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:queue:jira-service-management"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:request.sla:jira-service-management"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:request.status:jira-service-management"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "write:request.status:jira-service-management"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:request.participant:jira-service-management"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "write:request.participant:jira-service-management"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:request.approval:jira-service-management"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "write:request.approval:jira-service-management"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:cmdb-object:jira"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "write:cmdb-object:jira"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "delete:cmdb-object:jira"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:cmdb-schema:jira"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:cmdb-type:jira"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "read:cmdb-attribute:jira"
                })
              })]
            })
          })
        })
      })]
    }), "\n", _jsx(_components.h3, {
      id: "github-search",
      children: "GitHub Search"
    }), "\n", _jsxs(_components.p, {
      children: ["Self-hosted GitHub Search uses a GitHub App for personal account connections and optional organization repository boundaries. Register your own App and configure the server variables below. Sim Cloud users use the ", _jsx(_components.a, {
        href: "/search/github#add-a-repository",
        children: "GitHub Search setup flow"
      }), " directly."]
    }), "\n", _jsxs(Steps, {
      children: [_jsxs(Step, {
        children: [_jsx(_components.h4, {
          id: "register-the-app",
          children: "Register the app"
        }), _jsxs(_components.p, {
          children: ["For a team, open ", _jsx(_components.strong, {
            children: "Your organizations → Settings"
          }), " for the organization that will own the App. For a personal App, open your account's ", _jsx(_components.strong, {
            children: "Settings"
          }), ". Then choose ", _jsx(_components.strong, {
            children: "Developer settings → GitHub Apps → New GitHub App"
          }), "."]
        }), _jsxs(_components.p, {
          children: ["Give the App a unique, recognizable name, such as ", _jsx(_components.strong, {
            children: "Your Company Sim Search"
          }), ", and set ", _jsx(_components.strong, {
            children: "Homepage URL"
          }), " to your Sim URL."]
        }), _jsxs(_components.p, {
          children: ["Under ", _jsx(_components.strong, {
            children: "Identifying and authorizing users → Redirect URI (callback URL)"
          }), ", enter:"]
        }), _jsx(_Fragment, {
          children: _jsx(_components.pre, {
            className: "shiki shiki-themes sim-light sim-dark",
            style: {
              "--shiki-light": "#1a1a1a",
              "--shiki-dark": "var(--docs-text)",
              "--shiki-light-bg": "#f3f3f3",
              "--shiki-dark-bg": "var(--docs-surface)"
            },
            children: _jsx(_components.code, {
              children: _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "<NEXT_PUBLIC_APP_URL>/api/auth/oauth2/callback/github-repositories"
                })
              })
            })
          })
        }), _jsxs(_components.p, {
          children: ["Replace ", _jsx(_components.code, {
            children: "<NEXT_PUBLIC_APP_URL>"
          }), " with your configured public origin, such as ", _jsx(_components.code, {
            children: "https://sim.example.com"
          }), ", without a trailing slash. The scheme, hostname, port, and path must match exactly; ", _jsx(_components.code, {
            children: "www"
          }), " and non-", _jsx(_components.code, {
            children: "www"
          }), " hosts are different. See GitHub's ", _jsx(_components.a, {
            href: "https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/about-the-user-authorization-callback-url",
            children: "callback matching rules"
          }), "."]
        }), _jsxs(_components.table, {
          children: [_jsx(_components.thead, {
            children: _jsxs(_components.tr, {
              children: [_jsx(_components.th, {
                children: "GitHub setting"
              }), _jsx(_components.th, {
                children: "Value for Sim Search"
              })]
            })
          }), _jsxs(_components.tbody, {
            children: [_jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Allow wildcard matching"
              }), _jsx(_components.td, {
                children: "Disabled"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Expire user authorization tokens"
              }), _jsx(_components.td, {
                children: "Enabled"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Request user authorization (OAuth) during installation"
              }), _jsx(_components.td, {
                children: "Disabled"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Enable Device Flow"
              }), _jsx(_components.td, {
                children: "Disabled"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Post installation → Setup URL"
              }), _jsx(_components.td, {
                children: _jsx(_components.code, {
                  children: "<NEXT_PUBLIC_APP_URL>/api/knowledge/github/setup/callback"
                })
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Post installation → Redirect on update"
              }), _jsx(_components.td, {
                children: "Enabled"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Webhook → Active"
              }), _jsx(_components.td, {
                children: "Disabled"
              })]
            })]
          })]
        }), _jsxs(_components.p, {
          children: ["Authorization starts from Sim so the callback can finish the pending connection. The ", _jsx(_components.strong, {
            children: "Setup URL"
          }), " returns installation approval to that same setup attempt. Keep ", _jsx(_components.strong, {
            children: "Request user authorization (OAuth) during installation"
          }), " disabled: Sim starts account authorization when it is needed, before installation. See GitHub's ", _jsx(_components.a, {
            href: "https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/about-the-setup-url",
            children: "Setup URL guide"
          }), "."]
        }), _jsx(_components.p, {
          children: "Use a separate GitHub App per deployment origin so installation approval returns to the instance that started it. Before changing an existing App registration, deploy a Sim version that serves the setup callback; retain its user authorization callback."
        }), _jsx(_components.p, {
          children: "Live Search queries GitHub on demand and does not need a webhook. Ordinary GitHub knowledge-base connectors have their own polling/indexing path."
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h4, {
          id: "set-read-permissions",
          children: "Set read permissions"
        }), _jsxs(_components.p, {
          children: ["Expand ", _jsx(_components.strong, {
            children: "Permissions → Repository permissions"
          }), ". Set ", _jsx(_components.strong, {
            children: "Contents"
          }), ", ", _jsx(_components.strong, {
            children: "Issues"
          }), ", and ", _jsx(_components.strong, {
            children: "Pull requests"
          }), " to ", _jsx(_components.strong, {
            children: "Read-only"
          }), "; leave mandatory ", _jsx(_components.strong, {
            children: "Metadata"
          }), " at ", _jsx(_components.strong, {
            children: "Read-only"
          }), ". Contents supports code reads; Issues and Pull requests allow the connected member’s App user token to search and read private issues and pull requests."]
        }), _jsxs(_components.p, {
          children: ["Expand ", _jsx(_components.strong, {
            children: "Account permissions"
          }), " and set ", _jsx(_components.strong, {
            children: "Email addresses → Access: Read-only"
          }), "."]
        }), _jsxs(_components.p, {
          children: ["Expand ", _jsx(_components.strong, {
            children: "Organization permissions"
          }), " and set ", _jsx(_components.strong, {
            children: "Members → Access: Read-only"
          }), ". Sim uses this to verify that the person connecting an organization installation is an organization owner. Existing installations must approve this permission update; repository read access alone cannot verify ownership."]
        }), _jsxs(_components.table, {
          children: [_jsx(_components.thead, {
            children: _jsxs(_components.tr, {
              children: [_jsx(_components.th, {
                children: "Permission area"
              }), _jsx(_components.th, {
                children: "Permission"
              }), _jsx(_components.th, {
                children: "Access"
              })]
            })
          }), _jsxs(_components.tbody, {
            children: [_jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Repository"
              }), _jsx(_components.td, {
                children: "Contents"
              }), _jsx(_components.td, {
                children: "Read-only"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Repository"
              }), _jsx(_components.td, {
                children: "Issues"
              }), _jsx(_components.td, {
                children: "Read-only"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Repository"
              }), _jsx(_components.td, {
                children: "Pull requests"
              }), _jsx(_components.td, {
                children: "Read-only"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Organization"
              }), _jsx(_components.td, {
                children: "Members"
              }), _jsx(_components.td, {
                children: "Read-only"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Repository"
              }), _jsx(_components.td, {
                children: "Metadata"
              }), _jsx(_components.td, {
                children: "Read-only"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Account"
              }), _jsx(_components.td, {
                children: "Email addresses"
              }), _jsx(_components.td, {
                children: "Read-only"
              })]
            })]
          })]
        }), _jsxs(_components.p, {
          children: ["Leave other permissions at ", _jsx(_components.strong, {
            children: "No access"
          }), ". Search does not need administration or write permissions. Existing installations must approve the additional issue and pull-request read permissions; members may need to reconnect. The service-side installation token remains narrowed to repository contents/metadata to verify source coverage; content search uses the member’s App user token. GitHub's ", _jsx(_components.a, {
            href: "https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/registering-a-github-app",
            children: "registration guide"
          }), " explains these settings."]
        }), _jsxs(_components.p, {
          children: ["GitHub App user tokens use these permissions rather than OAuth scopes. An empty ", _jsx(_components.code, {
            children: "scope"
          }), " value in the token response is expected; see GitHub's ", _jsx(_components.a, {
            href: "https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app",
            children: "user token reference"
          }), "."]
        }), _jsxs(_components.p, {
          children: ["Set ", _jsx(_components.strong, {
            children: "Where can this GitHub App be installed? → Any account"
          }), " to support connections from accounts outside the App owner. This lets any GitHub account install and authorize the App, subject to that account's organization policies. Making the App public does not make repositories public or grant anyone Search access. See GitHub's ", _jsx(_components.a, {
            href: "https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/making-a-github-app-public-or-private",
            children: "App visibility rules"
          }), "."]
        }), _jsxs(_components.p, {
          children: ["Select ", _jsx(_components.strong, {
            children: "Create GitHub App"
          }), "."]
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h4, {
          id: "configure-sim",
          children: "Configure Sim"
        }), _jsxs(_components.p, {
          children: ["On the App's ", _jsx(_components.strong, {
            children: "General"
          }), " settings page, copy its numeric ", _jsx(_components.strong, {
            children: "App ID"
          }), " and ", _jsx(_components.strong, {
            children: "Client ID"
          }), ", select ", _jsx(_components.strong, {
            children: "Generate a new client secret"
          }), ", and generate a ", _jsx(_components.strong, {
            children: "Private key"
          }), ". The App slug is the final part of its public URL: ", _jsx(_components.code, {
            children: "https://github.com/apps/<app-slug>"
          }), "."]
        }), _jsx(_components.p, {
          children: "Set all five variables using values from your GitHub App, then restart Sim:"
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
              children: [_jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "GITHUB_APP_ID=<numeric App ID>"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "GITHUB_APP_SLUG=<app-slug>"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "GITHUB_APP_CLIENT_ID=<Client ID>"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "GITHUB_APP_CLIENT_SECRET=<Client secret>"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "GITHUB_APP_PRIVATE_KEY=<complete RSA PEM private key>"
                })
              })]
            })
          })
        }), _jsxs(_components.p, {
          children: ["The private key must include its PEM header, footer, and contents. Sim accepts actual newlines or escaped ", _jsx(_components.code, {
            children: "\\n"
          }), " sequences. When storing it in a JSON secret, use the plaintext JSON editor and encode each line break as ", _jsx(_components.code, {
            children: "\\n"
          }), " inside the string. Single-line key/value fields can remove line breaks; replacing them with spaces makes the PEM invalid. Restart Sim after saving configuration changes."]
        }), _jsx(_components.p, {
          children: "Keep the private key and client secret in the deployment's server configuration; organization admins select installations in Sim without entering these secrets."
        }), _jsx(_components.p, {
          children: "Configure all five variables on the app. If a separate worker indexes GitHub knowledge bases, configure its matching environment too; app secret changes do not update a separate worker. Live Search does not use an indexing worker."
        }), _jsxs(_components.p, {
          children: ["The ", _jsx(_components.strong, {
            children: "Client ID"
          }), " is different from the numeric ", _jsx(_components.strong, {
            children: "App ID"
          }), ". Use credentials from ", _jsx(_components.strong, {
            children: "Developer settings → GitHub Apps"
          }), ". ", _jsx(_components.code, {
            children: "GITHUB_CLIENT_ID"
          }), " and ", _jsx(_components.code, {
            children: "GITHUB_CLIENT_SECRET"
          }), " belong to the separate GitHub sign-in integration and remain unchanged. Search does not read ", _jsx(_components.code, {
            children: "GITHUB_REPO_CLIENT_ID"
          }), " or ", _jsx(_components.code, {
            children: "GITHUB_REPO_CLIENT_SECRET"
          }), "."]
        }), _jsxs(_components.p, {
          children: ["Keep ", _jsx(_components.strong, {
            children: "Expire user authorization tokens"
          }), " enabled so Sim receives the refresh token it needs to ", _jsx(_components.a, {
            href: "https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/refreshing-user-access-tokens",
            children: "renew personal connections"
          }), "."]
        }), _jsxs(_components.p, {
          children: ["Complete the installation through ", _jsx(_components.a, {
            href: "/search/github#add-a-repository",
            children: "the GitHub Search source setup"
          }), "."]
        }), _jsxs(_components.p, {
          children: ["If you replace a deployment's GitHub App, an organization admin selects ", _jsx(_components.strong, {
            children: "Settings → Credential Groups → Integrations → Update configurations"
          }), ". This applies the deployment's current App configuration to all existing providers while preserving their option IDs. Accounts whose App configuration changed must reconnect. Then reconnect personal GitHub accounts and connect an installation of the new App. Reconnecting alone cannot update the organization's saved App configuration."]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["If GitHub rejects ", _jsx(_components.code, {
        children: "redirect_uri"
      }), ", compare the App's registered callback with ", _jsx(_components.code, {
        children: "NEXT_PUBLIC_APP_URL"
      }), " followed by ", _jsx(_components.code, {
        children: "/api/auth/oauth2/callback/github-repositories"
      }), ". Keep wildcard matching disabled. If App installation setup is unavailable, confirm all five ", _jsx(_components.code, {
        children: "GITHUB_APP_*"
      }), " variables belong to the same App and include a complete RSA private key."]
    }), "\n", _jsx(_components.p, {
      children: "GitHub workflow blocks and knowledge-base token connections continue to use personal access tokens."
    }), "\n", _jsx(_components.h3, {
      id: "everything-else",
      children: "Other providers"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Service"
          }), _jsx(_components.th, {
            children: "Environment variables"
          }), _jsx(_components.th, {
            children: "Provider ID"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Slack"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "SLACK_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "SLACK_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "slack"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Notion"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "NOTION_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "NOTION_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "notion"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Jira"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "JIRA_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "JIRA_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "jira"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Confluence"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "CONFLUENCE_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "CONFLUENCE_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "confluence"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Linear"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "LINEAR_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "LINEAR_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "linear"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Asana"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "ASANA_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "ASANA_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "asana"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "ClickUp"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "CLICKUP_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "CLICKUP_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "clickup"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Monday"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "MONDAY_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "MONDAY_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "monday"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Airtable"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "AIRTABLE_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "AIRTABLE_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "airtable"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Bitbucket"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "BITBUCKET_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "BITBUCKET_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "bitbucket"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Help Scout"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "HELPSCOUT_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "HELPSCOUT_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "helpscout"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "HubSpot"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "HUBSPOT_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "HUBSPOT_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "hubspot"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Salesforce"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "SALESFORCE_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "SALESFORCE_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "salesforce"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Apollo"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "APOLLO_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "APOLLO_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "apollo"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Pipedrive"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "PIPEDRIVE_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "PIPEDRIVE_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "pipedrive"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Attio"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "ATTIO_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "ATTIO_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "attio"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Zoho Desk"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "ZOHO_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "ZOHO_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "zoho-desk"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Wealthbox"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "WEALTHBOX_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "WEALTHBOX_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "wealthbox"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Box"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "BOX_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "BOX_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "box"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Dropbox"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "DROPBOX_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "DROPBOX_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "dropbox"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "DocuSign"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "DOCUSIGN_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "DOCUSIGN_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "docusign"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Zoom"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "ZOOM_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "ZOOM_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "zoom"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Cal.com"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "CALCOM_CLIENT_ID"
            }), " only — PKCE public client, no secret"]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "calcom"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Webflow"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "WEBFLOW_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "WEBFLOW_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "webflow"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "WordPress"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "WORDPRESS_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "WORDPRESS_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "wordpress"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "LinkedIn"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "LINKEDIN_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "LINKEDIN_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "linkedin"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "X"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "X_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "X_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "x"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Ramp"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "RAMP_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "RAMP_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "ramp"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Reddit"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "REDDIT_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "REDDIT_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "reddit"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Spotify"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "SPOTIFY_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "SPOTIFY_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "spotify"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "TikTok"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "TIKTOK_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "TIKTOK_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "tiktok"
            })
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["For Help Scout, create an app under ", _jsx(_components.strong, {
        children: "Your Profile > My Apps"
      }), " and set its redirection URL to\n", _jsx(_components.code, {
        children: "https://<your-domain>/api/auth/oauth2/callback/helpscout"
      }), ". The App ID and App Secret are the client\nID and secret. Help Scout has no OAuth scopes: a connection acts with the permissions of the user who\nauthorizes it."]
    }), "\n", _jsxs(_components.p, {
      children: ["For Bitbucket, create an OAuth consumer and register\n", _jsx(_components.code, {
        children: "https://<your-domain>/api/auth/oauth2/callback/bitbucket"
      }), " as its callback URL. Bitbucket fixes\npermissions on the consumer instead of narrowing them per authorization request. Enable exactly\nAccount read, Repositories read/write, Pull requests read/write, Pipelines read/write, and Webhooks\nread/write (", _jsx(_components.code, {
        children: "account"
      }), ", ", _jsx(_components.code, {
        children: "repository"
      }), ", ", _jsx(_components.code, {
        children: "repository:write"
      }), ", ", _jsx(_components.code, {
        children: "pullrequest"
      }), ", ", _jsx(_components.code, {
        children: "pullrequest:write"
      }), ",\n", _jsx(_components.code, {
        children: "pipeline"
      }), ", ", _jsx(_components.code, {
        children: "pipeline:write"
      }), ", and ", _jsx(_components.code, {
        children: "webhook"
      }), "). The webhook permission is required for automatic\ntrigger subscription management."]
    }), "\n", _jsx(_components.p, {
      children: "Some providers need more setup than a client ID, secret, and redirect URI:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Service"
          }), _jsx(_components.th, {
            children: "Extra setup"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Asana"
          }), _jsxs(_components.td, {
            children: ["Sim requests the ", _jsx(_components.code, {
              children: "default"
            }), " scope. Enable ", _jsx(_components.strong, {
              children: "Full permissions"
            }), " under the app's OAuth settings, or Asana rejects the authorization."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Attio"
          }), _jsxs(_components.td, {
            children: ["Enable the scopes listed on the ", _jsx(_components.a, {
              href: "/integrations/attio#oauth-scopes",
              children: "Attio page"
            }), " in the app's Developer console; Attio grants scopes from the app, not the authorization request."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Cal.com"
          }), _jsxs(_components.td, {
            children: ["Sim does not send a ", _jsx(_components.code, {
              children: "scope"
            }), " parameter, so connecting works only with a legacy Cal.com OAuth client: one with no scopes configured, or only ", _jsx(_components.code, {
              children: "READ_BOOKING"
            }), " and ", _jsx(_components.code, {
              children: "READ_PROFILE"
            }), ". Cal.com requires at least one scope on new clients and rejects their authorization without a ", _jsx(_components.code, {
              children: "scope"
            }), " parameter."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "DocuSign"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "DOCUSIGN_AUTH_HOST"
            }), " defaults to the demo host ", _jsx(_components.code, {
              children: "account-d.docusign.com"
            }), ". Set it to ", _jsx(_components.code, {
              children: "account.docusign.com"
            }), " for production accounts."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Microsoft"
          }), _jsxs(_components.td, {
            children: ["Azure AD, Teams, and Planner request permissions that need tenant admin consent. For Dataverse and Dynamics 365, add the ", _jsx(_components.strong, {
              children: "Dynamics CRM"
            }), " API's delegated ", _jsx(_components.code, {
              children: "user_impersonation"
            }), " permission."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Notion"
          }), _jsxs(_components.td, {
            children: ["Enable the integration's ", _jsx(_components.strong, {
              children: "Read content"
            }), ", ", _jsx(_components.strong, {
              children: "Update content"
            }), ", ", _jsx(_components.strong, {
              children: "Insert content"
            }), ", ", _jsx(_components.strong, {
              children: "Read comments"
            }), ", ", _jsx(_components.strong, {
              children: "Insert comments"
            }), ", and ", _jsx(_components.strong, {
              children: "User information with email addresses"
            }), " capabilities."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Zoho Desk and ManageEngine"
          }), _jsxs(_components.td, {
            children: ["Both use one Zoho client. Register both ", _jsx(_components.code, {
              children: "zoho-desk"
            }), " and ", _jsx(_components.code, {
              children: "manageengine-sdp"
            }), " redirect URIs on it if you use both."]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "services-with-a-different-flow",
      children: "Services with a different flow"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Service"
          }), _jsx(_components.th, {
            children: "Configuration"
          }), _jsx(_components.th, {
            children: "Notes"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Instagram"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "INSTAGRAM_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "INSTAGRAM_CLIENT_SECRET"
            })]
          }), _jsxs(_components.td, {
            children: ["Instagram App ID/Secret from the Meta App Dashboard (Instagram → API setup with Instagram login). Redirect URI: ", _jsx(_components.code, {
              children: "/api/auth/oauth2/callback/instagram"
            }), ". ", _jsx(_components.strong, {
              children: "Publishing requires cloud object storage"
            }), " — Meta fetches a public HTTPS URL, so local-disk storage will not work."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "QuickBooks"
            })
          }), _jsx(_components.td, {
            children: "Configure client ID, client secret, environment, and optional webhook verifier token on the connection/provider configuration"
          }), _jsxs(_components.td, {
            children: ["Callback: ", _jsx(_components.code, {
              children: "/api/auth/oauth2/callback/quickbooks"
            }), ". This uses per-connection app configuration rather than deployment-wide client env variables."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Shopify"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "SHOPIFY_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "SHOPIFY_CLIENT_SECRET"
            })]
          }), _jsxs(_components.td, {
            children: ["Redirect URI: ", _jsx(_components.code, {
              children: "/api/auth/oauth2/callback/shopify"
            }), ". Per-shop install flow."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Trello"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "TRELLO_API_KEY"
            })
          }), _jsxs(_components.td, {
            children: ["API-key based, not OAuth 2.0. Callback: ", _jsx(_components.code, {
              children: "/api/auth/trello/callback"
            }), ". Add your Sim origin (", _jsx(_components.code, {
              children: "NEXT_PUBLIC_APP_URL"
            }), ") to the API key's allowed origins, or Trello will not redirect back."]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "non-oauth-integration-credentials",
      children: "Non-OAuth integration credentials"
    }), "\n", _jsx(_components.p, {
      children: "Many blocks authenticate with an API key the user pastes into the block, and need nothing from you."
    }), "\n", _jsxs(_components.p, {
      children: ["Sim also has a \"hosted key\" mechanism, configured with the ", _jsx(_components.code, {
        children: "{PREFIX}_API_KEY_COUNT"
      }), " + ", _jsx(_components.code, {
        children: "{PREFIX}_API_KEY_1..N"
      }), " variables below, that lets the platform supply a key so users do not have to. ", _jsx(_components.strong, {
        children: "The injection path is gated on the deployment being Sim's hosted platform"
      }), " (", _jsx(_components.code, {
        children: "isHosted"
      }), ", derived from the app hostname), so on a self-hosted instance these variables do not remove the need for users to bring their own key. Treat these as hosted-platform configuration; they do not enable platform-supplied integration keys on a standard production self-hosted instance."]
    }), "\n", _jsx(_components.p, {
      children: "The variables, for reference:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Service"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "EXA_API_KEY"
            }), " (or ", _jsx(_components.code, {
              children: "EXA_API_KEY_COUNT"
            }), " + ", _jsx(_components.code, {
              children: "EXA_API_KEY_1..N"
            }), ")"]
          }), _jsx(_components.td, {
            children: "Exa search"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SERPER_API_KEY"
            })
          }), _jsx(_components.td, {
            children: "Serper search"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "BROWSERBASE_API_KEY"
            }), " / ", _jsx(_components.code, {
              children: "BROWSERBASE_PROJECT_ID"
            })]
          }), _jsx(_components.td, {
            children: "Browserbase"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "HUNTER_API_KEY_COUNT"
            }), " + ", _jsx(_components.code, {
              children: "HUNTER_API_KEY_1..N"
            })]
          }), _jsx(_components.td, {
            children: "Hunter.io"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "PEOPLEDATALABS_API_KEY_COUNT"
            }), " + ", _jsx(_components.code, {
              children: "PEOPLEDATALABS_API_KEY_1..N"
            })]
          }), _jsx(_components.td, {
            children: "People Data Labs"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "CONTEXT_DEV_API_KEY_COUNT"
            }), " + ", _jsx(_components.code, {
              children: "CONTEXT_DEV_API_KEY_1..N"
            })]
          }), _jsx(_components.td, {
            children: "Context.dev"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "FALAI_API_KEY"
            })
          }), _jsx(_components.td, {
            children: "fal.ai"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "TWILIO_ACCOUNT_SID"
            }), " / ", _jsx(_components.code, {
              children: "TWILIO_AUTH_TOKEN"
            }), " / ", _jsx(_components.code, {
              children: "TWILIO_PHONE_NUMBER"
            })]
          }), _jsx(_components.td, {
            children: "Twilio"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "AGENTMAIL_API_KEY"
            }), " / ", _jsx(_components.code, {
              children: "AGENTMAIL_DOMAIN"
            })]
          }), _jsx(_components.td, {
            children: "AgentMail"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Providers that take a ", _jsx(_components.code, {
        children: "_COUNT"
      }), " plus numbered keys distribute requests round-robin across them."]
    }), "\n", _jsx(_components.h2, {
      id: "triggers-that-need-extra-configuration",
      children: "Triggers that need extra configuration"
    }), "\n", _jsx(_components.p, {
      children: "Webhook triggers receive callbacks from the provider and must be able to verify them:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Needed for"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SLACK_SIGNING_SECRET"
            })
          }), _jsx(_components.td, {
            children: "Verifying Slack event and slash-command signatures"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "SLACK_EXTENDED_SCOPES"
            }), " / ", _jsx(_components.code, {
              children: "NEXT_PUBLIC_SLACK_EXTENDED_SCOPES"
            })]
          }), _jsx(_components.td, {
            children: "Enabling the native Sim-app trigger and its broader Slack scope set; set both to the same value"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["When enabling the native Sim Slack trigger, configure all three variables together. Enable the extended-scope flags only after Slack approves the app for ", _jsx(_components.code, {
        children: "assistant:write"
      }), ", ", _jsx(_components.code, {
        children: "app_mentions:read"
      }), ", and ", _jsx(_components.code, {
        children: "im:history"
      }), "; otherwise Slack rejects OAuth authorization. Slack OAuth actions can use ", _jsx(_components.code, {
        children: "SLACK_CLIENT_ID"
      }), " and ", _jsx(_components.code, {
        children: "SLACK_CLIENT_SECRET"
      }), " without enabling the native trigger or supplying a signing secret."]
    }), "\n", _jsxs(_components.p, {
      children: ["Your deployment must also be reachable from the provider's servers for webhook triggers to fire — a Sim instance on a private network can use polling triggers but not webhook triggers. Polling triggers additionally require the scheduler; see ", _jsx(_components.a, {
        href: "/platform/self-hosting/background-jobs",
        children: "Background Jobs"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "troubleshooting",
      children: "Troubleshooting"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Failure"
          }), _jsx(_components.th, {
            children: "Check"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Callback/redirect URI mismatch"
          }), _jsxs(_components.td, {
            children: ["Compare scheme, hostname, port, and path with the callback derived from ", _jsx(_components.code, {
              children: "NEXT_PUBLIC_APP_URL"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Only the provider app owner can connect"
          }), _jsx(_components.td, {
            children: "Check audience/test users, app distribution, and provider approval."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "A new scope is missing"
          }), _jsx(_components.td, {
            children: "Configure the provider permission, update saved organization provider configuration where applicable, then reconnect the account."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Instagram publishing cannot fetch media"
          }), _jsx(_components.td, {
            children: "Configure cloud object storage with a publicly reachable HTTPS media URL. This is a publishing requirement; Gmail attachments do not have the same constraint."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Polling trigger stays idle"
          }), _jsxs(_components.td, {
            children: ["Verify the scheduler and ", _jsx(_components.code, {
              children: "CRON_SECRET"
            }), "; a connected OAuth account does not prove scheduling works."]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/authentication",
          children: "Authentication"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/connected-accounts",
          children: "Connected accounts"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/search",
          children: "Search"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/background-jobs",
          children: "Background jobs"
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
