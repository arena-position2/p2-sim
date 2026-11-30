import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {IntroductionHero, IntroductionLink} from '@/components/introduction';
import {Cards} from '@/components/ui/cards';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    h2: "h2",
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
    children: [_jsx(IntroductionHero, {
      alt: "Sim Chat summarizing shipped and planned work beside the release tracker table."
    }), "\n", _jsx(_components.h2, {
      id: "choose-how-to-build",
      children: "Start building"
    }), "\n", _jsxs(Cards, {
      className: "not-prose mb-7",
      children: [_jsx(IntroductionLink, {
        href: "/chat",
        title: "Start with Chat",
        icon: "chat",
        children: _jsx(_components.p, {
          children: "Describe a task and build with Sim."
        })
      }), _jsx(IntroductionLink, {
        href: "/workflows",
        title: "Use the workflow builder",
        icon: "workflow",
        children: _jsx(_components.p, {
          children: "Connect blocks, test each step, and deploy."
        })
      }), _jsx(IntroductionLink, {
        href: "/api-reference/getting-started",
        title: "Build with the API",
        icon: "api",
        children: _jsx(_components.p, {
          children: "Create resources and run workflows from your application."
        })
      })]
    }), "\n", _jsx(_components.p, {
      children: "You can start in Chat and refine the same workflow in the builder. On self-hosted deployments, Chat depends on the deployment's configuration and can be disabled."
    }), "\n", _jsxs(_components.p, {
      children: ["Follow ", _jsx(_components.a, {
        href: "/getting-started",
        children: "Getting started"
      }), " to build and run your first workflow."]
    }), "\n", _jsx(_components.h2, {
      id: "workspace-resources",
      children: "Your workspace"
    }), "\n", _jsx(_components.p, {
      children: "A workspace holds the resources your team and agents use:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Resource"
          }), _jsx(_components.th, {
            children: "Purpose"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: _jsx(_components.a, {
                href: "/workflows",
                children: "Workflows"
              })
            })
          }), _jsx(_components.td, {
            children: "Executable logic made of connected blocks. Use Agent blocks for model reasoning and tools for actions such as sending email or querying an API."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: _jsx(_components.a, {
                href: "/tables",
                children: "Tables"
              })
            })
          }), _jsx(_components.td, {
            children: "Structured rows that workflows can read, update, and process."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: _jsx(_components.a, {
                href: "/files",
                children: "Files"
              })
            })
          }), _jsx(_components.td, {
            children: "Documents and media you upload, create, and share with agents."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: _jsx(_components.a, {
                href: "/knowledgebase",
                children: "Knowledge bases"
              })
            })
          }), _jsx(_components.td, {
            children: "Searchable documents. Retrieve relevant passages for an agent to use in its answers."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: _jsx(_components.a, {
                href: "/logs-debugging",
                children: "Logs"
              })
            })
          }), _jsx(_components.td, {
            children: "Run records and block inputs, outputs, errors, timing, and costs."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.a, {
        href: "/workflows/deployment",
        children: "Deploy a workflow"
      }), " to make it available through an API, a chat interface, or an MCP server. MCP (Model Context Protocol) lets AI applications discover and call tools exposed by a server."]
    }), "\n", _jsx(_components.h2, {
      id: "models-and-integrations",
      children: "Models and integrations"
    }), "\n", _jsxs(_components.p, {
      children: ["Find supported services in the ", _jsx(_components.a, {
        href: "/integrations",
        children: "integration catalog"
      }), ". Add them as workflow blocks or tools an Agent can call."]
    }), "\n", _jsxs(_components.p, {
      children: ["For tools outside the catalog, connect an ", _jsx(_components.a, {
        href: "/agents/mcp",
        children: "external MCP server"
      }), " or create a ", _jsx(_components.a, {
        href: "/agents/custom-tools",
        children: "custom tool"
      }), ". Configure the credentials and permissions each service requires."]
    }), "\n", _jsx(_components.h2, {
      id: "choose-a-deployment",
      children: "Choose a deployment"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Sim Cloud:"
        }), " Sign in at ", _jsx(_components.a, {
          href: "https://www.sim.ai",
          children: "sim.ai"
        }), " to use the managed service."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Self-hosted:"
        }), " Run Sim on your infrastructure with ", _jsx(_components.a, {
          href: "/platform/self-hosting/docker",
          children: "Docker Compose"
        }), " or ", _jsx(_components.a, {
          href: "/platform/self-hosting/kubernetes",
          children: "Kubernetes"
        }), ". You can connect local models through Ollama or vLLM. Chat and external integrations can still require network access."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["The core source is available on ", _jsx(_components.a, {
        href: "https://github.com/simstudioai/sim",
        children: "GitHub"
      }), " under the Apache 2.0 license. Enterprise features use a separate license that requires an active Enterprise subscription for production use. See ", _jsx(_components.a, {
        href: "/platform/self-hosting",
        children: "self-hosting"
      }), " for installation requirements and configuration."]
    }), "\n", _jsx(_components.h2, {
      id: "security-and-compliance",
      children: "Security and compliance"
    }), "\n", _jsxs(_components.p, {
      children: ["Sim is SOC 2 Type II compliant. Find reports and security details in the ", _jsx(_components.a, {
        href: "https://trust.sim.ai/",
        children: "trust center"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Enterprise organizations can sign in through ", _jsx(_components.a, {
        href: "/platform/enterprise/sso",
        children: "SSO"
      }), " with SAML 2.0 or OIDC, including Microsoft Entra ID, Okta, and Google Workspace. They can also sync members from Entra ID or Okta with ", _jsx(_components.a, {
        href: "/platform/enterprise/scim",
        children: "SCIM"
      }), ", review ", _jsx(_components.a, {
        href: "/platform/enterprise/audit-logs",
        children: "audit logs"
      }), ", and restrict models, blocks, and tools with ", _jsx(_components.a, {
        href: "/platform/enterprise/access-control",
        children: "permission groups"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/getting-started",
          children: "Getting started"
        }), ": Build and run a simple summarizer."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/chat",
          children: "Chat"
        }), ": Build and manage workspace resources conversationally."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/workflows",
          children: "Workflows"
        }), ": Blocks, connections, triggers, and execution."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/quick-reference",
          children: "Quick reference"
        }), ": Look up builder actions."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "https://www.sim.ai/pricing",
          children: "Pricing"
        }), ": Compare Sim Cloud plans."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "https://www.sim.ai/comparisons",
          children: "Comparisons"
        }), ": Sim vs Microsoft Copilot Studio, n8n, Zapier, Make, Dust, and other AI agent platforms."]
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
