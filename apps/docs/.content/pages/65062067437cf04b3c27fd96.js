import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {Tab, Tabs} from '@/components/ui/tabs';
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
    children: [_jsxs(_components.p, {
      children: ["Sim Cloud measures billable usage in ", _jsx(_components.strong, {
        children: "credits"
      }), ": ", _jsx(_components.strong, {
        children: "1 credit = $0.005"
      }), ", or ", _jsx(_components.strong, {
        children: "$1 = 200 credits"
      }), ". For example, $10 of usage is 2,000 credits."]
    }), "\n", _jsxs(_components.p, {
      children: ["The plan and execution tables below describe Cloud defaults. Enterprise agreements and deployment configuration can change them. Billing-disabled self-hosted deployments do not apply Sim plan-based usage billing; provider and infrastructure costs still apply. See ", _jsx(_components.a, {
        href: "#self-hosted-limits",
        children: "Self-hosted limits"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "what-a-workflow-run-costs",
      children: "What a workflow run costs"
    }), "\n", _jsx(_components.p, {
      children: "A billable workflow run can include:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Component"
          }), _jsx(_components.th, {
            children: "Charge"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Base run"
          }), _jsx(_components.td, {
            children: "1 credit ($0.005), including runs without model calls"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Hosted models"
          }), _jsx(_components.td, {
            children: "Recorded model usage at the applicable Sim rate"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Hosted tools"
          }), _jsx(_components.td, {
            children: "Operation charges when using Sim-provided provider keys"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Sandbox runtime"
          }), _jsx(_components.td, {
            children: "Applicable runtime charges, such as a Pi sandbox"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Sim-hosted models and tools are available on paid plans. On the Free plan, add your own provider keys under ", _jsx(_components.strong, {
        children: "Settings → BYOK"
      }), "; a run that needs a Sim-hosted key fails with an upgrade message instead."]
    }), "\n", _jsx(_components.p, {
      children: "With your own provider keys, you pay the provider directly for those calls. The workflow base charge and unrelated hosted-tool or sandbox usage still apply. Local Ollama or vLLM inference avoids an external model API charge, but still needs infrastructure and any enabled Sim run charge."
    }), "\n", _jsx(_components.p, {
      children: "For a simple uncached model call, with prices in USD per million tokens:"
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
              children: "modelCostUSD = (inputTokens × inputPrice + outputTokens × outputPrice) / 1,000,000"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "runCredits = 1 + billableModelCostUSD × 200 + hostedToolCostUSD × 200 + sandboxCostUSD × 200"
            })
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Cached input, cache writes, model routing, and provider-specific usage can change the calculation. Use the recorded run cost to compare configurations. Internal child executions that share their parent's base charge do not add another base fee."
    }), "\n", _jsx(_components.h3, {
      id: "inspect-recorded-usage",
      children: "Inspect recorded usage"
    }), "\n", _jsxs(_components.p, {
      children: ["Open a run in ", _jsx(_components.strong, {
        children: "Logs → Overview"
      }), " to inspect its cost rows, ", _jsx(_components.strong, {
        children: "Total"
      }), ", and available input/output token counts. Current runs list ledger items such as ", _jsx(_components.strong, {
        children: "Base Run"
      }), " and model or tool charges. Older runs may contain only a total. Displayed credit rows are apportioned so they add up to the displayed total."]
    }), "\n", _jsxs(_components.p, {
      children: ["Chat, Knowledge Base processing, and dictation also record usage outside ordinary workflow runs. The ", _jsx(_components.strong, {
        children: "Agent block"
      }), " source label in organization Insights refers to the ", _jsx(_components.strong, {
        children: "Sim Chat"
      }), " workflow block, whose usage is metered separately from its containing workflow. Ordinary Agent model calls are part of Workflow usage. See ", _jsx(_components.a, {
        href: "/platform/enterprise/usage-tracking",
        children: "Usage monitoring"
      }), " for attribution."]
    }), "\n", _jsx(_components.h3, {
      id: "hosted-tool-rates",
      children: "Hosted tool rates"
    }), "\n", _jsx(_components.p, {
      children: "These are configured hosted-tool base rates in USD, not a provider's retail subscription price. Actual usage is recorded per operation. A provider credit, such as a Firecrawl credit, is a different unit from a Sim credit."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Provider"
          }), _jsx(_components.th, {
            children: "Operation"
          }), _jsx(_components.th, {
            children: "Base rate"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Firecrawl"
          }), _jsx(_components.td, {
            children: "Scrape, Crawl, Search, Extract, Map"
          }), _jsx(_components.td, {
            children: "$0.001 per Firecrawl credit reported by the operation"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Exa"
          }), _jsx(_components.td, {
            children: "Search, Get Contents, Find Similar Links, Answer"
          }), _jsx(_components.td, {
            children: "Cost returned by the API"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Serper"
          }), _jsx(_components.td, {
            children: "Search with up to 10 results"
          }), _jsx(_components.td, {
            children: "$0.001"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Serper"
          }), _jsx(_components.td, {
            children: "Search with more than 10 results"
          }), _jsx(_components.td, {
            children: "$0.002"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Perplexity"
          }), _jsx(_components.td, {
            children: "Search"
          }), _jsx(_components.td, {
            children: "$0.005 per request"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Perplexity"
          }), _jsx(_components.td, {
            children: "Chat"
          }), _jsx(_components.td, {
            children: "Token-based, depending on the model"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Linkup"
          }), _jsx(_components.td, {
            children: "Standard search"
          }), _jsx(_components.td, {
            children: "$0.006"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Linkup"
          }), _jsx(_components.td, {
            children: "Deep search"
          }), _jsx(_components.td, {
            children: "$0.055"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Parallel AI"
          }), _jsx(_components.td, {
            children: "Turbo or Fast search, up to 10 returned results"
          }), _jsx(_components.td, {
            children: "$0.001"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Parallel AI"
          }), _jsx(_components.td, {
            children: "Basic or Advanced search, up to 10 returned results"
          }), _jsx(_components.td, {
            children: "$0.005"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Parallel AI"
          }), _jsx(_components.td, {
            children: "Search results beyond 10"
          }), _jsx(_components.td, {
            children: "$0.001 per additional returned result"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Parallel AI"
          }), _jsx(_components.td, {
            children: "Extract"
          }), _jsx(_components.td, {
            children: "$0.001 per URL"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Parallel AI"
          }), _jsx(_components.td, {
            children: "Deep Research"
          }), _jsx(_components.td, {
            children: "$0.005–$2.40, depending on processor tier"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Jina AI"
          }), _jsx(_components.td, {
            children: "Read URL"
          }), _jsx(_components.td, {
            children: "$0.20 per million tokens"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Jina AI"
          }), _jsx(_components.td, {
            children: "Search"
          }), _jsx(_components.td, {
            children: "$0.20 per million tokens, with a 10,000-token minimum"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Google Cloud"
          }), _jsx(_components.td, {
            children: "Translate / Detect"
          }), _jsx(_components.td, {
            children: "$0.00002 per character"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Google Maps"
          }), _jsx(_components.td, {
            children: "Geocode, Directions, Elevation, Timezone, Reverse Geocode, Geolocate, Validate Address"
          }), _jsx(_components.td, {
            children: "$0.005 per request"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Google Maps"
          }), _jsx(_components.td, {
            children: "Distance Matrix"
          }), _jsx(_components.td, {
            children: "$0.005 per returned matrix element"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Google Maps"
          }), _jsx(_components.td, {
            children: "Snap to Roads"
          }), _jsx(_components.td, {
            children: "$0.01 per request"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Google Maps"
          }), _jsx(_components.td, {
            children: "Place Details"
          }), _jsx(_components.td, {
            children: "$0.017 per request"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Google Maps"
          }), _jsx(_components.td, {
            children: "Places Search"
          }), _jsx(_components.td, {
            children: "$0.032 per request"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Google Cloud"
          }), _jsx(_components.td, {
            children: "PageSpeed; Books Search and Details"
          }), _jsx(_components.td, {
            children: "No hosted-tool charge"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Brandfetch"
          }), _jsx(_components.td, {
            children: "Search"
          }), _jsx(_components.td, {
            children: "No hosted-tool charge"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Brandfetch"
          }), _jsx(_components.td, {
            children: "Get Brand"
          }), _jsx(_components.td, {
            children: "$0.04 per request"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Supported providers can use your own keys instead. A workflow containing a no-charge tool still has its base run charge."
    }), "\n", _jsx(_components.h2, {
      id: "bring-your-own-key-byok",
      children: "Bring your own key (BYOK)"
    }), "\n", _jsxs(_components.p, {
      children: ["Store your provider keys under ", _jsx(_components.strong, {
        children: "Settings → BYOK"
      }), " to use them instead of Sim-hosted keys. BYOK avoids Sim's model or tool usage charge for the provider calls it covers; you pay that provider directly."]
    }), "\n", _jsx(_components.h3, {
      id: "key-scope-and-precedence",
      children: "Key scope and precedence"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Scope"
          }), _jsx(_components.th, {
            children: "Applies to"
          }), _jsx(_components.th, {
            children: "Who manages it"
          }), _jsx(_components.th, {
            children: "Cloud availability"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Workspace"
            })
          }), _jsx(_components.td, {
            children: "One workspace"
          }), _jsx(_components.td, {
            children: "Workspace Admin"
          }), _jsx(_components.td, {
            children: "Any plan"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Organization"
            })
          }), _jsx(_components.td, {
            children: "Current and future workspaces in the organization"
          }), _jsx(_components.td, {
            children: "Organization Owner or Admin"
          }), _jsx(_components.td, {
            children: "Active Pro for Teams, Max for Teams, or Enterprise"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Saved-key precedence is resolved separately for each provider:"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsx(_components.li, {
        children: "Use that provider's workspace key pool when one is configured."
      }), "\n", _jsx(_components.li, {
        children: "Otherwise, use its eligible organization key pool."
      }), "\n", _jsx(_components.li, {
        children: "Otherwise, use the next available configured source, including a Sim-hosted key where supported and your plan is paid."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "A workspace OpenAI key does not override the organization's Anthropic key. The settings page marks inherited providers so you can inspect inheritance before adding an override. A nonempty workspace pool is exclusive; a corrupt workspace key is not a reason to borrow an organization key."
    }), "\n", _jsx(_components.h3, {
      id: "add-or-remove-keys",
      children: "Add or remove keys"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Settings → BYOK"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Choose ", _jsx(_components.strong, {
          children: "Workspace"
        }), ", or ", _jsx(_components.strong, {
          children: "Organization"
        }), " if you are an organization administrator."]
      }), "\n", _jsxs(_components.li, {
        children: ["Select ", _jsx(_components.strong, {
          children: "Add Key"
        }), " for the provider, enter the key, and save."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "You can store several keys for a provider in each scope. Requests rotate across the keys in the selected pool. Keys are encrypted at rest; the browser receives a masked display value, not the full saved key."
    }), "\n", _jsx(_components.p, {
      children: "Deleting the last workspace key lets that provider inherit an eligible organization key or use its next available configured source. Deleting an organization key affects workspaces that inherited it. Key deletion takes effect on subsequent resolution."
    }), "\n", _jsx(_components.p, {
      children: "If the organization's plan lapses, its keys stop applying and workspaces use their next available source. Saved organization keys remain, and organization administrators can delete them; adding or updating them requires an active organization plan."
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["The Pi block's ", _jsx(_components.strong, {
          children: "Create PR"
        }), ", ", _jsx(_components.strong, {
          children: "Update PR"
        }), ", and ", _jsx(_components.strong, {
          children: "Plan"
        }), " modes run a model client inside a sandbox. The resolved key, including an inherited organization key, is exposed to that sandbox. To keep an organization key out, configure a workspace key for that provider. Pi web search requires an explicit block key and does not fall back to stored keys. See ", _jsx(_components.a, {
          href: "/workflows/blocks/pi",
          children: "Pi"
        }), "."]
      })
    }), "\n", _jsx(_components.h3, {
      id: "provider-catalog",
      children: "Provider catalog"
    }), "\n", _jsxs(_components.p, {
      children: ["The settings page groups keys into ", _jsx(_components.strong, {
        children: "Models"
      }), ", ", _jsx(_components.strong, {
        children: "Search & web"
      }), ", and ", _jsx(_components.strong, {
        children: "Enrichment"
      }), ". It is the current catalog; the following lists describe the supported uses."]
    }), "\n", _jsxs(Tabs, {
      items: ['Models', 'Search & web', 'Enrichment'],
      children: [_jsx(Tab, {
        children: _jsxs(_components.table, {
          children: [_jsx(_components.thead, {
            children: _jsxs(_components.tr, {
              children: [_jsx(_components.th, {
                children: "Provider"
              }), _jsx(_components.th, {
                children: "Use"
              })]
            })
          }), _jsxs(_components.tbody, {
            children: [_jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "OpenAI"
              }), _jsx(_components.td, {
                children: "Model calls and Knowledge Base embeddings"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Anthropic"
              }), _jsx(_components.td, {
                children: "Model calls"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Google"
              }), _jsx(_components.td, {
                children: "Model calls"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Mistral"
              }), _jsx(_components.td, {
                children: "Model calls and Knowledge Base OCR"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Z.ai"
              }), _jsx(_components.td, {
                children: "Model calls"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Cohere"
              }), _jsx(_components.td, {
                children: "Embeddings and Knowledge Base reranking"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "xAI"
              }), _jsx(_components.td, {
                children: "Model calls"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Kimi"
              }), _jsx(_components.td, {
                children: "Model calls"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "TypeSafe"
              }), _jsx(_components.td, {
                children: "Jev evaluation models"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Fireworks"
              }), _jsx(_components.td, {
                children: "Model calls"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Together AI"
              }), _jsx(_components.td, {
                children: "Model calls"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Baseten"
              }), _jsx(_components.td, {
                children: "Model calls"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Nebius"
              }), _jsx(_components.td, {
                children: "Model calls"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Ollama Cloud"
              }), _jsx(_components.td, {
                children: "Model calls"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Kie"
              }), _jsx(_components.td, {
                children: "Model calls"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Thinking Machines"
              }), _jsx(_components.td, {
                children: "Model calls"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Fal.ai"
              }), _jsx(_components.td, {
                children: "Image and video generation"
              })]
            })]
          })]
        })
      }), _jsx(Tab, {
        children: _jsxs(_components.table, {
          children: [_jsx(_components.thead, {
            children: _jsxs(_components.tr, {
              children: [_jsx(_components.th, {
                children: "Provider"
              }), _jsx(_components.th, {
                children: "Use"
              })]
            })
          }), _jsxs(_components.tbody, {
            children: [_jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Firecrawl"
              }), _jsx(_components.td, {
                children: "Scraping, crawling, search, and extraction"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Exa"
              }), _jsx(_components.td, {
                children: "Search and research"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Context.dev"
              }), _jsx(_components.td, {
                children: "Scraping, crawling, search, and brand intelligence"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "TinyFish"
              }), _jsx(_components.td, {
                children: "Web agent automation, search, and page fetching"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Serper"
              }), _jsx(_components.td, {
                children: "Google search API"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Linkup"
              }), _jsx(_components.td, {
                children: "Search and content retrieval"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Parallel AI"
              }), _jsx(_components.td, {
                children: "Search, extraction, and deep research"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Perplexity"
              }), _jsx(_components.td, {
                children: "Chat and web search"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Jina AI"
              }), _jsx(_components.td, {
                children: "Web reading and search"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Google Cloud"
              }), _jsx(_components.td, {
                children: "Translate, Maps, PageSpeed, and Books APIs"
              })]
            })]
          })]
        })
      }), _jsx(Tab, {
        children: _jsxs(_components.table, {
          children: [_jsx(_components.thead, {
            children: _jsxs(_components.tr, {
              children: [_jsx(_components.th, {
                children: "Provider"
              }), _jsx(_components.th, {
                children: "Use"
              })]
            })
          }), _jsxs(_components.tbody, {
            children: [_jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Brandfetch"
              }), _jsx(_components.td, {
                children: "Brand assets and company information"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Hunter"
              }), _jsx(_components.td, {
                children: "Email finding, verification, and domain search"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "People Data Labs"
              }), _jsx(_components.td, {
                children: "Person and company enrichment, search, and identity"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Findymail"
              }), _jsx(_components.td, {
                children: "Email finding, verification, and phone lookup"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Prospeo"
              }), _jsx(_components.td, {
                children: "Person and company enrichment and search"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Wiza"
              }), _jsx(_components.td, {
                children: "Prospect search, individual reveal, and company enrichment"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Datagma"
              }), _jsx(_components.td, {
                children: "Email, phone, person, and company enrichment"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Dropcontact"
              }), _jsx(_components.td, {
                children: "Contact enrichment and email finding"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "LeadMagic"
              }), _jsx(_components.td, {
                children: "Email finding, validation, and profile enrichment"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Icypeas"
              }), _jsx(_components.td, {
                children: "Email finding and verification"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Enrow"
              }), _jsx(_components.td, {
                children: "Email finding and verification"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "ZeroBounce"
              }), _jsx(_components.td, {
                children: "Email validation and deliverability checks"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "NeverBounce"
              }), _jsx(_components.td, {
                children: "Email verification and list cleaning"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "MillionVerifier"
              }), _jsx(_components.td, {
                children: "Email verification and deliverability checks"
              })]
            })]
          })]
        })
      })]
    }), "\n", _jsx(_components.h2, {
      id: "cloud-plans-and-credit-allowances",
      children: "Cloud plans and credit allowances"
    }), "\n", _jsx(_components.p, {
      children: "Current monthly pricing and allocations are:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Plan"
          }), _jsx(_components.th, {
            children: "Monthly price"
          }), _jsx(_components.th, {
            children: "Included credits"
          }), _jsx(_components.th, {
            children: "Weekly refresh"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Free"
          }), _jsx(_components.td, {
            children: "$0"
          }), _jsx(_components.td, {
            children: "1,000 one-time"
          }), _jsx(_components.td, {
            children: "None"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Pro"
          }), _jsx(_components.td, {
            children: "$25 per seat"
          }), _jsx(_components.td, {
            children: "6,000/month per seat"
          }), _jsx(_components.td, {
            children: "2,000/week per seat"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Max"
          }), _jsx(_components.td, {
            children: "$100 per seat"
          }), _jsx(_components.td, {
            children: "25,000/month per seat"
          }), _jsx(_components.td, {
            children: "4,000/week per seat"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Enterprise"
          }), _jsx(_components.td, {
            children: "By agreement"
          }), _jsx(_components.td, {
            children: "By agreement"
          }), _jsx(_components.td, {
            children: "By agreement"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Pro and Max are available for individuals or teams. Team subscriptions pool credits across internal seats. For example, Max for Teams with three seats has a 75,000-credit monthly allocation and a 12,000-credit weekly refresh allowance. External collaborators do not add seats, but their work in an organization-owned workspace is billed to that organization."
    }), "\n", _jsxs(_components.p, {
      children: ["See ", _jsx(_components.a, {
        href: "https://www.sim.ai/pricing",
        children: "current pricing"
      }), " and ", _jsx(_components.strong, {
        children: "Settings → Subscription"
      }), " for the plan available to your account. Internal membership, external eligibility, and workspace migration are explained in ", _jsx(_components.a, {
        href: "/platform/permissions#internal-and-external-membership",
        children: "Roles and permissions"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "weekly-refresh",
      children: "Weekly refresh"
    }), "\n", _jsx(_components.p, {
      children: "Each seven-day window from the billing period's start excludes usage up to the weekly refresh allowance from billable usage. It is an allowance against that week's usage, not an accumulating wallet balance. Unused allowance does not carry forward. Team allowances scale with seats."
    }), "\n", _jsx(_components.h3, {
      id: "annual-billing",
      children: "Annual billing"
    }), "\n", _jsx(_components.p, {
      children: "Pro and Max annual subscriptions have a 15% discount while retaining their advertised included credits. Team pricing uses the same per-seat rate."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Plan"
          }), _jsx(_components.th, {
            children: "Monthly billing"
          }), _jsx(_components.th, {
            children: "Annual equivalent per month"
          }), _jsx(_components.th, {
            children: "Annual price per seat"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Pro"
          }), _jsx(_components.td, {
            children: "$25"
          }), _jsx(_components.td, {
            children: "$21.25"
          }), _jsx(_components.td, {
            children: "$255"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Max"
          }), _jsx(_components.td, {
            children: "$100"
          }), _jsx(_components.td, {
            children: "$85"
          }), _jsx(_components.td, {
            children: "$1,020"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Use subscription settings to choose the billing interval. The usage display names the current billing period; check it when comparing usage across an interval change."
    }), "\n", _jsx(_components.h2, {
      id: "control-spending",
      children: "Control spending"
    }), "\n", _jsxs(_components.p, {
      children: ["By default, paid usage is capped at the included allowance and any applied credit balance. Under ", _jsx(_components.strong, {
        children: "Settings → Subscription"
      }), ", either:"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Turn on ", _jsx(_components.strong, {
          children: "Allow usage to go past included usage"
        }), " under ", _jsx(_components.strong, {
          children: "Enable on-demand usage"
        }), " to remove the normal usage cap."]
      }), "\n", _jsxs(_components.li, {
        children: ["Set a higher ", _jsx(_components.strong, {
          children: "Usage limit"
        }), " to allow overage up to a specific ceiling."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Applied credit balance increases the covered allowance. A balance grant alone does not enable on-demand billing. Disabling on-demand returns the limit to the covered amount; the control is disabled while current usage is already above that amount, until usage falls back or the period resets."
    }), "\n", _jsxs(_components.p, {
      children: ["Organization owners and admins manage organization billing and spend limits. Workspace Admin access alone does not grant that authority. Organization ", _jsx(_components.strong, {
        children: "Manage credits"
      }), " controls a member's usage cap; it is not a credit-purchase control."]
    }), "\n", _jsx(_components.h3, {
      id: "subscription-and-overage-example",
      children: "Subscription and overage example"
    }), "\n", _jsx(_components.p, {
      children: "If a Pro account has 7,000 billable credits after weekly-refresh deductions and applied credits, its charge is $25 for the subscription plus $5 for the 1,000-credit overage. Continuing beyond the allowance requires on-demand usage or a higher limit."
    }), "\n", _jsx(_components.p, {
      children: "For team plans, overage is calculated against the organization's pooled allowance. Usage in organization-owned workspaces is billed to that organization, including external collaborators' work. Attributed human usage can also count toward the person's organization member cap. The organization receives one bill. Enterprise usage and limits follow the agreement rather than ordinary Pro/Max overage billing."
    }), "\n", _jsx(_components.h3, {
      id: "threshold-billing",
      children: "Threshold billing"
    }), "\n", _jsx(_components.p, {
      children: "The default incremental billing threshold is $100 of unbilled overage, equivalent to 20,000 credits. Sim automatically settles eligible overage during the billing period instead of waiting for one large period-end bill."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Point in period"
          }), _jsx(_components.th, {
            children: "Total overage"
          }), _jsx(_components.th, {
            children: "New settlement"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Day 10"
          }), _jsx(_components.td, {
            children: "$120"
          }), _jsx(_components.td, {
            children: "$120"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Day 15"
          }), _jsx(_components.td, {
            children: "$180"
          }), _jsx(_components.td, {
            children: "None; only $60 remains unbilled"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Day 20"
          }), _jsx(_components.td, {
            children: "$260"
          }), _jsx(_components.td, {
            children: "$140, the unbilled amount since the first settlement"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Any remaining eligible overage is settled at period end. Applied balances and billing eligibility affect the amount charged."
    }), "\n", _jsx(_components.h2, {
      id: "cloud-limits",
      children: "Cloud limits"
    }), "\n", _jsx(_components.p, {
      children: "These defaults follow the paid tier: Pro and Pro for Teams share Pro limits; Max and Max for Teams share Max limits. Enterprise values may be customized. Request rate, concurrent runs, storage, and run duration are separate limits."
    }), "\n", _jsx(_components.h3, {
      id: "workspaces",
      children: "Workspaces"
    }), "\n", _jsxs(_components.p, {
      children: ["Free accounts have one personal workspace by default and Pro accounts up to three. Organization workspaces are uncapped for eligible organization owners and admins. For Max and other current account limits, check the workspace creation controls and ", _jsx(_components.a, {
        href: "https://www.sim.ai/pricing",
        children: "pricing"
      }), ", rather than assuming a personal-workspace cap from another deployment."]
    }), "\n", _jsxs(_components.p, {
      children: ["Accepting internal membership moves owned personal workspaces into the organization. See ", _jsx(_components.a, {
        href: "/platform/permissions#joining-an-organization",
        children: "Joining an organization"
      }), " for the ownership and seat consequences."]
    }), "\n", _jsx(_components.h3, {
      id: "rate-limits",
      children: "Rate limits"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Plan"
          }), _jsx(_components.th, {
            children: "Synchronous runs/minute"
          }), _jsx(_components.th, {
            children: "Asynchronous runs/minute"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Free"
          }), _jsx(_components.td, {
            children: "50"
          }), _jsx(_components.td, {
            children: "200"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Pro"
          }), _jsx(_components.td, {
            children: "150"
          }), _jsx(_components.td, {
            children: "1,000"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Max"
          }), _jsx(_components.td, {
            children: "300"
          }), _jsx(_components.td, {
            children: "2,500"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Enterprise default"
          }), _jsx(_components.td, {
            children: "600"
          }), _jsx(_components.td, {
            children: "5,000"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Execution rate buckets can burst above the sustained per-minute rate. General API endpoint requests have a separate request bucket; these run rates do not describe every API call. See ", _jsx(_components.a, {
        href: "/api-reference/getting-started",
        children: "API usage and limits"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "concurrent-executions",
      children: "Concurrent executions"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Plan"
          }), _jsx(_components.th, {
            children: "Concurrent runs"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Free"
          }), _jsx(_components.td, {
            children: "2"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Pro"
          }), _jsx(_components.td, {
            children: "50"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Max"
          }), _jsx(_components.td, {
            children: "200"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Enterprise default"
          }), _jsx(_components.td, {
            children: "1,000; customizable"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "The limit applies per billing account. An organization's workspaces, members, and API keys share its concurrency pool. An admitted async run holds a slot while queued and running; a synchronous run holds one while running. Workflow-in-workflow blocks execute within the parent run and do not consume another slot."
    }), "\n", _jsx(_components.h3, {
      id: "file-storage",
      children: "File storage"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Plan"
          }), _jsx(_components.th, {
            children: "Storage default"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Free"
          }), _jsx(_components.td, {
            children: "5 GiB"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Pro"
          }), _jsx(_components.td, {
            children: "50 GiB"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Max"
          }), _jsx(_components.td, {
            children: "500 GiB"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Enterprise"
          }), _jsx(_components.td, {
            children: "500 GiB; customizable"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Organization storage is pooled across its workspaces. Storage limits are independent of the credit allowance."
    }), "\n", _jsx(_components.h3, {
      id: "run-time-limits",
      children: "Run time limits"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Plan"
          }), _jsx(_components.th, {
            children: "Synchronous run"
          }), _jsx(_components.th, {
            children: "Asynchronous run"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Free"
          }), _jsx(_components.td, {
            children: "5 minutes"
          }), _jsx(_components.td, {
            children: "90 minutes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Pro / Max, including team subscriptions"
          }), _jsx(_components.td, {
            children: "50 minutes"
          }), _jsx(_components.td, {
            children: "90 minutes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Enterprise default"
          }), _jsx(_components.td, {
            children: "50 minutes"
          }), _jsx(_components.td, {
            children: "90 minutes; configurable up to 7 days"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Synchronous execution waits for the workflow to finish and returns its result, or streams it when streaming is selected. Asynchronous API calls, webhooks, schedules, polling triggers, and table workflow columns run in the background."
    }), "\n", _jsxs(_components.p, {
      children: ["A direct async API request can shorten the account's timeout for that request; it cannot extend it. A run exceeding its limit fails with a timeout error. Individual blocks, remote sandboxes, and providers can have shorter independent limits. See ", _jsx(_components.a, {
        href: "/workflows/how-it-runs",
        children: "How workflows run"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "self-hosted-limits",
      children: "Self-hosted limits"
    }), "\n", _jsx(_components.p, {
      children: "Billing-disabled deployments have no default plan-based workspace cap, workflow timeout, or storage enforcement. Operators can opt into rate, storage, and workflow timeout enforcement with the corresponding free-tier environment settings. The hosted billing-account concurrency reservation applies only when hosting and billing are enabled."
    }), "\n", _jsxs(_components.p, {
      children: ["This does not remove protocol, provider, block, sandbox, or deployment resource limits. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/environment-variables",
        children: "Self-hosting configuration"
      }), " for exact settings."]
    }), "\n", _jsx(_components.h2, {
      id: "monitor-usage-through-the-ui-or-api",
      children: "Monitor usage through the UI or API"
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.strong, {
        children: "Settings → Subscription"
      }), " to inspect the current allowance, usage limit, billing period, on-demand setting, and plan. Organization administrators can inspect ", _jsx(_components.a, {
        href: "/platform/enterprise/usage-tracking",
        children: "Usage monitoring"
      }), " for source, workspace, and member attribution."]
    }), "\n", _jsxs(_components.p, {
      children: ["For workspace billing information, use ", _jsx(_components.a, {
        href: "/api-reference/billing/getBillingStatus",
        children: "Get billing status"
      }), ". ", _jsx(_components.a, {
        href: "/api-reference/billing/listBillingLogs",
        children: "List billing logs"
      }), " exposes billable events. Billing and run-resource responses use credits, while Logs endpoints explicitly report USD; use each endpoint's documented unit."]
    }), "\n", _jsxs(_components.p, {
      children: ["The legacy ", _jsx(_components.code, {
        children: "GET /api/users/me/usage-limits"
      }), " endpoint accepts an API key in ", _jsx(_components.code, {
        children: "X-API-Key"
      }), ". It reports the authenticated account or key owner's usage and subscription, which can differ from a workflow's workspace payer. Its ", _jsx(_components.code, {
        children: "usage.currentPeriodCost"
      }), " and ", _jsx(_components.code, {
        children: "usage.limit"
      }), " are in USD. It also returns storage ", _jsx(_components.code, {
        children: "usedBytes"
      }), ", ", _jsx(_components.code, {
        children: "limitBytes"
      }), ", and ", _jsx(_components.code, {
        children: "percentUsed"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "Its rate fields are:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Field"
          }), _jsx(_components.th, {
            children: "Meaning"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "requestsPerMinute"
            })
          }), _jsx(_components.td, {
            children: "Sustained token refill rate"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "maxBurst"
            })
          }), _jsx(_components.td, {
            children: "Maximum accumulated tokens"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "remaining"
            })
          }), _jsxs(_components.td, {
            children: ["Available tokens, up to ", _jsx(_components.code, {
              children: "maxBurst"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "resetAt"
            })
          }), _jsx(_components.td, {
            children: "Reported bucket reset time"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["See ", _jsx(_components.a, {
        href: "/api-reference/authentication",
        children: "API authentication"
      }), " before selecting a personal or workspace key for monitoring."]
    }), "\n", _jsx(_components.h2, {
      id: "voice-dictation-usage",
      children: "Voice dictation usage"
    }), "\n", _jsx(_components.p, {
      children: "Chat dictation uses ElevenLabs Scribe v2 Realtime. A workspace or organization dictation session has a three-minute maximum and records its charge when the token is issued, even if you stop speaking earlier. Its configured base cost is $0.024 per session, before the deployment's applicable cost policy."
    }), "\n", _jsxs(_components.p, {
      children: ["The deployment must configure ", _jsx(_components.code, {
        children: "ELEVENLABS_API_KEY"
      }), "; dictation controls are hidden when the service is unavailable. Deployed-chat voice mode is a separate surface; see ", _jsx(_components.a, {
        href: "/workflows/deployment/chat",
        children: "Chat deployments"
      }), " for its setup rather than applying the dictation session limit to it."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/credentials",
          children: "Secrets"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/logs-debugging/logging",
          children: "Logs"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/api-reference/getting-started",
          children: "API getting started"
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
