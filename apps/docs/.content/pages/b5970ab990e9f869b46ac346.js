import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {Step, Steps} from '@/components/ui/steps';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    h3: "h3",
    li: "li",
    p: "p",
    strong: "strong",
    ul: "ul",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsx(_components.p, {
      children: "Sim accepts an Asana service account token or a personal access token. Service accounts use a separate bot identity; personal access tokens use the permissions of the user who created them."
    }), "\n", _jsx(_components.p, {
      children: "There are two ways to get a token, and both work in Sim:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Service account token"
        }), " (recommended for teams) — available on Asana ", _jsx(_components.strong, {
          children: "Enterprise"
        }), " and ", _jsx(_components.strong, {
          children: "Enterprise+"
        }), " plans, created by a super admin in the Admin Console."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Personal access token (PAT)"
        }), " — created from a user account when the organization’s API policy permits it. For production workflows, create it from a dedicated bot account rather than a personal one."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Paste either token into the same field in Sim. Asana treats tokens as opaque; their format can change."
    }), "\n", _jsx(_components.h2, {
      id: "option-a-service-account-token-enterprise--enterprise",
      children: "Option A: Service account token (Enterprise / Enterprise+)"
    }), "\n", _jsx(_components.h3, {
      id: "prerequisites",
      children: "Prerequisites"
    }), "\n", _jsxs(_components.p, {
      children: ["You need an Asana ", _jsx(_components.strong, {
        children: "super admin"
      }), " on an ", _jsx(_components.strong, {
        children: "Enterprise"
      }), " or ", _jsx(_components.strong, {
        children: "Enterprise+"
      }), " plan. Service accounts are an organization-level feature — regular users cannot create them."]
    }), "\n", _jsx(_components.h3, {
      id: "create-the-service-account",
      children: "Create the service account"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open the Asana ", _jsx(_components.strong, {
            children: "Admin Console"
          }), " and go to ", _jsx(_components.strong, {
            children: "Apps"
          }), " → ", _jsx(_components.strong, {
            children: "Service accounts"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Add service account"
          }), ", give it a name (e.g. ", _jsx(_components.code, {
            children: "Sim Integration"
          }), ") — this is the name that will appear on tasks and comments the workflows create"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Grant the service account ", _jsx(_components.strong, {
            children: "Full Permissions"
          }), ". Scoped service accounts (for example, ones limited to User Provisioning / SCIM) cannot call the standard Asana API and will fail when you connect them to Sim"]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Copy the token when it's shown. Asana only displays it once — if you lose it, you'll have to regenerate it — plan to update the credential in Sim at the same time, since the old token stops working once it's replaced."
        })
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["A service account with ", _jsx(_components.strong, {
          children: "Full Permissions"
        }), " has organization-wide access to all data in your Asana organization, including private projects. Treat the token like an admin password."]
      })
    }), "\n", _jsx(_components.h2, {
      id: "option-b-personal-access-token",
      children: "Option B: Personal access token"
    }), "\n", _jsxs(_components.p, {
      children: ["If you're not on an Enterprise plan, a personal access token works identically on the wire. For production workflows, create a dedicated bot user account (e.g. ", _jsx(_components.code, {
        children: "sim-bot@yourcompany.com"
      }), ") and generate the PAT from that account — a PAT is tied to the user who created it, inherits only that user's permissions, and stops working if the user is deprovisioned."]
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Log in as the bot account and open the developer console at ", _jsx(_components.a, {
            href: "https://app.asana.com/0/my-apps",
            children: "app.asana.com/0/my-apps"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "+ Create new token"
          }), ", give it a name that describes its use (e.g. ", _jsx(_components.code, {
            children: "Sim Integration"
          }), "), and click ", _jsx(_components.strong, {
            children: "Create token"
          })]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Copy the token immediately — Asana only shows it once."
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Add the bot account to the workspaces and projects your workflows need. A PAT can only see what its user can see."
        })
      })]
    }), "\n", _jsx(_components.h2, {
      id: "adding-the-token-to-sim",
      children: "Add the token to Sim"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.strong, {
            children: "Integrations"
          }), " from your workspace sidebar"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Search for \"Asana\" and open it, then click ", _jsx(_components.strong, {
            children: "Add to Sim"
          }), " and choose ", _jsx(_components.strong, {
            children: "Add access token"
          })]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Paste the token — service account token or personal access token, both work in the same field — and optionally set a display name and description"
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Add access token"
          }), ". Sim verifies it with Asana’s ", _jsx(_components.code, {
            children: "/users/me"
          }), " endpoint. Validation does not test every project or operation."]
        })
      })]
    }), "\n", _jsx(_components.p, {
      children: "If a new token is rejected, check that it was copied correctly, has the required permissions, and is allowed by organization policy. Retry a transient provider failure; replace a revoked or expired token."
    }), "\n", _jsx(_components.p, {
      children: "The token is encrypted before being stored."
    }), "\n", _jsx(_components.h2, {
      id: "using-the-service-account-in-workflows",
      children: "Use the service account in workflows"
    }), "\n", _jsx(_components.p, {
      children: "Add an Asana block to your workflow. In the credential dropdown, your Asana service account appears alongside any OAuth credentials. Configure the operation and its required fields."
    }), "\n", _jsxs(_components.p, {
      children: ["The block calls the Asana API (", _jsx(_components.code, {
        children: "app.asana.com/api/1.0"
      }), ") with the token as a standard Bearer credential. There's no impersonation step — the token acts as itself: the service account identity, or the bot user for a PAT."]
    }), "\n", _jsx(_components.h2, {
      id: "token-lifecycle-and-recovery",
      children: "Token lifecycle and recovery"
    }), "\n", _jsxs(_components.p, {
      children: ["Service-account tokens act as the organization’s bot identity; PATs act as their creating user. The token is the only credential field: workspace and project IDs are block parameters, and requests use Bearer authentication at ", _jsx(_components.code, {
        children: "app.asana.com/api/1.0"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["PATs are persistent by default, but organization policy can require expiration. Revocation, regeneration, user deprovisioning, or a configured expiry can invalidate a credential. For a ", _jsx(_components.code, {
        children: "401"
      }), ", check the token’s current status and replace it in Sim when needed. Regenerating a service-account token invalidates its predecessor, so update Sim promptly and account for runs during rotation. See ", _jsx(_components.a, {
        href: "https://developers.asana.com/docs/personal-access-token",
        children: "Asana’s token guidance"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["A scoped service account for SCIM or audit access cannot be substituted for a full-permission credential for these standard API operations. All workflows sharing one token also share its ", _jsx(_components.a, {
        href: "https://developers.asana.com/docs/rate-limits",
        children: "rate limits"
      }), "; handle HTTP ", _jsx(_components.code, {
        children: "429"
      }), " and respect ", _jsx(_components.code, {
        children: "Retry-After"
      }), " before retrying."]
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
