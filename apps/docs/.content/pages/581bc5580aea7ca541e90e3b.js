import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {Step, Steps} from '@/components/ui/steps';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    p: "p",
    pre: "pre",
    strong: "strong",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsx(_components.p, {
      children: "Connect one Webflow site with a site API token. Choose its scopes in the site settings, then add the token to Sim."
    }), "\n", _jsx(_components.h2, {
      id: "prerequisites",
      children: "Prerequisites"
    }), "\n", _jsx(_components.p, {
      children: "In Sim, you need workspace write access and permission to manage integrations."
    }), "\n", _jsxs(_components.p, {
      children: ["Only ", _jsx(_components.strong, {
        children: "site administrators"
      }), " can generate site tokens. Each site allows a maximum of ", _jsx(_components.strong, {
        children: "5 tokens"
      }), " — if you're at the cap, revoke an unused one before creating a token for Sim."]
    }), "\n", _jsx(_components.h2, {
      id: "setting-up-the-site-token",
      children: "Setting up the site token"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open your site's ", _jsx(_components.strong, {
            children: "Site settings"
          }), " and go to ", _jsx(_components.strong, {
            children: "Apps & integrations"
          }), " → ", _jsx(_components.strong, {
            children: "API access"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Generate API token"
          }), " and give it a recognizable name (e.g. ", _jsx(_components.code, {
            children: "sim-workflows"
          }), ")"]
        })
      }), _jsxs(Step, {
        children: [_jsx(_components.p, {
          children: "Select the scopes the token needs. The minimum set for Sim's Webflow blocks is:"
        }), _jsx(_components.pre, {
          "data-language": "text",
          "data-code": "Sites: Read-only\nCMS: Read and write",
          children: _jsx(_components.code, {
            children: "Sites: Read-only\nCMS: Read and write\n"
          })
        }), _jsxs(_components.p, {
          children: ["The picker offers ", _jsx(_components.strong, {
            children: "no access"
          }), ", ", _jsx(_components.strong, {
            children: "read-only"
          }), ", or ", _jsx(_components.strong, {
            children: "read and write"
          }), " per category. ", _jsx(_components.code, {
            children: "Sites: Read-only"
          }), " (", _jsx(_components.code, {
            children: "sites:read"
          }), ") is required for Sim to verify the token when you connect it. ", _jsx(_components.code, {
            children: "CMS: Read and write"
          }), " (", _jsx(_components.code, {
            children: "cms:read"
          }), " + ", _jsx(_components.code, {
            children: "cms:write"
          }), ") covers Sim's Webflow tools — listing, getting, creating, updating, and deleting CMS items. Add other scopes only if you need them"]
        })]
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Copy the token when it's shown. Webflow only displays it once — if you close the dialog, you'll have to generate a new token."
        })
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Site tokens expire after ", _jsx(_components.strong, {
          children: "365 consecutive days of inactivity"
        }), ". An API call before expiry resets the clock, so a workflow that runs regularly resets the inactivity period — but a workflow that sits dormant for a year will start failing with authentication errors. If a workflow runs rarely, set a calendar reminder to run it (or any Webflow block) at least once a year, or check the credential periodically in Sim."]
      })
    }), "\n", _jsx(_components.h2, {
      id: "adding-the-site-token-to-sim",
      children: "Adding the site token to Sim"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.strong, {
            children: "Integrations"
          }), " from your workspace sidebar"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Search for \"Webflow\" and open it, then click ", _jsx(_components.strong, {
            children: "Add to Sim"
          }), " and choose ", _jsx(_components.strong, {
            children: "Add site token"
          })]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Paste the site API token and optionally set a display name and description"
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Add site token"
          }), ". Sim verifies the token by listing the sites it can access — if it fails, you'll see a specific error explaining what went wrong. A token created without the ", _jsx(_components.code, {
            children: "sites:read"
          }), " scope fails this check even if its CMS scopes are correct."]
        })
      })]
    }), "\n", _jsx(_components.p, {
      children: "The token is encrypted before being stored, along with the site it grants access to."
    }), "\n", _jsx(_components.h2, {
      id: "using-the-credential-in-workflows",
      children: "Using the credential in workflows"
    }), "\n", _jsxs(_components.p, {
      children: ["Add a Webflow block to your workflow. In the credential dropdown, select the saved Webflow site token. Choose the operation and configure its inputs.\nThe block calls Webflow's Data API (", _jsx(_components.code, {
        children: "api.webflow.com/v2/..."
      }), ") using the token. It can only reach collections and items belonging to the token's site — pointing a block at a different site's collection fails with an access error."]
    }), "\n", _jsx(_components.h2, {
      id: "verify-access-and-rotate-the-token",
      children: "Verify access and rotate the token"
    }), "\n", _jsx(_components.p, {
      children: "Read an item from the token's site, then test any required CMS writes. A token cannot access another site's collections. Use separate site tokens for multiple sites, or use OAuth when appropriate."
    }), "\n", _jsx(_components.p, {
      children: "Scopes are fixed when the token is created. If you need wider access, generate a replacement with the required scopes, update the saved credential in Sim, test the workflow, then revoke the old token. Keep the five-token limit in mind. A missing scope can produce an authorization error even when the token is valid."
    }), "\n", _jsxs(_components.p, {
      children: ["See Webflow's ", _jsx(_components.a, {
        href: "https://developers.webflow.com/data/reference/authentication/site-token",
        children: "site-token guide"
      }), " for scope selection, inactivity expiration, and revocation."]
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
