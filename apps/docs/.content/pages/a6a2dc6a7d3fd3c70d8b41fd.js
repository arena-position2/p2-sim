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
      children: "Sim runs an app, a realtime server, PostgreSQL, Redis, and a scheduler. This page shows their dependencies and the state you need to preserve."
    }), "\n", _jsx(_components.h2, {
      id: "services",
      children: "Services"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Service"
          }), _jsx(_components.th, {
            children: "Image"
          }), _jsx(_components.th, {
            children: "Port"
          }), _jsx(_components.th, {
            children: "State"
          }), _jsx(_components.th, {
            children: "Required"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "app"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "ghcr.io/simstudioai/simstudio"
            })
          }), _jsx(_components.td, {
            children: "3000"
          }), _jsx(_components.td, {
            children: "Local uploads unless shared storage is configured"
          }), _jsx(_components.td, {
            children: "Yes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "realtime"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "ghcr.io/simstudioai/realtime"
            })
          }), _jsx(_components.td, {
            children: "3002"
          }), _jsx(_components.td, {
            children: "In-flight collaboration state"
          }), _jsx(_components.td, {
            children: "Yes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "migrations"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "ghcr.io/simstudioai/migrations"
            })
          }), _jsx(_components.td, {
            children: "—"
          }), _jsx(_components.td, {
            children: "One-shot schema and data migrations"
          }), _jsx(_components.td, {
            children: "Yes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "postgresql"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "pgvector/pgvector:pg17"
            })
          }), _jsx(_components.td, {
            children: "5432"
          }), _jsx(_components.td, {
            children: "Durable application data"
          }), _jsx(_components.td, {
            children: "Yes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "redis"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "redis:7-alpine"
            })
          }), _jsx(_components.td, {
            children: "6379"
          }), _jsx(_components.td, {
            children: "Rate limits, coordination, and live events"
          }), _jsx(_components.td, {
            children: "Yes (bundled by default)"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "cron"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "ghcr.io/simstudioai/cron"
            }), " (Compose) / ", _jsx(_components.code, {
              children: "curlimages/curl"
            }), " (Kubernetes)"]
          }), _jsx(_components.td, {
            children: "—"
          }), _jsx(_components.td, {
            children: "None"
          }), _jsx(_components.td, {
            children: "Required for scheduled work"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "pii"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "ghcr.io/simstudioai/pii"
            })
          }), _jsx(_components.td, {
            children: "5001"
          }), _jsx(_components.td, {
            children: "None"
          }), _jsx(_components.td, {
            children: "Optional"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "ollama"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "ollama/ollama"
            })
          }), _jsx(_components.td, {
            children: "11434"
          }), _jsx(_components.td, {
            children: "Model cache"
          }), _jsx(_components.td, {
            children: "Optional"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "telemetry"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "otel/opentelemetry-collector-contrib"
            })
          }), _jsx(_components.td, {
            children: "4317/4318"
          }), _jsx(_components.td, {
            children: "None"
          }), _jsx(_components.td, {
            children: "Optional"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "app",
      children: "App"
    }), "\n", _jsxs(_components.p, {
      children: ["The Next.js app serves the workflow builder, API routes, and workflow orchestration. Local JavaScript runs in Node child workers using isolated-vm inside the app container. The app and those workers share the container's memory budget. The Helm chart requests 4 GiB and limits the app to 8 GiB; ", _jsx(_components.code, {
        children: "docker-compose.prod.yml"
      }), " sets an 8 GB memory limit without a reservation."]
    }), "\n", _jsxs(_components.p, {
      children: ["E2B or Daytona moves supported code execution to a remote sandbox. ", _jsx(_components.code, {
        children: "TRIGGER_DEV_ENABLED"
      }), " routes asynchronous jobs to Trigger.dev; the default deployment uses database-backed jobs. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/sandboxes",
        children: "Sandboxes"
      }), " for the provider and image requirements."]
    }), "\n", _jsxs(_components.p, {
      children: ["Any replica can serve files once shared object storage is configured. Before adding replicas, configure storage, Redis, and database connection capacity as described in ", _jsx(_components.a, {
        href: "/platform/self-hosting/scaling",
        children: "Scaling and high availability"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "realtime",
      children: "Realtime"
    }), "\n", _jsxs(_components.p, {
      children: ["The Bun Socket.IO server carries collaborative editing, live execution updates, and collaborative documents. Clients connect at ", _jsx(_components.code, {
        children: "/socket.io"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Realtime shares PostgreSQL and ", _jsx(_components.code, {
        children: "BETTER_AUTH_SECRET"
      }), " with the app, using Better Auth's shared-database-session pattern. It authenticates the same accounts without a separate login."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Realtime requires ", _jsx(_components.code, {
          children: "REDIS_URL"
        }), ", pointing at the same Redis as the app. The Socket.IO Redis adapter carries events between replicas, so members connected to different pods see each other's edits."]
      })
    }), "\n", _jsxs(_components.p, {
      children: ["A realtime server must exist for editing and live updates. Set ", _jsx(_components.code, {
        children: "realtime.enabled: false"
      }), " in Helm only when ", _jsx(_components.code, {
        children: "app.env.SOCKET_SERVER_URL"
      }), " points to a realtime instance you run separately."]
    }), "\n", _jsx(_components.h3, {
      id: "migrations",
      children: "Migrations"
    }), "\n", _jsx(_components.p, {
      children: "The migrator applies Drizzle SQL and registered data migrations, then exits. Compose runs it as a one-shot service. Helm runs it as an app init container, so migrations complete before that app pod starts. Later pods and rollouts run the migrator again; already-applied migrations are skipped."
    }), "\n", _jsxs(_components.p, {
      children: ["Migrations are forward-only. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/upgrades",
        children: "Upgrades"
      }), " for backup and rollback procedures."]
    }), "\n", _jsx(_components.h3, {
      id: "postgresql",
      children: "PostgreSQL"
    }), "\n", _jsxs(_components.p, {
      children: ["Sim requires PostgreSQL with the pgvector extension for knowledge base embeddings. The bundled image uses PostgreSQL 17 and includes pgvector. On managed PostgreSQL, make the extension available; migrations issue ", _jsx(_components.code, {
        children: "CREATE EXTENSION"
      }), " where permissions allow."]
    }), "\n", _jsx(_components.p, {
      children: "PostgreSQL holds workflows, runs, logs, accounts, organizations, credentials, knowledge base chunks and embeddings, table data, and upload-session state."
    }), "\n", _jsx(_components.h3, {
      id: "redis",
      children: "Redis"
    }), "\n", _jsxs(_components.p, {
      children: ["Redis is required, even with one replica. It holds rate-limit buckets, one-time passcodes, and shared coordination state, and carries live events between processes. There is no PostgreSQL or process-local fallback, and the app refuses to start without ", _jsx(_components.code, {
        children: "REDIS_URL"
      }), ". See ", _jsx(_components.a, {
        href: "/platform/self-hosting/redis",
        children: "Redis"
      }), " for everything it backs."]
    }), "\n", _jsx(_components.h3, {
      id: "scheduler",
      children: "Scheduler"
    }), "\n", _jsxs(_components.p, {
      children: ["Scheduled workflows, polling triggers, connector syncs, subscription renewal, and maintenance jobs call authenticated app endpoints. Helm provides CronJobs; Compose provides a supercronic service. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/background-jobs",
        children: "Background jobs"
      }), " for the shipped inventory and the additional upload-session cleanup schedule operators must configure."]
    }), "\n", _jsx(_components.h3, {
      id: "optional-chat-service",
      children: "Optional Chat service"
    }), "\n", _jsxs(_components.p, {
      children: ["The chart can also render the optional ", _jsx(_components.code, {
        children: "copilot"
      }), " service, its separate PostgreSQL database, and its migration job. These are separate from the app and workflow database. Enabling them requires the service's image, license, credentials, and database configuration; see the chart's ", _jsx(_components.code, {
        children: "copilot"
      }), " values and ", _jsx(_components.a, {
        href: "/platform/self-hosting/reference-architectures",
        children: "reference architectures"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "where-state-lives",
      children: "Where state lives"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Store"
          }), _jsx(_components.th, {
            children: "Contents"
          }), _jsx(_components.th, {
            children: "Backup"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "PostgreSQL"
            })
          }), _jsx(_components.td, {
            children: "Application data, including any separately enabled Chat-service database"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "pg_dump"
            }), ", managed snapshots, and point-in-time recovery"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Object storage"
            })
          }), _jsx(_components.td, {
            children: "Files, knowledge base documents, execution outputs, avatars, and logos"
          }), _jsx(_components.td, {
            children: "Bucket versioning and lifecycle policies"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Secrets"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "ENCRYPTION_KEY"
            }), ", ", _jsx(_components.code, {
              children: "API_ENCRYPTION_KEY"
            }), ", ", _jsx(_components.code, {
              children: "BETTER_AUTH_SECRET"
            }), ", ", _jsx(_components.code, {
              children: "INTERNAL_API_SECRET"
            }), ", ", _jsx(_components.code, {
              children: "CRON_SECRET"
            })]
          }), _jsx(_components.td, {
            children: "Secret manager and separate recovery copies"
          })]
        })]
      })]
    }), "\n", _jsx(Callout, {
      type: "error",
      children: _jsxs(_components.p, {
        children: ["Neither the production Compose file nor the Helm chart mounts a volume for local uploads. Without configured cloud storage or your own volume, recreating the app container loses those files. Local files are also invisible to other replicas. Configure ", _jsx(_components.a, {
          href: "/platform/self-hosting/object-storage",
          children: "object storage"
        }), " before storing durable files or scaling."]
      })
    }), "\n", _jsx(Callout, {
      type: "error",
      children: _jsxs(_components.p, {
        children: ["Back up ", _jsx(_components.code, {
          children: "ENCRYPTION_KEY"
        }), " separately from PostgreSQL. A database restore with a different key cannot decrypt workspace and personal environment variables, stored provider keys, MCP OAuth credentials, or deployment/chat secrets. Recovery requires the original key or re-encryption before rotation."]
      })
    }), "\n", _jsx(_components.p, {
      children: "Redis is a cache and message bus, not the owner of committed application data. Losing it interrupts in-flight coordination and live updates; completed data remains in PostgreSQL and object storage."
    }), "\n", _jsx(_components.h2, {
      id: "request-paths",
      children: "Request paths"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Traffic"
          }), _jsx(_components.th, {
            children: "Path"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Editor / API"
          }), _jsx(_components.td, {
            children: "Browser → ingress or reverse proxy → app:3000 → PostgreSQL, Redis, storage"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Collaboration"
          }), _jsxs(_components.td, {
            children: ["Browser → ingress → realtime:3002 (", _jsx(_components.code, {
              children: "/socket.io"
            }), ", WebSocket upgrade) → Redis → other realtime pods"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Cloud upload"
          }), _jsx(_components.td, {
            children: "Browser → app opens upload session → signed transfer instructions → browser uploads directly to storage → app verifies completion and records metadata"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Local upload"
          }), _jsxs(_components.td, {
            children: ["Browser → app opens upload session → bytes stream through ", _jsx(_components.code, {
              children: "/api/v2/uploads/..."
            }), " to local disk"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Workflow execution"
          }), _jsx(_components.td, {
            children: "Manual, API, webhook, or schedule trigger → app enqueues or orchestrates run → local code workers or remote sandbox → results/logs to PostgreSQL, progress markers to Redis"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Background work"
          }), _jsxs(_components.td, {
            children: ["Scheduler → ", _jsx(_components.code, {
              children: "Authorization: Bearer $CRON_SECRET"
            }), " → internal app endpoint"]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Cloud uploads use a single ", _jsx(_components.code, {
        children: "PUT"
      }), " through 50 MiB and multipart above that. Local uploads use a single ", _jsx(_components.code, {
        children: "PUT"
      }), " through 8 MiB and multipart above that. Cloud buckets need CORS for the Sim origin and must be reachable from browsers; downloads are proxied through the app. Local uploads need no bucket CORS configuration."]
    }), "\n", _jsx(_components.h2, {
      id: "network-boundaries",
      children: "Network boundaries"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "From"
          }), _jsx(_components.th, {
            children: "To"
          }), _jsx(_components.th, {
            children: "Purpose"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Internet"
          }), _jsx(_components.td, {
            children: "app:3000, realtime:3002"
          }), _jsx(_components.td, {
            children: "Browser/API traffic"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "App, realtime"
          }), _jsx(_components.td, {
            children: "PostgreSQL:5432, Redis:6379"
          }), _jsx(_components.td, {
            children: "Data and coordination"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "App"
          }), _jsx(_components.td, {
            children: "Object-storage endpoint"
          }), _jsx(_components.td, {
            children: "Storage operations and proxied downloads"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Browser"
          }), _jsx(_components.td, {
            children: "Object-storage endpoint"
          }), _jsx(_components.td, {
            children: "Signed uploads"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "App"
          }), _jsx(_components.td, {
            children: "Model/integration APIs and email provider"
          }), _jsx(_components.td, {
            children: "Outbound calls"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Scheduler"
          }), _jsx(_components.td, {
            children: "Internal app:3000"
          }), _jsx(_components.td, {
            children: "Scheduled work"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "The proxy must support WebSocket upgrades, streams, and long-lived connections. The chart's optional NetworkPolicy excludes cloud metadata addresses from broad egress, but its default ingress peer is broad. Configure the actual peers and managed-datastore paths before enabling it."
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
          href: "/platform/self-hosting/networking",
          children: "Networking"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/security",
          children: "Security and hardening"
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
