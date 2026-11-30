import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Tab, Tabs} from '@/components/ui/tabs';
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
      children: "Redis is required. Every Sim deployment needs a reachable Redis, even with a single app replica. Compose and Helm bundle one by default; use this page to replace that instance with your own."
    }), "\n", _jsx(_components.h2, {
      id: "what-it-backs",
      children: "What it backs"
    }), "\n", _jsx(_components.p, {
      children: "There are no PostgreSQL or in-memory fallbacks: each of these runs only on Redis."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Use"
          }), _jsx(_components.th, {
            children: "Purpose"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Rate limiting"
            })
          }), _jsx(_components.td, {
            children: "API and execution rate-limit token buckets, shared across every app replica"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Pub/sub"
            })
          }), _jsx(_components.td, {
            children: "Live Chat task status, table events, execution cancellation, MCP tool-change notifications, Chat tool confirmations"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Socket.IO adapter"
            }), " (realtime)"]
          }), _jsx(_components.td, {
            children: "Delivers collaboration events across realtime pods"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "One-time passcodes"
          }), _jsx(_components.td, {
            children: "Email OTPs for deployed chats and public file shares"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Idempotency store"
          }), _jsx(_components.td, {
            children: "Deduplicates webhook deliveries and retried operations"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Execution progress markers"
          }), _jsx(_components.td, {
            children: "Event buffers and progress for running executions"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Distributed execution limits"
          }), _jsx(_components.td, {
            children: "Per-deployment concurrency and provider admission limits"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "CLI pairing-code approval store"
          }), _jsx(_components.td, {
            children: "API-key login through pairing; OAuth login uses a separate path"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "OAuth flow state"
          }), _jsx(_components.td, {
            children: "Short-lived state for in-progress OAuth, MCP OAuth, and Slack OAuth connections"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Pending webhook verifications"
          }), _jsx(_components.td, {
            children: "Challenge state while a provider verifies a newly registered webhook"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Distributed locks"
          }), _jsx(_components.td, {
            children: "Leases that keep a job, schedule, or stream on one replica at a time"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Collaborative document store (realtime)"
          }), _jsx(_components.td, {
            children: "Shared state for collaboratively edited documents"
          })]
        })]
      })]
    }), "\n", _jsx(Callout, {
      type: "error",
      children: _jsxs(_components.p, {
        children: ["The app checks ", _jsx(_components.code, {
          children: "REDIS_URL"
        }), " when it starts and refuses to boot when it is missing or is not a ", _jsx(_components.code, {
          children: "redis://"
        }), " or ", _jsx(_components.code, {
          children: "rediss://"
        }), " URL. ", _jsx(_components.code, {
          children: "next build"
        }), " does not need Redis, so an image builds without it; the running server does not."]
      })
    }), "\n", _jsx(_components.p, {
      children: "Everything Sim keeps in Redis is cache, coordination state, or an in-flight event — never committed data, which lives in PostgreSQL and object storage. Persistence is therefore not required. Losing or restarting the instance is not free, though:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "Active runs stop streaming, and a cancellation issued across the gap may not land, because cancellation markers and the cross-pod half of execution streaming live here."
      }), "\n", _jsx(_components.li, {
        children: "Pending email OTPs stop working and must be requested again."
      }), "\n", _jsx(_components.li, {
        children: "OAuth, MCP OAuth, and Slack OAuth connections in progress fail and must be started again."
      }), "\n", _jsx(_components.li, {
        children: "Pending webhook verifications are lost."
      }), "\n", _jsx(_components.li, {
        children: "Rate-limit buckets reset."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Completed work is unaffected."
    }), "\n", _jsx(_components.h3, {
      id: "eviction-policy",
      children: "Eviction policy"
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.code, {
        children: "maxmemory-policy noeviction"
      }), ", as the bundled Helm Redis does, and size the instance so it never fills. Alert on memory use well before the limit: with ", _jsx(_components.code, {
        children: "noeviction"
      }), ", a full Redis rejects writes instead of silently dropping keys."]
    }), "\n", _jsxs(_components.p, {
      children: ["Most managed services default to an evicting policy such as ", _jsx(_components.code, {
        children: "volatile-lru"
      }), " or ", _jsx(_components.code, {
        children: "allkeys-lru"
      }), ". Under memory pressure, ", _jsx(_components.code, {
        children: "volatile-*"
      }), " policies evict only keys with a TTL and ", _jsx(_components.code, {
        children: "allkeys-*"
      }), " policies evict any key. Either way, the short-lived keys Sim depends on are at risk: OTPs, OAuth state, locks, and rate-limit buckets. An evicted key looks like an expired code, a failed OAuth connection, a duplicated job, or a reset limit. Change the policy in the service's parameter group or configuration."]
    }), "\n", _jsx(_components.h2, {
      id: "configuration",
      children: "Configuration"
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
              children: "REDIS_URL"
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
              children: "redis://:password@redis-host:6379"
            })]
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "# or, with TLS"
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "REDIS_URL"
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
              children: "rediss://:password@redis-host:6380"
            })]
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Both the app and the realtime service need it and must point at the same instance — they use it for different things."
    }), "\n", _jsxs(Tabs, {
      items: ['Docker Compose', 'Kubernetes (Helm)'],
      children: [_jsxs(Tab, {
        value: "Docker Compose",
        children: [_jsxs(_components.p, {
          children: [_jsx(_components.code, {
            children: "docker-compose.prod.yml"
          }), " already includes a ", _jsx(_components.code, {
            children: "redis:7-alpine"
          }), " service and wires ", _jsx(_components.code, {
            children: "REDIS_URL=redis://redis:6379"
          }), " into both the app and realtime containers. No additional Redis URL is needed for that bundled instance."]
        }), _jsxs(_components.p, {
          children: ["That service sets no ", _jsx(_components.code, {
            children: "maxmemory"
          }), ", so Redis can grow until the host runs out of memory. Watch its memory use on a long-running host."]
        }), _jsxs(_components.p, {
          children: ["The port is deliberately not published to the host, so a Redis already running locally will not collide. Override ", _jsx(_components.code, {
            children: "REDIS_URL"
          }), " in ", _jsx(_components.code, {
            children: ".env"
          }), " to point at an external instance instead."]
        })]
      }), _jsxs(Tab, {
        value: "Kubernetes (Helm)",
        children: [_jsx(_components.p, {
          children: "The chart deploys Redis by default, matching the Compose stack. No additional Redis URL is needed for that bundled instance."
        }), _jsxs(_components.p, {
          children: ["For production, prefer a managed instance — disable the bundled one and supply a URL. With ", _jsx(_components.code, {
            children: "redis.enabled: false"
          }), ", the chart refuses to render unless ", _jsx(_components.code, {
            children: "REDIS_URL"
          }), " reaches every enabled app and realtime pod. Accepted sources:"]
        }), _jsxs(_components.ul, {
          children: ["\n", _jsxs(_components.li, {
            children: [_jsx(_components.code, {
              children: "app.env.REDIS_URL"
            }), " or ", _jsx(_components.code, {
              children: "realtime.env.REDIS_URL"
            }), ", written into the app Secret that both pods load"]
          }), "\n", _jsxs(_components.li, {
            children: ["A top-level ", _jsx(_components.code, {
              children: "extraEnvVars"
            }), " entry named ", _jsx(_components.code, {
              children: "REDIS_URL"
            }), ", such as one with ", _jsx(_components.code, {
              children: "valueFrom.secretKeyRef"
            }), ", which is set on both pods"]
          }), "\n", _jsxs(_components.li, {
            children: ["A pre-created ", _jsx(_components.code, {
              children: "app.secrets.existingSecret"
            }), ", which the chart trusts because it cannot read it"]
          }), "\n", _jsxs(_components.li, {
            children: [_jsx(_components.code, {
              children: "externalSecrets.remoteRefs.app.REDIS_URL"
            }), " when External Secrets is enabled"]
          }), "\n", _jsxs(_components.li, {
            children: [_jsx(_components.code, {
              children: "app.envDefaults.REDIS_URL"
            }), " covers only the app pod, and ", _jsx(_components.code, {
              children: "realtime.envDefaults.REDIS_URL"
            }), " only the realtime pod, so set both when both are enabled"]
          }), "\n"]
        }), _jsx(_components.p, {
          children: "The simplest form:"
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
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "redis"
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
                  children: " false"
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
                  children: "    REDIS_URL"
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
                  children: " \"rediss://:<password>@my-cache.internal:6380\""
                })]
              })]
            })
          })
        }), _jsxs(_components.p, {
          children: [_jsx(_components.code, {
            children: "app.env.REDIS_URL"
          }), " takes over whenever it is set, and the chart skips the bundled Deployment instead of deploying an unused instance."]
        }), _jsxs(_components.p, {
          children: ["If the URL lives in a secret store instead — a pre-created Secret or one synced by External Secrets — it also wins, and there is nothing extra to configure. The bundled URL is delivered as a ConfigMap listed before the app Secret in ", _jsx(_components.code, {
            children: "envFrom"
          }), ", and Kubernetes lets the last source win for duplicate keys, so your value overrides it without the chart ever reading it."]
        }), _jsxs(_components.p, {
          children: ["The bundled Redis is deliberately non-persistent (", _jsx(_components.code, {
            children: "--save \"\""
          }), ", ", _jsx(_components.code, {
            children: "--appendonly no"
          }), ") with a 512 MiB cap: Sim stores coordination state and short-lived keys in it, so a restart costs in-flight live updates rather than committed data."]
        }), _jsxs(_components.p, {
          children: ["If ", _jsx(_components.code, {
            children: "networkPolicy.enabled=true"
          }), ", egress to the bundled Redis is allowed automatically. An ", _jsx(_components.strong, {
            children: "external"
          }), " Redis needs its own rule under ", _jsx(_components.code, {
            children: "networkPolicy.egress"
          }), " — the chart cannot know your host and port at render time."]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "managed-redis",
      children: "Managed Redis"
    }), "\n", _jsx(_components.p, {
      children: "A compatible managed service can provide availability and operational support. Options include:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "AWS"
        }), " — ElastiCache for Redis or MemoryDB"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "GCP"
        }), " — Memorystore for Redis"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Azure"
        }), " — Azure Managed Redis. Azure Cache for Redis is retiring; use the ", _jsx(_components.a, {
          href: "https://learn.microsoft.com/en-us/azure/azure-cache-for-redis/retirement-faq",
          children: "migration guidance"
        }), " for an existing Cache deployment. New Azure public-cloud customers cannot create the legacy service."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Place the instance in the same VPC/VNet as the cluster and use its private endpoint. Enable TLS (", _jsx(_components.code, {
        children: "rediss://"
      }), ") and auth."]
    }), "\n", _jsx(_components.p, {
      children: "Sim uses single-endpoint Redis clients rather than OSS Cluster routing. Choose a compatible nonclustered or proxy-based service configuration and verify the required commands and pub/sub behavior. A managed service's default clustering policy is not automatically compatible."
    }), "\n", _jsx(_components.p, {
      children: "A 1–2 GiB instance is a starting estimate, not a capacity guarantee. Measure key memory, evictions, and client count for your workload. An HA tier reduces outage duration, but failover can still interrupt live events."
    }), "\n", _jsx(_components.h2, {
      id: "tls-to-an-ip-address",
      children: "TLS to an IP address"
    }), "\n", _jsx(_components.p, {
      children: "Prefer a DNS hostname that matches the Redis certificate for both app and realtime. Certificates can contain IP addresses, but the app's IPv4-literal path requires an explicit TLS server-name override:"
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
              children: "REDIS_URL"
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
              children: "rediss://:password@10.0.12.34:6379"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "REDIS_TLS_SERVERNAME"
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
              children: "my-cluster.abc123.ng.0001.use1.cache.amazonaws.com"
            })]
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "This override is read by the app's Redis client. It is not read by realtime, and the app's resolver applies it only to IPv4 literals. Setting it does not fix a shared IP-based URL for every service. Use a certificate-matching DNS URL for the deployment, especially for IPv6, or supply a separately valid realtime URL. The app checks this when it opens a Redis connection."
    }), "\n", _jsx(_components.h2, {
      id: "verify-redis",
      children: "Verify Redis"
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
              children: "# Kubernetes"
            })
          }), "\n", _jsxs(_components.span, {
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
              children: " exec"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -n"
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
              children: " deploy/sim-app"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " sh"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -c"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " 'test -n \"$REDIS_URL\" && echo \"REDIS_URL is set\"'"
            })]
          }), "\n", _jsxs(_components.span, {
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
              children: " exec"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -n"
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
              children: " deploy/sim-realtime"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " sh"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -c"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " 'test -n \"$REDIS_URL\" && echo \"REDIS_URL is set\"'"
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
              children: "# Docker Compose"
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "docker"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " compose"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -f"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " docker-compose.prod.yml"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " exec"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " redis"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " redis-cli"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ping"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "   # PONG"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["The bundled ", _jsx(_components.code, {
        children: "redis-cli ping"
      }), " checks only that bundled instance; it does not test an external URL or the app's credentials. Review both service logs for connection errors. Then open the same workflow in browser sessions served by different replicas and confirm edits appear in both. A single-replica check does not verify cross-pod delivery."]
    }), "\n", _jsxs(_components.p, {
      children: ["Watch the app logs at startup for ", _jsx(_components.code, {
        children: "Redis"
      }), " connection errors — a wrong password or unreachable host is logged there."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/scaling",
          children: "Scaling and high availability"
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
