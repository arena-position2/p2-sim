import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    em: "em",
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
    children: [_jsx(_components.p, {
      children: "Review access, secrets, networking, and code execution before exposing a self-hosted deployment. Use the checklist first, then follow the setup details below."
    }), "\n", _jsx(_components.h2, {
      id: "pre-launch-checklist",
      children: "Pre-launch checklist"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: ["All five secrets generated fresh, stored in a secret manager, and ", _jsxs(_components.strong, {
          children: [_jsx(_components.code, {
            children: "ENCRYPTION_KEY"
          }), " backed up separately"]
        })]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.code, {
          children: "BETTER_AUTH_SECRET"
        }), " identical on app and realtime"]
      }), "\n", _jsx(_components.li, {
        children: "Images pinned to an explicit tag or digest on app, realtime, and migrations"
      }), "\n", _jsx(_components.li, {
        children: "TLS terminating at the ingress; HTTP redirected or disabled"
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.code, {
          children: "NEXT_PUBLIC_APP_URL"
        }), " and ", _jsx(_components.code, {
          children: "BETTER_AUTH_URL"
        }), " set to the real public origin"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.code, {
          children: "AUTH_TRUSTED_PROXIES"
        }), " set if behind a load balancer"]
      }), "\n", _jsxs(_components.li, {
        children: ["Signup restricted (", _jsx(_components.code, {
          children: "DISABLE_REGISTRATION"
        }), " or ", _jsx(_components.code, {
          children: "ALLOWED_LOGIN_DOMAINS"
        }), ")"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.code, {
          children: "DISABLE_AUTH"
        }), " ", _jsx(_components.strong, {
          children: "not"
        }), " set"]
      }), "\n", _jsxs(_components.li, {
        children: ["NetworkPolicy enabled and ", _jsx(_components.code, {
          children: "ingressFrom"
        }), " scoped to the ingress controller"]
      }), "\n", _jsxs(_components.li, {
        children: ["Namespace labelled ", _jsx(_components.code, {
          children: "pod-security.kubernetes.io/enforce=restricted"
        }), ", with the GPU device-plugin exception reviewed if GPU Ollama is enabled"]
      }), "\n", _jsx(_components.li, {
        children: "Object storage buckets private, with CORS limited to your Sim origin"
      }), "\n", _jsxs(_components.li, {
        children: ["Database reachable only from the deployment — on Compose, no host ", _jsx(_components.code, {
          children: "ports:"
        }), " mapping on the ", _jsx(_components.code, {
          children: "db"
        }), " service, or one bound to ", _jsx(_components.code, {
          children: "127.0.0.1"
        }), " — with a generated ", _jsx(_components.code, {
          children: "POSTGRES_PASSWORD"
        })]
      }), "\n", _jsxs(_components.li, {
        children: ["TLS enforced (", _jsx(_components.code, {
          children: "sslMode: require"
        }), ") on an externally managed database, or on the bundled one once you have configured it for TLS — the shipped Compose database does not enable it"]
      }), "\n", _jsxs(_components.li, {
        children: ["Backups configured ", _jsx(_components.strong, {
          children: "and a restore rehearsed"
        })]
      }), "\n", _jsx(_components.li, {
        children: "Sandbox strategy and required immutable images configured for user code"
      }), "\n", _jsx(_components.li, {
        children: "Stored PII policy and internal masking path verified if redaction is required"
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "restricting-who-can-use-the-instance",
      children: "Restricting who can use the instance"
    }), "\n", _jsxs(_components.p, {
      children: ["Signup allowlists and blocklists, social-login toggles, SSO, and the ", _jsx(_components.code, {
        children: "DISABLE_AUTH"
      }), " escape hatch are all covered in ", _jsx(_components.a, {
        href: "/platform/self-hosting/authentication",
        children: "Authentication"
      }), ". Restrict signup before exposing the instance, and never set ", _jsx(_components.code, {
        children: "DISABLE_AUTH=true"
      }), " behind an internet-facing ingress."]
    }), "\n", _jsx(_components.h2, {
      id: "client-ip-and-forwarded-headers",
      children: "Client IP and forwarded headers"
    }), "\n", _jsxs(_components.p, {
      children: ["Behind a load balancer, ", _jsx(_components.code, {
        children: "X-Forwarded-For"
      }), " is client-controllable. Set ", _jsx(_components.code, {
        children: "AUTH_TRUSTED_PROXIES"
      }), " to your proxies' actual addresses so Better Auth resolves the real client IP, and ", _jsx(_components.code, {
        children: "TRUSTED_ORIGINS"
      }), " if users reach Sim from more than one origin. Both are covered in ", _jsx(_components.a, {
        href: "/platform/self-hosting/authentication#behind-a-load-balancer",
        children: "Authentication"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "secrets",
      children: "Secrets"
    }), "\n", _jsxs(_components.p, {
      children: ["Five secrets drive the security of a deployment. Generate each with ", _jsx(_components.code, {
        children: "openssl rand -hex 32"
      }), "."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Secret"
          }), _jsx(_components.th, {
            children: "Protects"
          }), _jsx(_components.th, {
            children: "Rotatable"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "BETTER_AUTH_SECRET"
            })
          }), _jsx(_components.td, {
            children: "Session tokens"
          }), _jsx(_components.td, {
            children: "Yes — invalidates all sessions"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "ENCRYPTION_KEY"
            })
          }), _jsx(_components.td, {
            children: "Workspace env vars, stored provider keys, MCP OAuth credentials, connected-account OAuth tokens, deployment/chat secrets"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "No"
            }), " — see below"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "API_ENCRYPTION_KEY"
            })
          }), _jsx(_components.td, {
            children: "Encrypted stored API-key material when configured"
          }), _jsx(_components.td, {
            children: "Rotation needs re-encryption; existing hash-based authentication continues, but old encrypted material cannot be decrypted with a new key"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "INTERNAL_API_SECRET"
            })
          }), _jsx(_components.td, {
            children: "Service-to-service calls"
          }), _jsx(_components.td, {
            children: "Yes — roll app and realtime together"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "CRON_SECRET"
            })
          }), _jsx(_components.td, {
            children: "Background job endpoints"
          }), _jsx(_components.td, {
            children: "Yes — roll app and cron together"
          })]
        })]
      })]
    }), "\n", _jsx(Callout, {
      type: "error",
      children: _jsxs(_components.p, {
        children: ["Changing ", _jsx(_components.code, {
          children: "ENCRYPTION_KEY"
        }), " without re-encrypting existing data makes that data unreadable until the original key is restored. Losing the original key makes the data unrecoverable. Back it up independently of the database."]
      })
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "BETTER_AUTH_SECRET"
      }), " must be ", _jsx(_components.strong, {
        children: "identical"
      }), " on the app and realtime services — they share sessions through the database, and a mismatch means realtime rejects every authenticated socket."]
    }), "\n", _jsx(_components.h3, {
      id: "account-token-sealing",
      children: "Account token sealing"
    }), "\n", _jsxs(_components.p, {
      children: ["Sim seals the OAuth access and refresh tokens of connected accounts at rest with ", _jsx(_components.code, {
        children: "ENCRYPTION_KEY"
      }), ". Each token is encrypted and bound to its column, so a value copied from the database is unusable without the key."]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "On by default"
        }), " whenever ", _jsx(_components.code, {
          children: "ENCRYPTION_KEY"
        }), " is exactly 64 hex characters (", _jsx(_components.code, {
          children: "openssl rand -hex 32"
        }), "). Each process logs ", _jsx(_components.code, {
          children: "Account token sealing: enabled"
        }), " with a key id at startup, never the key itself."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Without a usable key"
        }), ", tokens are stored in plain text and the app keeps working. Each process logs a single warning at startup: ", _jsx(_components.code, {
          children: "Account token sealing: disabled (ENCRYPTION_KEY is not a 64-character hex key)"
        }), ". Other features that use ", _jsx(_components.code, {
          children: "ENCRYPTION_KEY"
        }), " keep their current behavior."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Tokens stored earlier"
        }), " are sealed by the migrations container during ", _jsx(_components.code, {
          children: "migrate"
        }), ", in small batches. The step needs ", _jsx(_components.code, {
          children: "ENCRYPTION_KEY"
        }), " on the migrations container: the Helm chart and the Compose files pass the app's value. Until the key is usable, the step does nothing and stays pending, so it runs on a later ", _jsx(_components.code, {
          children: "migrate"
        }), " once sealing is on. It also waits for a later ", _jsx(_components.code, {
          children: "migrate"
        }), " when it can't finish because rows are busy, rather than failing the upgrade."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Opt out"
        }), " with ", _jsx(_components.code, {
          children: "ENCRYPT_ACCOUNT_TOKENS=false"
        }), " on the app, background workers, and migrations container. New writes are then stored in plain text, and tokens that are already sealed stay readable."]
      }), "\n"]
    }), "\n", _jsx(Callout, {
      type: "error",
      children: _jsx(_components.p, {
        children: "Once tokens are sealed, do not roll back to a release older than v0.9.33. Those releases cannot read sealed tokens, so every connected account would have to be reconnected. Opting out does not unseal stored tokens."
      })
    }), "\n", _jsx(_components.h3, {
      id: "storing-them",
      children: "Storing them"
    }), "\n", _jsx(_components.p, {
      children: "Choose how to supply secrets:"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsxs(_components.strong, {
          children: [_jsx(_components.code, {
            children: "--set"
          }), " on the command line"]
        }), " — dev only. Values appear in ", _jsx(_components.code, {
          children: "helm get values"
        }), " output and shell history."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "A pre-created Kubernetes Secret"
        }), " — set ", _jsx(_components.code, {
          children: "app.secrets.existingSecret.enabled: true"
        }), " and the secret name. Works with Sealed Secrets and SOPS. The secret is consumed wholesale and must use the standard key names."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "External Secrets Operator"
        }), " — sync from Vault, AWS Secrets Manager, Azure Key Vault, or GCP Secret Manager. Recommended."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "The delivery mode changes how values reach pods:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Mode"
          }), _jsx(_components.th, {
            children: "Behavior"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Default"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "app.env"
            }), " and ", _jsx(_components.code, {
              children: "realtime.env"
            }), " keys go into a chart-managed Secret consumed through ", _jsx(_components.code, {
              children: "envFrom"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "External Secrets"
          }), _jsxs(_components.td, {
            children: ["The operator populates the app Secret from ", _jsx(_components.code, {
              children: "externalSecrets.remoteRefs.app"
            }), "; an unmapped non-empty ", _jsx(_components.code, {
              children: "app.env"
            }), " key fails rendering"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "existingSecret"
            })
          }), _jsxs(_components.td, {
            children: ["The pre-created Secret supplies values. Non-empty ", _jsx(_components.code, {
              children: "app.env"
            }), " overrides are inlined on the pod and shadow Secret values; supply secrets through the Secret in this mode"]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["A secret committed to ", _jsx(_components.code, {
        children: "values.yaml"
      }), " remains in Git history."]
    }), "\n", _jsx(_components.h2, {
      id: "network-boundaries",
      children: "Network boundaries"
    }), "\n", _jsx(_components.h3, {
      id: "ingress",
      children: "Ingress"
    }), "\n", _jsx(_components.p, {
      children: "Expose only the app (3000) and realtime (3002). Everything else — Postgres, Redis, the PII service, the cron endpoints — should be reachable only from inside the deployment."
    }), "\n", _jsxs(_components.p, {
      children: ["The background job endpoints under ", _jsx(_components.code, {
        children: "/api/cron/*"
      }), ", ", _jsx(_components.code, {
        children: "/api/webhooks/poll/*"
      }), ", and ", _jsx(_components.code, {
        children: "/api/schedules/execute"
      }), " are authenticated by ", _jsx(_components.code, {
        children: "CRON_SECRET"
      }), ", but there is no reason to expose them publicly. Point cron at the in-cluster Service."]
    }), "\n", _jsx(_components.h3, {
      id: "networkpolicy",
      children: "NetworkPolicy"
    }), "\n", _jsxs(_components.p, {
      children: ["The chart ships an optional policy that isolates east-west traffic and blocks cloud metadata endpoints (", _jsx(_components.code, {
        children: "169.254.169.254/32"
      }), ", ", _jsx(_components.code, {
        children: "169.254.170.2/32"
      }), ") on egress — worth enabling, because those endpoints are the standard SSRF escalation target."]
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
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "networkPolicy"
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
              children: "  enabled"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " true"
            })]
          })]
        })
      })
    }), "\n", _jsxs(Callout, {
      type: "warn",
      children: [_jsxs(_components.p, {
        children: ["With chart ingress enabled, ", _jsx(_components.code, {
          children: "networkPolicy.ingressFrom"
        }), " defaults to ", _jsx(_components.code, {
          children: "[{}]"
        }), ", which permits ", _jsx(_components.strong, {
          children: "any source"
        }), " on the app and realtime ingress ports. Scope it to your ingress controller, especially on a shared or multi-tenant cluster. Replace ", _jsx(_components.code, {
          children: "ingress-system"
        }), " below with its actual namespace:"]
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
                  "--shiki-light": "#0E7490",
                  "--shiki-dark": "var(--docs-blue)"
                },
                children: "networkPolicy"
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
                children: "  ingressFrom"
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
                children: " namespaceSelector"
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
                children: "        matchLabels"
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
                children: "          kubernetes.io/metadata.name"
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
                children: " ingress-system"
              })]
            })]
          })
        })
      })]
    }), "\n", _jsx(_components.p, {
      children: "The policy allows HTTPS (443) egress to everything except the metadata CIDRs, which covers model provider APIs, integration APIs, and cloud object-storage endpoints. It also allows the bundled Postgres and Redis by pod selector."
    }), "\n", _jsxs(_components.p, {
      children: ["What it does ", _jsx(_components.strong, {
        children: "not"
      }), " cover is any datastore you run outside the chart — a managed Postgres or Redis on a non-443 port. Add a rule for each:"]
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
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "networkPolicy"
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
              children: "  enabled"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " true"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  egress"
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
              children: " to"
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
              children: "        -"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " ipBlock"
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
              children: "            cidr"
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
              children: " 10.0.0.0/16"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "   # your VPC / managed-service subnet"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "      ports"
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
              children: "        -"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " protocol"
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
              children: " TCP"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "          port"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " 6379"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "           # managed Redis"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "        -"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " protocol"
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
              children: " TCP"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "          port"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " 5432"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "           # managed Postgres"
            })]
          })]
        })
      })
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["This applies even when ", _jsx(_components.code, {
          children: "REDIS_URL"
        }), " reaches the pod through a Secret rather than ", _jsx(_components.code, {
          children: "values.yaml"
        }), " — the chart cannot see the host, so it cannot generate the rule. A deployment that accepts the URL but has no matching egress rule will fail to reach Redis with ", _jsx(_components.code, {
          children: "networkPolicy.enabled: true"
        }), "."]
      })
    }), "\n", _jsx(_components.p, {
      children: "If maintaining CIDR lists is not worth it, drop the port restriction instead:"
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
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "networkPolicy"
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
              children: "  enabled"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " true"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  allowExternalEgress"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " true"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "allowExternalEgress"
      }), " defaults to ", _jsx(_components.code, {
        children: "false"
      }), ". Enabling it removes the broad egress port restriction while retaining the configured metadata-address exclusions."]
    }), "\n", _jsx(_components.h3, {
      id: "cloud-metadata-endpoints-are-blocked-at-two-layers",
      children: "Cloud metadata endpoints are blocked at two layers"
    }), "\n", _jsx(_components.p, {
      children: "The pod policy and guarded application requests enforce different boundaries. Instance metadata endpoints can expose cloud credentials."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Layer"
          }), _jsx(_components.th, {
            children: "What it blocks"
          }), _jsx(_components.th, {
            children: "Can an operator lift it?"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "NetworkPolicy"
          }), _jsxs(_components.td, {
            children: ["The CIDRs in ", _jsx(_components.code, {
              children: "networkPolicy.egressExceptCidrs"
            }), ", defaulting to ", _jsx(_components.code, {
              children: "169.254.169.254/32"
            }), " and ", _jsx(_components.code, {
              children: "169.254.170.2/32"
            }), ", are excluded from the broad egress rule"]
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Yes"
            }), " — it is an ordinary value. Setting it to ", _jsx(_components.code, {
              children: "[]"
            }), " keeps the defaults (Helm's ", _jsx(_components.code, {
              children: "default"
            }), " treats an empty list as unset), but supplying your own non-empty list without those two entries silently drops them"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Application"
          }), _jsx(_components.td, {
            children: "AWS/Azure/GCP IMDS, ECS task metadata, Alibaba, Oracle, the Azure WireServer, and IMDS over IPv6"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "No"
            }), " — refused in code regardless of ", _jsx(_components.code, {
              children: "EGRESS_ALLOWED_HOSTS"
            }), " or ", _jsx(_components.code, {
              children: "EGRESS_ALLOWED_IP_RANGES"
            }), ", so allowlisting a broad range such as ", _jsx(_components.code, {
              children: "169.254.0.0/16"
            }), " cannot re-expose them"]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Guarded application requests refuse these metadata destinations regardless of the allowlist. Remote sandbox networking has its own boundary; this is not a guarantee for arbitrary Python or Shell traffic. The pod-level block depends on the policy you configure. If you override ", _jsx(_components.code, {
        children: "egressExceptCidrs"
      }), " to add your cluster's API server CIDR, keep both defaults in the list."]
    }), "\n", _jsx(_components.h3, {
      id: "optional-chat-service-networkpolicy",
      children: "Optional Chat service NetworkPolicy"
    }), "\n", _jsxs(_components.p, {
      children: ["The ", _jsx(_components.code, {
        children: "copilot"
      }), " and ", _jsx(_components.code, {
        children: "copilot-postgresql"
      }), " workloads deliberately have no policy of their own, and neither do the CronJob pods — nothing in the chart's policies selects them, so they are unisolated whenever ", _jsx(_components.code, {
        children: "networkPolicy.enabled: true"
      }), ". The ", _jsx(_components.code, {
        children: "copilot"
      }), " service requires ", _jsx(_components.code, {
        children: "REDIS_URL"
      }), " on a non-443 port, and the chart cannot know your Redis host at render time — a default egress rule would block Redis on most installs. If you run ", _jsx(_components.code, {
        children: "networkPolicy.enabled: true"
      }), " with ", _jsx(_components.code, {
        children: "copilot.enabled: true"
      }), ", those two pods are unisolated until you write dedicated NetworkPolicies for them. The chart-level ", _jsx(_components.code, {
        children: "networkPolicy.egress"
      }), " list does not reach them — it is only rendered into the policies the chart creates, and it creates none for these workloads."]
    }), "\n", _jsx(_components.h3, {
      id: "pod-security-standards",
      children: "Pod Security Standards"
    }), "\n", _jsxs(_components.p, {
      children: ["Chart workloads set ", _jsx(_components.code, {
        children: "runAsNonRoot"
      }), ", drop Linux capabilities, disable privilege escalation, and use ", _jsx(_components.code, {
        children: "seccompProfile: RuntimeDefault"
      }), ". Review the full Kubernetes ", _jsx(_components.code, {
        children: "restricted"
      }), " requirements and any extra volumes you add. The GPU device plugin is an exception: The NVIDIA device-plugin DaemonSet the chart renders when ", _jsx(_components.code, {
        children: "ollama.gpu.enabled: true"
      }), " sets only ", _jsx(_components.code, {
        children: "allowPrivilegeEscalation"
      }), " and ", _jsx(_components.code, {
        children: "capabilities.drop"
      }), ", and mounts three ", _jsx(_components.code, {
        children: "hostPath"
      }), " volumes that ", _jsx(_components.code, {
        children: "restricted"
      }), " forbids outright. Enforce it at the namespace level only when GPU Ollama is off, or exempt that DaemonSet. Label the namespace to enforce it:"]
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
              children: "kubectl"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " label"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " namespace"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " simstudio"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " pod-security.kubernetes.io/enforce=restricted"
            })]
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "readOnlyRootFilesystem"
      }), " is not set by default: Postgres and Ollama need a writable root, and the app container writes to Next.js's ", _jsx(_components.code, {
        children: ".next/cache"
      }), ". It is viable on the genuinely stateless services — set ", _jsx(_components.code, {
        children: "realtime.securityContext"
      }), ", ", _jsx(_components.code, {
        children: "pii.securityContext"
      }), ", or ", _jsx(_components.code, {
        children: "copilot.server.securityContext"
      }), " (the copilot keys nest one level deeper) to ", _jsx(_components.code, {
        children: "readOnlyRootFilesystem: true"
      }), ", and mount an ", _jsx(_components.code, {
        children: "emptyDir"
      }), " at ", _jsx(_components.code, {
        children: "/tmp"
      }), " via the matching ", _jsx(_components.code, {
        children: "extraVolumes"
      }), " / ", _jsx(_components.code, {
        children: "extraVolumeMounts"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "where-user-code-runs",
      children: "Where user code runs"
    }), "\n", _jsx(_components.p, {
      children: "Workflows can execute user-authored JavaScript and Python. Know which sandbox you are running before you expose Sim to untrusted authors."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Mode"
          }), _jsx(_components.th, {
            children: "Configuration"
          }), _jsx(_components.th, {
            children: "Isolation"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "isolated-vm"
            }), " (default)"]
          }), _jsx(_components.td, {
            children: "none"
          }), _jsx(_components.td, {
            children: "V8 isolate in a Node child worker inside the app container. The worker shares the container's network namespace and OS/filesystem context. JavaScript only."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "E2B"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "E2B_ENABLED=true"
            }), ", ", _jsx(_components.code, {
              children: "E2B_API_KEY"
            }), ", ", _jsx(_components.code, {
              children: "E2B_FUNCTION_TEMPLATE_ID"
            }), ", ", _jsx(_components.code, {
              children: "E2B_FUNCTION_TEMPLATE_GENERATION"
            })]
          }), _jsx(_components.td, {
            children: "Remote sandbox per execution; requires outbound access to E2B. Review the provider's isolation and network configuration."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Daytona"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "SANDBOX_PROVIDER=daytona"
            }), ", ", _jsx(_components.code, {
              children: "DAYTONA_API_KEY"
            }), ", ", _jsx(_components.code, {
              children: "DAYTONA_FUNCTION_SNAPSHOT_ID"
            })]
          }), _jsx(_components.td, {
            children: "Remote sandbox per execution."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Python, Shell, JavaScript with external imports, and tooling-dependent blocks\nrequire a remote sandbox provider. On a billing-free self-host the provider and\nFunction base are not sufficient on their own: ", _jsx(_components.code, {
        children: "SANDBOXES_ENABLED"
      }), " grants the\nserver-side entitlement (so does the ", _jsx(_components.code, {
        children: "ENTERPRISE_ENABLED"
      }), " master switch when ", _jsx(_components.code, {
        children: "SANDBOXES_ENABLED"
      }), "\nis left unset), and without that entitlement a workspace offers no Shell language and the\nSandboxes settings page shows an upgrade notice even when the provider is configured correctly. JavaScript without ", _jsx(_components.code, {
        children: "import"
      }), " or ", _jsx(_components.code, {
        children: "require"
      }), "\ncontinues to run in the local isolate when no remote provider is configured."]
    }), "\n", _jsxs(Callout, {
      type: "warn",
      children: [_jsxs(_components.p, {
        children: [_jsx(_components.strong, {
          children: "The credential alone does not enable a remote sandbox."
        }), " Each provider also needs an ", _jsx(_components.em, {
          children: "immutable"
        }), " reference to the dedicated Function image, and Sim validates the format before it will use it — an old shell template or snapshot name is deliberately not accepted as a fallback:"]
      }), _jsxs(_components.ul, {
        children: ["\n", _jsxs(_components.li, {
          children: [_jsx(_components.code, {
            children: "E2B_FUNCTION_TEMPLATE_ID"
          }), " must be ", _jsx(_components.code, {
            children: "<template>:<build-id>"
          }), ", where the build id is a UUID. A human-readable tag is rejected because E2B lets tags be reassigned."]
        }), "\n", _jsxs(_components.li, {
          children: [_jsx(_components.code, {
            children: "E2B_FUNCTION_TEMPLATE_GENERATION"
          }), " must be a positive integer release generation."]
        }), "\n", _jsxs(_components.li, {
          children: [_jsx(_components.code, {
            children: "DAYTONA_FUNCTION_SNAPSHOT_ID"
          }), " must be the snapshot ", _jsx(_components.strong, {
            children: "ID"
          }), " (a UUID), not the snapshot name — Daytona accepts a name anywhere it accepts an ID, and only the ID is immutable."]
        }), "\n"]
      }), _jsx(_components.p, {
        children: "Without valid provider credentials and the required Function image, code that needs a remote sandbox fails with a configuration error. Verify readiness before enabling its browser controls."
      })]
    }), "\n", _jsx(_components.p, {
      children: "Two browser-side variables assert readiness in the UI; neither is derived automatically:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Effect when unset"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "NEXT_PUBLIC_SANDBOXES_ENABLED"
            })
          }), _jsxs(_components.td, {
            children: ["The Function block's Sandbox selector stays hidden, even with a working provider. Shell and ", _jsx(_components.strong, {
              children: "Settings → Sandboxes"
            }), " are unaffected — Shell appears, and the settings page swaps its upgrade notice for the sandbox list, from the server's own readiness check. Python stays selectable; whether it runs depends on the server-side provider and Function image, not on this flag"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "NEXT_PUBLIC_E2B_ENABLED"
            })
          }), _jsxs(_components.td, {
            children: ["The E2B-backed Pi block modes stay hidden; ", _jsx(_components.code, {
              children: "sim-setup doctor"
            }), " reports it as a mismatch against ", _jsx(_components.code, {
              children: "E2B_ENABLED"
            }), ". Revealing them is not enough to make them run — Pi executes on its own image, pinned with ", _jsx(_components.code, {
              children: "E2B_PI_TEMPLATE_ID"
            }), " or ", _jsx(_components.code, {
              children: "DAYTONA_PI_SNAPSHOT_ID"
            }), ", and fails closed without it"]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Set the public values only ", _jsx(_components.strong, {
        children: "after"
      }), " the server-side configuration above is complete — they are assertions about readiness, not switches, and the server-side check has its own conditions beyond them. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/sandboxes",
        children: "Sandboxes"
      }), " for the base-image build and promotion procedure. ", _jsx(_components.code, {
        children: "bunx sim-setup doctor"
      }), " reports a mismatch in either direction."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "With the default local sandbox, treat everyone who can author a workflow as someone running code in your app container's security context. If your Sim instance is open to a wide or partly-trusted audience, use a remote sandbox provider and enable the NetworkPolicy egress restrictions."
      })
    }), "\n", _jsx(_components.p, {
      children: "Resource ceilings for the local-worker path:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Controls"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "IVM_MAX_EXECUTIONS_PER_WORKER"
            })
          }), _jsx(_components.td, {
            children: "Executions before a worker is recycled"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "IVM_MAX_BROKERS_PER_EXECUTION"
            })
          }), _jsx(_components.td, {
            children: "Host-call brokers per execution"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "IVM_MAX_BROKER_ARGS_JSON_CHARS"
            })
          }), _jsx(_components.td, {
            children: "Max argument payload size"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "IVM_MAX_BROKER_RESULT_JSON_CHARS"
            })
          }), _jsx(_components.td, {
            children: "Max result payload size"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "the-ssrf-boundary",
      children: "The SSRF boundary"
    }), "\n", _jsx(_components.p, {
      children: "Sim's outbound guard limits server-side request forgery (SSRF) by checking the destination and the source of a URL. Private, reserved, and loopback addresses are blocked except for the scoped self-hosted cases below."
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: ["The classes marked ", _jsx(_components.strong, {
          children: "Yes"
        }), " can reach private destinations named in the operator allowlist."]
      }), "\n", _jsxs(_components.li, {
        children: ["Off Sim Cloud, a configured endpoint, self-hosted service, or request target written as ", _jsx(_components.code, {
          children: "localhost"
        }), " or a loopback literal is reachable without an allowlist. This supports local Ollama or Jupyter. It does not lift blocked ports or extend to a database, cache, or mail connector host."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "These exceptions do not apply on Sim Cloud. They describe guarded Sim requests, not every connection a remote sandbox or external SDK may make. The guard classifies each request by where its URL came from:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Provenance"
          }), _jsx(_components.th, {
            children: "Examples"
          }), _jsx(_components.th, {
            children: "Reaches allowlisted private destinations"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Configured endpoint"
          }), _jsx(_components.td, {
            children: "GitHub Enterprise, Grafana, a data-drain destination, a connector's host"
          }), _jsx(_components.td, {
            children: "Yes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Self-hosted service"
          }), _jsx(_components.td, {
            children: "vLLM, Jupyter, 1Password Connect, ClickHouse, an MCP server — software usually run on-prem without TLS, so plain HTTP is expected"
          }), _jsx(_components.td, {
            children: "Yes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Request target"
          }), _jsxs(_components.td, {
            children: ["The HTTP block's URL, an A2A agent, an RSS feed, a Function block's ", _jsx(_components.code, {
              children: "fetch"
            })]
          }), _jsx(_components.td, {
            children: "Yes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Database host"
          }), _jsx(_components.td, {
            children: "A database, cache, or mail connector's host"
          }), _jsx(_components.td, {
            children: "Yes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Content fetch"
          }), _jsx(_components.td, {
            children: "An image URL, a file imported by URL, a link from a third-party API response"
          }), _jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "No"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Proxy"
          }), _jsx(_components.td, {
            children: "The outbound HTTP proxy itself"
          }), _jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "No"
            })
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Content fetches and proxy URLs do not use the private-destination allowlist. Their destinations must be publicly routable."
    }), "\n", _jsx(_components.p, {
      children: "Deployments frequently need to reach an internal service by name or address. Name the destinations:"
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
              children: "EGRESS_ALLOWED_HOSTS"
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
              children: "host.docker.internal,vllm.ai.svc.cluster.local"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "EGRESS_ALLOWED_IP_RANGES"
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
              children: "10.4.2.17/32,10.4.9.0/24"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Wildcards such as ", _jsx(_components.code, {
        children: "*.svc.cluster.local"
      }), " and broad ranges such as ", _jsx(_components.code, {
        children: "10.0.0.0/8"
      }), " are accepted. They grant every workflow author access to the matching destinations; prefer specific hosts and narrow ranges."]
    }), "\n", _jsx(_components.p, {
      children: "Both lists are validated at startup. A malformed entry stops Sim with an error naming the setting."
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.code, {
          children: "EGRESS_ALLOWED_HOSTS"
        }), " accepts hostnames, not URLs or CIDRs. A wildcard must start with ", _jsx(_components.code, {
          children: "*."
        }), " and cover at least two labels. ", _jsx(_components.code, {
          children: "*.local"
        }), " is refused; ", _jsx(_components.code, {
          children: "*.svc.cluster.local"
        }), " matches ", _jsx(_components.code, {
          children: "vllm.ai.svc.cluster.local"
        }), " but not bare ", _jsx(_components.code, {
          children: "svc.cluster.local"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.code, {
          children: "EGRESS_ALLOWED_IP_RANGES"
        }), " accepts CIDRs and bare addresses. Prefixes shorter than ", _jsx(_components.code, {
          children: "/8"
        }), ", such as ", _jsx(_components.code, {
          children: "0.0.0.0/1"
        }), ", are refused as near-catch-alls. ", _jsx(_components.code, {
          children: "10.0.0.0/8"
        }), " is the broadest single accepted entry."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "On Sim Cloud, plain HTTP is refused for every provenance, self-hosted services included — nothing is vouched there, so a credential would cross the wire in the clear. The only exception is the proxy, whose scheme is fixed by protocol."
    }), "\n", _jsxs(_components.p, {
      children: ["Naming a destination permits plain HTTP to it and lifts the blocked-port list for it, since those are the same decision about the same host. The loopback carve-out lifts plain HTTP and the private-address block, but not the port list — it is granted without being asked for, so ", _jsx(_components.code, {
        children: "http://localhost:5432"
      }), " stays refused until ", _jsx(_components.code, {
        children: "localhost"
      }), " is named. A database, cache, or mail connector's host carries no scheme or port of its own, so naming one of those only lifts the private-address block. Cloud metadata endpoints stay blocked no matter how broad the allowlist is, and both variables are ignored entirely on Sim Cloud."]
    }), "\n", _jsx(_components.p, {
      children: "To reach a service on the Docker host, pair the allowlist with the host alias that Compose already sets up:"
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
              children: "EGRESS_ALLOWED_HOSTS"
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
              children: "host.docker.internal"
            })]
          })
        })
      })
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["An allowlist widens what every workflow author on the instance can reach. Name specific hosts and narrow ranges rather than whole private networks, and pair it with a NetworkPolicy that constrains what the app can actually reach. When ", _jsx(_components.code, {
          children: "networkPolicy.enabled"
        }), " is true the chart permits broad egress on port 443 only, so an allowlisted in-cluster target on another port also needs a ", _jsx(_components.code, {
          children: "networkPolicy.egress"
        }), " rule — or ", _jsx(_components.code, {
          children: "networkPolicy.allowExternalEgress: true"
        }), " for unrestricted egress."]
      })
    }), "\n", _jsx(_components.h3, {
      id: "upgrading-from-an-earlier-release",
      children: "Upgrading from an earlier release"
    }), "\n", _jsx(_components.p, {
      children: "Review these compatibility cases when upgrading:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: _jsx(_components.code, {
            children: "ALLOW_PRIVATE_DATABASE_HOSTS"
          })
        }), " still works, but it is deprecated and logs a warning at startup. It vouches for the whole private address space, loopback included, for database, cache, and mail connector hosts. Replace it with ", _jsx(_components.code, {
          children: "EGRESS_ALLOWED_HOSTS"
        }), " or ", _jsx(_components.code, {
          children: "EGRESS_ALLOWED_IP_RANGES"
        }), " naming the hosts you actually use."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "1Password Connect"
        }), " on a private, non-loopback address, and an ", _jsx(_components.strong, {
          children: "MCP server"
        }), " on a private address or reached through a DNS name that points at loopback, are no longer reachable implicitly. Name them."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: _jsx(_components.code, {
            children: "ALLOWED_MCP_DOMAINS"
          })
        }), " governs which domains may be used; it no longer disables the address check, so an MCP server on a private address needs the allowlist too."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Content fetches"
        }), " — an image URL, a file imported by URL, an MCP OAuth endpoint on a different origin than the MCP server itself — never use the allowlist. Those destinations have to be publicly routable. (An SSO OIDC ", _jsx(_components.em, {
          children: "discovery"
        }), " URL is a configured endpoint and does use the allowlist; the endpoints named ", _jsx(_components.em, {
          children: "inside"
        }), " the discovery document are validated as content when Sim registers the provider, so an internal IdP endpoint is refused there and cannot be allowlisted — provide the endpoints explicitly to have them validated as configured endpoints instead.)"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Redirects"
        }), " are re-judged at every hop under the request's own provenance. Four rules follow from that:", "\n", _jsxs(_components.ul, {
          children: ["\n", _jsx(_components.li, {
            children: "A hop landing on a blocked port is refused, and one downgrading to plain HTTP is refused for every provenance except the self-hosted-service and proxy classes, which expect it by design."
          }), "\n", _jsx(_components.li, {
            children: "Only 301, 302, 303, 307 and 308 are followed. 300, 305 and 306 are not."
          }), "\n", _jsxs(_components.li, {
            children: ["A cross-origin hop drops every header when the caller supplied no redirect policy, so no credential — ", _jsx(_components.code, {
              children: "Authorization"
            }), ", ", _jsx(_components.code, {
              children: "Cookie"
            }), ", or a custom one like ", _jsx(_components.code, {
              children: "PRIVATE-TOKEN"
            }), " — reaches the new origin. A caller that supplies a policy keeps its non-credential headers and drops the ones it marked sensitive."]
          }), "\n", _jsx(_components.li, {
            children: "A cross-origin hop that would carry a request body is refused rather than replayed. A body-preserving hop (307, 308, or any hop in a legacy-replay workflow) fails with a message saying so; a 301, 302 or 303 drops the body to a GET and continues."
          }), "\n"]
        }), "\n"]
      }), "\n"]
    }), "\n", _jsx(_components.h3, {
      id: "response-size-cap",
      children: "Response size cap"
    }), "\n", _jsxs(_components.p, {
      children: ["Every response on the one-shot guarded fetch path is bounded. The pinned fetch that provider SDKs use sets no cap. A caller that does not set its own limit gets the default of ", _jsx(_components.strong, {
        children: "100 MiB"
      }), "; exceeding it rejects the request with a payload-size error and destroys the socket rather than buffering the rest."]
    }), "\n", _jsx(_components.p, {
      children: "A large integration download can fail at this cap even when the provider is healthy. It applies to one-shot guarded fetches, not signed object-storage uploads or MCP's standalone SSE stream. That long-lived stream is deliberately unbounded."
    }), "\n", _jsx(_components.h2, {
      id: "pii-redaction",
      children: "PII redaction"
    }), "\n", _jsx(_components.p, {
      children: "The optional Presidio service supports the Guardrails PII block and configured workflow-data masking. Deploying it does not enable log redaction by itself."
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsx(_components.li, {
        children: "Enable the service and configure an internal app URL:"
      }), "\n"]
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
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "pii"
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
              children: "  enabled"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " true"
            })]
          }), "\n", _jsx(_components.span, {
            className: "line"
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "app"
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
              children: "  env"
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
              children: "    INTERNAL_API_BASE_URL"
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
              children: " \"http://sim-app.simstudio.svc.cluster.local:3000\""
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "INTERNAL_API_BASE_URL"
      }), " must be the ", _jsx(_components.strong, {
        children: "in-cluster"
      }), " Service URL. The redaction path calls the app's own API, and a public ingress URL is usually not hairpin-reachable from inside the cluster. Without a reachable value the path fails closed — affected fields are scrubbed to ", _jsx(_components.code, {
        children: "[REDACTION_FAILED]"
      }), " rather than leaking, but redaction does not actually run."]
    }), "\n", _jsxs(_components.ol, {
      start: "2",
      children: ["\n", _jsxs(_components.li, {
        children: ["With ", _jsx(_components.code, {
          children: "networkPolicy.enabled: true"
        }), ", allow the app self-call in ", _jsx(_components.strong, {
          children: "both directions"
        }), ". The chart has no app-to-app egress rule; after scoping ", _jsx(_components.code, {
          children: "ingressFrom"
        }), ", its inbound rules also omit app peers. Add matching rules, substituting your release name:"]
      }), "\n"]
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
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "networkPolicy"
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
              children: "  ingress"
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
              children: " from"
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
              children: "        -"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " podSelector"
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
              children: "            matchLabels"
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
              children: "              app.kubernetes.io/name"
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
              children: " sim"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "              app.kubernetes.io/instance"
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
              children: " <release>"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "              app.kubernetes.io/component"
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
              children: " app"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "      ports"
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
              children: "        -"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " protocol"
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
              children: " TCP"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "          port"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " 3000"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  egress"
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
              children: " to"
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
              children: "        -"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " podSelector"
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
              children: "            matchLabels"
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
              children: "              app.kubernetes.io/name"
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
              children: " sim"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "              app.kubernetes.io/instance"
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
              children: " <release>"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "              app.kubernetes.io/component"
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
              children: " app"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "      ports"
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
              children: "        -"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " protocol"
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
              children: " TCP"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "          port"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " 3000"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.ol, {
      start: "3",
      children: ["\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Settings → Organization → Data retention"
        }), " and enable the ", _jsx(_components.strong, {
          children: "Logs"
        }), " PII-redaction stage in the organization default or workspace override. Configure the entities and language to mask. See ", _jsx(_components.a, {
          href: "/platform/enterprise/data-retention",
          children: "Data retention"
        }), " for policy inheritance and the separate input/block-output stages."]
      }), "\n", _jsxs(_components.li, {
        children: ["Run a workflow with a sample sensitive value and inspect its stored log. Confirm the intended field is masked. ", _jsx(_components.code, {
          children: "[REDACTION_FAILED]"
        }), " indicates masking failed after policy was enabled; it is not a successful PII result."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "The service bundles about 2.2 GB of spaCy models. The chart requests 4 GiB and limits it to 8 GiB; allow for the model-loading cold start and measure startup time on your hardware. Multiple PII workers each load their own models."
    }), "\n", _jsx(_components.h2, {
      id: "postgres-on-compose",
      children: "Postgres on Compose"
    }), "\n", _jsxs(_components.p, {
      children: ["The Compose files do not publish ", _jsx(_components.code, {
        children: "db"
      }), " on a host port. ", _jsx(_components.code, {
        children: "simstudio"
      }), ", ", _jsx(_components.code, {
        children: "realtime"
      }), ", and ", _jsx(_components.code, {
        children: "migrations"
      }), " reach it over the Compose network as ", _jsx(_components.code, {
        children: "db:5432"
      }), ". ", _jsx(_components.code, {
        children: "docker-compose.prod.yml"
      }), " also refuses to start without ", _jsx(_components.code, {
        children: "POSTGRES_PASSWORD"
      }), ", the same way it refuses to start without ", _jsx(_components.code, {
        children: "BETTER_AUTH_SECRET"
      }), "."]
    }), "\n", _jsxs(Callout, {
      type: "error",
      children: [_jsxs(_components.p, {
        children: ["Installs created from an earlier Compose file published the database on every interface of the host (", _jsx(_components.code, {
          children: "5432:5432"
        }), "), and a ", _jsx(_components.code, {
          children: "POSTGRES_PASSWORD"
        }), " left unset fell back to ", _jsx(_components.code, {
          children: "postgres"
        }), ". A Docker ", _jsx(_components.code, {
          children: "ports:"
        }), " mapping writes its own iptables rules, so a host firewall that looks like it blocks 5432 usually does not. Update the Compose file, then check what your database was created with:"]
      }), _jsxs(_components.ul, {
        children: ["\n", _jsxs(_components.li, {
          children: [_jsxs(_components.strong, {
            children: ["You set ", _jsx(_components.code, {
              children: "POSTGRES_PASSWORD"
            }), " before the first start."]
          }), " Nothing else to do — updating the file closes the port."]
        }), "\n", _jsxs(_components.li, {
          children: [_jsx(_components.strong, {
            children: "You never set it."
          }), " Postgres applies ", _jsx(_components.code, {
            children: "POSTGRES_PASSWORD"
          }), " only when it creates the data volume, so the database still uses ", _jsx(_components.code, {
            children: "postgres"
          }), ". Set ", _jsx(_components.code, {
            children: "POSTGRES_PASSWORD=postgres"
          }), " in ", _jsx(_components.code, {
            children: ".env"
          }), " so the stack starts, then rotate it: run ", _jsx(_components.code, {
            children: "docker compose -f docker-compose.prod.yml exec db psql -U postgres -c \"ALTER ROLE CURRENT_USER PASSWORD '<new password>'\""
          }), " (with your ", _jsx(_components.code, {
            children: "POSTGRES_USER"
          }), " in place of ", _jsx(_components.code, {
            children: "postgres"
          }), " if you set one), set ", _jsx(_components.code, {
            children: "POSTGRES_PASSWORD"
          }), " to the same value, and run ", _jsx(_components.code, {
            children: "docker compose -f docker-compose.prod.yml up -d"
          }), ". Setting a new value in ", _jsx(_components.code, {
            children: ".env"
          }), " alone does not change the database's password and locks the app out."]
        }), "\n"]
      }), _jsxs(_components.p, {
        children: [_jsx(_components.code, {
          children: "bunx sim-setup start"
        }), " and ", _jsx(_components.code, {
          children: "bunx sim-setup update"
        }), " write the right value for you and print the rotation steps."]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["To reach the database from the host — ", _jsx(_components.code, {
        children: "psql"
      }), ", a desktop client, a backup job — use ", _jsx(_components.code, {
        children: "docker compose -f docker-compose.prod.yml exec db psql -U postgres simstudio"
      }), ", or pass a second Compose file that publishes it on loopback only and connect over an SSH tunnel:"]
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
              children: "# db-port.yml — docker compose -f docker-compose.prod.yml -f db-port.yml up -d"
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "services"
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
              children: "  db"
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
              children: "    ports"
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
              children: "      -"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " '127.0.0.1:5432:5432'"
            })]
          })]
        })
      })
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
          href: "/platform/self-hosting/sandboxes",
          children: "Sandboxes"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/verify",
          children: "Verify your install"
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
