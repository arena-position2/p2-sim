import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {Step, Steps} from '@/components/ui/steps';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    p: "p",
    strong: "strong",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsx(_components.p, {
      children: "Connect Pipedrive with an API token for one user in one company. The token uses that user's data access and remains valid until it is regenerated or the user loses access."
    }), "\n", _jsx(_components.p, {
      children: "The token carries the full data access of the Pipedrive user it belongs to, in that one company. For production workflows, create it from a dedicated Pipedrive user so a teammate leaving or regenerating their token doesn't break your automations."
    }), "\n", _jsx(_components.h2, {
      id: "prerequisites",
      children: "Prerequisites"
    }), "\n", _jsx(_components.p, {
      children: "In Sim, you need workspace write access and permission to manage integrations."
    }), "\n", _jsx(_components.p, {
      children: "Any Pipedrive user with API access enabled can copy their token. If the API page is hidden, a Pipedrive admin may have disabled API access for non-admin users — an admin can enable it from the company's user settings."
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Each user has exactly ", _jsx(_components.strong, {
          children: "one"
        }), " active API token per company. Regenerating it immediately invalidates the old value everywhere it's used, with no grace period. If the token is shared with other integrations, coordinate before regenerating."]
      })
    }), "\n", _jsx(_components.h2, {
      id: "finding-the-api-token",
      children: "Finding the API token"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In Pipedrive, click your profile picture in the top right, then ", _jsx(_components.strong, {
            children: "Personal preferences"
          }), " → ", _jsx(_components.strong, {
            children: "API"
          }), " — or go directly to ", _jsx(_components.code, {
            children: "https://app.pipedrive.com/settings/api"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Copy ", _jsx(_components.strong, {
            children: "Your personal API token"
          }), " (generate one if the field is empty)"]
        })
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "The API token grants everything its user can see and do in Pipedrive. Treat it like a password — do not commit it to source control or share it publicly. Sim encrypts the token at rest."
      })
    }), "\n", _jsx(_components.h2, {
      id: "adding-the-api-token-to-sim",
      children: "Adding the API token to Sim"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.strong, {
            children: "Integrations"
          }), " from your workspace sidebar"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Search for \"Pipedrive\" and open it, then click ", _jsx(_components.strong, {
            children: "Add to Sim"
          }), " and choose ", _jsx(_components.strong, {
            children: "Add API token"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Paste the ", _jsx(_components.strong, {
            children: "API token"
          }), ", and optionally set a display name and description"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Add API token"
          }), ". Sim verifies the token against Pipedrive (", _jsx(_components.code, {
            children: "GET /v1/users/me"
          }), ") and names the credential after the Pipedrive user and company — if verification fails, you'll see a specific error explaining what went wrong."]
        })
      })]
    }), "\n", _jsx(_components.h2, {
      id: "using-the-api-token-in-workflows",
      children: "Using the API token in workflows"
    }), "\n", _jsx(_components.p, {
      children: "Add a Pipedrive block to your workflow. In the credential dropdown, your Pipedrive API token appears alongside any OAuth credentials. Choose the operation and configure its inputs."
    }), "\n", _jsxs(_components.p, {
      children: ["Sim sends the token in Pipedrive's ", _jsx(_components.code, {
        children: "x-api-token"
      }), " header (the documented scheme for personal API tokens), so every Pipedrive tool works unchanged."]
    }), "\n", _jsx(_components.p, {
      children: "Pipedrive gives API-token traffic lower burst rate limits than OAuth (roughly a quarter of the OAuth allowance, by plan), and every company shares one daily API budget across all users and both auth methods. Heavy workflow schedules can eat into the budget your other Pipedrive integrations use."
    }), "\n", _jsx(_components.h2, {
      id: "rotating-the-token",
      children: "Rotating the token"
    }), "\n", _jsxs(_components.p, {
      children: ["Pipedrive tokens don't expire on a schedule. To rotate one, regenerate it on the same ", _jsx(_components.strong, {
        children: "Personal preferences"
      }), " → ", _jsx(_components.strong, {
        children: "API"
      }), " page, then paste the new value into the credential in Sim right away — the old token stops working the moment a new one is generated."]
    }), "\n", _jsx(_components.h2, {
      id: "verify-feature-access",
      children: "Verify feature access"
    }), "\n", _jsx(_components.p, {
      children: "Run a read action, then test the operations the workflow needs. The token uses its owner's access in one company and has no scopes to narrow it. A valid credential does not enable plan-restricted features such as Mailbox or Projects. If the issuing user is deactivated or loses company access, replace the token with one from an active account and update Sim."
    }), "\n", _jsxs(_components.p, {
      children: ["See Pipedrive's ", _jsx(_components.a, {
        href: "https://pipedrive.readme.io/docs/core-api-concepts-authentication",
        children: "authentication"
      }), " and ", _jsx(_components.a, {
        href: "https://pipedrive.readme.io/docs/core-api-concepts-rate-limiting",
        children: "rate-limit reference"
      }), ". Search endpoints have their own burst limit, so the general API-token/OAuth comparison does not apply to every action."]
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
