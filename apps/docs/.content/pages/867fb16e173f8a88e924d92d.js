import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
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
      children: "Use the production Compose stack for a single-node installation. It starts the app, realtime, PostgreSQL with pgvector, Redis, migrations, and the scheduler."
    }), "\n", _jsx(_components.h2, {
      id: "prerequisites",
      children: "Prerequisites"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "Docker Engine or Docker Desktop, running."
      }), "\n", _jsxs(_components.li, {
        children: ["Docker Compose 2.24.0 or later. The file uses optional ", _jsx(_components.code, {
          children: "env_file"
        }), " entries introduced in that version."]
      }), "\n", _jsxs(_components.li, {
        children: ["Bun for ", _jsx(_components.code, {
          children: "bunx"
        }), ", and Node.js 20 or later for the published ", _jsx(_components.code, {
          children: "sim-setup"
        }), " executable."]
      }), "\n", _jsxs(_components.li, {
        children: ["Available host ports 3000 and 3002, with enough resources for your workload. See ", _jsx(_components.a, {
          href: "/platform/self-hosting#requirements",
          children: "resource examples"
        }), "."]
      }), "\n", _jsx(_components.li, {
        children: "A public domain and TLS proxy for remote access."
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "quick-start",
      children: "Quick start"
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
              children: "bunx"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " sim-setup"
            })]
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["The wizard creates ", _jsx(_components.code, {
        children: "./sim"
      }), " with a generated ", _jsx(_components.code, {
        children: ".env"
      }), " and production Compose file, then starts published container images. Pass ", _jsx(_components.code, {
        children: "--dir <path>"
      }), " for another directory. Open ", _jsx(_components.a, {
        href: "http://localhost:3000",
        children: "http://localhost:3000"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "For a manual installation, obtain the Compose file from a source checkout:"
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
              children: "git"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " clone"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " https://github.com/simstudioai/sim.git"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "cd"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " sim"
            })]
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Then follow the configuration steps below."
    }), "\n", _jsx(_components.h2, {
      id: "production-setup",
      children: "Production setup"
    }), "\n", _jsx(_components.h3, {
      id: "1-configure-the-environment",
      children: "1. Configure the environment"
    }), "\n", _jsxs(_components.p, {
      children: ["For a new installation, create ", _jsx(_components.code, {
        children: ".env"
      }), " next to ", _jsx(_components.code, {
        children: "docker-compose.prod.yml"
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
        children: _jsxs(_components.code, {
          children: [_jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "umask"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " 077"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "cat"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " >"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " .env"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " <<"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " EOF"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "BETTER_AUTH_SECRET="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "$("
            }), _jsx(_components.span, {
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
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ")"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "ENCRYPTION_KEY="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "$("
            }), _jsx(_components.span, {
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
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ")"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "INTERNAL_API_SECRET="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "$("
            }), _jsx(_components.span, {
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
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ")"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "API_ENCRYPTION_KEY="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "$("
            }), _jsx(_components.span, {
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
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ")"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "CRON_SECRET="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "$("
            }), _jsx(_components.span, {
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
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ")"
            })]
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "NEXT_PUBLIC_APP_URL=https://sim.yourdomain.com"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "POSTGRES_USER=postgres"
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "POSTGRES_PASSWORD="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "$("
            }), _jsx(_components.span, {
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
              children: " 24"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ")"
            })]
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "POSTGRES_DB=simstudio"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "EOF"
            })
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["If you already ran the wizard or have an existing installation, edit that ", _jsx(_components.code, {
        children: ".env"
      }), " and retain its keys and database credentials. Do not rerun this creation command over it."]
    }), "\n", _jsxs(_components.p, {
      children: ["Compose derives ", _jsx(_components.code, {
        children: "BETTER_AUTH_URL"
      }), " from ", _jsx(_components.code, {
        children: "NEXT_PUBLIC_APP_URL"
      }), " and ", _jsx(_components.code, {
        children: "DATABASE_URL"
      }), " from ", _jsx(_components.code, {
        children: "POSTGRES_*"
      }), ". Setting either derived variable in ", _jsx(_components.code, {
        children: ".env"
      }), " does not override the service definition. To use an external database, maintain a Compose configuration that supplies the same external DSN to the app, realtime, and migrations and adjusts their bundled-database dependencies."]
    }), "\n", _jsxs(_components.p, {
      children: ["Keep ", _jsx(_components.code, {
        children: "POSTGRES_USER"
      }), ", ", _jsx(_components.code, {
        children: "POSTGRES_PASSWORD"
      }), ", and ", _jsx(_components.code, {
        children: "POSTGRES_DB"
      }), " URL-safe: letters, digits, ", _jsx(_components.code, {
        children: "."
      }), ", ", _jsx(_components.code, {
        children: "_"
      }), ", ", _jsx(_components.code, {
        children: "~"
      }), ", or ", _jsx(_components.code, {
        children: "-"
      }), ". Compose inserts them into the DSN without escaping; values containing ", _jsx(_components.code, {
        children: "@"
      }), ", ", _jsx(_components.code, {
        children: "/"
      }), ", ", _jsx(_components.code, {
        children: "?"
      }), ", ", _jsx(_components.code, {
        children: "#"
      }), ", ", _jsx(_components.code, {
        children: "%"
      }), ", or spaces can initialize PostgreSQL but prevent app connections. Hex output from ", _jsx(_components.code, {
        children: "openssl"
      }), " is safe."]
    }), "\n", _jsx(Callout, {
      type: "error",
      children: _jsxs(_components.p, {
        children: ["Back up ", _jsx(_components.code, {
          children: "ENCRYPTION_KEY"
        }), " and ", _jsx(_components.code, {
          children: "API_ENCRYPTION_KEY"
        }), " separately from the server. Restoring the database with different keys leaves encrypted values unreadable. ", _jsx(_components.code, {
          children: "ENCRYPTION_KEY"
        }), " protects environment variables, provider keys, MCP OAuth credentials, and deployment/Chat secrets. ", _jsx(_components.code, {
          children: "API_ENCRYPTION_KEY"
        }), " protects stored Sim API-key material; when absent, legacy API keys can be stored in plain text."]
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Compose refuses startup without ", _jsx(_components.code, {
        children: "BETTER_AUTH_SECRET"
      }), ", ", _jsx(_components.code, {
        children: "ENCRYPTION_KEY"
      }), ", ", _jsx(_components.code, {
        children: "INTERNAL_API_SECRET"
      }), ", or ", _jsx(_components.code, {
        children: "POSTGRES_PASSWORD"
      }), ". PostgreSQL applies its credentials only when initializing a new volume; changing ", _jsx(_components.code, {
        children: ".env"
      }), " does not change an existing database password. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/security#postgres-on-compose",
        children: "Postgres on Compose"
      }), " before rotating it."]
    }), "\n", _jsxs(_components.p, {
      children: ["Set ", _jsx(_components.code, {
        children: "CRON_SECRET"
      }), " for scheduled work. Without it, the cron service prints instructions and exits; the other services can still run. Images use ", _jsx(_components.code, {
        children: "latest"
      }), " unless you set ", _jsx(_components.code, {
        children: "SIM_VERSION"
      }), "; the separate scheduler image uses ", _jsx(_components.code, {
        children: "SIM_CRON_VERSION"
      }), ". Pin and upgrade deliberately using ", _jsx(_components.a, {
        href: "/platform/self-hosting/upgrades",
        children: "Upgrades"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "2-configure-durable-uploads",
      children: "2. Configure durable uploads"
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["The production Compose file persists PostgreSQL but does not mount ", _jsx(_components.code, {
          children: "/app/apps/sim/uploads"
        }), ". Recreating the app container loses uploads stored there. Configure object storage or a persistent mount before saving files you need to retain."]
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Follow ", _jsx(_components.a, {
        href: "/platform/self-hosting/object-storage",
        children: "Object storage"
      }), " for AWS S3, Azure Blob, Google Cloud Storage, or local-volume configuration. Local disk is not shared across app replicas."]
    }), "\n", _jsx(_components.h3, {
      id: "3-start-and-verify-services",
      children: "3. Start and verify services"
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
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Service"
          }), _jsx(_components.th, {
            children: "Host port"
          }), _jsx(_components.th, {
            children: "Purpose"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "simstudio"
            })
          }), _jsx(_components.td, {
            children: "3000"
          }), _jsx(_components.td, {
            children: "App; 8G memory limit."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "realtime"
            })
          }), _jsx(_components.td, {
            children: "3002"
          }), _jsx(_components.td, {
            children: "WebSocket service; 1G memory limit."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "db"
            })
          }), _jsx(_components.td, {
            children: "Not published"
          }), _jsx(_components.td, {
            children: "PostgreSQL 17 with pgvector."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "redis"
            })
          }), _jsx(_components.td, {
            children: "Not published"
          }), _jsx(_components.td, {
            children: "Required. Rate limits, shared coordination, pub/sub, and caches."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "cron"
            })
          }), _jsx(_components.td, {
            children: "None"
          }), _jsx(_components.td, {
            children: "Calls background job endpoints."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "migrations"
            })
          }), _jsx(_components.td, {
            children: "None"
          }), _jsx(_components.td, {
            children: "Applies migrations once, then exits."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Expect five services running and ", _jsx(_components.code, {
        children: "migrations"
      }), " exited successfully. The migrator has no healthcheck because it is a one-shot job."]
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
    }), "\n", _jsxs(_components.p, {
      children: ["Confirm the scheduler calls succeed, then run ", _jsx(_components.a, {
        href: "/platform/self-hosting/verify",
        children: "Verify your install"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "4-serve-the-public-origin-over-tls",
      children: "4. Serve the public origin over TLS"
    }), "\n", _jsx(_components.p, {
      children: "A host-installed Caddy proxy can obtain and renew certificates for your domain. For example:"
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
              children: "sim.yourdomain.com {"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "    request_body {"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "        max_size 250MB"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "    }"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {})
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "    handle /socket.io/* {"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "        reverse_proxy localhost:3002"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "    }"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {})
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "    reverse_proxy localhost:3000 {"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "        flush_interval -1"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "    }"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "}"
            })
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Route ", _jsx(_components.code, {
        children: "/socket.io"
      }), " to realtime on 3002 and other requests to the app on 3000. The 250 MB decimal Caddy limit clears the configured 220 MiB deployed-chat cap, but the app's current Next.js proxy buffer still limits matching requests to 10 MiB. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/networking#request-size-limits",
        children: "Request size limits"
      }), " before increasing payload sizes. ", _jsx(_components.code, {
        children: "flush_interval -1"
      }), " explicitly disables response buffering; Caddy already flushes SSE immediately. It also keeps the upstream request running if the client disconnects. See ", _jsx(_components.a, {
        href: "https://caddyserver.com/docs/caddyfile/directives/reverse_proxy#streaming",
        children: "Caddy streaming behavior"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["This example assumes Caddy runs on the Docker host. A containerized proxy needs reachable Compose service addresses instead of its own ", _jsx(_components.code, {
        children: "localhost"
      }), ". For Nginx, Traefik, cloud load balancers, or separate socket hosts, see ", _jsx(_components.a, {
        href: "/platform/self-hosting/networking",
        children: "Networking"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "ollama",
      children: "Ollama"
    }), "\n", _jsx(_components.h3, {
      id: "external-ollama",
      children: "External Ollama"
    }), "\n", _jsxs(_components.p, {
      children: ["For production, keep this Compose stack and point ", _jsx(_components.code, {
        children: "OLLAMA_URL"
      }), " at an Ollama server. If it runs on the Docker host, save the address in ", _jsx(_components.code, {
        children: ".env"
      }), " so later recreations retain it:"]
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
              children: "OLLAMA_URL"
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
              children: "http://host.docker.internal:11434"
            })]
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Production Compose maps ", _jsx(_components.code, {
        children: "host.docker.internal"
      }), " to the host gateway, including on Linux. You can instead use a reachable host IP. The Ollama server must listen on an interface reachable from the container."]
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
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Container ", _jsx(_components.code, {
          children: "localhost"
        }), " is the container itself. The default ", _jsx(_components.code, {
          children: "http://localhost:11434"
        }), " does not reach an Ollama server on the host."]
      })
    }), "\n", _jsx(_components.h3, {
      id: "bundled-ollama",
      children: "Bundled Ollama"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "docker-compose.ollama.yml"
      }), " is an overlay on ", _jsx(_components.code, {
        children: "docker-compose.prod.yml"
      }), ": it adds an Ollama server to the production stack and points the app at it, so the stack keeps the published images, the required secrets, Redis, and cron. Ollama is reachable only inside the Compose network, as ", _jsx(_components.code, {
        children: "ollama:11434"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Add the address to ", _jsx(_components.code, {
        children: ".env"
      }), " first. The overlay refuses to start without it, and keeping it in ", _jsx(_components.code, {
        children: ".env"
      }), " means a later run of ", _jsx(_components.code, {
        children: "docker-compose.prod.yml"
      }), " alone still reaches Ollama:"]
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
              children: "OLLAMA_URL"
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
              children: "http://ollama:11434"
            })]
          })
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Start the stack with exactly one server profile:"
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
              children: "# NVIDIA GPU (requires the NVIDIA Container Toolkit)"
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
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -f"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " docker-compose.ollama.yml"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --profile"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " gpu"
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
          }), "\n", _jsx(_components.span, {
            className: "line"
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "# CPU only"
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
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -f"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " docker-compose.ollama.yml"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --profile"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " cpu"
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
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Pull the starter model, ", _jsx(_components.code, {
        children: "gemma3:4b"
      }), ", once the server is running:"]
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
              children: " docker-compose.ollama.yml"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --profile"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " setup"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " run"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --rm"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " model-setup"
            })]
          })
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "To pull another model, exec into the server for your profile:"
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
              children: "# GPU profile"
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
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -f"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " docker-compose.ollama.yml"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --profile"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " gpu"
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
              children: " ollama"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ollama"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " pull"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " llama3.2"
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
              children: "# CPU profile"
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
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -f"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " docker-compose.ollama.yml"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --profile"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " cpu"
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
              children: " ollama-cpu"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ollama"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " pull"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " llama3.2"
            })]
          })]
        })
      })
    }), "\n", _jsx(_components.h4, {
      id: "migrating-from-the-previous-ollama-stack",
      children: "Migrating from the previous Ollama stack"
    }), "\n", _jsxs(_components.p, {
      children: ["The previous ", _jsx(_components.code, {
        children: "docker-compose.ollama.yml"
      }), " was a standalone stack with the fixed project name ", _jsx(_components.code, {
        children: "sim-with-ollama"
      }), ", so its database and models live in the ", _jsx(_components.code, {
        children: "sim-with-ollama_postgres_data"
      }), " and ", _jsx(_components.code, {
        children: "sim-with-ollama_ollama_data"
      }), " volumes. The overlay takes its project name from ", _jsx(_components.code, {
        children: "docker-compose.prod.yml"
      }), ", and started as-is it creates empty volumes instead. To keep your data:"]
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["\n", _jsxs(_components.p, {
          children: ["From the repository directory, stop the old stack without ", _jsx(_components.code, {
            children: "-v"
          }), ", so its volumes are kept. The old file is gone, so name the project instead:"]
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
                  children: " -p"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " sim-with-ollama"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " down"
                })]
              })
            })
          })
        }), "\n"]
      }), "\n", _jsxs(_components.li, {
        children: ["\n", _jsxs(_components.p, {
          children: ["Add the old project name and database password to ", _jsx(_components.code, {
            children: ".env"
          }), ", so the overlay and the ", _jsx(_components.code, {
            children: "sim-setup"
          }), " CLI both resolve the same project and volumes. The old stack's password defaulted to ", _jsx(_components.code, {
            children: "postgres"
          }), " unless you set one:"]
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
                  children: "COMPOSE_PROJECT_NAME"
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
                  children: "sim-with-ollama"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "POSTGRES_PASSWORD"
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
                  children: "postgres"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "OLLAMA_URL"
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
                  children: "http://ollama:11434"
                })]
              })]
            })
          })
        }), "\n"]
      }), "\n", _jsxs(_components.li, {
        children: ["\n", _jsx(_components.p, {
          children: "Start the stack with the overlay and your profile, as above."
        }), "\n"]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Ollama is no longer published on host port ", _jsx(_components.code, {
        children: "11434"
      }), ". Reach it with ", _jsx(_components.code, {
        children: "docker compose exec"
      }), ", as in the model pull commands above."]
    }), "\n", _jsx(_components.h2, {
      id: "lm-studio",
      children: "LM Studio"
    }), "\n", _jsxs(_components.p, {
      children: ["Start ", _jsx(_components.a, {
        href: "https://lmstudio.ai/docs/developer/core/server",
        children: "LM Studio's local server"
      }), ", load a model, enable ", _jsx(_components.strong, {
        children: "Serve on Local Network"
      }), ", and ", _jsx(_components.a, {
        href: "https://lmstudio.ai/docs/developer/core/authentication",
        children: "configure API authentication"
      }), ". Save these values beside your Compose file:"]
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
              children: "VLLM_BASE_URL"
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
              children: "http://host.docker.internal:1234"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "VLLM_API_KEY"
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
              children: "your_lm_studio_api_token"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Use a reachable host IP when needed. Sim accepts the server root or a ", _jsx(_components.code, {
        children: "/v1"
      }), " URL. Models appear with a ", _jsx(_components.code, {
        children: "vllm/"
      }), " prefix, which Sim removes before sending the model ID to LM Studio."]
    }), "\n", _jsx(_components.p, {
      children: "Recreate the app using the file that started your installation:"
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
              children: "COMPOSE_FILE"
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
              children: "docker-compose.prod.yml"
            })]
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "# For a source-built stack, use docker-compose.local.yml. A stack running the"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "# Ollama overlay is a docker-compose.prod.yml install."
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
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$COMPOSE_FILE"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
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
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --force-recreate"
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
    }), "\n", _jsxs(_components.h2, {
      id: "the-sim-setup-cli",
      children: ["The ", _jsx(_components.code, {
        children: "sim-setup"
      }), " CLI"]
    }), "\n", _jsxs(_components.p, {
      children: ["Invoke commands as ", _jsx(_components.code, {
        children: "bunx sim-setup <command>"
      }), " unless the package is installed globally. Run ", _jsx(_components.code, {
        children: "doctor"
      }), ", ", _jsx(_components.code, {
        children: "config"
      }), ", and the wizard from the configuration directory. Lifecycle commands discover running production/local Compose stacks, source checkouts, and Helm releases. A stack started with the Ollama overlay is managed as a production install, through ", _jsx(_components.code, {
        children: "docker-compose.prod.yml"
      }), " alone: the CLI acts on the Sim services and leaves the Ollama container untouched."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Command"
          }), _jsx(_components.th, {
            children: "Behavior"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "sim-setup"
            })
          }), _jsxs(_components.td, {
            children: ["Wizard. ", _jsx(_components.code, {
              children: "--quick"
            }), " uses defaults and asks essential questions; ", _jsx(_components.code, {
              children: "--mode compose|dev|k8s"
            }), " chooses the target. Dev and Kubernetes modes require a source checkout."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "status"
            })
          }), _jsx(_components.td, {
            children: "Reports detected installations and health."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "logs"
            })
          }), _jsx(_components.td, {
            children: "Follows Compose logs or the Kubernetes app deployment. In dev mode, prints container log commands; the app runs in your terminal."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "start"
            }), " / ", _jsx(_components.code, {
              children: "stop"
            }), " / ", _jsx(_components.code, {
              children: "restart"
            })]
          }), _jsx(_components.td, {
            children: "Starts, stops, or restarts Compose services. In dev mode, manages only PostgreSQL and Redis; start/stop the dev server yourself. For Kubernetes, prints port-forward or scale commands without applying them."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "update"
            })
          }), _jsxs(_components.td, {
            children: ["Pulls or rebuilds Compose images and applies them. Refuses dev and Kubernetes installs, which use git and ", _jsx(_components.code, {
              children: "helm upgrade"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "down"
            })
          }), _jsx(_components.td, {
            children: "Confirms before removing managed containers or uninstalling the Helm release. Compose/dev data volumes remain."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "reset"
            })
          }), _jsx(_components.td, {
            children: "Confirms before archiving env files and removing managed Compose/dev data. On Helm it uninstalls the release; PostgreSQL StatefulSet PVCs remain and must be deleted separately to erase data."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "config"
            })
          }), _jsx(_components.td, {
            children: "Reports configured capabilities and integrations."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "doctor"
            })
          }), _jsxs(_components.td, {
            children: ["Checks env files and reachable services. ", _jsx(_components.code, {
              children: "--fix"
            }), " writes supported repairs; ", _jsx(_components.code, {
              children: "--json"
            }), " emits structured findings."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "add <feature>"
            })
          }), _jsxs(_components.td, {
            children: ["Configures ", _jsx(_components.code, {
              children: "email"
            }), ", ", _jsx(_components.code, {
              children: "storage"
            }), ", ", _jsx(_components.code, {
              children: "sandbox"
            }), ", ", _jsx(_components.code, {
              children: "jobs"
            }), ", ", _jsx(_components.code, {
              children: "knowledge"
            }), ", ", _jsx(_components.code, {
              children: "knowledge-embeddings"
            }), ", ", _jsx(_components.code, {
              children: "chat"
            }), ", ", _jsx(_components.code, {
              children: "llm"
            }), ", or ", _jsx(_components.code, {
              children: "integration <slug>"
            }), ". Requires one writable configuration; refuses ambiguous destinations and Helm releases."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "desktop"
            })
          }), _jsxs(_components.td, {
            children: ["Prints this deployment's installer/server links. ", _jsx(_components.code, {
              children: "--url <url>"
            }), " skips discovery; ", _jsx(_components.code, {
              children: "--no-open"
            }), " skips the browser-opening prompt."]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "--dir <path>"
      }), " works with every command and scopes standalone lifecycle commands to that installation."]
    }), "\n", _jsxs(_components.p, {
      children: ["For Compose, ", _jsx(_components.code, {
        children: "reset"
      }), " archives ", _jsx(_components.code, {
        children: ".env"
      }), " beside the Compose file. For dev, Kubernetes, or no detected install, it archives ", _jsx(_components.code, {
        children: "apps/sim/.env"
      }), ", ", _jsx(_components.code, {
        children: "apps/realtime/.env"
      }), ", ", _jsx(_components.code, {
        children: "packages/db/.env"
      }), ", and root ", _jsx(_components.code, {
        children: ".env"
      }), ". Preserve any backups before intentionally removing volumes."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "add"
      }), " writes beside the Compose file or to ", _jsx(_components.code, {
        children: "apps/sim/.env"
      }), " on a source checkout. Recreate containers that read the change. To point both app and realtime at a different Redis, set ", _jsx(_components.code, {
        children: "REDIS_URL"
      }), " in ", _jsx(_components.code, {
        children: ".env"
      }), " and recreate both containers. For a source checkout, mirror shared values into ", _jsx(_components.code, {
        children: "apps/realtime/.env"
      }), ". ", _jsx(_components.code, {
        children: "restart"
      }), " alone does not apply changed container environment. Desktop discovery refuses configurations naming different origins; pass ", _jsx(_components.code, {
        children: "--url"
      }), " to choose."]
    }), "\n", _jsx(_components.h2, {
      id: "commands",
      children: "Back up and update"
    }), "\n", _jsx(_components.p, {
      children: "For the default database role/name:"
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
              children: " exec"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -T"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " db"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " pg_dump"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -U"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " postgres"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " simstudio"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " >"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " backup.sql"
            })]
          })
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Restore only to the intended database:"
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
              children: " exec"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -T"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " db"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " psql"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -U"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " postgres"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " simstudio"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " <"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " backup.sql"
            })]
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Use your configured role/database if you changed ", _jsx(_components.code, {
        children: "POSTGRES_*"
      }), ". ", _jsx(_components.code, {
        children: "-T"
      }), " disables TTY allocation for redirected input/output. Compose stores database data in the ", _jsx(_components.code, {
        children: "postgres_data"
      }), " volume; file uploads and encryption keys need separate backups."]
    }), "\n", _jsxs(_components.p, {
      children: ["For an image update, change the pinned ", _jsx(_components.code, {
        children: "SIM_VERSION"
      }), " in ", _jsx(_components.code, {
        children: ".env"
      }), ", then:"]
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
              children: " update"
            })]
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Read ", _jsx(_components.a, {
        href: "/platform/self-hosting/upgrades",
        children: "Upgrades"
      }), " before updating or restoring an existing installation."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/environment-variables",
          children: "Environment variables"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/background-jobs",
          children: "Background jobs"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/security",
          children: "Security"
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
