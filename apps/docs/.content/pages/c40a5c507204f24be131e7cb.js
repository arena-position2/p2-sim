import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Tab, Tabs} from '@/components/ui/tabs';
import {Callout} from '@/components/ui/callout';
import {Step, Steps} from '@/components/ui/steps';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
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
      children: "Choose and pin a release, back up the database, and rehearse the migration before upgrading. Schema migrations are forward-only, so some rollbacks require a database restore and lose writes made after the backup."
    }), "\n", _jsx(_components.h2, {
      id: "pin-your-version",
      children: "Pin your version"
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Pin a release tag or digest for production. ", _jsx(_components.code, {
          children: "latest"
        }), " can change between pulls; restarting with a pull policy that refreshes it can introduce an unplanned version and migration."]
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Sim publishes images to GHCR, tagged by release alongside ", _jsx(_components.code, {
        children: "latest"
      }), ":"]
    }), "\n", _jsx(_components.pre, {
      "data-language": "text",
      "data-code": "ghcr.io/simstudioai/simstudio\nghcr.io/simstudioai/realtime\nghcr.io/simstudioai/migrations",
      children: _jsx(_components.code, {
        children: "ghcr.io/simstudioai/simstudio\nghcr.io/simstudioai/realtime\nghcr.io/simstudioai/migrations\n"
      })
    }), "\n", _jsx(Callout, {
      type: "error",
      children: _jsxs(_components.p, {
        children: ["Keep ", _jsx(_components.code, {
          children: "app"
        }), ", ", _jsx(_components.code, {
          children: "realtime"
        }), ", and ", _jsx(_components.code, {
          children: "migrations"
        }), " on the same release. They share a schema; mismatched versions can expect missing columns or incompatible behavior. An application-only rollback needs verified compatibility with the migrated schema."]
      })
    }), "\n", _jsxs(Tabs, {
      items: ['Kubernetes (Helm)', 'Docker Compose'],
      children: [_jsxs(Tab, {
        value: "Kubernetes (Helm)",
        children: [_jsx(_Fragment, {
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
                  children: "  image"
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
                  children: "    tag"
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
                  children: " \"v0.9.17\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "  # a tag from the releases page"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "realtime"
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
                  children: "  image"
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
                  children: "    tag"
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
                  children: " \"v0.9.17\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "  # a tag from the releases page"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "migrations"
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
                  children: "  image"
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
                  children: "    tag"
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
                  children: " \"v0.9.17\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "  # a tag from the releases page"
                })]
              })]
            })
          })
        }), _jsxs(_components.p, {
          children: ["When ", _jsx(_components.code, {
            children: "image.tag"
          }), " is unset it uses the selected chart's ", _jsx(_components.code, {
            children: "appVersion"
          }), ". Published chart ", _jsx(_components.code, {
            children: "1.11.8"
          }), " uses ", _jsx(_components.code, {
            children: "v0.9.17"
          }), "; local checkout metadata can differ. Setting tags explicitly decouples image selection from chart upgrades. For maximum determinism, pin ", _jsx(_components.code, {
            children: "image.digest"
          }), " instead:"]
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
                  children: "  image"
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
                  children: "    digest"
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
                  children: " \"sha256:...\""
                })]
              })]
            })
          })
        })]
      }), _jsxs(Tab, {
        value: "Docker Compose",
        children: [_jsxs(_components.p, {
          children: ["Images track ", _jsx(_components.code, {
            children: "latest"
          }), " by default. To pin, set ", _jsx(_components.code, {
            children: "SIM_VERSION"
          }), " in ", _jsx(_components.code, {
            children: ".env"
          }), " to a tag from the ", _jsx(_components.a, {
            href: "https://github.com/simstudioai/sim/releases",
            children: "releases page"
          }), ":"]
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
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "# .env"
                })
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "SIM_VERSION"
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
                  children: "v0.9.17"
                })]
              })]
            })
          })
        }), _jsxs(_components.p, {
          children: ["One variable drives all three schema-coupled images, so they cannot drift apart. The ", _jsx(_components.code, {
            children: "cron"
          }), " service is deliberately excluded — it only makes HTTP calls and shares no schema, so it tracks ", _jsx(_components.code, {
            children: "latest"
          }), " unless you pin ", _jsx(_components.code, {
            children: "SIM_CRON_VERSION"
          }), "."]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "configuration-changes",
      children: "Configuration changes by release"
    }), "\n", _jsx(_components.p, {
      children: "Check the changes for every release between your current version and the target before upgrading. Each entry names the setting and what to do about it."
    }), "\n", _jsx(_components.h3, {
      id: "helm-chart-115",
      children: "Helm chart 1.15"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Change"
          }), _jsx(_components.th, {
            children: "What to do"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Redis is required."
            }), " Sim refuses to start without ", _jsx(_components.code, {
              children: "REDIS_URL"
            }), "; there is no PostgreSQL or in-memory fallback."]
          }), _jsxs(_components.td, {
            children: ["Keep the bundled Redis, or point ", _jsx(_components.code, {
              children: "REDIS_URL"
            }), " at a managed instance before upgrading. App and realtime must reach the same Redis. See ", _jsx(_components.a, {
              href: "/platform/self-hosting/redis",
              children: "Redis"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsxs(_components.strong, {
              children: [_jsx(_components.code, {
                children: "REGISTRATION_MODE"
              }), " replaces ", _jsx(_components.code, {
                children: "DISABLE_REGISTRATION"
              }), ", ", _jsx(_components.code, {
                children: "DISABLE_EMAIL_SIGNUP"
              }), ", and ", _jsx(_components.code, {
                children: "EMAIL_PASSWORD_SIGNUP_ENABLED"
              })]
            }), " (and its ", _jsx(_components.code, {
              children: "NEXT_PUBLIC_"
            }), " twin). The old variables are still honored as deprecated aliases, and the most restrictive setting wins. ", _jsx(_components.code, {
              children: "NEXT_PUBLIC_EMAIL_PASSWORD_SIGNUP_ENABLED=false"
            }), " now also disables email/password sign-in on the server."]
          }), _jsxs(_components.td, {
            children: ["Move to ", _jsx(_components.code, {
              children: "REGISTRATION_MODE"
            }), ". See ", _jsx(_components.a, {
              href: "/platform/self-hosting/authentication#controlling-who-can-sign-up",
              children: "Control registration and sign-in"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsxs(_components.strong, {
              children: ["Enterprise ", _jsx(_components.code, {
                children: "NEXT_PUBLIC_*"
              }), " flags and ", _jsx(_components.code, {
                children: "NEXT_PUBLIC_SANDBOXES_ENABLED"
              }), " are no longer read."]
            }), " The browser reads the server's resolved settings."]
          }), _jsxs(_components.td, {
            children: ["Set the server variable for each feature. See the ", _jsx(_components.a, {
              href: "/platform/enterprise/self-hosted#feature-flag-reference",
              children: "feature flag reference"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsxs(_components.strong, {
              children: [_jsx(_components.code, {
                children: "ALLOW_PRIVATE_DATABASE_HOSTS"
              }), " was removed."]
            }), " The app logs an error at startup if it is still set."]
          }), _jsxs(_components.td, {
            children: ["Name your database, cache, and mail hosts in the egress allowlists. See ", _jsx(_components.a, {
              href: "/platform/self-hosting/security#upgrading-from-an-earlier-release",
              children: "Upgrading from an earlier release"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "White-labeling was removed."
            }), " ", _jsx(_components.code, {
              children: "NEXT_PUBLIC_BRAND_*"
            }), ", ", _jsx(_components.code, {
              children: "NEXT_PUBLIC_CUSTOM_CSS_URL"
            }), ", ", _jsx(_components.code, {
              children: "NEXT_PUBLIC_SUPPORT_EMAIL"
            }), ", ", _jsx(_components.code, {
              children: "NEXT_PUBLIC_DOCUMENTATION_URL"
            }), ", ", _jsx(_components.code, {
              children: "NEXT_PUBLIC_TERMS_URL"
            }), ", ", _jsx(_components.code, {
              children: "NEXT_PUBLIC_PRIVACY_URL"
            }), ", ", _jsx(_components.code, {
              children: "WHITELABELING_ENABLED"
            }), ", and ", _jsx(_components.code, {
              children: "NEXT_PUBLIC_WHITELABELING_ENABLED"
            }), " are ignored."]
          }), _jsx(_components.td, {
            children: "Remove them at your convenience; leaving them set is harmless."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsxs(_components.strong, {
              children: [_jsx(_components.code, {
                children: "docker-compose.ollama.yml"
              }), " is now an overlay on ", _jsx(_components.code, {
                children: "docker-compose.prod.yml"
              }), "."]
            })
          }), _jsxs(_components.td, {
            children: ["A stack started from the previous standalone file needs its project name carried over, or it starts on an empty database. See ", _jsx(_components.a, {
              href: "/platform/self-hosting/docker#migrating-from-the-previous-ollama-stack",
              children: "Migrating from the previous Ollama stack"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Helm chart 1.12 to 1.15 removed values."
            }), " ", _jsx(_components.code, {
              children: "branding"
            }), " (1.12), ", _jsx(_components.code, {
              children: "monitoring.serviceMonitor"
            }), " and ", _jsx(_components.code, {
              children: "sharedStorage"
            }), " (1.13), and the enterprise ", _jsx(_components.code, {
              children: "NEXT_PUBLIC_*"
            }), " keys (1.14) are gone; ", _jsx(_components.code, {
              children: "sharedStorage.enabled: true"
            }), " with volumes fails the render."]
          }), _jsxs(_components.td, {
            children: ["Read the chart's ", _jsx(_components.a, {
              href: "https://github.com/simstudioai/sim/blob/main/helm/sim/README.md#upgrading-to-1150",
              children: "upgrade notes"
            }), " for each version you cross."]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "upgrade-procedure",
      children: "Upgrade procedure"
    }), "\n", _jsxs(_components.p, {
      children: ["Before applying an upgrade, configure a direct, non-pooled ", _jsx(_components.code, {
        children: "MIGRATION_DATABASE_URL"
      }), " on the migrator if the app uses a pooler. Session advisory locks do not survive transaction pooling. Pass the URL through the migrator's database Secret on Helm or its explicit environment on Compose; ", _jsx(_components.code, {
        children: "app.env"
      }), " or ", _jsx(_components.code, {
        children: ".env"
      }), " alone does not reach it. See ", _jsx(_components.a, {
        href: "#migration-environment",
        children: "Migration environment"
      }), " for the exact setup."]
    }), "\n", _jsxs(Steps, {
      children: [_jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "read-the-release-notes",
          children: "Read the release notes"
        }), _jsxs(_components.p, {
          children: ["Check the ", _jsx(_components.a, {
            href: "https://github.com/simstudioai/sim/releases",
            children: "releases page"
          }), " for new required environment variables and breaking changes. When the chart's minor version moves, also read its ", _jsx(_components.code, {
            children: "README.md"
          }), " upgrade notes — chart upgrades occasionally rename or remove values keys."]
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "take-a-backup",
          children: "Take a backup"
        }), _jsx(_components.p, {
          children: "Snapshot the database immediately before upgrading. Because migrations are forward-only, this snapshot is your only rollback path for schema changes."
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
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "# Managed Postgres — take a manual snapshot"
                })
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "aws"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " rds"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " create-db-snapshot"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " --db-instance-identifier"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " sim-db"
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
                  children: "  --db-snapshot-identifier"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \"sim-pre-upgrade-"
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
                  children: "date"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " +%Y%m%d"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ")"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\""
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
                  children: "# Bundled Postgres — the Helm chart's database is named `sim` by default"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "# (Docker Compose uses `simstudio`; the cloud example values files override to `simstudio`)"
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
                  children: " statefulset/sim-postgresql"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " --"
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
                  children: "  pg_dump"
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
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " -Fc"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " sim"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " >"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \"pre-upgrade-"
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
                  children: "date"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " +%F"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ")"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: ".dump\""
                })]
              })]
            })
          })
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "rehearse-against-real-data",
          children: "Rehearse against real data"
        }), _jsx(_components.p, {
          children: "Migration surprises are usually data-shaped rather than schema-shaped, so a staging run against a copy of production data catches far more than a run against an empty database."
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "apply",
          children: "Apply"
        }), _jsxs(Tabs, {
          items: ['Kubernetes (Helm)', 'Docker Compose'],
          children: [_jsxs(Tab, {
            value: "Kubernetes (Helm)",
            children: [_jsx(_Fragment, {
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
                      children: "helm"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " upgrade"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " sim"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " oci://ghcr.io/simstudioai/charts/sim"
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
                      children: "  --version"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#15803D",
                        "--shiki-dark": "var(--docs-green)"
                      },
                      children: " 1.11.8"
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
                      children: "  --namespace"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " simstudio"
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
                      children: "  --values"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " my-values.yaml"
                    })]
                  })]
                })
              })
            }), _jsxs(_components.p, {
              children: ["Preview changed chart values before applying. The following command requires the ", _jsx(_components.code, {
                children: "helm-diff"
              }), " plugin:"]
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
                  children: _jsxs(_components.span, {
                    className: "line",
                    children: [_jsx(_components.span, {
                      style: {
                        "--shiki-light": "#854D0E",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "helm"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " diff"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " upgrade"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " sim"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " oci://ghcr.io/simstudioai/charts/sim"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#0E7490",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: " --version"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#15803D",
                        "--shiki-dark": "var(--docs-green)"
                      },
                      children: " 1.11.8"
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
                      children: " --values"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " my-values.yaml"
                    })]
                  })
                })
              })
            }), _jsx(_components.p, {
              children: "Then watch the rollout:"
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
                        "--shiki-light": "#854D0E",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "kubectl"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " rollout"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " status"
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
                      children: " --timeout=10m"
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
            })]
          }), _jsxs(Tab, {
            value: "Docker Compose",
            children: [_jsx(_Fragment, {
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
                  }), "\n", _jsx(_components.span, {
                    className: "line",
                    children: _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#15803D",
                        "--shiki-dark": "var(--docs-green)"
                      },
                      children: "# The file that started your install. A stack running the Ollama overlay is a"
                    })
                  }), "\n", _jsx(_components.span, {
                    className: "line",
                    children: _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#15803D",
                        "--shiki-dark": "var(--docs-green)"
                      },
                      children: "# docker-compose.prod.yml install — see below."
                    })
                  }), "\n", _jsxs(_components.span, {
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
                      children: "# COMPOSE_FILE=docker-compose.local.yml"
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
                      children: " logs"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " migrations"
                    })]
                  })]
                })
              })
            }), _jsxs(_components.p, {
              children: [_jsx(_components.code, {
                children: "bunx sim-setup update"
              }), " obtains the new images, then brings the stack up with\n", _jsx(_components.code, {
                children: "docker compose up -d"
              }), ", keeping data volumes. What it runs depends on which Compose file the\ninstall uses:"]
            }), _jsxs(_components.table, {
              children: [_jsx(_components.thead, {
                children: _jsxs(_components.tr, {
                  children: [_jsx(_components.th, {
                    children: "Install"
                  }), _jsx(_components.th, {
                    children: "What it runs"
                  })]
                })
              }), _jsxs(_components.tbody, {
                children: [_jsxs(_components.tr, {
                  children: [_jsx(_components.td, {
                    children: _jsx(_components.code, {
                      children: "docker-compose.prod.yml"
                    })
                  }), _jsxs(_components.td, {
                    children: ["Refreshes its managed copy of the Compose file, writes ", _jsx(_components.code, {
                      children: "POSTGRES_PASSWORD"
                    }), " to ", _jsx(_components.code, {
                      children: ".env"
                    }), " if it is missing, then ", _jsx(_components.code, {
                      children: "docker compose pull"
                    }), " — the versions configured by ", _jsx(_components.code, {
                      children: "SIM_VERSION"
                    }), ", or ", _jsx(_components.code, {
                      children: "latest"
                    }), " when unset"]
                  })]
                }), _jsxs(_components.tr, {
                  children: [_jsx(_components.td, {
                    children: _jsx(_components.code, {
                      children: "docker-compose.local.yml"
                    })
                  }), _jsxs(_components.td, {
                    children: [_jsx(_components.code, {
                      children: "docker compose build --pull"
                    }), " — rebuilds from source against refreshed base images, no pull of published images"]
                  })]
                })]
              })]
            }), _jsxs(_components.p, {
              children: ["Inspect the result with ", _jsx(_components.code, {
                children: "bunx sim-setup logs"
              }), ", which targets whichever Compose file the install uses."]
            }), _jsxs(_components.p, {
              children: [_jsx(_components.code, {
                children: "docker-compose.prod.yml"
              }), " requires ", _jsx(_components.code, {
                children: "POSTGRES_PASSWORD"
              }), ". If you manage the file yourself and Compose stops with ", _jsx(_components.code, {
                children: "required variable POSTGRES_PASSWORD is missing a value"
              }), ", confirm which password initialized the existing database volume. If it was never set, the old default was ", _jsx(_components.code, {
                children: "postgres"
              }), "; restore that value first, then see ", _jsx(_components.a, {
                href: "/platform/self-hosting/security#postgres-on-compose",
                children: "Postgres on Compose"
              }), " to rotate it."]
            }), _jsxs(_components.p, {
              children: ["Before updating a pinned production install, replace ", _jsx(_components.code, {
                children: "SIM_VERSION"
              }), " in ", _jsx(_components.code, {
                children: ".env"
              }), " with the chosen release tag. The update command pulls that configured tag; it does not automatically advance a pin."]
            }), _jsxs(_components.p, {
              children: ["The CLI detects only those two files. A stack started with the ", _jsx(_components.code, {
                children: "docker-compose.ollama.yml"
              }), " overlay is detected as a ", _jsx(_components.code, {
                children: "docker-compose.prod.yml"
              }), " install, and ", _jsx(_components.code, {
                children: "update"
              }), " upgrades its Sim services through that file alone, keeping ", _jsx(_components.code, {
                children: "OLLAMA_URL"
              }), " from ", _jsx(_components.code, {
                children: ".env"
              }), ". It does not touch the Ollama container. To refresh the Ollama image as well, run the update with both files:"]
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
                      style: {
                        "--shiki-light": "#15803D",
                        "--shiki-dark": "var(--docs-green)"
                      },
                      children: "# The Ollama service is profile-scoped, so pass the profile you installed"
                    })
                  }), "\n", _jsx(_components.span, {
                    className: "line",
                    children: _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#15803D",
                        "--shiki-dark": "var(--docs-green)"
                      },
                      children: "# with or Compose silently skips it."
                    })
                  }), "\n", _jsxs(_components.span, {
                    className: "line",
                    children: [_jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: "PROFILE"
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
                      children: "gpu"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#15803D",
                        "--shiki-dark": "var(--docs-green)"
                      },
                      children: "  # or cpu"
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
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: " \""
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#0E7490",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: "$PROFILE"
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
                      children: " pull"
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
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: " \""
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#0E7490",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: "$PROFILE"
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
                    })]
                  })]
                })
              })
            }), _jsxs(_components.p, {
              children: ["Upgrading from the previous, standalone ", _jsx(_components.code, {
                children: "docker-compose.ollama.yml"
              }), "? Follow ", _jsx(_components.a, {
                href: "/platform/self-hosting/docker#migrating-from-the-previous-ollama-stack",
                children: "Migrating from the previous Ollama stack"
              }), " first, or Sim starts on an empty database."]
            }), _jsxs(Callout, {
              type: "warn",
              children: [_jsxs(_components.p, {
                children: [_jsx(_components.code, {
                  children: "sim-setup update"
                }), " refuses two install kinds outright rather than doing something surprising:"]
              }), _jsxs(_components.ul, {
                children: ["\n", _jsxs(_components.li, {
                  children: [_jsx(_components.strong, {
                    children: "Kubernetes"
                  }), " — it does not upgrade Helm releases. Use ", _jsx(_components.code, {
                    children: "helm upgrade"
                  }), " after reading the chart and release notes."]
                }), "\n", _jsxs(_components.li, {
                  children: [_jsx(_components.strong, {
                    children: "Source / dev"
                  }), " — the ", _jsx(_components.code, {
                    children: "dev"
                  }), " mode that manages only Postgres and Redis. Update the checkout with git, run ", _jsx(_components.code, {
                    children: "bun install"
                  }), ", and restart ", _jsx(_components.code, {
                    children: "bun run dev:full"
                  }), ". A source checkout running ", _jsx(_components.code, {
                    children: "docker-compose.local.yml"
                  }), " is a Compose install and does update, by rebuilding."]
                }), "\n"]
              }), _jsxs(_components.p, {
                children: ["On a standalone ", _jsx(_components.code, {
                  children: "docker-compose.prod.yml"
                }), " install it also refuses to overwrite its managed Compose file if you have edited it by hand, comparing the file against the hash it recorded in ", _jsx(_components.code, {
                  children: ".sim-setup.json"
                }), ": preserve or remove your customizations first."]
              })]
            }), _jsx(_components.p, {
              children: "Compose does not provide rolling updates. Plan a maintenance window while containers restart. Kubernetes supports rolling deployments, but database compatibility and in-flight execution behavior still need a rehearsal."
            })]
          })]
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "verify",
          children: "Verify"
        }), _jsxs(_components.p, {
          children: ["Run the ", _jsx(_components.a, {
            href: "/platform/self-hosting/verify",
            children: "verification checklist"
          }), ". At minimum: sign in, open a workflow, execute it, upload a file, and confirm the ", _jsx(_components.a, {
            href: "/platform/self-hosting/background-jobs",
            children: "background jobs"
          }), " are still firing."]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "rolling-back",
      children: "Rolling back"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Application-only rollback"
      }), " is possible when no migrations ran, or when you have verified the previous app is compatible with the migrated schema. Additive migrations alone do not prove compatibility:"]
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
              children: "helm"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " rollback"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " sim"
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
          })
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
        children: _jsxs(_components.code, {
          children: [_jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "# Production Compose — set SIM_VERSION in .env so the pin persists, replacing"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "# any existing line rather than appending a second one. Substitute the previous"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "# release tag from the releases page."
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
      children: ["A stack running the Ollama overlay rolls back the same way: it reads ", _jsx(_components.code, {
        children: "SIM_VERSION"
      }), " from ", _jsx(_components.code, {
        children: ".env"
      }), " like any production install. Pass both files and your profile so Compose manages the Ollama service in the same run:"]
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
              children: "PROFILE"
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
              children: "gpu"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "  # or cpu"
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
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$PROFILE"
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
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["The local stack builds the app from source and ignores ", _jsx(_components.code, {
        children: "SIM_VERSION"
      }), ", so roll it back by checking out the previous tag and rebuilding:"]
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
              children: " checkout"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \"<previous-release-tag>\""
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
              children: " docker-compose.local.yml"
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
              children: " --build"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Never roll back below v0.9.33 once account tokens are sealed: those releases cannot read them, and every connected account would have to be reconnected. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/security#account-token-sealing",
        children: "Account token sealing"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Rollback after an incompatible schema change"
      }), " requires restoring the pre-upgrade database backup. This loses writes made since the snapshot. Stop all writers before restoring:"]
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsx(_components.li, {
        children: "Stop traffic and all processes that can write to the database, including the app, realtime service, scheduled jobs, and any background workers."
      }), "\n", _jsx(_components.li, {
        children: "Restore the pre-upgrade database snapshot."
      }), "\n", _jsx(_components.li, {
        children: "Redeploy the previous image tag on the app, realtime, and migrations services, then resume the matching background workers and scheduler."
      }), "\n", _jsx(_components.li, {
        children: "Verify."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Run the verification checklist before reopening traffic. Preserve the original encryption secrets with the restored database."
    }), "\n", _jsx(_components.h2, {
      id: "when-a-migration-fails",
      children: "When a migration fails"
    }), "\n", _jsx(_components.p, {
      children: "The app pods will not become ready — this is by design."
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
              children: " --tail=200"
            })]
          })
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
        children: _jsxs(_components.code, {
          children: [_jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "# Or the file that started your install."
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
              children: " logs"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " migrations"
            })]
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Common causes:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Symptom"
          }), _jsx(_components.th, {
            children: "Cause"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "permission denied to create extension \"vector\""
            })
          }), _jsx(_components.td, {
            children: "The database user lacks superuser rights. Create the pgvector extension manually as an admin, then re-run."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Connection refused / timeout"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "DATABASE_URL"
            }), " wrong, or the database is not reachable from the pod. Check network policy and credentials."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "Timed out ... waiting for the migration advisory lock"
            })
          }), _jsx(_components.td, {
            children: "Another replica's migrator is wedged holding the lock. This replica waited 30 minutes and gave up. Find the runner that is actually stuck and read its logs."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: ["SQLSTATE ", _jsx(_components.code, {
              children: "55P03"
            }), " — lock timeout on a large table"]
          }), _jsxs(_components.td, {
            children: ["A long-running query is holding a lock the DDL needs. The migrator sets ", _jsx(_components.code, {
              children: "lock_timeout = 5s"
            }), " on DDL rather than queueing every other query on that table behind it. Drain traffic and retry during a quiet window."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Constraint violation"
          }), _jsx(_components.td, {
            children: "Pre-existing data conflicts with a new constraint. Capture the error, restore the pre-upgrade backup, and open an issue with the exact message."
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Do not manually edit the migrations table to skip a failed migration — the schema and Sim's expectations will diverge in ways that surface much later."
    }), "\n", _jsx(_components.h2, {
      id: "migration-reference",
      children: "Migration reference"
    }), "\n", _jsx(_components.p, {
      children: "Migrations are Drizzle SQL files plus registered script (data) migrations, applied by a dedicated image in one locked session. A failure in either stage fails the migration container."
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Kubernetes"
        }), " — an ", _jsx(_components.strong, {
          children: "init container on the app Deployment"
        }), ". Every app pod waits for migrations to complete before it starts, so a failed migration blocks the rollout instead of starting an app against a mismatched schema."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Docker Compose"
        }), " — a one-shot ", _jsx(_components.code, {
          children: "migrations"
        }), " service with ", _jsx(_components.code, {
          children: "restart: no"
        }), " that runs before the app."]
      }), "\n"]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["On Kubernetes only the app waits for migrations: realtime pods have no migrations init container. A realtime pod of the new release that starts before its migrations finish fails the editor writes that read a new table or column, such as deleting a block or a variable, until they do. Run the migration image yourself before ", _jsx(_components.code, {
          children: "helm upgrade"
        }), " (see ", _jsx(_components.a, {
          href: "#migration-environment",
          children: "Migration environment"
        }), "). On Docker Compose, ", _jsx(_components.code, {
          children: "realtime"
        }), " also waits for the ", _jsx(_components.code, {
          children: "migrations"
        }), " service to exit successfully."]
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Migrations are ", _jsx(_components.strong, {
        children: "forward-only"
      }), ". Take the backup described in the upgrade procedure before applying them; there are no down-migrations."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Upgrading from a release older than v0.9.33 with a rolling deploy leaves old pods running next to new ones for a while. Old pods cannot read sealed account tokens, so integrations can fail on them until the rollout finishes. The ", _jsx(_components.code, {
          children: "migrate"
        }), " backfill waits an hour after such an upgrade before it seals stored tokens, but tokens the new pods write are sealed straight away. To avoid that window, upgrade to v0.9.33 first, stop the old pods before starting the new ones, or set ", _jsx(_components.code, {
          children: "ENCRYPT_ACCOUNT_TOKENS=false"
        }), " for the upgrade and remove it once every pod runs the new release."]
      })
    }), "\n", _jsx(_components.p, {
      children: "Migrations apply in sequence, so skipping several releases at once generally works mechanically. It is riskier — those combinations get less testing, and you take several releases' worth of behavior changes in one step. Upgrade in smaller increments where you can."
    }), "\n", _jsx(_components.h3, {
      id: "how-concurrent-replicas-are-handled",
      children: "How concurrent replicas are handled"
    }), "\n", _jsxs(_components.p, {
      children: ["Every app replica runs the full migrator — there is no leader. They are serialized by a ", _jsx(_components.strong, {
        children: "Postgres session advisory lock"
      }), ", taken with a bounded try-lock loop rather than a blocking wait:"]
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsx(_components.li, {
        children: "One runner takes the lock and applies the pending files. The rest retry every 5 seconds."
      }), "\n", _jsx(_components.li, {
        children: "The applied files are journaled, so the runners that follow find nothing to do and exit."
      }), "\n", _jsxs(_components.li, {
        children: ["A runner that cannot get the lock within ", _jsx(_components.strong, {
          children: "30 minutes"
        }), " fails with a message naming the deadline."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "A stuck runner holds up later replicas until their 30-minute lock-acquisition deadline. Inspect the earliest migration container's logs to find the holder; a later timeout may come from a runner that was only waiting."
    }), "\n", _jsx(_components.h3, {
      id: "migration-environment",
      children: "Migration environment"
    }), "\n", _jsxs(_components.p, {
      children: ["These control the migrator and are set on the ", _jsx(_components.code, {
        children: "migrations"
      }), " container, not the app."]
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
              children: "MIGRATION_DATABASE_URL"
            })
          }), _jsxs(_components.td, {
            children: ["A ", _jsx(_components.strong, {
              children: "direct, non-pooled"
            }), " database connection URL (DSN). Falls back to ", _jsx(_components.code, {
              children: "DATABASE_URL"
            }), ". Setting it also arms the backend-pid check that aborts the run if the session — and with it the advisory lock — is silently recycled mid-migration; with only ", _jsx(_components.code, {
              children: "DATABASE_URL"
            }), " set, that check is skipped"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "ENCRYPTION_KEY"
            }), ", ", _jsx(_components.code, {
              children: "ENCRYPT_ACCOUNT_TOKENS"
            })]
          }), _jsxs(_components.td, {
            children: ["Let the migrator seal account tokens stored before ", _jsx(_components.a, {
              href: "/platform/self-hosting/security#account-token-sealing",
              children: "account token sealing"
            }), " was on. The Helm init container reads both from the app Secret, and the Compose ", _jsx(_components.code, {
              children: "migrations"
            }), " services pass the ", _jsx(_components.code, {
              children: ".env"
            }), " values. Without a usable key the step stays pending and does nothing"]
          })]
        })]
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Set ", _jsx(_components.code, {
          children: "MIGRATION_DATABASE_URL"
        }), " if anything sits between Sim and Postgres. Session advisory locks and session-level ", _jsx(_components.code, {
          children: "SET"
        }), "s do not survive PgBouncer transaction pooling — the lock silently does not hold, and consecutive statements can land on different backends. Point it at the database directly, bypassing the pooler."]
      })
    }), "\n", _jsx(_components.p, {
      children: "Supply the migration URL separately from the app URL:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Deployment"
          }), _jsxs(_components.th, {
            children: ["How to pass ", _jsx(_components.code, {
              children: "MIGRATION_DATABASE_URL"
            })]
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Helm"
          }), _jsxs(_components.td, {
            children: ["The init container reads the database Secret, plus only ", _jsx(_components.code, {
              children: "ENCRYPTION_KEY"
            }), " and ", _jsx(_components.code, {
              children: "ENCRYPT_ACCOUNT_TOKENS"
            }), " from the app Secret. Include the key in a Secret supplied through ", _jsx(_components.code, {
              children: "postgresql.auth.existingSecret"
            }), " or ", _jsx(_components.code, {
              children: "externalDatabase.existingSecret"
            }), "; ", _jsx(_components.code, {
              children: "app.env"
            }), " does not reach it. The chart-managed database Secret carries only the password, and there is no dedicated values key for the migration URL"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Compose"
          }), _jsxs(_components.td, {
            children: ["Add the variable to the ", _jsx(_components.code, {
              children: "migrations"
            }), " service's explicit ", _jsx(_components.code, {
              children: "environment:"
            }), " list. Setting it in ", _jsx(_components.code, {
              children: ".env"
            }), " alone does not pass it to that service"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Separate migration run"
          }), _jsx(_components.td, {
            children: "Run the migration image yourself with a direct DSN before upgrading"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Behavior that is fixed in the migrator and not configurable, but that explains what you see in the logs:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Behavior"
          }), _jsx(_components.th, {
            children: "Value"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Advisory-lock acquire deadline"
          }), _jsx(_components.td, {
            children: "30 minutes, retried every 5s"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "lock_timeout"
            }), " on the migration session"]
          }), _jsxs(_components.td, {
            children: ["5 seconds for ordinary DDL — a statement that waits longer fails with SQLSTATE ", _jsx(_components.code, {
              children: "55P03"
            }), ". An individual migration can set it to ", _jsx(_components.code, {
              children: "0"
            }), " for statements that must not be interrupted, such as ", _jsx(_components.code, {
              children: "CREATE INDEX CONCURRENTLY"
            }), ". ", _jsx(_components.code, {
              children: "statement_timeout"
            }), " is ", _jsx(_components.code, {
              children: "0"
            }), " on the same session by default, so a long migration is not cut off once it holds its locks — though a migration can narrow it for its own statements, as ", _jsx(_components.code, {
              children: "0076_damp_vector.sql"
            }), " does with a 180-second local setting"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "SQL migration retry budget"
          }), _jsxs(_components.td, {
            children: ["20 minutes, with exponential backoff and jitter, and only for a lock timeout (", _jsx(_components.code, {
              children: "55P03"
            }), "). Script (data) migrations run once — a failure there exits immediately. They also run with ", _jsx(_components.code, {
              children: "lock_timeout = 0"
            }), " and ", _jsx(_components.code, {
              children: "statement_timeout = 0"
            }), ", so one blocked on an app-held lock waits indefinitely: a stuck script migration looks like a hung migration container, not a ", _jsx(_components.code, {
              children: "55P03"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Connection attempts at startup"
          }), _jsxs(_components.td, {
            children: ["10, for transient failures — ", _jsx(_components.code, {
              children: "53300"
            }), " (", _jsx(_components.code, {
              children: "too_many_connections"
            }), "), ", _jsx(_components.code, {
              children: "53400"
            }), ", the ", _jsx(_components.code, {
              children: "08xxx"
            }), " connection-exception class, and socket-level errors such as ", _jsx(_components.code, {
              children: "ECONNREFUSED"
            }), ", ", _jsx(_components.code, {
              children: "ECONNRESET"
            }), ", ", _jsx(_components.code, {
              children: "ETIMEDOUT"
            }), ", ", _jsx(_components.code, {
              children: "EHOSTUNREACH"
            }), ", and ", _jsx(_components.code, {
              children: "ENOTFOUND"
            }), ". A database that is simply down is retried with backoff, not failed immediately"]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["The ", _jsx(_components.code, {
        children: "lock_timeout"
      }), " deliberately trades a table-wide stall for a failed migration: without it, DDL waiting on an ", _jsx(_components.code, {
        children: "AccessExclusiveLock"
      }), " queues every other query on that table behind it for the whole wait."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/verify",
          children: "Verify your install"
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
