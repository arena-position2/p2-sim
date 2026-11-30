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
      children: "Run Sim on your own infrastructure with Docker Compose or Kubernetes. Both run the same app, realtime service, database migrations, and background job endpoints."
    }), "\n", _jsx(_components.h2, {
      id: "choose-a-deployment",
      children: "Choose a deployment"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Deployment"
          }), _jsx(_components.th, {
            children: "Use it for"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/platform/self-hosting/docker",
              children: "Docker"
            })
          }), _jsx(_components.td, {
            children: "A single-node installation with published containers"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/platform/self-hosting/kubernetes",
              children: "Kubernetes"
            })
          }), _jsx(_components.td, {
            children: "A Helm installation on a cluster you operate"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "/platform/self-hosting/platforms",
              children: "Cloud platforms"
            })
          }), _jsx(_components.td, {
            children: "Provider-specific setup for Railway, a VPS, or managed Kubernetes"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Compose bundles PostgreSQL, Redis, and a scheduler. The Helm chart bundles PostgreSQL and Redis and enables scheduled jobs by default. Kubernetes also exposes replica, autoscaling, disruption-budget, secret-store, and network-policy settings; configure these for your cluster before relying on high availability. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/reference-architectures",
        children: "Reference architectures"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "quick-start",
      children: "Quick start"
    }), "\n", _jsx(_components.p, {
      children: "Install Bun, Node.js 20 or newer, Docker, and Docker Compose 2.24.0 or later, then run:"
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
            })]
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["The wizard creates a ", _jsx(_components.code, {
        children: "./sim"
      }), " directory with a production Compose file and generated ", _jsx(_components.code, {
        children: ".env"
      }), ", including ", _jsx(_components.code, {
        children: "POSTGRES_PASSWORD"
      }), ". It starts published container images. Open ", _jsx(_components.a, {
        href: "http://localhost:3000",
        children: "http://localhost:3000"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["See ", _jsx(_components.a, {
        href: "/platform/self-hosting/docker",
        children: "Docker"
      }), " for runtime prerequisites, manual setup, and production configuration. For a cluster, use ", _jsx(_components.a, {
        href: "/platform/self-hosting/kubernetes",
        children: "Kubernetes"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "requirements",
      children: "Requirements"
    }), "\n", _jsx(_components.p, {
      children: "Use these as starting resource examples, then size the deployment for concurrent executions, file processing, vector queries, and database growth. User counts alone do not predict capacity."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Resource"
          }), _jsx(_components.th, {
            children: "Evaluation example"
          }), _jsx(_components.th, {
            children: "Team example"
          }), _jsx(_components.th, {
            children: "Larger workload example"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "CPU"
          }), _jsx(_components.td, {
            children: "2 cores"
          }), _jsx(_components.td, {
            children: "4 cores"
          }), _jsx(_components.td, {
            children: "8+ cores"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "RAM"
          }), _jsx(_components.td, {
            children: "12 GiB"
          }), _jsx(_components.td, {
            children: "16 GiB"
          }), _jsx(_components.td, {
            children: "32+ GiB"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Storage"
          }), _jsx(_components.td, {
            children: "20 GiB SSD"
          }), _jsx(_components.td, {
            children: "50 GiB SSD"
          }), _jsx(_components.td, {
            children: "100+ GiB SSD"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["These are sizing suggestions, not enforced minimums or capacity guarantees. The Helm chart requests 4 GiB and limits the app to 8 GiB by default. Production Compose sets an 8G app memory limit with no reservation. Memory-intensive executions and parsing can require more; see ", _jsx(_components.a, {
        href: "/platform/self-hosting/scaling",
        children: "Scaling"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "before-production-use",
      children: "Before production use"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Set your public origin and route ", _jsx(_components.code, {
          children: "/socket.io"
        }), " to the realtime service. Configure TLS before remote sign-in."]
      }), "\n", _jsxs(_components.li, {
        children: ["Retain and back up ", _jsx(_components.code, {
          children: "ENCRYPTION_KEY"
        }), " and ", _jsx(_components.code, {
          children: "API_ENCRYPTION_KEY"
        }), " with the database. Generate keys only for a new installation."]
      }), "\n", _jsxs(_components.li, {
        children: ["Configure durable ", _jsx(_components.a, {
          href: "/platform/self-hosting/object-storage",
          children: "object storage"
        }), " or a persistent local-storage layout. The production Compose file does not mount the app's upload directory."]
      }), "\n", _jsxs(_components.li, {
        children: ["Configure ", _jsx(_components.a, {
          href: "/platform/self-hosting/email",
          children: "email"
        }), " for invitations, verification, and password resets."]
      }), "\n", _jsxs(_components.li, {
        children: ["Verify ", _jsx(_components.a, {
          href: "/platform/self-hosting/background-jobs",
          children: "background jobs"
        }), ", including the scheduler's ", _jsx(_components.code, {
          children: "CRON_SECRET"
        }), "."]
      }), "\n"]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "Recreating an app container with unmounted local uploads loses those files. Losing an encryption key makes the data encrypted with it unreadable. A database backup does not replace file storage or key backups."
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Run ", _jsx(_components.a, {
        href: "/platform/self-hosting/verify",
        children: "Verify your install"
      }), " before opening the deployment to your team and after upgrades or restores."]
    }), "\n", _jsx(_components.h2, {
      id: "external-dependencies",
      children: "External dependencies"
    }), "\n", _jsx(_components.p, {
      children: "The editor and execution engine run within your deployment. Configure these dependencies for the features you use:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Feature"
          }), _jsx(_components.th, {
            children: "Dependency"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Knowledge bases"
          }), _jsxs(_components.td, {
            children: ["An OpenAI, Azure OpenAI, OpenRouter, or Gemini embedding key, or your own Ollama server. ", _jsx(_components.code, {
              children: "KB_EMBEDDING_MODEL"
            }), " selects the model (", _jsx(_components.code, {
              children: "text-embedding-3-small"
            }), " by default); ", _jsx(_components.code, {
              children: "EMBEDDING_OUTPUT_DIMS"
            }), " selects the stored vector width. Use ", _jsx(_components.code, {
              children: "ollama/<model>"
            }), " and ", _jsx(_components.code, {
              children: "OLLAMA_URL"
            }), " for local embeddings."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Agent blocks"
          }), _jsx(_components.td, {
            children: "A model provider key or a self-hosted compatible endpoint such as Ollama, vLLM, LM Studio, or LiteLLM."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Chat"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "COPILOT_API_KEY"
            }), " for the default Sim service. Set ", _jsx(_components.code, {
              children: "NEXT_PUBLIC_CHAT_DISABLED=true"
            }), " to hide Chat when it is not configured."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "OAuth integrations"
          }), _jsx(_components.td, {
            children: "Your provider app and credentials for each OAuth service you use. API-key integrations take keys in their blocks."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Remote Function or Pi execution"
          }), _jsx(_components.td, {
            children: "An E2B or Daytona provider key and the appropriate immutable image. Function and Pi use separate images."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Plain JavaScript without ", _jsx(_components.code, {
        children: "import"
      }), " or ", _jsx(_components.code, {
        children: "require"
      }), " runs in isolated-vm within Node child workers in the app container. Python, Shell, imported JavaScript, custom Function Sandboxes, and file-path or sandbox execution require remote sandbox configuration. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/sandboxes",
        children: "Sandboxes"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "enterprise-features",
      children: "Enterprise features"
    }), "\n", _jsx(_components.p, {
      children: "In a standard billing-disabled self-hosted deployment, enterprise features are enabled through configuration:"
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
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "NEXT_PUBLIC_ENTERPRISE_ENABLED"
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
    }), "\n", _jsx(_components.p, {
      children: "Organizations, SSO, permission groups, audit logs, whitelabeling, session policies, retention, and data drains also need their feature-specific configuration. Most read settings from the organization that owns a workspace. Enabling the suite can enable retention processing; review the configured policy before turning it on."
    }), "\n", _jsxs(_components.p, {
      children: ["See ", _jsx(_components.a, {
        href: "/platform/enterprise/self-hosted",
        children: "Self-hosted enterprise features"
      }), " for organization setup, per-feature flags, and billing-enabled differences."]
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
          href: "/platform/self-hosting/authentication",
          children: "Authentication"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/integrations-oauth",
          children: "Integrations and OAuth"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/security",
          children: "Security"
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
