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
      children: "Use health checks, container logs, and infrastructure metrics to monitor your deployment. Decide where telemetry is sent before enabling tracing or raising log verbosity."
    }), "\n", _jsx(_components.h2, {
      id: "health-endpoints",
      children: "Health endpoints"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Service"
          }), _jsx(_components.th, {
            children: "Endpoint"
          }), _jsx(_components.th, {
            children: "Returns"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "app"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GET /api/health"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "{\"status\":\"ok\",\"timestamp\":\"...\"}"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "realtime"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "GET /health"
            }), " on port 3002"]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "{\"status\":\"ok\",\"timestamp\":\"...\",\"connections\":0}"
            })
          })]
        })]
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: [_jsx(_components.code, {
          children: "/api/health"
        }), " is a ", _jsx(_components.strong, {
          children: "liveness"
        }), " signal only. It returns ", _jsx(_components.code, {
          children: "200"
        }), " as long as the process is serving HTTP — it does not check the database, Redis, or object storage. A healthy response does not mean the app can serve traffic successfully, so do not treat it as a dependency check. Verify dependencies with the ", _jsx(_components.a, {
          href: "/platform/self-hosting/verify",
          children: "smoke test"
        }), " instead."]
      })
    }), "\n", _jsx(_components.h2, {
      id: "kubernetes-probes",
      children: "Kubernetes probes"
    }), "\n", _jsx(_components.p, {
      children: "The chart ships probes tuned for a Next.js cold start. Defaults for the app:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Probe"
          }), _jsx(_components.th, {
            children: "Path"
          }), _jsx(_components.th, {
            children: "Budget"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "startupProbe"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/"
            })
          }), _jsxs(_components.td, {
            children: ["60 × 5s = ", _jsx(_components.strong, {
              children: "5 minutes"
            }), " to become ready"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "livenessProbe"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/"
            })
          }), _jsx(_components.td, {
            children: "6 × 30s = 180s of failure before restart"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "readinessProbe"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/"
            })
          }), _jsx(_components.td, {
            children: "3 × 10s = ~30s to shift traffic"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Realtime uses ", _jsx(_components.code, {
        children: "/health"
      }), " on port 3002 with a 150-second startup budget."]
    }), "\n", _jsx(_components.p, {
      children: "The generous startup budget matters: a cold Next.js start on a large bundle can take minutes, and a tighter liveness probe will restart the pod mid-boot in a loop. If you customize probes, keep the startup budget well above your observed cold-start time."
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
              children: "  startupProbe"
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
              children: "    httpGet"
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
              children: "      path"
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
              children: " /"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "      port"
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
              children: "    periodSeconds"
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
              children: " 5"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "    failureThreshold"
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
              children: " 60"
            })]
          })]
        })
      })
    }), "\n", _jsx(_components.h2, {
      id: "logs",
      children: "Logs"
    }), "\n", _jsx(_components.p, {
      children: "Both services log structured JSON to stdout. Collect them with whatever you already run — Fluent Bit, Vector, Datadog Agent, Loki."
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["In production builds the logger defaults to ", _jsx(_components.code, {
          children: "ERROR"
        }), ", and the Helm chart does not set ", _jsx(_components.code, {
          children: "LOG_LEVEL"
        }), " for the app or realtime. Until you raise it, the only thing in the logs is errors — which is why a healthy-looking deployment can appear to log nothing at all. Set ", _jsx(_components.code, {
          children: "LOG_LEVEL: \"INFO\""
        }), " while commissioning a deployment or debugging."]
      })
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
              children: "kubectl"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " logs"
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
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -l"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " app.kubernetes.io/component=app"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --tail=200"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -f"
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
              children: " logs"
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
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -l"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " app.kubernetes.io/component=realtime"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --tail=200"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -f"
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
              children: " logs"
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
              children: " -c"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " migrations"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --tail=100"
            })]
          })]
        })
      })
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
              children: " logs"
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
              children: " simstudio"
            })]
          })
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Every API request carries a request ID that appears in all log lines for that request — the fastest way to reconstruct a failing call."
    }), "\n", _jsxs(_components.p, {
      children: ["Workflow execution logs are stored in PostgreSQL and shown in the app's ", _jsx(_components.strong, {
        children: "Logs"
      }), " view. Use them for workflow behavior and container logs for infrastructure failures."]
    }), "\n", _jsx(_components.h3, {
      id: "redacting-pii-from-logs",
      children: "Redacting PII from logs"
    }), "\n", _jsxs(_components.p, {
      children: ["Deploy the PII service, configure its internal network path, and enable the stored ", _jsx(_components.strong, {
        children: "Logs"
      }), " redaction policy under ", _jsx(_components.strong, {
        children: "Settings → Organization → Data retention"
      }), ". Deploying the service alone does not mask logs. Follow ", _jsx(_components.a, {
        href: "/platform/self-hosting/security#pii-redaction",
        children: "Security's PII setup"
      }), " and ", _jsx(_components.a, {
        href: "/platform/enterprise/data-retention",
        children: "Data retention"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "metrics",
      children: "Metrics"
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["The default app and realtime images ", _jsxs(_components.strong, {
          children: ["do not expose a ", _jsx(_components.code, {
            children: "/metrics"
          }), " endpoint"]
        }), ". The chart's ", _jsx(_components.code, {
          children: "monitoring.serviceMonitor"
        }), " option exists for builds that do — enabling it against the stock images produces a ServiceMonitor that scrapes nothing."]
      })
    }), "\n", _jsx(_components.p, {
      children: "Until an application metrics endpoint ships, build alerting from the signals that do exist:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Kubernetes state"
        }), " — pod restarts, ", _jsx(_components.code, {
          children: "CrashLoopBackOff"
        }), ", OOMKills, replica count vs desired, PVC utilization (kube-state-metrics). For a point-in-time read on resource pressure, ", _jsx(_components.code, {
          children: "kubectl top pods -n simstudio"
        }), " shows current CPU and memory usage — compare it against the limits from ", _jsx(_components.code, {
          children: "kubectl describe pod"
        }), ". It is the first thing to check when a pod is being OOMKilled."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Ingress/load balancer"
        }), " — request rate, 5xx rate, p99 latency, websocket connection count."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "PostgreSQL"
        }), " — connection count vs ", _jsx(_components.code, {
          children: "max_connections"
        }), ", replication lag, disk usage, long-running queries."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Redis"
        }), " — memory usage, evictions, connected clients."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "CronJobs"
        }), " — last successful completion per job."]
      }), "\n"]
    }), "\n", _jsx(_components.h3, {
      id: "cloudwatch-metrics",
      children: "CloudWatch metrics"
    }), "\n", _jsxs(_components.p, {
      children: ["Sim's hosted-key metrics recorder arms itself whenever ", _jsx(_components.code, {
        children: "AWS_ACCESS_KEY_ID"
      }), " is present, but every call site is additionally gated on the deployment being Sim Cloud. A self-hosted deployment emits no ", _jsx(_components.code, {
        children: "PutMetricData"
      }), " calls, even with AWS credentials configured for S3. If you want defence in depth against that gate ever changing, deny ", _jsx(_components.code, {
        children: "cloudwatch:PutMetricData"
      }), " on the IAM identity behind those credentials."]
    }), "\n", _jsx(_components.h2, {
      id: "what-to-alert-on",
      children: "What to alert on"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Alert"
          }), _jsx(_components.th, {
            children: "Why it matters"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "App pod restart loop / OOMKilled"
          }), _jsx(_components.td, {
            children: "Memory is the constraining resource; OOMKills mean executions are dying mid-run"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "A CronJob has not succeeded within its expected interval plus a chosen grace period"
          }), _jsx(_components.td, {
            children: "Scheduled workflows and polling triggers may have stopped. Choose a threshold for each job based on its schedule and expected runtime"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Ingress 5xx rate above baseline"
          }), _jsx(_components.td, {
            children: "Broad user impact"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: ["Postgres connections above 80% of ", _jsx(_components.code, {
              children: "max_connections"
            })]
          }), _jsx(_components.td, {
            children: "Next replica or traffic spike will start failing"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Postgres disk above 80%"
          }), _jsx(_components.td, {
            children: "Knowledge base embeddings grow steadily"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Redis unreachable"
          }), _jsx(_components.td, {
            children: "Live collaboration and status updates can stop; inspect app and realtime connection errors"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Certificate expiry within 14 days"
          }), _jsx(_components.td, {
            children: "Especially with manually managed certs"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Object storage 4xx/5xx rate"
          }), _jsx(_components.td, {
            children: "Broken uploads usually show here first"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Alert on ", _jsx(_components.code, {
        children: "kube_cronjob_status_last_successful_time"
      }), " with a threshold derived from each job's schedule and expected runtime. A successful HTTP call can mean work was accepted, not completed; also verify expected executions and outputs in the app."]
    }), "\n", _jsx(_components.h2, {
      id: "telemetry",
      children: "Telemetry"
    }), "\n", _jsx(_components.p, {
      children: "Whether telemetry runs depends on how you deploy. A Docker Compose or source deployment enables server telemetry unless you turn it off, so a deployment with an egress policy should decide about this deliberately rather than inherit the default."
    }), "\n", _jsx(_components.p, {
      children: "Telemetry has two halves that are decided at different times."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Half"
          }), _jsx(_components.th, {
            children: "When it is decided"
          }), _jsx(_components.th, {
            children: "Default"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Server SDK"
          }), _jsx(_components.td, {
            children: "Runtime"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Off"
            }), " on Helm (", _jsx(_components.code, {
              children: "app.envDefaults"
            }), " sets ", _jsx(_components.code, {
              children: "NEXT_TELEMETRY_DISABLED: \"1\""
            }), "); ", _jsx(_components.strong, {
              children: "on"
            }), " for Docker Compose and source runs, which set nothing"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Browser"
          }), _jsx(_components.td, {
            children: "Server setting at page render, then browser preferences"
          }), _jsxs(_components.td, {
            children: ["Disabled when ", _jsx(_components.code, {
              children: "NEXT_TELEMETRY_DISABLED=1"
            }), "; otherwise waits for session resolution and the signed-in user's saved preference. Hosted Sim also requires the applicable analytics permission."]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "NEXT_TELEMETRY_DISABLED=1"
      }), " also stops ", _jsx(_components.code, {
        children: "POST /api/telemetry"
      }), ", the relay that forwards submitted browser events, from forwarding anything. Otherwise it posts each event to ", _jsx(_components.code, {
        children: "TELEMETRY_ENDPOINT"
      }), " as-is, or to the endpoint in ", _jsx(_components.code, {
        children: "apps/sim/telemetry.config.ts"
      }), ". Because these events are unauthenticated input, the relay never sends ", _jsx(_components.code, {
        children: "OTEL_EXPORTER_OTLP_HEADERS"
      }), " with them."]
    }), "\n", _jsxs(_components.p, {
      children: ["When the server SDK runs against a collector you configure, it exports three OTLP signals to the same base endpoint: traces at ", _jsx(_components.code, {
        children: "/v1/traces"
      }), ", metrics at ", _jsx(_components.code, {
        children: "/v1/metrics"
      }), ", and application ", _jsx(_components.strong, {
        children: "log records"
      }), " at ", _jsx(_components.code, {
        children: "/v1/logs"
      }), ". On the anonymous default (", _jsx(_components.code, {
        children: "https://telemetry.simstudio.ai"
      }), ") it exports traces only, and never sends ", _jsx(_components.code, {
        children: "OTEL_EXPORTER_OTLP_HEADERS"
      }), " there. Default instrumentation records usage, performance, errors, and AI/LLM traces rather than raw workflow content. Error metadata and log records can still contain sensitive values; inspect the signals you send to your collector."]
    }), "\n", _jsxs(_components.p, {
      children: ["Log records at or above ", _jsx(_components.code, {
        children: "LOG_LEVEL"
      }), " carry structured metadata, error messages, and stack traces, which can include account IDs, emails, and URLs. Raising ", _jsx(_components.code, {
        children: "LOG_LEVEL"
      }), " increases that stream. Configure your collector and retention policy accordingly."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT"
      }), " is ", _jsx(_components.strong, {
        children: "off by default"
      }), ". Setting it to ", _jsx(_components.code, {
        children: "true"
      }), ", ", _jsx(_components.code, {
        children: "1"
      }), ", or ", _jsx(_components.code, {
        children: "yes"
      }), " enables Chat message capture, including prompts, assistant text, tool arguments, and previews. Treat it as an explicit content-sharing decision before enabling it."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "NEXT_TELEMETRY_DISABLED=1"
      }), " stops the server's OpenTelemetry SDK and disables browser collection on newly loaded pages. It does not affect Trigger.dev task telemetry, configured separately below. The ", _jsx(_components.strong, {
        children: "Settings → General → Privacy → Allow browser telemetry"
      }), " toggle stops optional browser performance and error diagnostics, discards queued events, and remembers the choice. It does not stop server spans."]
    }), "\n", _jsx(_components.h2, {
      id: "tracing",
      children: "Tracing"
    }), "\n", _jsx(_components.p, {
      children: "Enable both the collector and application tracing on Helm:"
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
              children: "telemetry"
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
              children: "  envDefaults"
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
              children: "    NEXT_TELEMETRY_DISABLED"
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
              children: " null"
            })]
          })]
        })
      })
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: [_jsx(_components.code, {
          children: "telemetry.enabled"
        }), " alone deploys a collector that receives no app signals while ", _jsx(_components.code, {
          children: "NEXT_TELEMETRY_DISABLED=1"
        }), ". Set the inherited key to ", _jsx(_components.code, {
          children: "null"
        }), " to remove it, as shown above. This also enables browser collection subject to the signed-in account's preference."]
      })
    }), "\n", _jsx(_components.p, {
      children: "Or point the app at a collector you already run:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Purpose"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "OTEL_EXPORTER_OTLP_ENDPOINT"
            })
          }), _jsx(_components.td, {
            children: "Collector endpoint (OTLP over HTTP)"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "OTEL_EXPORTER_OTLP_HEADERS"
            })
          }), _jsxs(_components.td, {
            children: ["Auth headers, ", _jsx(_components.code, {
              children: "key=value"
            }), " comma-separated"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "TELEMETRY_ENDPOINT"
            })
          }), _jsx(_components.td, {
            children: "Legacy endpoint variable, still honored"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "TELEMETRY_SAMPLING_RATIO"
            })
          }), _jsxs(_components.td, {
            children: ["Sampling ratio, ", _jsx(_components.code, {
              children: "0"
            }), "–", _jsx(_components.code, {
              children: "1"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "OTEL_TRACES_SAMPLER_ARG"
            })
          }), _jsxs(_components.td, {
            children: ["Sampling ratio, used only when ", _jsx(_components.code, {
              children: "TELEMETRY_SAMPLING_RATIO"
            }), " is unset"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "OTEL_DEPLOYMENT_ENVIRONMENT"
            })
          }), _jsx(_components.td, {
            children: "Environment label on emitted spans"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["The endpoint is resolved by precedence, first match wins: ", _jsx(_components.code, {
        children: "OTEL_EXPORTER_OTLP_ENDPOINT"
      }), ", then ", _jsx(_components.code, {
        children: "TELEMETRY_ENDPOINT"
      }), ", then the endpoint in ", _jsx(_components.code, {
        children: "apps/sim/telemetry.config.ts"
      }), ". This precedence governs the server SDK only — the ", _jsx(_components.code, {
        children: "/api/telemetry"
      }), " relay reads ", _jsx(_components.code, {
        children: "TELEMETRY_ENDPOINT"
      }), ", then the endpoint in ", _jsx(_components.code, {
        children: "telemetry.config.ts"
      }), ", and never ", _jsx(_components.code, {
        children: "OTEL_EXPORTER_OTLP_ENDPOINT"
      }), ". Sampling resolves the same way: ", _jsx(_components.code, {
        children: "TELEMETRY_SAMPLING_RATIO"
      }), ", then ", _jsx(_components.code, {
        children: "OTEL_TRACES_SAMPLER_ARG"
      }), ", defaulting to 1.0. Editing ", _jsx(_components.code, {
        children: "telemetry.config.ts"
      }), " only changes the last fallback, so an environment variable set anywhere in your stack silently wins over it."]
    }), "\n", _jsxs(_components.p, {
      children: ["The app does not read ", _jsx(_components.code, {
        children: "OTEL_SERVICE_NAME"
      }), ": server spans use the literal service name ", _jsx(_components.code, {
        children: "mothership"
      }), ", even when Helm sets ", _jsx(_components.code, {
        children: "sim-app"
      }), ". Use ", _jsx(_components.code, {
        children: "mothership"
      }), " in collector filters."]
    }), "\n", _jsxs(_components.p, {
      children: ["If you enable the chart's Jaeger export, point ", _jsx(_components.code, {
        children: "telemetry.jaeger.endpoint"
      }), " at Jaeger's ", _jsx(_components.strong, {
        children: "OTLP gRPC port (4317)"
      }), " — the collector exports over OTLP."]
    }), "\n", _jsx(_components.h3, {
      id: "triggerdev-task-telemetry",
      children: "Trigger.dev task telemetry"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "GRAFANA_OTLP_ENDPOINT"
      }), ", ", _jsx(_components.code, {
        children: "GRAFANA_OTLP_HEADERS"
      }), ", and ", _jsx(_components.code, {
        children: "GRAFANA_DEPLOYMENT_ENVIRONMENT"
      }), " are read only by ", _jsx(_components.code, {
        children: "apps/sim/trigger.config.ts"
      }), ". They route ", _jsx(_components.strong, {
        children: "Trigger.dev background-task"
      }), " telemetry to Grafana Cloud and have no effect on the app's own OTLP export — for that, use ", _jsx(_components.code, {
        children: "OTEL_EXPORTER_OTLP_ENDPOINT"
      }), " above."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Purpose"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GRAFANA_OTLP_ENDPOINT"
            })
          }), _jsx(_components.td, {
            children: "Grafana OTLP gateway base URL"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GRAFANA_OTLP_HEADERS"
            })
          }), _jsxs(_components.td, {
            children: ["e.g. ", _jsx(_components.code, {
              children: "Authorization=Basic <base64(instanceId:token)>"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GRAFANA_DEPLOYMENT_ENVIRONMENT"
            })
          }), _jsx(_components.td, {
            children: "Deployment tier label"
          })]
        })]
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "All three or none. Setting one or two throws at startup with a message naming them, so a partially configured worker will not boot."
      })
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/background-jobs",
          children: "Background jobs"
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
