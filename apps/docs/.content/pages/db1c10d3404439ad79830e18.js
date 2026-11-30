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
      children: "Connect Attio with a workspace API key created by an admin. Select scopes for the records and operations your workflows need."
    }), "\n", _jsx(_components.h2, {
      id: "prerequisites",
      children: "Prerequisites"
    }), "\n", _jsx(_components.p, {
      children: "In Sim, you need workspace write access and permission to manage integrations."
    }), "\n", _jsxs(_components.p, {
      children: ["You need an Attio ", _jsx(_components.strong, {
        children: "workspace admin"
      }), ". Only admins can create and manage access tokens."]
    }), "\n", _jsx(_components.h2, {
      id: "creating-the-api-key",
      children: "Creating the API key"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.strong, {
            children: "Workspace settings"
          }), " in Attio (dropdown beside your workspace name) and go to the ", _jsx(_components.strong, {
            children: "Developers"
          }), " tab"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "New access token"
          }), " and give it a name (e.g. ", _jsx(_components.code, {
            children: "Sim Integration"
          }), ")"]
        })
      }), _jsxs(Step, {
        children: [_jsx(_components.p, {
          children: "Select the scopes the key needs. To match everything Sim's Attio blocks can do, grant:"
        }), _jsx(_components.pre, {
          "data-language": "text",
          "data-code": "record_permission     (read-write)\nobject_configuration  (read-write)\nlist_configuration    (read-write)\nlist_entry            (read-write)\nnote                  (read-write)\ntask                  (read-write)\ncomment               (read-write)\nuser_management       (read)\nwebhook               (read-write)",
          children: _jsx(_components.code, {
            children: "record_permission     (read-write)\nobject_configuration  (read-write)\nlist_configuration    (read-write)\nlist_entry            (read-write)\nnote                  (read-write)\ntask                  (read-write)\ncomment               (read-write)\nuser_management       (read)\nwebhook               (read-write)\n"
          })
        }), _jsxs(_components.p, {
          children: ["Record and object tools need ", _jsx(_components.code, {
            children: "record_permission"
          }), " plus ", _jsx(_components.code, {
            children: "object_configuration"
          }), "; list tools need ", _jsx(_components.code, {
            children: "list_configuration"
          }), " and ", _jsx(_components.code, {
            children: "list_entry"
          }), "; note, task, comment, and webhook tools need their respective scopes; member lookups need ", _jsx(_components.code, {
            children: "user_management:read"
          }), "."]
        })]
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Copy the key and store it somewhere safe."
        })
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "The API key grants access to your Attio workspace. Treat it like a password — do not commit it to source control or share it publicly. Sim encrypts the key at rest."
      })
    }), "\n", _jsx(_components.h2, {
      id: "adding-the-api-key-to-sim",
      children: "Adding the API key to Sim"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.strong, {
            children: "Integrations"
          }), " from your workspace sidebar"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Search for \"Attio\" and open it, then click ", _jsx(_components.strong, {
            children: "Add to Sim"
          }), " and choose ", _jsx(_components.strong, {
            children: "Add API key"
          })]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Paste the API key and optionally set a display name and description"
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Add API key"
          }), ". Sim verifies the key by calling Attio's ", _jsx(_components.code, {
            children: "/v2/self"
          }), " endpoint — if it fails, you'll see a specific error explaining what went wrong."]
        })
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "A key with missing scopes still validates successfully — the validation endpoint is reachable with any live key. Check the scopes granted to the key in Attio: tools whose scopes are missing will fail at run time with permission errors."
      })
    }), "\n", _jsx(_components.h2, {
      id: "using-the-credential-in-workflows",
      children: "Using the credential in workflows"
    }), "\n", _jsxs(_components.p, {
      children: ["Add an Attio block to your workflow. In the credential dropdown, select the saved Attio API key. Choose the operation and configure its inputs.\nThe block calls the Attio API (", _jsx(_components.code, {
        children: "api.attio.com/v2"
      }), ") with the key as a standard Bearer credential, with whatever scopes the admin granted the key."]
    }), "\n", _jsx(_components.h2, {
      id: "verify-access-and-rotate-the-key",
      children: "Verify access and rotate the key"
    }), "\n", _jsxs(_components.p, {
      children: ["Run the operations your workflow needs. If an operation returns a permission error, an admin can edit the key's scopes in ", _jsx(_components.strong, {
        children: "Workspace settings → Developers"
      }), " without rotating it."]
    }), "\n", _jsxs(_components.p, {
      children: ["The key belongs to the workspace, so it does not depend on the creating admin's membership. No workspace domain is required: the key identifies the workspace on ", _jsx(_components.code, {
        children: "api.attio.com/v2"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Attio tokens do not expire. To rotate one, create a replacement with the required scopes, update the saved credential, verify the workflow, then delete the old token. Deletion revokes its access. See ", _jsx(_components.a, {
        href: "https://attio.com/help/reference/apps/generating-an-api-key",
        children: "Attio's API-key guide"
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
