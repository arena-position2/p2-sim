import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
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
      children: ["Use ", _jsx(_components.a, {
        href: "/platform/self-hosting/docker",
        children: "Docker"
      }), " for a single node or ", _jsx(_components.a, {
        href: "/platform/self-hosting/kubernetes",
        children: "Kubernetes"
      }), " for a cluster. This page covers provider-specific prerequisites and configuration differences."]
    }), "\n", _jsx(_components.h2, {
      id: "railway",
      children: "Railway"
    }), "\n", _jsxs(_components.p, {
      children: ["The ", _jsx(_components.a, {
        href: "https://railway.com/new/template/sim-studio",
        children: "Sim deployment template"
      }), " provides a starting installation. Review its current services and variables before using it for production:"]
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsx(_components.li, {
        children: "Confirm PostgreSQL has pgvector and that migrations complete."
      }), "\n", _jsxs(_components.li, {
        children: ["Confirm the app and realtime services share ", _jsx(_components.code, {
          children: "BETTER_AUTH_SECRET"
        }), " and ", _jsx(_components.code, {
          children: "INTERNAL_API_SECRET"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Retain generated secrets, set ", _jsx(_components.code, {
          children: "API_ENCRYPTION_KEY"
        }), ", and configure durable storage."]
      }), "\n", _jsxs(_components.li, {
        children: ["Configure your domain under ", _jsx(_components.strong, {
          children: "Settings → Networking"
        }), ". Set ", _jsx(_components.code, {
          children: "NEXT_PUBLIC_APP_URL"
        }), " and ", _jsx(_components.code, {
          children: "BETTER_AUTH_URL"
        }), " to that app origin; match ", _jsx(_components.code, {
          children: "NEXT_PUBLIC_SOCKET_URL"
        }), " to the realtime endpoint."]
      }), "\n", _jsxs(_components.li, {
        children: ["Add a model provider key such as ", _jsx(_components.code, {
          children: "OPENAI_API_KEY"
        }), " and configure email if needed."]
      }), "\n", _jsxs(_components.li, {
        children: ["Confirm Redis and the scheduler rather than assuming the template includes them. Sim refuses to start without Redis, and the app and realtime services share one ", _jsx(_components.code, {
          children: "REDIS_URL"
        }), "."]
      }), "\n"]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Railway Cron Jobs run no more often than every five minutes. They cannot reproduce Sim's bundled minute-level scheduler cadence. Use a continuously running Sim scheduler service or another scheduler supporting the schedules in ", _jsx(_components.a, {
          href: "/platform/self-hosting/background-jobs",
          children: "Background jobs"
        }), ". See ", _jsx(_components.a, {
          href: "https://docs.railway.com/cron-jobs",
          children: "Railway's cron requirements"
        }), "."]
      })
    }), "\n", _jsx(_components.h2, {
      id: "vps",
      children: "VPS"
    }), "\n", _jsxs(_components.p, {
      children: ["Run Compose on a Linux server such as DigitalOcean, EC2, Azure VM, or Hetzner. Use the ", _jsx(_components.a, {
        href: "/platform/self-hosting#requirements",
        children: "resource examples"
      }), " as a starting point, then size for your workload."]
    }), "\n", _jsxs(_components.p, {
      children: ["Install Docker Engine and the Compose plugin using ", _jsx(_components.a, {
        href: "https://docs.docker.com/engine/install/",
        children: "Docker's instructions for your operating system"
      }), ". The shipped file requires Compose 2.24.0 or later. Docker's ", _jsx(_components.code, {
        children: "get.docker.com"
      }), " convenience script is intended for development; use its package installation instructions for production."]
    }), "\n", _jsxs(_components.p, {
      children: ["Follow ", _jsx(_components.a, {
        href: "/platform/self-hosting/docker",
        children: "Docker"
      }), " for secrets, durable uploads, service startup, and TLS."]
    }), "\n", _jsx(_components.h2, {
      id: "managed-kubernetes",
      children: "Managed Kubernetes"
    }), "\n", _jsx(_components.p, {
      children: "EKS, AKS, and GKE have example values files in the chart's source repository. They contain provider resources and placeholders you must review: storage classes, bucket names, workload identities, certificates, static addresses, and network policy."
    }), "\n", _jsxs(_components.p, {
      children: ["Use the pinned example in ", _jsx(_components.a, {
        href: "/platform/self-hosting/kubernetes",
        children: "Kubernetes"
      }), ", then follow ", _jsx(_components.a, {
        href: "/platform/self-hosting/networking",
        children: "Networking"
      }), " for the provider's load balancer. GKE requires the referenced ", _jsx(_components.code, {
        children: "ManagedCertificate"
      }), " and an appropriate backend timeout for WebSockets. The AKS example retains legacy ingress-nginx settings; that controller retired in March 2026. Use a maintained controller already supported by your cluster and its own configuration."]
    }), "\n", _jsx(_components.h2, {
      id: "managed-postgresql",
      children: "Managed PostgreSQL"
    }), "\n", _jsxs(_components.p, {
      children: ["An external database must support the ", _jsx(_components.code, {
        children: "vector"
      }), " extension and the migration permissions Sim needs. Availability does not mean the extension is enabled in your database."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Service"
          }), _jsx(_components.th, {
            children: "Setup"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "AWS RDS / Aurora PostgreSQL"
          }), _jsxs(_components.td, {
            children: ["Choose an engine version with pgvector support and enable ", _jsx(_components.code, {
              children: "vector"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "GCP Cloud SQL for PostgreSQL"
          }), _jsxs(_components.td, {
            children: ["Enable the supported ", _jsx(_components.code, {
              children: "vector"
            }), " extension."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Azure Database for PostgreSQL Flexible Server"
          }), _jsxs(_components.td, {
            children: ["Allow ", _jsx(_components.code, {
              children: "vector"
            }), " in ", _jsx(_components.code, {
              children: "azure.extensions"
            }), ", then enable it in the database."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Supabase / Neon"
          }), _jsxs(_components.td, {
            children: ["Enable ", _jsx(_components.code, {
              children: "vector"
            }), " in the database you use for Sim."]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["See ", _jsx(_components.a, {
        href: "https://docs.cloud.google.com/sql/docs/postgres/extensions",
        children: "Cloud SQL extensions"
      }), ", ", _jsx(_components.a, {
        href: "https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-allow-extensions",
        children: "Azure extension allowlisting"
      }), ", and ", _jsx(_components.a, {
        href: "https://neon.com/docs/extensions/pgvector",
        children: "Neon pgvector setup"
      }), " for provider requirements."]
    }), "\n", _jsx(_components.p, {
      children: "An app or source checkout can use a connection string such as:"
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
              children: "\"postgresql://<user>:<password>@<host>:5432/simstudio?sslmode=require\""
            })]
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["For Helm, disable bundled PostgreSQL and configure ", _jsx(_components.a, {
        href: "/platform/self-hosting/kubernetes#external-database",
        children: _jsx(_components.code, {
          children: "externalDatabase"
        })
      }), ". Production Compose overrides ", _jsx(_components.code, {
        children: "DATABASE_URL"
      }), " with its bundled database connection; changing ", _jsx(_components.code, {
        children: ".env"
      }), " alone does not switch it. An operator-owned Compose configuration must give the same external DSN to the app, realtime, and migrations and adjust their bundled-database dependencies. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/docker#production-setup",
        children: "Docker configuration"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/reference-architectures",
          children: "Reference architectures"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/verify",
          children: "Verify your install"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/upgrades",
          children: "Database upgrades and backups"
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
