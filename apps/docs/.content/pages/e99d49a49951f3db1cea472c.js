import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    li: "li",
    p: "p",
    pre: "pre",
    span: "span",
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
      children: "Run these checks after installation, an upgrade, or a restore. Use a test workspace and the providers you configured. Also test optional features you enabled, such as SSO, SCIM, data drains, and remote sandboxes."
    }), "\n", _jsx(_components.h2, {
      id: "sim-setup-doctor",
      children: "Run doctor"
    }), "\n", _jsx(_components.p, {
      children: "For Compose or a source checkout, run from the directory holding your env files:"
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
              children: "bunx"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " sim-setup"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " doctor"
            })]
          })
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Doctor reports these groups:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Group"
          }), _jsx(_components.th, {
            children: "Checks and limits"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Env files"
          }), _jsxs(_components.td, {
            children: ["Required env files exist. ", _jsx(_components.code, {
              children: "--fix"
            }), " seeds missing files from examples and values already in ", _jsx(_components.code, {
              children: "apps/sim/.env"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Schema"
          }), _jsxs(_components.td, {
            children: ["Required keys are present, no longer placeholders, and have usable formats. ", _jsx(_components.code, {
              children: "ENCRYPTION_KEY"
            }), " is checked as 64 hex characters; other required secrets have minimum lengths. Optional secrets are not shape-checked, so an invalid ", _jsx(_components.code, {
              children: "API_ENCRYPTION_KEY"
            }), " can pass this group."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Consistency"
          }), _jsxs(_components.td, {
            children: ["Shared secrets agree between app and realtime; the app and migrator point to the same database. ", _jsx(_components.code, {
              children: "--fix"
            }), " mirrors the app's value across split files."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Coherence"
          }), _jsx(_components.td, {
            children: "Feature flags agree with dependencies, storage configuration is complete, and server flags agree with their UI counterparts."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Live"
          }), _jsx(_components.td, {
            children: "Checks database reachability, pgvector, applied migrations, Redis, and HTTP health when their configuration is available."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Doctor reads env files, not live container configuration. Production Compose derives ", _jsx(_components.code, {
        children: "DATABASE_URL"
      }), " and Redis settings in the service definition, so those probes can be skipped when the keys are absent from ", _jsx(_components.code, {
        children: ".env"
      }), ". A standalone published package has no migration journal: it can report applied migrations, but cannot establish that they match a current checkout. Read the skipped findings and continue with the checks below."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "--json"
      }), " prints structured findings; the command exits ", _jsx(_components.code, {
        children: "1"
      }), " when a check fails. ", _jsx(_components.code, {
        children: "--fix"
      }), " writes env-file repairs and reruns the checks. Review those changes and recreate the affected services to apply them; retain existing encryption secrets on upgrades and restores."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Use your own domain. A ", _jsx(_components.code, {
          children: "NEXT_PUBLIC_APP_URL"
        }), " on ", _jsx(_components.code, {
          children: "sim.ai"
        }), " or a subdomain identifies the instance as Sim Cloud and disables self-hosted overrides. Doctor flags this configuration."]
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Doctor is not a Helm runtime diagnostic. For Kubernetes, use the infrastructure commands below. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/docker#the-sim-setup-cli",
        children: "Setup commands"
      }), " for the supported layouts and commands."]
    }), "\n", _jsx(_components.h2, {
      id: "checklist",
      children: "Core checks"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "#"
          }), _jsx(_components.th, {
            children: "Action"
          }), _jsx(_components.th, {
            children: "Expected result"
          }), _jsx(_components.th, {
            children: "If it fails"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "1"
          }), _jsx(_components.td, {
            children: "Open the public URL and create an account. If registration is disabled, use a provisioned account."
          }), _jsx(_components.td, {
            children: "App, database, TLS, and migrations work."
          }), _jsx(_components.td, {
            children: "Read app and migrations logs."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "2"
          }), _jsx(_components.td, {
            children: "Sign out and sign back in."
          }), _jsx(_components.td, {
            children: "Session handling works at the configured origin."
          }), _jsxs(_components.td, {
            children: ["Compare ", _jsx(_components.code, {
              children: "NEXT_PUBLIC_APP_URL"
            }), ", ", _jsx(_components.code, {
              children: "BETTER_AUTH_URL"
            }), ", and the browser origin."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "3"
          }), _jsx(_components.td, {
            children: "Open a workflow, add blocks, and confirm the browser establishes its socket connection."
          }), _jsx(_components.td, {
            children: "Realtime is reachable."
          }), _jsx(_components.td, {
            children: "Check browser socket errors and proxy routing."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "4"
          }), _jsx(_components.td, {
            children: "Open that workflow in a second browser window and edit it."
          }), _jsx(_components.td, {
            children: "Edits propagate between clients."
          }), _jsx(_components.td, {
            children: "Check realtime and Redis configuration."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "5"
          }), _jsx(_components.td, {
            children: "Save a model API key in settings and run a two-block workflow."
          }), _jsx(_components.td, {
            children: "Credential encryption, execution, and provider egress work."
          }), _jsxs(_components.td, {
            children: ["Check app logs, ", _jsx(_components.code, {
              children: "ENCRYPTION_KEY"
            }), ", and outbound connectivity."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "6"
          }), _jsx(_components.td, {
            children: "Upload and download a small file in Files."
          }), _jsx(_components.td, {
            children: "Storage works end to end."
          }), _jsx(_components.td, {
            children: "Check signed-URL/CORS settings for cloud storage, or app/proxy logs for local storage."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "7"
          }), _jsx(_components.td, {
            children: "Upload a file larger than 50 MiB and confirm completion."
          }), _jsx(_components.td, {
            children: "Multipart upload works on cloud or local storage."
          }), _jsx(_components.td, {
            children: "Read part-upload and completion errors in app logs."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Two windows verify collaboration between clients. To establish cross-replica operation, also confirm their socket connections reach different realtime pods. A load balancer can send both windows to one process. Multi-replica operation requires ", _jsx(_components.code, {
        children: "REDIS_URL"
      }), " on the app and realtime services."]
    }), "\n", _jsxs(_components.p, {
      children: ["Cloud uploads use multipart above 50 MiB; local uploads use it above 8 MiB. Local parts pass through Sim, while cloud parts use signed provider URLs. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/object-storage",
        children: "Object storage"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "feature-checks",
      children: "Feature checks"
    }), "\n", _jsx(_components.p, {
      children: "Run the checks for each feature you intend to use:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "#"
          }), _jsx(_components.th, {
            children: "Action"
          }), _jsx(_components.th, {
            children: "Expected result"
          }), _jsx(_components.th, {
            children: "Prerequisite or diagnosis"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "8"
          }), _jsx(_components.td, {
            children: "Create a knowledge base and upload a PDF."
          }), _jsx(_components.td, {
            children: "Parsing, embeddings, and vector storage complete."
          }), _jsx(_components.td, {
            children: "Configure an embedding provider and enable pgvector."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "9"
          }), _jsx(_components.td, {
            children: "Invite a teammate from workspace settings."
          }), _jsx(_components.td, {
            children: "The invitation arrives and can be accepted."
          }), _jsx(_components.td, {
            children: "Configure and verify email delivery."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "10"
          }), _jsx(_components.td, {
            children: "Connect an OAuth integration account."
          }), _jsx(_components.td, {
            children: "The provider returns to Sim and the account is listed."
          }), _jsx(_components.td, {
            children: "Match registered callbacks to the public origin."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "11"
          }), _jsx(_components.td, {
            children: "Deploy a workflow with a Schedule trigger set to every minute, then wait two minutes."
          }), _jsx(_components.td, {
            children: "The workflow runs on schedule."
          }), _jsxs(_components.td, {
            children: ["Confirm the scheduler is running and its ", _jsx(_components.code, {
              children: "CRON_SECRET"
            }), " matches the app."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "12"
          }), _jsx(_components.td, {
            children: "Use a Sim API key to trigger a workflow through the public API."
          }), _jsx(_components.td, {
            children: "API-key authentication and execution work."
          }), _jsx(_components.td, {
            children: "Enable the public API and use the intended key scope."
          })]
        })]
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "A healthy app does not prove scheduled work is running. Scheduled workflows and polling triggers depend on the scheduler; verify an actual run and inspect scheduler responses."
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Knowledge bases can use OpenAI, Azure OpenAI, OpenRouter, or Gemini embeddings, or an Ollama model selected by ", _jsx(_components.code, {
        children: "KB_EMBEDDING_MODEL=ollama/<model>"
      }), " with ", _jsx(_components.code, {
        children: "OLLAMA_URL"
      }), ". See ", _jsx(_components.a, {
        href: "/platform/self-hosting/environment-variables#knowledge-bases",
        children: "Environment variables"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "infrastructure-checks",
      children: "Infrastructure checks"
    }), "\n", _jsxs(_components.p, {
      children: ["For the Helm example release ", _jsx(_components.code, {
        children: "sim"
      }), " in namespace ", _jsx(_components.code, {
        children: "simstudio"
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
              children: " get"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " pods"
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
              children: " --tail=50"
            })]
          }), "\n", _jsxs(_components.span, {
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
              children: " -fsS"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " https://sim.yourdomain.com/api/health"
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
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "The migrations init container must complete before the app starts. Inspect failed CronJob pods and their logs; the presence of a schedule alone does not prove the endpoint call succeeded."
    }), "\n", _jsx(_components.p, {
      children: "To check whether Redis is configured without printing the connection string:"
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
              children: " 'test -n \"$REDIS_URL\"'"
            })]
          })
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "A zero exit status only confirms a non-empty variable. It does not prove Redis answers or that cross-pod events propagate; use the collaboration check above."
    }), "\n", _jsx(_components.p, {
      children: "For Compose:"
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
              children: " ps"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -a"
            })]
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
              children: " logs"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " migrations"
            })]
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
              children: " logs"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " cron"
            })]
          }), "\n", _jsxs(_components.span, {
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
              children: " -fsS"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " http://localhost:3000/api/health"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Expect ", _jsx(_components.code, {
        children: "simstudio"
      }), ", ", _jsx(_components.code, {
        children: "realtime"
      }), ", ", _jsx(_components.code, {
        children: "db"
      }), ", ", _jsx(_components.code, {
        children: "redis"
      }), ", and ", _jsx(_components.code, {
        children: "cron"
      }), " to be running, with ", _jsx(_components.code, {
        children: "migrations"
      }), " completed successfully. Without ", _jsx(_components.code, {
        children: "CRON_SECRET"
      }), ", the cron service exits instead of running schedules."]
    }), "\n", _jsx(_components.h2, {
      id: "reading-the-failures",
      children: "Read failures"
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
            children: "App does not load"
          }), _jsx(_components.td, {
            children: "Database connectivity and migration logs. On Helm, failed migrations block the app init sequence. On Compose, the app waits for successful migrations."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Sign-in loops or is rejected"
          }), _jsxs(_components.td, {
            children: ["Public app/auth origins, scheme, and trusted origins. Confirm the app and realtime use the same ", _jsx(_components.code, {
              children: "BETTER_AUTH_SECRET"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Socket is unavailable"
          }), _jsxs(_components.td, {
            children: ["WebSocket upgrades and ", _jsx(_components.code, {
              children: "/socket.io"
            }), " routing. For a separate realtime host, set ", _jsx(_components.code, {
              children: "NEXT_PUBLIC_SOCKET_URL"
            }), " and include the app origin in realtime's ", _jsx(_components.code, {
              children: "ALLOWED_ORIGINS"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Edits do not propagate"
          }), _jsx(_components.td, {
            children: "Realtime connectivity and Redis on every replica; verify which pods hold the connections."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Workflow execution fails"
          }), _jsxs(_components.td, {
            children: ["Provider egress, saved credentials, and app logs. A decryption error can mean the current ", _jsx(_components.code, {
              children: "ENCRYPTION_KEY"
            }), " differs from the key that encrypted the credential."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Cloud upload fails"
          }), _jsxs(_components.td, {
            children: ["Bucket CORS for the Sim origin and signed headers; server permissions to complete multipart uploads. S3 completion needs ", _jsx(_components.code, {
              children: "s3:ListMultipartUploadParts"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Local upload fails"
          }), _jsx(_components.td, {
            children: "App logs, writable persistent upload storage, and proxy/body limits. Bucket CORS does not apply."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Knowledge upload fails"
          }), _jsxs(_components.td, {
            children: ["Embedding credentials/model/width, parsing errors, and ", _jsx(_components.code, {
              children: "vector"
            }), " availability."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Email never arrives"
          }), _jsx(_components.td, {
            children: "Provider configuration and delivery dashboard. Without a provider, Sim reports success without delivery; it logs only recipient, subject, and sender at INFO."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "OAuth connection fails"
          }), _jsx(_components.td, {
            children: "Exact callback URI, client credentials, requested scopes, and provider approval."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Schedule does not run"
          }), _jsxs(_components.td, {
            children: ["Cron service or CronJob pod logs. ", _jsx(_components.code, {
              children: "401"
            }), " means scheduler authentication failed; compare ", _jsx(_components.code, {
              children: "CRON_SECRET"
            }), "."]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Set ", _jsx(_components.code, {
        children: "LOG_LEVEL=INFO"
      }), " and restart/recreate the app to see email no-op logs. Log-level values are uppercase; the production default is ", _jsx(_components.code, {
        children: "ERROR"
      }), ", which hides those INFO messages. Message bodies are not logged and cannot be recovered from that no-op entry."]
    }), "\n", _jsx(_components.h2, {
      id: "after-an-upgrade",
      children: "After an upgrade"
    }), "\n", _jsx(_components.p, {
      children: "Repeat app sign-in, realtime collaboration, workflow execution, file upload/download, and scheduled-run checks at minimum. Also test each optional feature affected by the release."
    }), "\n", _jsx(_components.h2, {
      id: "after-a-restore",
      children: "After a restore"
    }), "\n", _jsxs(_components.p, {
      children: ["Run all applicable checks. Run a workflow using a previously saved provider key and an OAuth-backed integration to confirm the restored database and ", _jsx(_components.code, {
        children: "ENCRYPTION_KEY"
      }), " still match. An app can load and sign in while stored credentials remain unreadable."]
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
          href: "/platform/self-hosting/networking",
          children: "Networking"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/troubleshooting",
          children: "Troubleshooting"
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
