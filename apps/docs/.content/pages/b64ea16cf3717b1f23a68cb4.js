import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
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
    children: [_jsx(_components.p, {
      children: "Configure the deployment's public origin and shared session secret before choosing login providers or restricting registration."
    }), "\n", _jsx(_components.h2, {
      id: "required-configuration",
      children: "Required configuration"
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
              children: "BETTER_AUTH_SECRET=<openssl rand -hex 32>"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "BETTER_AUTH_URL=https://sim.yourdomain.com"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "NEXT_PUBLIC_APP_URL=https://sim.yourdomain.com"
            })
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Replace the secret placeholder with the output of ", _jsx(_components.code, {
        children: "openssl rand -hex 32"
      }), ". Use your exact public origin, including scheme, with no trailing slash. Production Compose derives ", _jsx(_components.code, {
        children: "BETTER_AUTH_URL"
      }), " from ", _jsx(_components.code, {
        children: "NEXT_PUBLIC_APP_URL"
      }), "; see ", _jsx(_components.a, {
        href: "/platform/self-hosting/docker",
        children: "Docker"
      }), "."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["The app and realtime services must use the same ", _jsx(_components.code, {
          children: "BETTER_AUTH_SECRET"
        }), ". They share database sessions; a mismatch prevents authenticated socket connections. An incorrect public origin can cause rejected sign-in or redirect loops."]
      })
    }), "\n", _jsx(_components.p, {
      children: "If the deployment serves additional origins, list them explicitly:"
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
          children: _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "TRUSTED_ORIGINS"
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
              children: "https://www.example.com,https://app.example.com"
            })]
          })
        })
      })
    }), "\n", _jsx(_components.h2, {
      id: "email-and-password",
      children: "Email and password"
    }), "\n", _jsx(_components.p, {
      children: "Email/password sign-in and signup are enabled by default. To require email verification:"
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
          children: _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "EMAIL_VERIFICATION_ENABLED"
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
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Verification is enforced only when a mail provider is configured. Test ", _jsx(_components.a, {
        href: "/platform/self-hosting/email",
        children: "email delivery"
      }), " before requiring verification: a configured provider that cannot deliver still prevents new accounts from completing verification. Without a provider, verification is not enforced and invitations and password-reset mail are not delivered."]
    }), "\n", _jsx(_components.h2, {
      id: "social-login",
      children: "Social login"
    }), "\n", _jsx(_components.p, {
      children: "These providers sign members in to Sim itself. Integration account connections use separate callback paths."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Provider"
          }), _jsx(_components.th, {
            children: "Variables"
          }), _jsx(_components.th, {
            children: "Login callback"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Google"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "GOOGLE_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "GOOGLE_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "https://<host>/api/auth/callback/google"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "GitHub"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "GITHUB_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "GITHUB_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "https://<host>/api/auth/callback/github"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Microsoft"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "MICROSOFT_CLIENT_ID"
            }), " / ", _jsx(_components.code, {
              children: "MICROSOFT_CLIENT_SECRET"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "https://<host>/api/auth/callback/microsoft"
            })
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Set both credentials to make a provider available on the login page. Microsoft is registered only when both values are present."
    }), "\n", _jsx(_components.p, {
      children: "To keep credentials for integrations while disabling the corresponding login method:"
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
              children: "DISABLE_GOOGLE_AUTH"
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
              children: "DISABLE_GITHUB_AUTH"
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
              children: "DISABLE_MICROSOFT_AUTH"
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
      children: ["Google and Microsoft share their client credentials with integrations. Register their login callback alongside the integration callbacks on the same client; see ", _jsx(_components.a, {
        href: "/platform/self-hosting/integrations-oauth",
        children: "Integrations and OAuth"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "controlling-who-can-sign-up",
      children: "Control registration and sign-in"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "REGISTRATION_MODE"
      }), " decides who can create an account and whether email/password and email OTP work at all:"]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: _jsx(_components.code, {
              children: "REGISTRATION_MODE"
            })
          }), _jsx(_components.th, {
            children: "New accounts"
          }), _jsx(_components.th, {
            children: "Email/password and email OTP sign-in"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "open"
            }), " (default)"]
          }), _jsx(_components.td, {
            children: "Any enabled method"
          }), _jsx(_components.td, {
            children: "On"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "no-email-signup"
            })
          }), _jsx(_components.td, {
            children: "Social login only"
          }), _jsx(_components.td, {
            children: "On"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "closed"
            })
          }), _jsx(_components.td, {
            children: "None"
          }), _jsx(_components.td, {
            children: "On"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "no-email"
            })
          }), _jsx(_components.td, {
            children: "Social login only"
          }), _jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Off, including for existing accounts"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "closed-no-email"
            })
          }), _jsx(_components.td, {
            children: "None"
          }), _jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Off, including for existing accounts"
            })
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["In the ", _jsx(_components.code, {
        children: "closed"
      }), " modes, existing accounts can still sign in, including to accept workspace invitations. No mode affects accounts created by SSO on first sign-in or by SCIM provisioning. An unrecognized value closes self-serve registration (sign-in keeps working) and logs an error until you correct it."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "REGISTRATION_MODE"
      }), " replaces three variables. They still work and log a deprecation warning; set alongside ", _jsx(_components.code, {
        children: "REGISTRATION_MODE"
      }), ", the more restrictive setting wins:"]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Deprecated variable"
          }), _jsx(_components.th, {
            children: "Equivalent"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "DISABLE_REGISTRATION=true"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "closed"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "DISABLE_EMAIL_SIGNUP=true"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "no-email-signup"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "EMAIL_PASSWORD_SIGNUP_ENABLED=false"
            }), " (or ", _jsx(_components.code, {
              children: "NEXT_PUBLIC_EMAIL_PASSWORD_SIGNUP_ENABLED=false"
            }), ")"]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "no-email"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "DISABLE_REGISTRATION=true"
            }), " with ", _jsx(_components.code, {
              children: "EMAIL_PASSWORD_SIGNUP_ENABLED=false"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "closed-no-email"
            })
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "NEXT_PUBLIC_EMAIL_PASSWORD_SIGNUP_ENABLED=false"
      }), " used to only hide the email form in the browser. It now also turns off email/password and email OTP sign-in on the server for every account, existing ones included; set ", _jsx(_components.code, {
        children: "REGISTRATION_MODE"
      }), " explicitly to choose the behavior you want."]
    }), "\n", _jsx(_components.p, {
      children: "The other sign-in controls:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Effect"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "ALLOWED_LOGIN_DOMAINS"
            })
          }), _jsxs(_components.td, {
            children: ["Comma-separated email domain allowlist, such as ", _jsx(_components.code, {
              children: "acme.com,acme.co.uk"
            }), ". Applies to email/password and email OTP sign-in as well as email signup."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "ALLOWED_LOGIN_EMAILS"
            })
          }), _jsx(_components.td, {
            children: "Comma-separated address allowlist. An address or its domain may satisfy the allowlists."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "BLOCKED_SIGNUP_DOMAINS"
            })
          }), _jsx(_components.td, {
            children: "Comma-separated blocked domains. Blocks signup, sign-in, and executions for addresses in those domains, including subdomains."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "BLOCKED_EMAILS"
            })
          }), _jsx(_components.td, {
            children: "Comma-separated banned addresses. Blocks signup, sign-in, and executions."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SIGNUP_MX_VALIDATION_ENABLED=true"
            })
          }), _jsx(_components.td, {
            children: "Checks email/password signup for a domain with no MX record or a blocked mail backend."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "BLOCKED_EMAIL_MX_HOSTS"
            })
          }), _jsx(_components.td, {
            children: "MX-host substrings to reject when MX validation is enabled."
          })]
        })]
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Email allowlists do not filter first-time Google, GitHub, or Microsoft sign-in. To restrict social access, disable login providers you have not vetted or restrict membership through your identity provider and use SSO. MX validation applies only to email/password signup, not sign-in or email OTP. The ", _jsx(_components.code, {
          children: "closed"
        }), " registration modes and the blocked-domain/address controls also cover social accounts."]
      })
    }), "\n", _jsx(_components.p, {
      children: "For example, an installation using SSO while allowing existing company email accounts to sign in can set:"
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
              children: "ALLOWED_LOGIN_DOMAINS"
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
              children: "acme.com"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "REGISTRATION_MODE"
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
              children: "no-email-signup"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SSO_ENABLED"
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
      children: ["This does not restrict enabled social providers to ", _jsx(_components.code, {
        children: "acme.com"
      }), ". Configure or disable those login methods separately."]
    }), "\n", _jsx(_components.h2, {
      id: "sso-saml-and-oidc",
      children: "SSO (SAML and OIDC)"
    }), "\n", _jsx(_components.p, {
      children: "For a standard billing-disabled self-hosted deployment, enable the enterprise suite:"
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
          children: _jsxs(_components.span, {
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
          })
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Or enable SSO alone:"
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
          children: _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SSO_ENABLED"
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
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Restart the app after changing either. Register providers under ", _jsx(_components.strong, {
        children: "Settings → Organization → Single sign-on"
      }), ". A provider can belong to an organization or be registered without one."]
    }), "\n", _jsxs(_components.p, {
      children: ["Most other enterprise features read settings from the organization that owns a workspace. Set ", _jsx(_components.code, {
        children: "INSTANCE_ORG_NAME"
      }), " to place new members in one organization, or provision organizations through the Admin API. See ", _jsx(_components.a, {
        href: "/platform/enterprise/sso",
        children: "SSO"
      }), " and ", _jsx(_components.a, {
        href: "/platform/enterprise/self-hosted",
        children: "Self-hosted enterprise features"
      }), " for provider setup, organization patterns, and billing-enabled behavior."]
    }), "\n", _jsx(_components.h2, {
      id: "behind-a-load-balancer",
      children: "Behind a load balancer"
    }), "\n", _jsx(_components.p, {
      children: "Tell Better Auth which forwarding hops to trust when resolving client IPs:"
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
          children: _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "AUTH_TRUSTED_PROXIES"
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
              children: "10.0.0.0/24,192.0.2.10"
            })]
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Use your proxy addresses or CIDRs. Better Auth reads ", _jsx(_components.code, {
        children: "X-Forwarded-For"
      }), " from right to left, skips trusted proxies, and uses the first untrusted address for session records and IP checks. A range that also trusts client traffic defeats this boundary. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/security",
        children: "Security"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "sign-in-with-sim",
      children: "Sign in with Sim"
    }), "\n", _jsxs(_components.p, {
      children: ["Sim also acts as an OAuth 2.0 authorization server, using authorization code with PKCE. It supports API authorization rather than OpenID Connect identity: it does not issue ID tokens. See ", _jsx(_components.a, {
        href: "/cli/authentication",
        children: "CLI authentication"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Access tokens are opaque and last one hour. Refresh tokens rotate on use, and each login has a fixed thirty-day lifetime that refresh does not extend. Validation checks current grants: revoking access under ", _jsx(_components.strong, {
        children: "Settings → General → Authorized apps"
      }), " stops the app on its next request. Scheduled token cleanup runs independently of sign-in activity."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "DISABLE_AUTH=true"
      }), " disables OAuth sign-in and discovery because these require a real member session. Older servers without OAuth support return ", _jsx(_components.code, {
        children: "404"
      }), " from ", _jsx(_components.code, {
        children: "/.well-known/oauth-authorization-server"
      }), "; the CLI can fall back to pairing-code login."]
    }), "\n", _jsx(_components.h3, {
      id: "registering-an-app",
      children: "Client registration"
    }), "\n", _jsxs(_components.p, {
      children: ["MCP clients can use the public registration endpoint at ", _jsx(_components.code, {
        children: "/api/auth/oauth2/register"
      }), ". It accepts reviewed callback formats, requires PKCE, and accepts at most 10 redirect URIs in a JSON body capped at 32 KiB. Its per-IP bucket holds 20 registration tokens and refills 20 each minute. Registration grants no resource access by itself. Members must consent, and each MCP grant is narrowed to the API or Search resource it addresses."]
    }), "\n", _jsxs(_components.p, {
      children: ["The available scopes are ", _jsx(_components.code, {
        children: "offline_access"
      }), ", ", _jsx(_components.code, {
        children: "api:read"
      }), ", ", _jsx(_components.code, {
        children: "api:write"
      }), ", and ", _jsx(_components.code, {
        children: "search:read"
      }), ". API and Search resource scope families remain distinct. Public registration permits HTTPS callbacks, loopback HTTP callbacks, and the explicitly supported Cursor native callback; it does not accept arbitrary custom URI schemes."]
    }), "\n", _jsxs(_components.p, {
      children: ["Operators create first-party and confidential clients. Both ", _jsx(_components.code, {
        children: "db:migrate"
      }), " and the development ", _jsx(_components.code, {
        children: "db:push"
      }), " command install OAuth lifecycle triggers and register the Sim CLI, preserving existing grants and client customizations on repeat runs. From a source checkout, register another app with:"]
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
              children: "…"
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
              children: "BETTER_AUTH_SECRET=… "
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
              children: "OAUTH_CLIENT_ID=my-app "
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
              children: "OAUTH_CLIENT_NAME="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\"My App\""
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
              children: "OAUTH_REDIRECT_URIS=https://my-app.example/callback "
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
              children: "OAUTH_SCOPES=api:read "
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
              children: "bun "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "run"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " apps/sim/scripts/create-oauth-client.ts"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Add ", _jsx(_components.code, {
        children: "OAUTH_CLIENT_PUBLIC=true"
      }), " for a native or CLI app that cannot keep a secret. Confidential clients use ", _jsx(_components.code, {
        children: "client_secret_basic"
      }), "; the command prints the authentication method and prints the client secret once. The secret cannot be read back."]
    }), "\n", _jsx(_components.p, {
      children: "Operator-registered redirect URIs must use HTTPS or HTTP on a loopback address. They match exactly, except that loopback callbacks may use any port."
    }), "\n", _jsx(_components.h3, {
      id: "authorization-and-upgrades",
      children: "Authorization and upgrades"
    }), "\n", _jsxs(_components.p, {
      children: ["Organization admins can restrict ", _jsx(_components.strong, {
        children: "OAuth App Access"
      }), " under ", _jsx(_components.strong, {
        children: "Credentials & Access"
      }), " in ", _jsx(_components.a, {
        href: "/platform/enterprise/access-control",
        children: "permission groups"
      }), ". Workspace requests use the group governing that workspace; authorization, issuance, refresh, and account-level billing/audit reads use the organization's default group. ", _jsx(_components.strong, {
        children: "CLI Access"
      }), " also applies to the Sim CLI. Members can still inspect and revoke existing grants when OAuth app access is restricted."]
    }), "\n", _jsx(_components.p, {
      children: "Apply database migrations before a new app version. When upgrading from a version without the OAuth token-family lifecycle, drain older app instances before accepting OAuth traffic so all instances enforce the same refresh and revocation rules."
    }), "\n", _jsx(_components.h2, {
      id: "disabling-authentication-entirely",
      children: "Disable authentication"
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
          children: _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "DISABLE_AUTH"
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
          })
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Requests use a shared anonymous session."
    }), "\n", _jsx(Callout, {
      type: "error",
      children: _jsx(_components.p, {
        children: "Anyone who can reach the instance can act through that session. Use this only for a single-user installation on a private network; do not expose it through an internet-facing ingress."
      })
    }), "\n", _jsx(_components.h2, {
      id: "other-controls",
      children: "Other controls"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Effect"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "DISABLE_INVITATIONS=true"
            }), " / ", _jsx(_components.code, {
              children: "NEXT_PUBLIC_DISABLE_INVITATIONS=true"
            })]
          }), _jsx(_components.td, {
            children: "Disable workspace invitations globally."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "DISABLE_PUBLIC_API=true"
            }), " / ", _jsx(_components.code, {
              children: "NEXT_PUBLIC_DISABLE_PUBLIC_API=true"
            })]
          }), _jsx(_components.td, {
            children: "Disable the public API globally."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "ADMIN_API_KEY"
            })
          }), _jsx(_components.td, {
            children: "Enables Admin API GitOps operations and organization provisioning."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Set both server and ", _jsx(_components.code, {
        children: "NEXT_PUBLIC_"
      }), " flags where a pair is listed. The server flag enforces the restriction; its counterpart controls the UI."]
    }), "\n", _jsx(_components.h2, {
      id: "verify-authentication",
      children: "Verify authentication"
    }), "\n", _jsxs(_components.p, {
      children: ["Sign out and sign back in at the public origin, then open a workflow in two browser windows and confirm edits propagate. Test each enabled login method. If verification is required, create a test account and confirm the message arrives and the verification succeeds. Use ", _jsx(_components.a, {
        href: "/platform/self-hosting/verify",
        children: "Verify your install"
      }), " for deployment checks."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/email",
          children: "Email"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/integrations-oauth",
          children: "Integrations and OAuth"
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
