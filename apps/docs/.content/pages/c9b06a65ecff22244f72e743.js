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
      children: "Configure variables in the env files or secret strategy for your deployment. Restart source processes or recreate containers/pods after changes; a running process does not reread credentials."
    }), "\n", _jsxs(_components.p, {
      children: ["Production Compose derives ", _jsx(_components.code, {
        children: "DATABASE_URL"
      }), " and ", _jsx(_components.code, {
        children: "BETTER_AUTH_URL"
      }), " on its service definitions, overriding values in ", _jsx(_components.code, {
        children: ".env"
      }), ". Use ", _jsx(_components.code, {
        children: "POSTGRES_*"
      }), " and ", _jsx(_components.code, {
        children: "NEXT_PUBLIC_APP_URL"
      }), " there. Helm constructs the database URL from its database values. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/docker",
        children: "Docker"
      }), " and ", _jsx(_components.a, {
        href: "/platform/self-hosting/kubernetes#secret-stores",
        children: "Kubernetes secret strategies"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "required",
      children: "Required"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Description"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "DATABASE_URL"
            })
          }), _jsx(_components.td, {
            children: "PostgreSQL connection string"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "BETTER_AUTH_SECRET"
            })
          }), _jsxs(_components.td, {
            children: ["Auth secret, at least 32 characters: ", _jsx(_components.code, {
              children: "openssl rand -hex 32"
            }), ". ", _jsx(_components.strong, {
              children: "Must be identical on the app and realtime services"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "BETTER_AUTH_URL"
            })
          }), _jsxs(_components.td, {
            children: ["Your app URL — must be the real public origin, not ", _jsx(_components.code, {
              children: "localhost"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "ENCRYPTION_KEY"
            })
          }), _jsxs(_components.td, {
            children: ["Encryption key, exactly 64 hex characters (32 bytes): ", _jsx(_components.code, {
              children: "openssl rand -hex 32"
            }), ". A key in any other format leaves ", _jsx(_components.a, {
              href: "/platform/self-hosting/security#account-token-sealing",
              children: "account token sealing"
            }), " off"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "INTERNAL_API_SECRET"
            })
          }), _jsxs(_components.td, {
            children: ["Internal API secret, at least 32 characters: ", _jsx(_components.code, {
              children: "openssl rand -hex 32"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "NEXT_PUBLIC_APP_URL"
            })
          }), _jsx(_components.td, {
            children: "Public app URL"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "REDIS_URL"
            })
          }), _jsxs(_components.td, {
            children: ["Redis connection string (", _jsx(_components.code, {
              children: "redis://"
            }), " or ", _jsx(_components.code, {
              children: "rediss://"
            }), "), shared by the app and realtime services. The app refuses to start without it; there is no PostgreSQL or in-memory fallback. See ", _jsx(_components.a, {
              href: "/platform/self-hosting/redis",
              children: "Redis"
            })]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "openssl rand -hex 32"
      }), " prints 64 hex characters. Encryption keys require that format. The app skips its env schema validation; individual consumers can reject invalid values when first used. Realtime validates ", _jsx(_components.code, {
        children: "BETTER_AUTH_SECRET"
      }), " and ", _jsx(_components.code, {
        children: "INTERNAL_API_SECRET"
      }), " at boot and rejects values shorter than 32 characters."]
    }), "\n", _jsx(Callout, {
      type: "error",
      children: _jsxs(_components.p, {
        children: ["Retain ", _jsx(_components.code, {
          children: "ENCRYPTION_KEY"
        }), " and ", _jsx(_components.code, {
          children: "API_ENCRYPTION_KEY"
        }), " across upgrades and restores. There is no supported in-place key rotation procedure; losing a key makes values encrypted with it unreadable — workspace and personal environment variables, stored provider API keys, MCP OAuth credentials, connected-account OAuth tokens, and deployment/chat secrets in the first case, user-generated Sim API keys in the second. Back them up separately from the database."]
      })
    }), "\n", _jsx(_components.h2, {
      id: "strongly-recommended",
      children: "Feature prerequisites and coordination"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Description"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "API_ENCRYPTION_KEY"
            })
          }), _jsxs(_components.td, {
            children: ["Encrypts stored Sim API-key material; use exactly 64 hex characters (", _jsx(_components.code, {
              children: "openssl rand -hex 32"
            }), "). When unset, legacy API keys can be stored in plain text; the key getter logs a warning when called"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "CRON_SECRET"
            })
          }), _jsxs(_components.td, {
            children: ["Bearer token for the background job endpoints: ", _jsx(_components.code, {
              children: "openssl rand -hex 32"
            }), ". ", _jsx(_components.strong, {
              children: "Required whenever background jobs are enabled"
            }), " — the Helm chart's default, and the chart will not render without it, unless it comes from ", _jsx(_components.code, {
              children: "app.secrets.existingSecret"
            }), " or External Secrets. See ", _jsx(_components.a, {
              href: "/platform/self-hosting/background-jobs",
              children: "Background jobs"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "REDIS_TLS_SERVERNAME"
            })
          }), _jsxs(_components.td, {
            children: ["TLS SNI override. Required when ", _jsx(_components.code, {
              children: "REDIS_URL"
            }), " uses ", _jsx(_components.code, {
              children: "rediss://"
            }), " with a bare IP, or the app refuses to start"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "NEXT_PUBLIC_SOCKET_URL"
            })
          }), _jsx(_components.td, {
            children: "Public WebSocket URL. Proxied deployments default to the page origin; a localhost page uses port 3002. Set it for a separate realtime host."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "TRUSTED_ORIGINS"
            })
          }), _jsxs(_components.td, {
            children: ["Comma-separated additional origins to trust for auth (apex + ", _jsx(_components.code, {
              children: "www"
            }), ", alias domains)"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "AUTH_TRUSTED_PROXIES"
            })
          }), _jsxs(_components.td, {
            children: ["Comma-separated reverse-proxy IPs/CIDRs so the client IP cannot be forged through ", _jsx(_components.code, {
              children: "X-Forwarded-For"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "INTERNAL_API_BASE_URL"
            })
          }), _jsxs(_components.td, {
            children: ["Internal URL for server-side self-calls, e.g. ", _jsx(_components.code, {
              children: "http://sim-app.simstudio.svc.cluster.local:3000"
            }), ". Defaults to the public base URL. The Trigger.dev worker ignores it and uses the public app URL."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SIM_MCP_URL"
            })
          }), _jsxs(_components.td, {
            children: ["Public URL of the ", _jsx(_components.a, {
              href: "/mcp/overview",
              children: "Sim MCP server"
            }), " when you serve it on its own host, e.g. ", _jsx(_components.code, {
              children: "https://mcp.example.com/mcp"
            }), ". Point that host at the app; Sim serves only the MCP endpoint and its OAuth metadata there, and stops serving ", _jsx(_components.code, {
              children: "/api/mcp"
            }), " on the app host so clients use one URL. Optional — defaults to ", _jsx(_components.code, {
              children: "<NEXT_PUBLIC_APP_URL>/api/mcp"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "ENCRYPT_ACCOUNT_TOKENS"
            })
          }), _jsxs(_components.td, {
            children: ["Set to ", _jsx(_components.code, {
              children: "false"
            }), " to stop sealing connected-account OAuth tokens on write and during ", _jsx(_components.code, {
              children: "migrate"
            }), ". Sealing is on by default with a 64-hex ", _jsx(_components.code, {
              children: "ENCRYPTION_KEY"
            }), "; see ", _jsx(_components.a, {
              href: "/platform/self-hosting/security#account-token-sealing",
              children: "Account token sealing"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "DATABASE_REPLICA_URL"
            })
          }), _jsx(_components.td, {
            children: "Read-replica connection string for log listing, audit logs, and dashboard aggregations. Falls back to the primary when unset"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "ai-providers",
      children: "AI providers"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Provider"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "OPENAI_API_KEY"
            })
          }), _jsx(_components.td, {
            children: "OpenAI — also the default knowledge base embedding provider"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "ANTHROPIC_API_KEY_1"
            })
          }), _jsx(_components.td, {
            children: "Anthropic Claude"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "GEMINI_API_KEY"
            }), " / ", _jsx(_components.code, {
              children: "GEMINI_API_KEY_1"
            })]
          }), _jsx(_components.td, {
            children: "Google Gemini"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "MISTRAL_API_KEY"
            })
          }), _jsx(_components.td, {
            children: "Mistral"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "XAI_API_KEY_1"
            })
          }), _jsx(_components.td, {
            children: "xAI"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "KIMI_API_KEY_1"
            })
          }), _jsx(_components.td, {
            children: "Moonshot Kimi"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "TYPESAFE_API_KEY_1"
            }), " / ", _jsx(_components.code, {
              children: "_2"
            }), " / ", _jsx(_components.code, {
              children: "_3"
            })]
          }), _jsx(_components.td, {
            children: "TypeSafe Jev hosted key rotation"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "ZAI_API_KEY_1"
            })
          }), _jsx(_components.td, {
            children: "Z.ai"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "TOGETHER_API_KEY"
            })
          }), _jsx(_components.td, {
            children: "Together AI"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "FIREWORKS_API_KEY"
            })
          }), _jsx(_components.td, {
            children: "Fireworks AI"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "BASETEN_API_KEY"
            })
          }), _jsx(_components.td, {
            children: "Baseten"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "COHERE_API_KEY"
            })
          }), _jsx(_components.td, {
            children: "Cohere — required for the Knowledge block reranker"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "OLLAMA_URL"
            })
          }), _jsxs(_components.td, {
            children: ["Ollama (default: ", _jsx(_components.code, {
              children: "http://localhost:11434"
            }), ")"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "VERTEX_PROJECT"
            }), " / ", _jsx(_components.code, {
              children: "VERTEX_LOCATION"
            })]
          }), _jsxs(_components.td, {
            children: ["Google Vertex AI — GCP project ID and region (region defaults to ", _jsx(_components.code, {
              children: "us-central1"
            }), ")"]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Knowledge bases use an embedding model independent of the chat model. See ", _jsx(_components.a, {
        href: "#knowledge-bases",
        children: "Knowledge bases"
      }), " for supported providers, local Ollama, and vector widths."]
    }), "\n", _jsxs(_components.p, {
      children: ["For provider-key rotation, configure ", _jsx(_components.code, {
        children: "_1"
      }), ", ", _jsx(_components.code, {
        children: "_2"
      }), ", and ", _jsx(_components.code, {
        children: "_3"
      }), " keys, such as ", _jsx(_components.code, {
        children: "OPENAI_API_KEY_1"
      }), " and ", _jsx(_components.code, {
        children: "OPENAI_API_KEY_2"
      }), ". OpenAI, Anthropic, Gemini, xAI, Kimi, Z.ai, Cohere, and Fireworks support numbered keys."]
    }), "\n", _jsxs(_components.p, {
      children: ["For Ollama on the Docker host, use ", _jsx(_components.code, {
        children: "OLLAMA_URL=http://host.docker.internal:11434"
      }), " and ensure its server is reachable from the container."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: [_jsx(_components.strong, {
          children: "Agent tool-call depth."
        }), " An Agent block keeps calling tools until the model answers, with no round-trip limit by default. With billing disabled there is also no execution timeout unless ", _jsx(_components.code, {
          children: "EXECUTION_TIMEOUT_FREE"
        }), " (sync) or ", _jsx(_components.code, {
          children: "EXECUTION_TIMEOUT_ASYNC_FREE"
        }), " (async) is set, so a looping agent keeps making paid model calls. Set ", _jsx(_components.code, {
          children: "MAX_TOOL_ITERATIONS"
        }), " (for example ", _jsx(_components.code, {
          children: "MAX_TOOL_ITERATIONS=50"
        }), ") to cap the model round trips per block, or set those timeouts to bound the whole run."]
      })
    }), "\n", _jsx(_components.h3, {
      id: "catalog-visibility",
      children: "Catalog visibility"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Description"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "BLACKLISTED_PROVIDERS"
            })
          }), _jsxs(_components.td, {
            children: ["Comma-separated provider IDs to hide from the model pickers, e.g. ", _jsx(_components.code, {
              children: "openai,anthropic"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "BLACKLISTED_MODELS"
            })
          }), _jsxs(_components.td, {
            children: ["Comma-separated model names or prefixes to hide, e.g. ", _jsx(_components.code, {
              children: "gpt-4,claude-*"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "PREVIEW_BLOCKS"
            })
          }), _jsxs(_components.td, {
            children: ["Comma-separated preview block types to reveal, e.g. ", _jsx(_components.code, {
              children: "gmail_v2"
            }), ". Empty or unset hides every preview block"]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "aws-bedrock",
      children: "AWS Bedrock"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Description"
          })]
        })
      }), _jsx(_components.tbody, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "NEXT_PUBLIC_BEDROCK_DEFAULT_CREDENTIALS"
            })
          }), _jsxs(_components.td, {
            children: ["Set ", _jsx(_components.code, {
              children: "true"
            }), " when using the AWS default credential chain (IAM roles, ECS task roles, IRSA). Hides credential fields in the Agent block UI"]
          })]
        })
      })]
    }), "\n", _jsx(_components.h3, {
      id: "azure-openai",
      children: "Azure OpenAI"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Description"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "AZURE_OPENAI_API_KEY"
            })
          }), _jsx(_components.td, {
            children: "Azure OpenAI API key"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "AZURE_OPENAI_ENDPOINT"
            })
          }), _jsx(_components.td, {
            children: "Azure OpenAI endpoint URL"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "AZURE_OPENAI_API_VERSION"
            })
          }), _jsxs(_components.td, {
            children: ["API version supported by your Azure model/deployment; check the ", _jsx(_components.a, {
              href: "https://learn.microsoft.com/en-us/azure/ai-foundry/openai/api-version-lifecycle",
              children: "API lifecycle"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "KB_OPENAI_MODEL_NAME"
            })
          }), _jsx(_components.td, {
            children: "Azure deployment name serving the knowledge base embedding model. Optional — defaults to the model id, which is only correct when the deployment is named after the model"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "azure-anthropic",
      children: "Azure Anthropic"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Description"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "AZURE_ANTHROPIC_ENDPOINT"
            })
          }), _jsx(_components.td, {
            children: "Azure Anthropic service endpoint URL"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "AZURE_ANTHROPIC_API_KEY"
            })
          }), _jsx(_components.td, {
            children: "Azure Anthropic API key"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "AZURE_ANTHROPIC_API_VERSION"
            })
          }), _jsxs(_components.td, {
            children: ["API version (e.g., ", _jsx(_components.code, {
              children: "2023-06-01"
            }), ")"]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "document-ocr",
      children: "Document OCR"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Description"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "OCR_PROVIDER"
            })
          }), _jsxs(_components.td, {
            children: ["PDF OCR backend: ", _jsx(_components.code, {
              children: "local"
            }), ", ", _jsx(_components.code, {
              children: "mistral"
            }), ", or ", _jsx(_components.code, {
              children: "azure-mistral"
            }), ". Leave it unset and Sim picks the first provider whose credentials are present, falling back to the local parser"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "OCR_AZURE_ENDPOINT"
            })
          }), _jsx(_components.td, {
            children: "Azure Mistral OCR endpoint URL"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "OCR_AZURE_API_KEY"
            })
          }), _jsx(_components.td, {
            children: "Azure Mistral OCR API key"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "OCR_AZURE_MODEL_NAME"
            })
          }), _jsx(_components.td, {
            children: "Azure Mistral OCR model name"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "self-hosted-openai-compatible-endpoints",
      children: "Self-hosted OpenAI-compatible endpoints"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Description"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "VLLM_BASE_URL"
            })
          }), _jsxs(_components.td, {
            children: ["OpenAI-compatible vLLM or LM Studio URL. Both the server root (", _jsx(_components.code, {
              children: "http://localhost:8000"
            }), ") and versioned API URL (", _jsx(_components.code, {
              children: "http://localhost:8000/v1"
            }), ") are accepted"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "VLLM_API_KEY"
            })
          }), _jsx(_components.td, {
            children: "Optional bearer token for the vLLM or LM Studio endpoint"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "LITELLM_BASE_URL"
            })
          }), _jsx(_components.td, {
            children: "LiteLLM proxy base URL"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "LITELLM_API_KEY"
            })
          }), _jsx(_components.td, {
            children: "Optional bearer token for LiteLLM"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "knowledge-bases",
      children: "Knowledge bases"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Description"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "KB_IMAGE_EXTRACTION_MODEL"
            })
          }), _jsxs(_components.td, {
            children: ["Gemini model that reads Confluence image attachments into searchable text. Defaults to ", _jsx(_components.code, {
              children: "gemini-3.8-flash"
            }), "; a value that is not a Gemini 3 or later model in the catalog falls back to the default. Needs ", _jsx(_components.code, {
              children: "GEMINI_API_KEY"
            }), " (or a workspace Gemini key); without one, image attachments are left out of syncs"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "KB_IMAGE_EXTRACTIONS_PER_SYNC"
            })
          }), _jsxs(_components.td, {
            children: ["New or changed images one connector sync run sends for reading, at least ", _jsx(_components.code, {
              children: "1"
            }), ". Defaults to ", _jsx(_components.code, {
              children: "500"
            }), "; the rest wait for the next sync, which reports as partial. With member accounts, each continuation run can read up to this many"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "KB_CONFIG_VISION_REQUESTS_PER_MINUTE"
            })
          }), _jsxs(_components.td, {
            children: ["Image reads per minute per Gemini key, shared by every sync on the deployment. Defaults to ", _jsx(_components.code, {
              children: "300"
            }), "; lower it to match a key with a smaller Gemini quota"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "KB_EMBEDDING_MODEL"
            })
          }), _jsxs(_components.td, {
            children: ["Embedding model for new knowledge bases. Defaults to ", _jsx(_components.code, {
              children: "text-embedding-3-small"
            }), "; use ", _jsx(_components.code, {
              children: "ollama/<model>"
            }), " for a model on your own Ollama. An unrecognised hosted model id falls back to the default, but an ", _jsx(_components.code, {
              children: "ollama/"
            }), " id is taken at face value — if that model is not on the server, knowledge-base creation fails rather than falling back"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "EMBEDDING_OUTPUT_DIMS"
            })
          }), _jsxs(_components.td, {
            children: ["Stored vector width: ", _jsx(_components.code, {
              children: "384"
            }), ", ", _jsx(_components.code, {
              children: "768"
            }), ", ", _jsx(_components.code, {
              children: "1024"
            }), ", ", _jsx(_components.code, {
              children: "1536"
            }), ", or ", _jsx(_components.code, {
              children: "3072"
            }), ". Hosted models default to ", _jsx(_components.code, {
              children: "1536"
            }), " when supported, otherwise their largest storable width. Invalid hosted widths fall back with a warning; Ollama can infer its actual width when unset"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "OPENROUTER_API_KEY"
            })
          }), _jsxs(_components.td, {
            children: ["Fallback route for the OpenAI embedding models — used when it is set and ", _jsx(_components.code, {
              children: "OPENAI_API_KEY"
            }), " is not the chosen path"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "COHERE_API_KEY"
            })
          }), _jsx(_components.td, {
            children: "Enables the Knowledge block reranker"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "KB_EMBEDDING_MODEL"
      }), " and ", _jsx(_components.code, {
        children: "EMBEDDING_OUTPUT_DIMS"
      }), " apply to new knowledge bases. Existing bases retain their recorded model and width, and bases with different settings cannot be searched together."]
    }), "\n", _jsxs(_components.p, {
      children: ["For hosted models, Sim checks catalog-supported widths and falls back to the model's default on invalid configuration. For Ollama, leave ", _jsx(_components.code, {
        children: "EMBEDDING_OUTPUT_DIMS"
      }), " unset to infer the model's width; creation fails if Sim cannot establish a supported width. If you set it explicitly, a mismatch can fail document processing. Example pairings:"]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: _jsx(_components.code, {
              children: "EMBEDDING_OUTPUT_DIMS"
            })
          }), _jsx(_components.th, {
            children: "Works with"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "384"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "ollama/all-minilm"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "768"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "ollama/nomic-embed-text"
            }), ", ", _jsx(_components.code, {
              children: "ollama/embeddinggemma"
            }), ", ", _jsx(_components.code, {
              children: "text-embedding-3-small"
            }), ", ", _jsx(_components.code, {
              children: "gemini-embedding-001"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "1024"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "ollama/mxbai-embed-large"
            }), ", ", _jsx(_components.code, {
              children: "ollama/bge-m3"
            }), ", ", _jsx(_components.code, {
              children: "text-embedding-3-small"
            }), ", ", _jsx(_components.code, {
              children: "text-embedding-3-large"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "1536"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "text-embedding-3-small"
            }), ", ", _jsx(_components.code, {
              children: "text-embedding-3-large"
            }), ", ", _jsx(_components.code, {
              children: "gemini-embedding-001"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "3072"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "text-embedding-3-large"
            }), ", ", _jsx(_components.code, {
              children: "gemini-embedding-001"
            })]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["For Compose or a source checkout, run ", _jsx(_components.code, {
        children: "bunx sim-setup add knowledge-embeddings"
      }), " to choose OpenAI, Azure OpenAI, OpenRouter, Gemini, or Ollama and write its configuration. The three OpenAI-family transports share model/width choices. ", _jsx(_components.code, {
        children: "bunx sim-setup config"
      }), " reports the family selected by ", _jsx(_components.code, {
        children: "KB_EMBEDDING_MODEL"
      }), ". For Helm, set the variables through chart values or your secret strategy. Run Ollama yourself; the setup command configures a connection, not an Ollama installation."]
    }), "\n", _jsxs(_components.p, {
      children: ["The Embeddings block reads the same ", _jsx(_components.code, {
        children: "OLLAMA_URL"
      }), ". It lists the models on that server that report an\nembedding capability, with the width each one emits where Ollama reports it, so a workflow can embed\nlocally without an API key. Ollama only began reporting capabilities in 0.5 — against an older\nserver nothing can be filtered, so the list includes chat models and labels none of them with a\nwidth. Check what you pick there, or upgrade Ollama."]
    }), "\n", _jsx(_components.h2, {
      id: "login-providers",
      children: "Login providers"
    }), "\n", _jsxs(_components.p, {
      children: ["Google, GitHub, and Microsoft sign-in, their callback URLs, and the ", _jsx(_components.code, {
        children: "DISABLE_*_AUTH"
      }), " switches are documented in ", _jsx(_components.a, {
        href: "/platform/self-hosting/authentication#social-login",
        children: "Authentication"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "integration-credentials",
      children: "Integration credentials"
    }), "\n", _jsxs(_components.p, {
      children: ["OAuth integrations require a provider application and its credentials on a self-hosted deployment. API-key integrations use the saved credentials users add under ", _jsx(_components.strong, {
        children: "Integrations"
      }), ", and need no deployment configuration. The full table, redirect-URI format, and setup steps are in ", _jsx(_components.a, {
        href: "/platform/self-hosting/integrations-oauth",
        children: "Integrations and OAuth"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "workload-identity",
      children: "Keyless cloud credentials"
    }), "\n", _jsx(_components.p, {
      children: "Saved AWS, Databricks, Snowflake, Microsoft app, and Google Cloud credentials can trust Sim through OpenID Connect instead of storing keys. Leave these unset to offer only key- and secret-based credentials."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Description"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "WORKLOAD_IDENTITY_SIGNING_KEY"
            })
          }), _jsxs(_components.td, {
            children: ["PKCS#8 PEM RSA private key that signs Sim's workload-identity tokens: ", _jsx(_components.code, {
              children: "openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "WORKLOAD_IDENTITY_ISSUER"
            })
          }), _jsxs(_components.td, {
            children: ["Issuer URL clouds trust. Defaults to ", _jsx(_components.code, {
              children: "<NEXT_PUBLIC_APP_URL>/oidc/workload"
            }), "; must be ", _jsx(_components.code, {
              children: "https"
            }), " on the default port, with no query or fragment, and reachable from the public internet, or keyless stays off. A pinned issuer may use another host that reaches Sim; its path should end in ", _jsx(_components.code, {
              children: "/oidc/workload"
            }), ", where Sim serves discovery and keys, and any other path works only if a proxy routes it there (Sim logs a warning). Never change it once trust policies reference it."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "WORKLOAD_IDENTITY_PREVIOUS_KEY"
            })
          }), _jsx(_components.td, {
            children: "A second published key (private or public PEM) that never signs: the incoming key before a rotation, or the retiring key after it"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["See ", _jsx(_components.a, {
        href: "/integrations/aws-credentials#self-hosted-deployments",
        children: "AWS credentials"
      }), " for setup and the rotation steps."]
    }), "\n", _jsx(_components.h2, {
      id: "access-control",
      children: "Access control"
    }), "\n", _jsxs(_components.p, {
      children: ["Who may sign up and sign in — the allowlists, blocklists, ", _jsx(_components.code, {
        children: "REGISTRATION_MODE"
      }), ", ", _jsx(_components.code, {
        children: "DISABLE_INVITATIONS"
      }), ", ", _jsx(_components.code, {
        children: "DISABLE_PUBLIC_API"
      }), ", and ", _jsx(_components.code, {
        children: "DISABLE_AUTH"
      }), " — is documented in ", _jsx(_components.a, {
        href: "/platform/self-hosting/authentication",
        children: "Authentication"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "code-execution",
      children: "Code execution"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Description"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SANDBOX_PROVIDER"
            })
          }), _jsxs(_components.td, {
            children: ["Remote sandbox provider: ", _jsx(_components.code, {
              children: "e2b"
            }), " (default) or ", _jsx(_components.code, {
              children: "daytona"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "E2B_ENABLED"
            }), " / ", _jsx(_components.code, {
              children: "E2B_API_KEY"
            })]
          }), _jsx(_components.td, {
            children: "Enable E2B remote execution"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "DAYTONA_API_KEY"
            })
          }), _jsxs(_components.td, {
            children: ["Daytona API key (used when ", _jsx(_components.code, {
              children: "SANDBOX_PROVIDER=daytona"
            }), ")"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "E2B_FUNCTION_TEMPLATE_ID"
            })
          }), _jsxs(_components.td, {
            children: ["Immutable ", _jsx(_components.code, {
              children: "<template>:<build-id>"
            }), " ref for the Function base image. Required for E2B; a mutable tag is refused"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "E2B_FUNCTION_TEMPLATE_GENERATION"
            })
          }), _jsx(_components.td, {
            children: "Monotonic release generation printed by the same build. Required for E2B"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "DAYTONA_FUNCTION_SNAPSHOT_ID"
            })
          }), _jsxs(_components.td, {
            children: ["Immutable snapshot ", _jsx(_components.strong, {
              children: "ID"
            }), " (not a name) for the Function base image. Required for Daytona"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "E2B_PI_TEMPLATE_ID"
            }), " / ", _jsx(_components.code, {
              children: "DAYTONA_PI_SNAPSHOT_ID"
            })]
          }), _jsx(_components.td, {
            children: "The image Pi runs on. Separate from the Function base — configuring the provider and Function image alone leaves Pi failing closed"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SANDBOXES_ENABLED"
            })
          }), _jsxs(_components.td, {
            children: ["Enable custom sandbox entitlement through deployment configuration where supported; see the ", _jsx(_components.a, {
              href: "/platform/enterprise/self-hosted",
              children: "enterprise guide"
            }), " for billing-mode requirements. Not sufficient on its own — a provider key ", _jsx(_components.strong, {
              children: "and"
            }), " an immutable Function base must also be configured. The Function block's Sandbox selector appears once the server confirms both"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "IVM_MAX_EXECUTIONS_PER_WORKER"
            })
          }), _jsx(_components.td, {
            children: "Executions before an isolated-vm worker is recycled"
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
    }), "\n", _jsxs(_components.p, {
      children: ["Plain JavaScript without imports runs in isolated-vm within Node child workers in the app container. Python, Shell, imported JavaScript, sandbox/file-path execution, and Pi require the corresponding remote provider and image configuration. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/sandboxes",
        children: "Sandboxes"
      }), " for the base-image build and ", _jsx(_components.a, {
        href: "/platform/self-hosting/security",
        children: "Security"
      }), " for the isolation comparison."]
    }), "\n", _jsx(_components.h2, {
      id: "preview-features",
      children: "Preview features"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Description"
          })]
        })
      }), _jsx(_components.tbody, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "WORKFLOW_CODE"
            })
          }), _jsxs(_components.td, {
            children: ["Set to ", _jsx(_components.code, {
              children: "true"
            }), " to enable ", _jsx(_components.a, {
              href: "/workflows/code",
              children: "workflows as code"
            }), " and ", _jsx(_components.a, {
              href: "/workflows/workspace-code",
              children: "workspace as code"
            }), ": the read-only ", _jsx(_components.strong, {
              children: "Code"
            }), " tab in the workflow builder, and the source API and MCP operations that the ", _jsx(_components.code, {
              children: "sim workflows source"
            }), " and ", _jsx(_components.code, {
              children: "sim workspaces source"
            }), " CLI commands call. Off when unset; while off, those operations answer ", _jsx(_components.code, {
              children: "403"
            })]
          })]
        })
      })]
    }), "\n", _jsx(_components.h2, {
      id: "chat--pii",
      children: "Chat and PII"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Description"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "COPILOT_API_KEY"
            })
          }), _jsx(_components.td, {
            children: "API key for the default Sim service. Required for Chat, the Sim Chat workflow block, and Inbox operations that use that service"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "NEXT_PUBLIC_CHAT_DISABLED"
            })
          }), _jsxs(_components.td, {
            children: ["Set to ", _jsx(_components.code, {
              children: "true"
            }), " to hide the Chat module: the workspace lands on your first workflow, with no chats list or editor Chat panel. Chat is shown when unset; ", _jsx(_components.code, {
              children: "bunx sim-setup"
            }), " sets it for you if you skip the chat key"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "PII_URL"
            })
          }), _jsxs(_components.td, {
            children: ["Base URL of the Presidio service backing PII detection and redaction. The Helm chart wires it to its own ", _jsx(_components.code, {
              children: "pii"
            }), " Service when ", _jsx(_components.code, {
              children: "pii.enabled"
            }), "; on Compose point it at the PII service on your network. Local development and the Helm fallback use ", _jsx(_components.code, {
              children: "http://localhost:5001"
            }), "; that address works only when the service is reachable there. Point production at a running service to use redaction"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "ADMIN_API_KEY"
            })
          }), _jsx(_components.td, {
            children: "Admin API key for GitOps operations and organization provisioning"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "enterprise-features",
      children: "Enterprise features"
    }), "\n", _jsxs(_components.p, {
      children: ["On standard billing-disabled self-hosted deployments, configuration enables enterprise features. Per-feature flags override the suite switch. Billing-enabled deployments also have plan/entitlement gates; see ", _jsx(_components.a, {
        href: "/platform/enterprise/self-hosted",
        children: "Self-hosted enterprise features"
      }), "."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Description"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "ENTERPRISE_ENABLED"
            })
          }), _jsxs(_components.td, {
            children: ["Enable the whole enterprise feature set. Server variable only; see ", _jsx(_components.a, {
              href: "/platform/enterprise/self-hosted#feature-flag-reference",
              children: "the feature flag reference"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SSO_ENABLED"
            })
          }), _jsxs(_components.td, {
            children: ["Enable SAML and OIDC single sign-on on its own. See ", _jsx(_components.a, {
              href: "/platform/self-hosting/authentication#sso-saml-and-oidc",
              children: "Authentication"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SSO_SKIP_DOMAIN_VERIFICATION"
            })
          }), _jsxs(_components.td, {
            children: ["Skip the DNS challenge when an administrator clicks Verify on a domain. Off by default; self-hosted only. Trusts administrator claims for SSO and SCIM across the instance. See ", _jsx(_components.a, {
              href: "/platform/enterprise/verified-domains#skip-dns-verification",
              children: "Verified domains"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SCIM_ENABLED"
            })
          }), _jsxs(_components.td, {
            children: ["Enable directory provisioning on its own. Needs SSO. See ", _jsx(_components.a, {
              href: "/platform/enterprise/scim",
              children: "Directory provisioning"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "INSTANCE_ORG_NAME"
            })
          }), _jsx(_components.td, {
            children: "Name of the organization every user joins automatically at signup"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "INSTANCE_ORG_SLUG"
            })
          }), _jsx(_components.td, {
            children: "Slug for that organization (derived from the name when omitted)"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "INSTANCE_ORG_OWNER_EMAIL"
            })
          }), _jsx(_components.td, {
            children: "Owner of that organization (defaults to the first user to sign up)"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Most enterprise features read their settings from the organization that owns a workspace, so enabling the flags alone is not enough — the deployment also needs an organization model. See the ", _jsx(_components.a, {
        href: "/platform/enterprise/self-hosted",
        children: "self-hosted enterprise guide"
      }), " for the per-feature flags, both organization patterns, and the Admin API."]
    }), "\n", _jsx(_components.h2, {
      id: "file-storage",
      children: "File storage"
    }), "\n", _jsxs(_components.p, {
      children: ["By default Sim writes uploads to local disk. Neither stock production Compose nor the default Helm chart mounts the upload directory, so configure cloud storage or a persistent local layout before retaining files. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/object-storage",
        children: "Object storage"
      }), " for the full setup, bucket layout, and IAM policy."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Description"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "AWS_REGION"
            })
          }), _jsxs(_components.td, {
            children: ["AWS region — set with ", _jsx(_components.code, {
              children: "S3_BUCKET_NAME"
            }), " to enable S3"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "AWS_ACCESS_KEY_ID"
            })
          }), _jsx(_components.td, {
            children: "AWS access key. Omit to use the instance/IRSA credential chain"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "AWS_SECRET_ACCESS_KEY"
            })
          }), _jsx(_components.td, {
            children: "AWS secret key. Omit to use the instance/IRSA credential chain"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "STORAGE_PROVIDER"
            })
          }), _jsxs(_components.td, {
            children: ["Selects the backend explicitly: ", _jsx(_components.code, {
              children: "local"
            }), ", ", _jsx(_components.code, {
              children: "s3"
            }), ", ", _jsx(_components.code, {
              children: "azure"
            }), ", or ", _jsx(_components.code, {
              children: "gcs"
            }), ". Unset means the first fully configured backend wins"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "S3_BUCKET_NAME"
            })
          }), _jsxs(_components.td, {
            children: ["General workspace files bucket — set with ", _jsx(_components.code, {
              children: "AWS_REGION"
            }), " to enable S3"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "AZURE_STORAGE_CONTAINER_NAME"
            })
          }), _jsx(_components.td, {
            children: "General files container — set with Azure credentials to enable Blob (takes precedence over S3)"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "AZURE_CONNECTION_STRING"
            })
          }), _jsxs(_components.td, {
            children: ["Azure connection string, or use ", _jsx(_components.code, {
              children: "AZURE_ACCOUNT_NAME"
            }), " + ", _jsx(_components.code, {
              children: "AZURE_ACCOUNT_KEY"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GCS_BUCKET_NAME"
            })
          }), _jsx(_components.td, {
            children: "General workspace files bucket — enables GCS when neither Azure Blob nor S3 is configured"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GCS_PROJECT_ID"
            })
          }), _jsx(_components.td, {
            children: "GCP project ID. Omit to infer from credentials/ADC"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GCS_CREDENTIALS_JSON"
            })
          }), _jsxs(_components.td, {
            children: ["Inline service-account JSON. Omit to use Application Default Credentials (Workload Identity, ", _jsx(_components.code, {
              children: "GOOGLE_APPLICATION_CREDENTIALS"
            }), ")"]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "email-providers",
      children: "Email providers"
    }), "\n", _jsxs(_components.p, {
      children: ["Configure at least one. Every configured provider stays active and is tried in order — ", _jsx(_components.strong, {
        children: "Resend → AWS SES → SMTP → Azure Communication Services → Gmail"
      }), " — falling through only on failure. With none configured, mail is silently not sent. The variables for each provider, plus setup, verification, and troubleshooting, are in ", _jsx(_components.a, {
        href: "/platform/self-hosting/email",
        children: "Email"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "networking--limits",
      children: "Networking and execution limits"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Default"
          }), _jsx(_components.th, {
            children: "Description"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "API_MAX_JSON_BODY_BYTES"
            })
          }), _jsx(_components.td, {
            children: "50 MiB"
          }), _jsx(_components.td, {
            children: "Configured JSON body cap; contract-validated routes clamp it to 10 MiB, or a lower route cap"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "CHAT_MAX_REQUEST_BYTES"
            })
          }), _jsx(_components.td, {
            children: "220 MiB"
          }), _jsx(_components.td, {
            children: "Configured body cap on the public deployed-chat endpoint; the Next.js proxy buffer also applies"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "WEBHOOK_MAX_REQUEST_BYTES"
            })
          }), _jsx(_components.td, {
            children: "10 MiB"
          }), _jsx(_components.td, {
            children: "Max body on public webhook receiver endpoints"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "WORKFLOW_EXECUTION_CONCURRENCY_LIMIT"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "75"
            })
          }), _jsx(_components.td, {
            children: "Trigger.dev workflow task concurrency"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "WEBHOOK_EXECUTION_CONCURRENCY_LIMIT"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "75"
            })
          }), _jsx(_components.td, {
            children: "Trigger.dev webhook task concurrency"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SCHEDULE_EXECUTION_CONCURRENCY_LIMIT"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "30"
            })
          }), _jsx(_components.td, {
            children: "Deployment-wide active scheduled executions in the default database-backed mode; Trigger.dev uses a separate task queue"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "RESUME_EXECUTION_CONCURRENCY_LIMIT"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "50"
            })
          }), _jsx(_components.td, {
            children: "Trigger.dev resume task concurrency"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "EGRESS_ALLOWED_HOSTS"
            })
          }), _jsx(_components.td, {
            children: "unset"
          }), _jsxs(_components.td, {
            children: ["Comma-separated hostnames outbound requests may reach on a private network. Leading wildcard allowed, e.g. ", _jsx(_components.code, {
              children: "host.docker.internal,*.svc.cluster.local"
            }), ". Not honored for URLs harvested from content or a third-party response, nor for an HTTP block's ", _jsx(_components.code, {
              children: "proxyUrl"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "EGRESS_ALLOWED_IP_RANGES"
            })
          }), _jsx(_components.td, {
            children: "unset"
          }), _jsxs(_components.td, {
            children: ["Comma-separated CIDRs or IPs outbound requests may reach on a private network, e.g. ", _jsx(_components.code, {
              children: "10.0.0.0/8"
            }), ". Same exclusions"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "DOMAIN_VERIFICATION_NAMESERVERS"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "1.1.1.1,8.8.8.8"
            })
          }), _jsx(_components.td, {
            children: "Comma-separated nameserver IPs that SSO domain verification sends its TXT lookup to. Set it when the network only allows DNS to an internal resolver. Entries that are not IP addresses are ignored"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["A malformed entry in either allowlist stops the app at startup with a message naming the setting. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/security#the-ssrf-boundary",
        children: "the SSRF boundary"
      }), " for the accepted syntax and for what the allowlist does and does not reach."]
    }), "\n", _jsxs(_components.p, {
      children: ["Most ", _jsx(_components.code, {
        children: "/api"
      }), " routes also pass through Next.js Proxy, which buffers only the first 10 MiB with the current app configuration. Raising these variables or an external proxy limit does not raise that buffer. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/networking#request-size-limits",
        children: "Request size limits"
      }), " for the layers to configure."]
    }), "\n", _jsx(_components.h2, {
      id: "limits",
      children: "Limits"
    }), "\n", _jsxs(_components.p, {
      children: ["With ", _jsx(_components.code, {
        children: "BILLING_ENABLED"
      }), " disabled, hosted-plan execution rates/timeouts and table/storage quotas are not enforced unless you set their free-tier variables. Independent protocol, body-size, concurrency, and security rate limits still apply. Billing-enabled deployments enforce their plan limits. Keep ", _jsx(_components.code, {
        children: "BILLING_ENABLED"
      }), " and ", _jsx(_components.code, {
        children: "NEXT_PUBLIC_BILLING_ENABLED"
      }), " consistent so enforcement and the UI agree."]
    }), "\n", _jsxs(_components.p, {
      children: ["Retention cleanup is separately opt-in through ", _jsx(_components.code, {
        children: "DATA_RETENTION_ENABLED"
      }), " or the enterprise suite. A configured retention policy still applies without billing; see ", _jsx(_components.a, {
        href: "/platform/enterprise/data-retention",
        children: "Data retention"
      }), "."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Opts in"
          }), _jsx(_components.th, {
            children: "Suggested value"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "RATE_LIMIT_FREE_SYNC"
            })
          }), _jsx(_components.td, {
            children: "Sync executions per minute"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "50"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "RATE_LIMIT_FREE_ASYNC"
            })
          }), _jsx(_components.td, {
            children: "Async executions per minute"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "200"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "RATE_LIMIT_FREE_API_ENDPOINT"
            })
          }), _jsx(_components.td, {
            children: "v1 API endpoint requests per minute"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "30"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "EXECUTION_TIMEOUT_FREE"
            })
          }), _jsx(_components.td, {
            children: "Sync execution timeout (seconds)"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "300"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "EXECUTION_TIMEOUT_ASYNC_FREE"
            })
          }), _jsx(_components.td, {
            children: "Async execution timeout (seconds)"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "5400"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "FREE_TABLES_LIMIT"
            })
          }), _jsx(_components.td, {
            children: "Max user tables per workspace"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "5"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "FREE_TABLE_ROWS_LIMIT"
            })
          }), _jsx(_components.td, {
            children: "Max rows per user table"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "50000"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "FREE_STORAGE_LIMIT_GB"
            })
          }), _jsx(_components.td, {
            children: "File storage quota (GiB)"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "5"
            })
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Without billing, accounts resolve to the free tier for these counters. Each explicit free-tier variable enables only its corresponding limit."
    }), "\n", _jsx(_components.p, {
      children: "Current stock Compose and Helm configuration do not preset these free-tier caps. Charts before 1.5.0 did; inherited values can still reach upgraded pods."
    }), "\n", _jsx(_components.h3, {
      id: "removing-a-limit-you-already-inherited",
      children: "Remove an inherited limit"
    }), "\n", _jsxs(_components.p, {
      children: ["If a limit remains after upgrading, inspect the pod's configuration for inherited values, such as ", _jsx(_components.code, {
        children: "FREE_TABLES_LIMIT"
      }), " or ", _jsx(_components.code, {
        children: "FREE_TABLE_ROWS_LIMIT"
      }), " from a chart older than 1.5.0 or your own values file. On Helm, remove the key by overriding it with ", _jsx(_components.code, {
        children: "null"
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
              children: "    FREE_TABLES_LIMIT"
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
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "    FREE_TABLE_ROWS_LIMIT"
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
    }), "\n", _jsxs(_components.p, {
      children: ["Setting the variable to an empty string does ", _jsx(_components.strong, {
        children: "not"
      }), " remove it: the chart reads an empty value as \"not specified\", so the inherited value still applies."]
    }), "\n", _jsxs(_components.p, {
      children: ["Null the variable in every layer that sets it. If it appears in both ", _jsx(_components.code, {
        children: "app.env"
      }), " and ", _jsx(_components.code, {
        children: "app.envDefaults"
      }), ", nulling only the ", _jsx(_components.code, {
        children: "app.env"
      }), " entry lets the ", _jsx(_components.code, {
        children: "envDefaults"
      }), " value apply again and the limit stays in force. With External Secrets, also drop the key from ", _jsx(_components.code, {
        children: "externalSecrets.remoteRefs.app"
      }), ", which keeps syncing it independently. Confirm what the pod will actually receive before rolling out:"]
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
              children: " template"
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
              children: " -f"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " values.yaml"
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
              children: " grep"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -A1"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " FREE_TABLE"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "   # expect no output"
            })]
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "null"
      }), " deletion has no effect under ", _jsx(_components.code, {
        children: "helm upgrade --reuse-values"
      }), " — pass your full values with ", _jsx(_components.code, {
        children: "-f"
      }), ", or use ", _jsx(_components.code, {
        children: "--reset-then-reuse-values"
      }), " (Helm 3.14+). If you deploy with Argo CD, put the ", _jsx(_components.code, {
        children: "null"
      }), " in ", _jsx(_components.code, {
        children: "valueFiles"
      }), " or the ", _jsx(_components.code, {
        children: "values"
      }), " string rather than ", _jsx(_components.code, {
        children: "valuesObject"
      }), ", which strips nulls. On Docker Compose, delete the line from your ", _jsx(_components.code, {
        children: ".env"
      }), " file."]
    }), "\n", _jsx(_components.h2, {
      id: "observability",
      children: "Observability"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Description"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "OTEL_EXPORTER_OTLP_ENDPOINT"
            })
          }), _jsx(_components.td, {
            children: "OTLP collector endpoint"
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
              children: "OTEL_TRACES_SAMPLER_ARG"
            })
          }), _jsx(_components.td, {
            children: "Trace sampling ratio"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "OTEL_DEPLOYMENT_ENVIRONMENT"
            })
          }), _jsx(_components.td, {
            children: "Environment label on emitted spans"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "TELEMETRY_SAMPLING_RATIO"
            })
          }), _jsx(_components.td, {
            children: "Application-level sampling ratio"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "TELEMETRY_ENDPOINT"
            })
          }), _jsxs(_components.td, {
            children: ["Full URL browser telemetry events are posted to, as-is (they never carry ", _jsx(_components.code, {
              children: "OTEL_EXPORTER_OTLP_HEADERS"
            }), "). Server traces use it only when ", _jsx(_components.code, {
              children: "OTEL_EXPORTER_OTLP_ENDPOINT"
            }), " is unset. Defaults to ", _jsx(_components.code, {
              children: "https://telemetry.simstudio.ai/v1/traces"
            }), ", which receives traces only: server logs and metrics are exported only to a collector you configure. ", _jsx(_components.code, {
              children: "NEXT_TELEMETRY_DISABLED=1"
            }), " (the Docker and Helm default) turns all of it off"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "NEXT_TELEMETRY_DISABLED"
            })
          }), _jsxs(_components.td, {
            children: ["Set to ", _jsx(_components.code, {
              children: "1"
            }), " to disable anonymous telemetry entirely"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "GRAFANA_OTLP_ENDPOINT"
            }), " / ", _jsx(_components.code, {
              children: "GRAFANA_OTLP_HEADERS"
            }), " / ", _jsx(_components.code, {
              children: "GRAFANA_DEPLOYMENT_ENVIRONMENT"
            })]
          }), _jsx(_components.td, {
            children: "Grafana Cloud OTLP export"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["See ", _jsx(_components.a, {
        href: "/platform/self-hosting/observability",
        children: "Observability"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "example-env",
      children: "Example .env"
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
              children: "# App/source-checkout example: replace placeholders before use."
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "# Production Compose derives its DSN from POSTGRES_* instead."
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "DATABASE_URL=postgresql://<user>:<password>@<host>:5432/simstudio?sslmode=require"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "NEXT_PUBLIC_APP_URL=https://sim.yourdomain.com"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "BETTER_AUTH_URL=https://sim.yourdomain.com"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {})
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "# Secrets — generate each with `openssl rand -hex 32`"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "BETTER_AUTH_SECRET=<openssl rand -hex 32>"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "ENCRYPTION_KEY=<openssl rand -hex 32>"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "INTERNAL_API_SECRET=<openssl rand -hex 32>"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "API_ENCRYPTION_KEY=<openssl rand -hex 32>"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "CRON_SECRET=<openssl rand -hex 32>"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {})
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "# Redis (required)"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "REDIS_URL=redis://redis:6379"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {})
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "# Models — OPENAI_API_KEY also powers knowledge base embeddings"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "OPENAI_API_KEY=sk-..."
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {})
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "# Email"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "RESEND_API_KEY=re_..."
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "FROM_EMAIL_ADDRESS=\"Sim <noreply@yourdomain.com>\""
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {})
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "# Access control"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "ALLOWED_LOGIN_DOMAINS=yourdomain.com"
            })
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["This is an app/source-checkout example, not a replacement for the ", _jsx(_components.a, {
        href: "/platform/self-hosting/docker#production-setup",
        children: "Compose setup"
      }), " or ", _jsx(_components.a, {
        href: "/platform/self-hosting/kubernetes",
        children: "Helm values"
      }), ". See ", _jsx(_components.code, {
        children: "apps/sim/.env.example"
      }), " for additional options."]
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
          href: "/platform/self-hosting/verify",
          children: "Verify your install"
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
