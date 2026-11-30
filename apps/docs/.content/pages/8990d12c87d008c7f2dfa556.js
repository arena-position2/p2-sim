import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {Step, Steps} from '@/components/ui/steps';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    em: "em",
    h2: "h2",
    h3: "h3",
    li: "li",
    p: "p",
    pre: "pre",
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
      children: ["This guide covers Sim's Zoho Desk ", _jsx(_components.strong, {
        children: "Self Client"
      }), " connection. It collects a Client ID, client secret, organization ID, and data center, then requests access tokens for the configured Desk organization."]
    }), "\n", _jsx(_components.h2, {
      id: "prerequisites",
      children: "Prerequisites"
    }), "\n", _jsx(_components.p, {
      children: "In Sim, you need workspace write access and permission to manage integrations."
    }), "\n", _jsxs(_components.p, {
      children: ["You need a Zoho account with access to the Zoho API Console ", _jsx(_components.strong, {
        children: "for your data center"
      }), ", for the same organization your Zoho Desk portal belongs to, and the Zoho Desk ", _jsx(_components.strong, {
        children: "organization ID"
      }), " for that portal. See ", _jsx(_components.a, {
        href: "#3-know-your-data-center",
        children: "Know Your Data Center"
      }), " for the console that matches your region."]
    }), "\n", _jsxs(_components.p, {
      children: ["A Self Client can authenticate against the ", _jsx(_components.strong, {
        children: "US, EU, IN, or AU"
      }), " accounts server — pick your region from the ", _jsx(_components.strong, {
        children: "Data center"
      }), " dropdown when you add the credential, or leave it unset for US. Organizations in the JP, CA, SA, CN, or UK data centers are not supported yet. API calls are then routed to the Desk host for that same region, and Sim uses that region’s Desk host unless Zoho returns another allowed API domain."]
    }), "\n", _jsxs(_components.p, {
      children: ["The interactive ", _jsx(_components.strong, {
        children: "OAuth"
      }), " connection is a separate path and remains ", _jsx(_components.strong, {
        children: "US-only"
      }), " (", _jsx(_components.code, {
        children: "accounts.zoho.com"
      }), "), so a non-US organization can connect only through a Self Client."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Zoho Desk ", _jsx(_components.strong, {
          children: "webhooks are a Professional-edition and above feature"
        }), ". The Zoho Desk trigger in Sim provisions a webhook subscription, so it does not work on Free or Standard plans. The trigger also requires a personal ", _jsx(_components.strong, {
          children: "OAuth"
        }), " connection rather than a Self Client — see ", _jsx(_components.a, {
          href: "#triggers-still-need-oauth",
          children: "Triggers"
        }), " below."]
      })
    }), "\n", _jsx(_components.h2, {
      id: "setting-up-the-self-client",
      children: "Setting up the Self Client"
    }), "\n", _jsx(_components.h3, {
      id: "1-create-the-self-client",
      children: "1. Create the Self Client"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Sign in to the Zoho API Console ", _jsx(_components.strong, {
            children: "for your data center"
          }), " with the Zoho account that owns the Desk portal — see ", _jsx(_components.a, {
            href: "#3-know-your-data-center",
            children: "Know Your Data Center"
          }), " for the right one. A Self Client is registered in one data center and cannot authenticate against another region's accounts server"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Add Client"
          }), ", choose ", _jsx(_components.strong, {
            children: "Self Client"
          }), ", and click ", _jsx(_components.strong, {
            children: "Create"
          }), " — then ", _jsx(_components.strong, {
            children: "OK"
          }), " on the confirmation"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open the new client and switch to the ", _jsx(_components.strong, {
            children: "Client Secret"
          }), " tab. Copy the ", _jsx(_components.strong, {
            children: "Client ID"
          }), " and ", _jsx(_components.strong, {
            children: "Client Secret"
          }), " — these are two of the three values you'll paste into Sim"]
        })
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["You do ", _jsx(_components.strong, {
        children: "not"
      }), " need the ", _jsx(_components.strong, {
        children: "Generate Code"
      }), " tab. That tab produces a one-time authorization code for the code-exchange flow; the client-credentials flow Sim uses needs only the client ID, the client secret, and your organization ID."]
    }), "\n", _jsx(_components.h3, {
      id: "2-find-your-organization-id",
      children: "2. Find your organization ID"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open Zoho Desk and go to ", _jsx(_components.strong, {
            children: "Setup"
          }), " (the gear icon) → ", _jsx(_components.strong, {
            children: "Developer Space"
          }), " → ", _jsx(_components.strong, {
            children: "API"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Copy the numeric ", _jsx(_components.strong, {
            children: "Organization ID"
          }), " (also called the Org ID or portal ID) shown there — for example ", _jsx(_components.code, {
            children: "600123456"
          })]
        })
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "This must be the organization ID of the Desk portal you want the workflows to act on. If your Zoho account has more than one Desk portal, using the wrong ID makes Zoho either reject the token request or issue a token scoped to the wrong portal."
      })
    }), "\n", _jsx(_components.h3, {
      id: "3-know-your-data-center",
      children: "3. Know your data center"
    }), "\n", _jsxs(_components.p, {
      children: ["Zoho hosts each organization in one data center, and the accounts server that issues tokens is per region. Look at the URL you use to sign in to Zoho Desk and pick the matching region in the ", _jsx(_components.strong, {
        children: "Data center"
      }), " dropdown:"]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Sign-in domain"
          }), _jsx(_components.th, {
            children: "Data center to pick"
          }), _jsx(_components.th, {
            children: "API Console to create the Self Client in"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "zoho.com"
            })
          }), _jsx(_components.td, {
            children: "United States (the default when left unset)"
          }), _jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "https://api-console.zoho.com",
              children: "api-console.zoho.com"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "zoho.eu"
            })
          }), _jsx(_components.td, {
            children: "Europe"
          }), _jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "https://api-console.zoho.eu",
              children: "api-console.zoho.eu"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "zoho.in"
            })
          }), _jsx(_components.td, {
            children: "India"
          }), _jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "https://api-console.zoho.in",
              children: "api-console.zoho.in"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "zoho.com.au"
            })
          }), _jsx(_components.td, {
            children: "Australia"
          }), _jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "https://api-console.zoho.com.au",
              children: "api-console.zoho.com.au"
            })
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Organizations in the JP, CA, SA, CN, and UK data centers cannot be connected yet."
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Create the Self Client in the console for ", _jsx(_components.strong, {
          children: "your"
        }), " data center. Zoho ties a client to the region it was registered in — ", _jsx(_components.em, {
          children: "\"the accounts-server-url is specific to the location (i.e., datacenter) where the client is registered\""
        }), " — and the multi-data-center setting that would extend a client to other regions is ", _jsx(_components.a, {
          href: "https://docs.catalyst.zoho.com/en/api/oauth2/register-new-client/",
          children: "not available for Self Clients"
        }), ". A Self Client created in the wrong console cannot be repointed later; create a new one in the right region."]
      })
    }), "\n", _jsx(_components.h3, {
      id: "4-scopes",
      children: "4. Scopes"
    }), "\n", _jsx(_components.p, {
      children: "Sim requests the Zoho Desk scopes used by its tools, knowledge connector, organization picker, and webhook trigger — the same Desk scope list on both connection types:"
    }), "\n", _jsx(_components.pre, {
      "data-language": "text",
      "data-code": "Desk.tickets.READ\nDesk.tickets.CREATE\nDesk.tickets.UPDATE\nDesk.contacts.READ\nDesk.contacts.CREATE\nDesk.contacts.UPDATE\nDesk.accounts.READ\nDesk.accounts.CREATE\nDesk.accounts.UPDATE\nDesk.search.READ\nDesk.departments.READ\nDesk.agents.READ\nDesk.basic.READ\nDesk.articles.READ\nDesk.organization.READ\nDesk.webhooks.CREATE\nDesk.webhooks.DELETE",
      children: _jsx(_components.code, {
        children: "Desk.tickets.READ\nDesk.tickets.CREATE\nDesk.tickets.UPDATE\nDesk.contacts.READ\nDesk.contacts.CREATE\nDesk.contacts.UPDATE\nDesk.accounts.READ\nDesk.accounts.CREATE\nDesk.accounts.UPDATE\nDesk.search.READ\nDesk.departments.READ\nDesk.agents.READ\nDesk.basic.READ\nDesk.articles.READ\nDesk.organization.READ\nDesk.webhooks.CREATE\nDesk.webhooks.DELETE\n"
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Sim sends this list on every token request, so there is nothing to pre-configure on the Self Client itself. The ", _jsx(_components.code, {
        children: "aaaserver.profile.READ"
      }), " scope Sim requests on the interactive OAuth flow is deliberately left off this grant — it is an Accounts ", _jsx(_components.em, {
        children: "profile"
      }), " scope, and this grant never calls the Accounts profile endpoint; identity is synthesized from the organization ID. If Zoho rejects the request with an invalid-scope error, the Self Client's owner does not have access to one of the Desk modules above in that organization."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "Desk.articles.READ"
      }), " supports the knowledge connector, and ", _jsx(_components.code, {
        children: "Desk.organization.READ"
      }), " supports the organization picker. ", _jsx(_components.code, {
        children: "Desk.webhooks.CREATE"
      }), " and ", _jsx(_components.code, {
        children: "Desk.webhooks.DELETE"
      }), " belong to the trigger, which runs on an OAuth connection only (see ", _jsx(_components.a, {
        href: "#triggers-still-need-oauth",
        children: "Triggers"
      }), " below). A Free or Standard Desk plan may reject those scopes because webhooks require Professional or higher."]
    }), "\n", _jsxs(_components.p, {
      children: ["A scope that is granted but insufficient surfaces at run time as a ", _jsx(_components.code, {
        children: "4xx"
      }), " from the Zoho Desk API naming the scope problem."]
    }), "\n", _jsx(_components.h3, {
      id: "5-protect-the-client-secret",
      children: "5. Protect the client secret"
    }), "\n", _jsx(_components.p, {
      children: "The client secret can mint access tokens for the configured Zoho Desk organization and requested scopes. Treat it like a password — do not commit it to source control or share it publicly. Sim encrypts it at rest."
    }), "\n", _jsx(_components.p, {
      children: "Regenerating or revoking the Self Client in the Zoho API Console invalidates the stored pair immediately. If you rotate it, update the credential in Sim right away."
    }), "\n", _jsx(_components.h2, {
      id: "adding-the-self-client-to-sim",
      children: "Adding the Self Client to Sim"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.strong, {
            children: "Integrations"
          }), " from your workspace sidebar"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Search for \"Zoho Desk\" and open it, then click ", _jsx(_components.strong, {
            children: "Add to Sim"
          }), " and choose ", _jsx(_components.strong, {
            children: "Add Self Client"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In the ", _jsx(_components.strong, {
            children: "Add Zoho Desk Self Client"
          }), " dialog, paste the ", _jsx(_components.strong, {
            children: "Client ID"
          }), ", the ", _jsx(_components.strong, {
            children: "Client secret"
          }), ", and the numeric ", _jsx(_components.strong, {
            children: "Organization ID"
          }), ". Pick your region from the ", _jsx(_components.strong, {
            children: "Data center"
          }), " dropdown — leaving it unset uses the United States. Optionally set a display name and description"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Add Self Client"
          }), ". Sim verifies the credentials by minting a real access token from Zoho — if it fails, the error tells you whether Zoho rejected the credentials or couldn't be reached."]
        })
      })]
    }), "\n", _jsx(_components.h2, {
      id: "using-the-self-client-in-workflows",
      children: "Using the Self Client in workflows"
    }), "\n", _jsx(_components.p, {
      children: "Add a Zoho Desk block to your workflow. In the credential dropdown, your Self Client appears alongside any OAuth credentials. Choose the operation and configure its inputs.\nThe block calls the Zoho Desk REST API with a freshly minted access token — the same requests as the OAuth flow, so the Zoho Desk tools work the same way, subject to the scopes above."
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Get Attachment"
      }), " has not been verified with this Self Client flow. If it returns a scope error, contact support with the operation and error details; the requested scope list is managed by Sim."]
    }), "\n", _jsx(_components.h3, {
      id: "triggers-still-need-oauth",
      children: "Triggers still need OAuth"
    }), "\n", _jsxs(_components.p, {
      children: ["The Zoho Desk ", _jsx(_components.strong, {
        children: "trigger"
      }), " provisions and tears down its own webhook subscription against your Desk organization, and that provisioning path currently runs only against a personal OAuth connection. Connect a Zoho Desk account through OAuth for triggers, and use the Self Client for the blocks that read and update tickets."]
    }), "\n", _jsx(_components.p, {
      children: "Because the OAuth flow is US-only, an organization outside the US data center can use Zoho Desk blocks through a Self Client but cannot use the Zoho Desk trigger."
    }), "\n", _jsx(_components.h2, {
      id: "token-behavior",
      children: "Token behavior"
    }), "\n", _jsxs(_components.p, {
      children: ["Access tokens minted from a Self Client live for one hour and there is ", _jsx(_components.strong, {
        children: "no refresh token"
      }), " — Sim mints a new token whenever one is needed, and caches the current one until it is close to expiry. Two events invalidate the stored credential:"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Revoking or deleting the Self Client"
        }), " in the Zoho API Console — no new tokens can be minted"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Regenerating the client secret"
        }), " — the stored pair stops working; paste the new secret into the credential in Sim"]
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "troubleshoot-connection-errors",
      children: "Troubleshoot connection errors"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Error"
          }), _jsx(_components.th, {
            children: "Check"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "invalid_client"
            })
          }), _jsxs(_components.td, {
            children: ["Copy the Client ID and secret again. Confirm the client is a Self Client and that its API Console region matches ", _jsx(_components.strong, {
              children: "Data center"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "invalid_grant"
            }), " or ", _jsx(_components.code, {
              children: "unsupported_grant_type"
            })]
          }), _jsxs(_components.td, {
            children: ["Use a Self Client that supports the ", _jsx(_components.code, {
              children: "client_credentials"
            }), " grant."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "missing_org_info"
            }), ", ", _jsx(_components.code, {
              children: "invalid_soid"
            }), ", or ", _jsx(_components.code, {
              children: "invalid_org"
            })]
          }), _jsxs(_components.td, {
            children: ["Copy the numeric Organization ID from the intended Desk portal and confirm the region. Sim already adds ", _jsx(_components.code, {
              children: "ZohoDesk."
            }), "; adding that prefix again does not change the organization."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "invalid_scope"
            }), " or a scope-related API error"]
          }), _jsx(_components.td, {
            children: "Confirm the client owner can access the required Desk modules and that the plan supports them. Sim manages the requested scope list; contact support with the operation and error details if it still fails."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["For this connection, Sim uses ", _jsx(_components.a, {
        href: "https://www.zoho.com/developer/oauth/self-client/overview.html",
        children: "Zoho's Self Client client-credentials flow"
      }), ", which returns no refresh token. External setup is documented by Zoho; a successful connection and representative workflow calls are still needed to verify access for your portal."]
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
