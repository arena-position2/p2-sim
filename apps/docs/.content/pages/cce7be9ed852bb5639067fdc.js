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
      children: "Connect Linear with a personal API key. The key's permissions and team restrictions determine which operations and records the workflow can access."
    }), "\n", _jsxs(_components.p, {
      children: ["Keys are bound to the user who creates them: every action a workflow takes is attributed to that user, and the key stops working if the user is deactivated or leaves the workspace. For production workflows, create the key from a dedicated service user (e.g. ", _jsx(_components.code, {
        children: "sim-bot@yourcompany.com"
      }), ") rather than a personal account."]
    }), "\n", _jsx(_components.h2, {
      id: "prerequisites",
      children: "Prerequisites"
    }), "\n", _jsxs(_components.p, {
      children: ["A Linear account that is allowed to create API keys. Workspace admins can disable API-key creation for members (", _jsx(_components.strong, {
        children: "Settings"
      }), " → ", _jsx(_components.strong, {
        children: "Administration"
      }), " → ", _jsx(_components.strong, {
        children: "API"
      }), " → ", _jsx(_components.strong, {
        children: "Member API keys"
      }), ") — if the option is missing for you, ask an admin, or have an admin create the key (the restriction doesn't apply to admins)."]
    }), "\n", _jsx(_components.h2, {
      id: "creating-the-api-key",
      children: "Create the API key"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Log in as the service user, open Linear ", _jsx(_components.strong, {
            children: "Settings"
          }), ", and go to ", _jsx(_components.strong, {
            children: "Account → Security & Access → Personal API keys"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "New API key"
          }), " and give it a label (e.g. ", _jsx(_components.code, {
            children: "Sim Integration"
          }), ")"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Choose the key's permissions. Grant ", _jsx(_components.strong, {
            children: "Read"
          }), " for connection validation and add the write, administrative, or creation permissions required by your workflow. Restrict it to the teams the workflow needs; operations outside those teams will fail"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Copy the key — it starts with ", _jsx(_components.code, {
            children: "lin_api_"
          }), " — and store it somewhere safe."]
        })
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "The API key is limited by the creating user's access and any permissions or team restrictions selected for the key. Treat it like a password — do not commit it to source control or share it publicly. Sim encrypts the key at rest."
      })
    }), "\n", _jsx(_components.h2, {
      id: "adding-the-api-key-to-sim",
      children: "Add the API key to Sim"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.strong, {
            children: "Integrations"
          }), " from your workspace sidebar"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Search for \"Linear\" and open it, then click ", _jsx(_components.strong, {
            children: "Add to Sim"
          }), " and choose ", _jsx(_components.strong, {
            children: "Add API key"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Paste the API key (", _jsx(_components.code, {
            children: "lin_api_..."
          }), ") and optionally set a display name and description"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Add API key"
          }), ". Sim verifies the key by querying Linear’s ", _jsx(_components.code, {
            children: "viewer"
          }), " and ", _jsx(_components.code, {
            children: "organization"
          }), " — if it fails, you'll see a specific error explaining what went wrong."]
        })
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "The key must be able to read its own user to pass connection validation. Grant write permissions only for workflows that write, and include the teams those workflows need. Successful validation does not prove access to every operation."
      })
    }), "\n", _jsx(_components.h2, {
      id: "using-the-credential-in-workflows",
      children: "Use the credential in workflows"
    }), "\n", _jsx(_components.p, {
      children: "Add a Linear block to your workflow. In the credential dropdown, select the saved Linear API key. Configure the operation and its required fields."
    }), "\n", _jsxs(_components.p, {
      children: ["The block calls Linear's GraphQL API (", _jsx(_components.code, {
        children: "api.linear.app/graphql"
      }), ") with the key. Everything the workflow does — creating issues, adding comments, updating projects — is attributed to the user who created the key."]
    }), "\n", _jsx(_components.h2, {
      id: "rotate-keys-and-handle-permission-failures",
      children: "Rotate keys and handle permission failures"
    }), "\n", _jsx(_components.p, {
      children: "Personal API keys are tied to their creating user; a dedicated service user gives the workflow a stable attribution identity. The key identifies its workspace, so no workspace domain is required."
    }), "\n", _jsx(_components.p, {
      children: "If connection validation succeeds but an operation fails, inspect the key’s permissions and team restrictions. Validation reads the authenticated user and organization; it does not prove access to writes or every team. Create a key with the required permissions, update the credential in Sim, and verify the failing operation."
    }), "\n", _jsxs(_components.p, {
      children: ["Rotate by creating a replacement key, updating Sim, testing the workflow, and then deleting the old key. Keep the owning account active: deactivating or removing it can invalidate access. Review ", _jsx(_components.a, {
        href: "https://linear.app/docs/api-and-webhooks",
        children: "Linear’s API-key permissions"
      }), " when granting or revoking keys."]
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
