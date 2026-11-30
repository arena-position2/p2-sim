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
    children: [_jsx(_components.p, {
      children: "Scheduled workflows, polling triggers, connector syncs, and maintenance jobs depend on authenticated HTTP endpoints called by an external scheduler."
    }), "\n", _jsxs(_components.p, {
      children: ["Helm enables CronJobs by default; Docker Compose includes a ", _jsx(_components.code, {
        children: "cron"
      }), " service. Both use ", _jsx(_components.code, {
        children: "CRON_SECRET"
      }), " and the same shipped schedules. Upload-session cleanup needs an additional operator-configured job, described below."]
    }), "\n", _jsx(_components.h2, {
      id: "authentication",
      children: "Authentication"
    }), "\n", _jsxs(_components.p, {
      children: ["Every endpoint is protected by ", _jsx(_components.code, {
        children: "CRON_SECRET"
      }), " and expects it as a bearer token:"]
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
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "curl"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -f"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -s"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -S"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --max-time"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " 60"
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
              children: "  https://sim.yourdomain.com/api/schedules/execute"
            })
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Generate it like the other secrets:"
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
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Background jobs require ", _jsx(_components.code, {
          children: "CRON_SECRET"
        }), ". Helm rejects a missing inline value when CronJobs are enabled. With a pre-created Secret or External Secrets, supply the key in that Secret; otherwise cron pods cannot start. Endpoints reject calls without the matching secret."]
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Point cron at an ", _jsx(_components.strong, {
        children: "internal"
      }), " address where possible (the in-cluster Service, or ", _jsx(_components.code, {
        children: "localhost"
      }), " on a single node). These endpoints should not be reachable from the internet; if they are, ", _jsx(_components.code, {
        children: "CRON_SECRET"
      }), " is the only thing protecting them."]
    }), "\n", _jsx(_components.h2, {
      id: "kubernetes",
      children: "Kubernetes"
    }), "\n", _jsxs(_components.p, {
      children: ["CronJobs are enabled by default. Supply ", _jsx(_components.code, {
        children: "CRON_SECRET"
      }), " through the app Secret and ensure cron pods can reach the internal app Service."]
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
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "cronjobs"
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
    }), "\n", _jsxs(_components.p, {
      children: ["Each ", _jsx(_components.code, {
        children: "curlimages/curl"
      }), " pod calls the internal app Service, which routes the request to one replica. ", _jsx(_components.code, {
        children: "concurrencyPolicy: Forbid"
      }), " prevents overlapping Jobs for that CronJob; the app also handles overlap for detached work."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Setting"
          }), _jsx(_components.th, {
            children: "Shipped behavior"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Completed/failed Job history"
          }), _jsx(_components.td, {
            children: "Three successful and one failed Job"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Finished-Job TTL"
          }), _jsx(_components.td, {
            children: "600 seconds; collect logs before deletion"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Job deadline"
          }), _jsx(_components.td, {
            children: "300 seconds by default; outbox uses 900, idempotency cleanup 360"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Kubernetes retry limit"
          }), _jsxs(_components.td, {
            children: ["No chart ", _jsx(_components.code, {
              children: "backoffLimit"
            }), " key; Kubernetes defaults to six retries after the initial failure"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Request retries"
          }), _jsxs(_components.td, {
            children: ["Three shell attempts, ten seconds apart; each uses ", _jsx(_components.code, {
              children: "curl --retry 2 --retry-delay 5"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Request timeout"
          }), _jsx(_components.td, {
            children: "60 seconds by default, with per-job overrides; outbox uses 810 seconds"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "The Job deadline includes attempts and controller backoff. It can end a Job before the retry limit is reached and also stops a hung request."
    }), "\n", _jsx(_components.p, {
      children: "Disable individual jobs you do not need — billing reconciliation is the obvious one on a self-hosted install:"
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
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "cronjobs"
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
              children: "  jobs"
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
              children: "    reconcileBillingSeats"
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
              children: "      enabled"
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
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Do not disable schedule execution, outbox processing, or subscription renewal unless you know you do not use the features behind them."
    }), "\n", _jsx(_components.p, {
      children: "Check they are running:"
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
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "kubectl"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " get"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " cronjobs"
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
              children: " get"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " jobs"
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
              children: " --sort-by=.metadata.creationTimestamp"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " |"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " tail"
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
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " 'job/<job-name>'"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Inspect stale schedules and failed Jobs. A stale ", _jsx(_components.code, {
        children: "LAST SCHEDULE"
      }), " points to controller, suspension, or deadline settings; a 401 in Job logs points to authentication. ", _jsx(_components.code, {
        children: "Forbid"
      }), " can skip a tick while an earlier Job remains active. Alert on successful completion as described in ", _jsx(_components.a, {
        href: "/platform/self-hosting/observability",
        children: "Observability"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "docker-compose",
      children: "Docker Compose"
    }), "\n", _jsxs(_components.p, {
      children: ["Generate a secret, then save it as ", _jsx(_components.code, {
        children: "CRON_SECRET"
      }), " in the ", _jsx(_components.code, {
        children: ".env"
      }), " file next to your Compose file. Replace an existing value rather than adding a duplicate. The app and scheduler must receive the same value."]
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
      children: ["Recreate the services after updating ", _jsx(_components.code, {
        children: ".env"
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
              children: " up"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -d"
            })]
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Without it the ", _jsx(_components.code, {
        children: "cron"
      }), " service logs exactly what to set — including a freshly generated value — and exits, leaving the rest of the stack running. Schedules live in ", _jsx(_components.code, {
        children: "docker/crontab"
      }), " and mirror ", _jsx(_components.code, {
        children: "helm/sim/values.yaml"
      }), " ", _jsx(_components.code, {
        children: "cronjobs.jobs"
      }), " one-for-one."]
    }), "\n", _jsxs(_components.p, {
      children: ["An older install may lack ", _jsx(_components.code, {
        children: "CRON_SECRET"
      }), "; add it to ", _jsx(_components.code, {
        children: ".env"
      }), " and run ", _jsx(_components.code, {
        children: "up -d"
      }), " to enable the scheduler."]
    }), "\n", _jsxs(_components.p, {
      children: ["The service runs ", _jsx(_components.a, {
        href: "https://github.com/aptible/supercronic",
        children: "supercronic"
      }), " rather than the app image: it logs each job's output to the container log, forwards ", _jsx(_components.code, {
        children: "SIGTERM"
      }), " so ", _jsx(_components.code, {
        children: "docker compose stop"
      }), " is graceful, and will not start an iteration while the previous one is still running."]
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
              children: " cron"
            })]
          })
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "A healthy log line looks like:"
    }), "\n", _jsx(_components.pre, {
      "data-language": "text",
      "data-code": "level=info msg=starting iteration=0 job.schedule=\"*/1 * * * *\"\nlevel=info msg=\"job succeeded\" iteration=0",
      children: _jsx(_components.code, {
        children: "level=info msg=starting iteration=0 job.schedule=\"*/1 * * * *\"\nlevel=info msg=\"job succeeded\" iteration=0\n"
      })
    }), "\n", _jsxs(_components.p, {
      children: ["The published cron image contains its crontab. Editing the repository copy and restarting that image does not change its jobs. To customize them, copy ", _jsx(_components.code, {
        children: "docker/crontab"
      }), " to an operator-owned file, edit it, and mount it with a Compose override:"]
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
              children: "# cron-custom.yml"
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
              children: "  cron"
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
              children: "    volumes"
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
              children: " ./sim-crontab:/etc/sim/crontab:ro"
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
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -f"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " cron-custom.yml"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " up"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -d"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " cron"
            })]
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Alternatively, build a custom image from ", _jsx(_components.code, {
        children: "docker/cron.Dockerfile"
      }), " with your crontab and configure Compose to use it."]
    }), "\n", _jsx(_components.h2, {
      id: "schedule-upload-session-cleanup",
      children: "Schedule upload-session cleanup"
    }), "\n", _jsxs(_components.p, {
      children: ["The cleanup endpoint exists, but neither shipped scheduler calls it. Configure your own authenticated schedule for ", _jsx(_components.code, {
        children: "/api/cron/cleanup-tasks"
      }), " to expire upload sessions and reclaim abandoned upload state. It also dispatches task-retention cleanup according to configured policy."]
    }), "\n", _jsx(_components.p, {
      children: "For Helm, add an operator-owned job to your values file. This example runs hourly; choose a cadence and timeout for your workload:"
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
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "cronjobs"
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
              children: "  jobs"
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
              children: "    uploadSessionCleanup"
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
              children: "      enabled"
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
              children: "      name"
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
              children: " upload-session-cleanup"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "      schedule"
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
              children: " \"0 * * * *\""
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
              children: " /api/cron/cleanup-tasks"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "      requestTimeoutSeconds"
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
              children: " 300"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "      activeDeadlineSeconds"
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
              children: " 360"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "      concurrencyPolicy"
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
              children: " Forbid"
            })]
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "For Compose, add this line to the mounted or custom-image crontab described above:"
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
              children: "0 * * * * curl -fsS -m 300 -o /dev/null -H \"Authorization: Bearer $CRON_SECRET\" \"$SIM_URL/api/cron/cleanup-tasks\""
            })
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Use the internal app address and the same ", _jsx(_components.code, {
        children: "CRON_SECRET"
      }), ". Check job logs for a successful response. Provider lifecycle rules remain a second layer for incomplete multipart state; see ", _jsx(_components.a, {
        href: "/platform/self-hosting/object-storage#configure-incomplete-multipart-cleanup",
        children: "Object storage"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "verifying",
      children: "Verifying"
    }), "\n", _jsx(_components.p, {
      children: "Create a workflow with a Schedule trigger set to every minute, deploy it, and watch the Logs view. An execution should appear within ~2 minutes. If nothing appears:"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Check the scheduler's own logs — ", _jsx(_components.code, {
          children: "docker compose -f docker-compose.prod.yml logs cron"
        }), ", or ", _jsx(_components.code, {
          children: "kubectl get cronjobs -n simstudio"
        }), " for a recent ", _jsx(_components.code, {
          children: "LAST SCHEDULE"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Confirm the app and the scheduler share the same ", _jsx(_components.code, {
          children: "CRON_SECRET"
        }), ". A mismatch shows up as ", _jsx(_components.code, {
          children: "401"
        }), " in the scheduler log."]
      }), "\n", _jsxs(_components.li, {
        children: ["A ", _jsx(_components.code, {
          children: "202"
        }), " means the endpoint accepted the run; it does not confirm a schedule was due, so check the Logs view."]
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "shipped-job-reference",
      children: "Shipped job reference"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Job"
          }), _jsx(_components.th, {
            children: "Endpoint"
          }), _jsx(_components.th, {
            children: "Schedule"
          }), _jsx(_components.th, {
            children: "Drives"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Schedule execution"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/schedules/execute"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "*/1 * * * *"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Scheduled workflows"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Gmail poll"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/webhooks/poll/gmail"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "*/1 * * * *"
            })
          }), _jsx(_components.td, {
            children: "Gmail trigger"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Outlook poll"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/webhooks/poll/outlook"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "*/1 * * * *"
            })
          }), _jsx(_components.td, {
            children: "Outlook trigger"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "IMAP poll"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/webhooks/poll/imap"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "*/1 * * * *"
            })
          }), _jsx(_components.td, {
            children: "IMAP trigger"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "RSS poll"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/webhooks/poll/rss"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "*/1 * * * *"
            })
          }), _jsx(_components.td, {
            children: "RSS trigger"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Google Sheets poll"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/webhooks/poll/google-sheets"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "*/1 * * * *"
            })
          }), _jsx(_components.td, {
            children: "Sheets trigger"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Google Drive poll"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/webhooks/poll/google-drive"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "*/1 * * * *"
            })
          }), _jsx(_components.td, {
            children: "Drive trigger"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Google Calendar poll"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/webhooks/poll/google-calendar"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "*/1 * * * *"
            })
          }), _jsx(_components.td, {
            children: "Calendar trigger"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "HubSpot poll"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/webhooks/poll/hubspot"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "*/1 * * * *"
            })
          }), _jsx(_components.td, {
            children: "HubSpot trigger"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Time pause/resume"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/resume/poll"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "*/1 * * * *"
            })
          }), _jsx(_components.td, {
            children: "Workflows paused on a timer"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Outbox processing"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/webhooks/outbox/process"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "*/1 * * * *"
            })
          }), _jsx(_components.td, {
            children: "Transactional-outbox retries for billing, membership, enterprise issuance, and workflow-deployment side effects"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Workspace file search dispatch"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/cron/workspace-file-search-dispatch"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "*/1 * * * *"
            })
          }), _jsx(_components.td, {
            children: "Dispatches indexing work for workspace file search"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Knowledge projection"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/cron/knowledge-projection"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "*/1 * * * *"
            })
          }), _jsx(_components.td, {
            children: "Brings knowledge base search up to date with document, permission, and chunk changes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Activity rollup"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/cron/activity-rollup"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "*/2 * * * *"
            })
          }), _jsxs(_components.td, {
            children: ["Maintains the hourly workflow activity rollup that serves organization activity; idle unless ", _jsx(_components.code, {
              children: "ACTIVITY_ROLLUP_MAINTENANCE"
            }), " is set"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Table row-change fold"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/cron/fold-table-row-changes"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "*/1 * * * *"
            })
          }), _jsx(_components.td, {
            children: "Folds the table row-change log into each table's stored row count and version"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Connector sync"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/knowledge/connectors/sync"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "*/5 * * * *"
            })
          }), _jsx(_components.td, {
            children: "Knowledge base connector syncs"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Connector member sync"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/knowledge/connectors/member-sync"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "*/5 * * * *"
            })
          }), _jsx(_components.td, {
            children: "Per-member content/access sync for indexed connectors; live Search sources are skipped"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Connector directory sync"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/knowledge/connectors/directory-sync"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "*/5 * * * *"
            })
          }), _jsx(_components.td, {
            children: "Refreshes stored groups for indexed administrator-mode connectors; live Search sources are skipped"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Workspace events poll"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/workspace-events/poll"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "*/15 * * * *"
            })
          }), _jsx(_components.td, {
            children: "Workspace event triggers"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Table row TTL cleanup"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/cron/cleanup-table-row-ttl"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "*/15 * * * *"
            })
          }), _jsx(_components.td, {
            children: "Deletes table rows whose TTL column has expired"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Stale execution cleanup"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/cron/cleanup-stale-executions"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "*/30 * * * *"
            })
          }), _jsx(_components.td, {
            children: "Fails runs whose worker died without finishing — workflow executions, background jobs, table jobs and table runs — so they stop showing as running"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "OAuth token cleanup"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/cron/cleanup-oauth-tokens"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "0 * * * *"
            })
          }), _jsx(_components.td, {
            children: "Deletes access and refresh tokens after the retention tail"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Workspace source staging cleanup"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/cron/cleanup-source-staging"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "30 * * * *"
            })
          }), _jsx(_components.td, {
            children: "Deletes binary files staged for a workspace source apply a day after they were last staged"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "SCIM reconciliation"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/cron/scim-reconcile"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "17 * * * *"
            })
          }), _jsx(_components.td, {
            children: "Re-applies directory group mappings"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Data drains"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/cron/run-data-drains"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "0 * * * *"
            })
          }), _jsx(_components.td, {
            children: "Enterprise data drains"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Renew subscriptions"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/cron/renew-subscriptions"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "0 */12 * * *"
            })
          }), _jsx(_components.td, {
            children: "Renews Microsoft Teams chat subscriptions (Graph caps them at ~3 days)"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Billing cycle close"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/cron/billing-cycle-close"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "0 */6 * * *"
            })
          }), _jsx(_components.td, {
            children: "Billing only — final overage collection and per-period tracker reset"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Reconcile billing seats"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/cron/reconcile-billing-seats"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "0 * * * *"
            })
          }), _jsx(_components.td, {
            children: "Billing only — safe to disable when self-hosted"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Reconcile inbox entitlement"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/cron/reconcile-inbox-entitlement"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "0 3 * * *"
            })
          }), _jsx(_components.td, {
            children: "Inbox access reconciliation"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Cleanup sandbox images"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/cron/cleanup-sandbox-images"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "30 4 * * *"
            })
          }), _jsx(_components.td, {
            children: "Reclaims sandbox images"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Cleanup session sandboxes"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/cron/cleanup-session-sandboxes"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "*/5 * * * *"
            })
          }), _jsx(_components.td, {
            children: "Kills chat workbenches paused past their retention window"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Idempotency key cleanup"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/webhooks/cleanup/idempotency"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "0 5 * * *"
            })
          }), _jsx(_components.td, {
            children: "Deletes deduplication records older than seven days"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Subscription renewal covers Microsoft Teams chat triggers. Their Graph subscriptions last at most three days; rich notifications have a shorter limit. Gmail, Outlook, Drive, Calendar, and Sheets use the per-minute polling jobs instead. See ", _jsx(_components.a, {
        href: "https://learn.microsoft.com/en-us/graph/change-notifications-overview",
        children: "Microsoft Graph subscription lifetimes"
      }), ". SCIM reconciliation calls its authenticated endpoint directly each hour; it does not require Trigger.dev."]
    }), "\n", _jsx(_components.h2, {
      id: "concurrency",
      children: "Concurrency"
    }), "\n", _jsx(_components.p, {
      children: "On the default database-backed queue, scheduled execution capacity is shared across the deployment:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Default"
          }), _jsx(_components.th, {
            children: "Applies to"
          })]
        })
      }), _jsx(_components.tbody, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SCHEDULE_EXECUTION_CONCURRENCY_LIMIT"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "30"
            })
          }), _jsx(_components.td, {
            children: "Scheduled workflows in flight across the database-backed queue; also the schedule task limit on Trigger.dev"
          })]
        })
      })]
    }), "\n", _jsx(Callout, {
      type: "info",
      children: _jsxs(_components.p, {
        children: [_jsx(_components.code, {
          children: "WORKFLOW_EXECUTION_CONCURRENCY_LIMIT"
        }), ", ", _jsx(_components.code, {
          children: "WEBHOOK_EXECUTION_CONCURRENCY_LIMIT"
        }), ", and ", _jsx(_components.code, {
          children: "RESUME_EXECUTION_CONCURRENCY_LIMIT"
        }), " are ", _jsx(_components.code, {
          children: "concurrencyLimit"
        }), " settings on Trigger.dev task definitions. They have ", _jsx(_components.strong, {
          children: "no effect"
        }), " unless ", _jsx(_components.code, {
          children: "TRIGGER_DEV_ENABLED"
        }), " is set, and neither the Helm chart nor Docker Compose configures Trigger.dev — so on a default self-host they are inert."]
      })
    }), "\n", _jsx(_components.p, {
      children: "Adding replicas does not multiply the database queue's schedule cap. Raise it only after measuring memory and database headroom. The app orchestrates runs; local JavaScript uses Node child workers inside its container."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/observability",
          children: "Observability"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/upgrades",
          children: "Upgrades"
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
