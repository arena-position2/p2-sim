import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {Step, Steps} from '@/components/ui/steps';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    h3: "h3",
    p: "p",
    pre: "pre",
    strong: "strong",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsx(_components.p, {
      children: "Use an Airtable personal access token (PAT) to connect with explicit scopes and base access. The token can only perform actions allowed by both its scopes and its owner's Airtable permissions."
    }), "\n", _jsxs(_components.p, {
      children: ["On Airtable Enterprise Scale plans, admins can create the same tokens from a dedicated ", _jsx(_components.strong, {
        children: "service account"
      }), " in the Admin Panel. Those tokens are wire-identical to personal access tokens and are the better choice for organization-level use: they can continue working when an employee leaves, provided the service account retains its access."]
    }), "\n", _jsx(_components.h2, {
      id: "prerequisites",
      children: "Prerequisites"
    }), "\n", _jsx(_components.p, {
      children: "In Sim, you need workspace write access and permission to manage integrations."
    }), "\n", _jsx(_components.p, {
      children: "Any Airtable user can create a personal access token for the bases they have access to. Keep in mind the token is capped by its creator's own permissions — a PAT created by a read-only collaborator cannot write, no matter which scopes it has. Create the token from an account with the access level your workflows need."
    }), "\n", _jsx(_components.p, {
      children: "For service-account tokens, you need an Enterprise Scale plan and an admin with access to the Admin Panel."
    }), "\n", _jsx(_components.h2, {
      id: "creating-the-token",
      children: "Creating the token"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.a, {
            href: "https://airtable.com/create/tokens",
            children: "airtable.com/create/tokens"
          }), " and click ", _jsx(_components.strong, {
            children: "Create token"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Give the token a name (e.g. ", _jsx(_components.code, {
            children: "sim-airtable-bot"
          }), ")"]
        })
      }), _jsxs(Step, {
        children: [_jsx(_components.p, {
          children: "Add the scopes your workflows need. The full set Sim's Airtable tools and triggers use is:"
        }), _jsx(_components.pre, {
          "data-language": "text",
          "data-code": "data.records:read\ndata.records:write\nschema.bases:read\nuser.email:read\nwebhook:manage",
          children: _jsx(_components.code, {
            children: "data.records:read\ndata.records:write\nschema.bases:read\nuser.email:read\nwebhook:manage\n"
          })
        }), _jsxs(_components.p, {
          children: ["Reading records needs ", _jsx(_components.code, {
            children: "data.records:read"
          }), "; creating, updating, upserting, and deleting records need ", _jsx(_components.code, {
            children: "data.records:write"
          }), "; listing bases and tables and reading base schemas need ", _jsx(_components.code, {
            children: "schema.bases:read"
          }), "; ", _jsx(_components.code, {
            children: "user.email:read"
          }), " lets Sim show the token owner's email as the credential name; and ", _jsx(_components.code, {
            children: "webhook:manage"
          }), " is only needed if you use Airtable triggers in Sim."]
        })]
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Under ", _jsx(_components.strong, {
            children: "Access"
          }), ", add the bases or entire workspaces the token should reach. The token can only see what you list here — a token with all five scopes but no base access can't read anything."]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Create token"
          }), " and copy it when it's shown. Airtable only displays it once — if you close the dialog, you'll have to regenerate it."]
        })
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "The token grants access to the bases you authorize. Treat it like a password — do not commit it to source control or share it publicly. Sim encrypts the token at rest."
      })
    }), "\n", _jsx(_components.h3, {
      id: "enterprise-scale-service-account-tokens",
      children: "Enterprise Scale: service account tokens"
    }), "\n", _jsxs(_components.p, {
      children: ["On Enterprise Scale plans, create the service account in the ", _jsx(_components.strong, {
        children: "Admin Panel"
      }), ", then create its token from ", _jsx(_components.strong, {
        children: "Personal access tokens"
      }), ". Choose scopes and base access as above and paste the resulting token into the same field in Sim. The token belongs to the service account; keep that account's access in place when managing team membership."]
    }), "\n", _jsx(_components.p, {
      children: "Enterprise organizations can enable \"Block API access to organization-owned bases and workspaces\". If your organization uses this setting, the service account must be allowlisted or every call fails despite a valid token."
    }), "\n", _jsx(_components.h2, {
      id: "adding-the-personal-access-token-to-sim",
      children: "Adding the personal access token to Sim"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.strong, {
            children: "Integrations"
          }), " from your workspace sidebar"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Search for \"Airtable\" and open it, then click ", _jsx(_components.strong, {
            children: "Add to Sim"
          }), " and choose ", _jsx(_components.strong, {
            children: "Add personal access token"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Paste the ", _jsx(_components.strong, {
            children: "Personal access token"
          }), ", and optionally set a display name and description"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Add personal access token"
          }), ". Sim verifies the token by calling Airtable's ", _jsx(_components.code, {
            children: "whoami"
          }), " endpoint — if it fails, you'll see a specific error explaining what went wrong."]
        })
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Validation only proves the token is real — Airtable doesn't expose a PAT's scopes or base access for inspection. A token that validates fine can still fail every tool call if you skipped a scope or forgot to grant base access. If a block returns a 403 (", _jsx(_components.code, {
          children: "INVALID_PERMISSIONS"
        }), ") or an unexpected 404 (", _jsx(_components.code, {
          children: "NOT_FOUND"
        }), "), check the token's scopes and base access first."]
      })
    }), "\n", _jsx(_components.h2, {
      id: "using-the-credential-in-workflows",
      children: "Using the credential in workflows"
    }), "\n", _jsx(_components.p, {
      children: "Add an Airtable block to your workflow. In the credential dropdown, select the saved Airtable personal access token. Choose the operation and configure its inputs.\nRun a read operation against a base you granted to the token. If your workflow writes records or uses triggers, test those operations too; successful connection validation does not check all required scopes or base access."
    }), "\n", _jsx(_components.h2, {
      id: "rotate-or-revoke-the-token",
      children: "Rotate or revoke the token"
    }), "\n", _jsx(_components.p, {
      children: "Airtable PATs remain active until deleted or regenerated, but their access also depends on the owner's current base and workspace permissions. A service-account PAT belongs to that service account; keep its grants in place."
    }), "\n", _jsx(_components.p, {
      children: "Create a replacement with the same scopes and resource access, update the saved credential in Sim, and run a read and any required write or trigger operation. Delete the old token after those checks pass. Regenerating an existing token invalidates its old value immediately."
    }), "\n", _jsxs(_components.p, {
      children: ["See Airtable's ", _jsx(_components.a, {
        href: "https://support.airtable.com/docs/airtable-api-key-deprecation-notice",
        children: "personal access token guide"
      }), " and ", _jsx(_components.a, {
        href: "https://support.airtable.com/articles/7043107100-service-accounts-overview",
        children: "service-account setup"
      }), "."]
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
