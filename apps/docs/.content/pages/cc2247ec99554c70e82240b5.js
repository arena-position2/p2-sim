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
      children: "Connect ClickUp with a personal API token. The workflow acts with the permissions of the user who created the token."
    }), "\n", _jsxs(_components.p, {
      children: ["Tokens are bound to the user who creates them: every action a workflow takes is attributed to that user, and workflows can lose access if the user is deactivated or removed from a workspace. For production workflows, create the token from a dedicated service user (e.g. ", _jsx(_components.code, {
        children: "sim-bot@yourcompany.com"
      }), ") rather than a personal account."]
    }), "\n", _jsx(_components.h2, {
      id: "prerequisites",
      children: "Prerequisites"
    }), "\n", _jsx(_components.p, {
      children: "In Sim, you need workspace write access and permission to manage integrations."
    }), "\n", _jsx(_components.p, {
      children: "A ClickUp account with access to the workspaces your workflows need. Any user can generate a personal API token from their settings."
    }), "\n", _jsx(_components.h2, {
      id: "creating-the-api-token",
      children: "Creating the API token"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Log in as the service user, click your avatar in ClickUp, and open ", _jsx(_components.strong, {
            children: "Settings"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In the sidebar, go to ", _jsx(_components.strong, {
            children: "Apps"
          }), ", then find ", _jsx(_components.strong, {
            children: "API Token"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Generate"
          }), " to create your personal token"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Copy the token — it starts with ", _jsx(_components.code, {
            children: "pk_"
          }), " — and store it somewhere safe."]
        })
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "The API token carries the creating user's full access to every workspace they belong to. Treat it like a password — do not commit it to source control or share it publicly. Sim encrypts the token at rest."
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
          children: ["Search for \"ClickUp\" and open it, then click ", _jsx(_components.strong, {
            children: "Add to Sim"
          }), " and choose ", _jsx(_components.strong, {
            children: "Add API token"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Paste the API token (", _jsx(_components.code, {
            children: "pk_..."
          }), ") and optionally set a display name and description"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Add API token"
          }), ". Sim verifies the token by fetching the authorized user from ClickUp — if it fails, you'll see a specific error explaining what went wrong."]
        })
      })]
    }), "\n", _jsx(_components.h2, {
      id: "using-the-credential-in-workflows",
      children: "Using the credential in workflows"
    }), "\n", _jsxs(_components.p, {
      children: ["Add a ClickUp block to your workflow. In the credential dropdown, select the saved ClickUp API token. Choose the operation and configure its inputs.\nThe block calls the ClickUp API (", _jsx(_components.code, {
        children: "api.clickup.com"
      }), ") with the token. Everything the workflow does — creating tasks, adding comments, uploading attachments — is attributed to the user who created the token."]
    }), "\n", _jsx(_components.h2, {
      id: "verify-access-and-rotate-the-token",
      children: "Verify access and rotate the token"
    }), "\n", _jsxs(_components.p, {
      children: ["Run ", _jsx(_components.strong, {
        children: "Get Workspaces"
      }), " to inspect accessible workspaces, then test the task, comment, attachment, or other action your workflow needs. Removing the issuing user's workspace access removes the token's access to that workspace; account deactivation can prevent workflows from authenticating. A dedicated integration user still needs active membership and permissions."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.a, {
        href: "https://developer.clickup.com/docs/authentication",
        children: "Personal API tokens do not expire"
      }), ". To rotate one, select ", _jsx(_components.strong, {
        children: "Regenerate"
      }), " under ", _jsx(_components.strong, {
        children: "Settings → Apps → API Token"
      }), ", then update the saved credential in Sim. Regeneration immediately invalidates the old value, including in other integrations that use it."]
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
