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
    p: "p",
    strong: "strong",
    table: "table",
    tbody: "tbody",
    td: "td",
    th: "th",
    thead: "thead",
    tr: "tr",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsxs(_components.p, {
      children: ["Connect a Box Platform app using ", _jsx(_components.strong, {
        children: "Client Credentials Grant"
      }), ". A Box admin authorizes the app, and Sim uses its Client ID, client secret, and Enterprise ID to obtain access tokens for the app's Service Account."]
    }), "\n", _jsx(_components.h2, {
      id: "prerequisites",
      children: "Prerequisites"
    }), "\n", _jsxs(_components.p, {
      children: ["Anyone with Developer Console access can create the app, but a Box ", _jsx(_components.strong, {
        children: "admin or co-admin"
      }), " must authorize it in the Admin Console before it can mint tokens. Free developer accounts are authorized automatically."]
    }), "\n", _jsx(_components.h2, {
      id: "setting-up-the-platform-app",
      children: "Set up the platform app"
    }), "\n", _jsx(_components.h3, {
      id: "1-create-the-app",
      children: "1. Create the app"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open the ", _jsx(_components.a, {
            href: "https://app.box.com/developers/console",
            children: "Box Developer Console"
          }), ", choose ", _jsx(_components.strong, {
            children: "New App → Server"
          }), ", leave ", _jsx(_components.strong, {
            children: "Client Credentials Grant"
          }), " selected, and create the app. Older consoles may label this ", _jsx(_components.strong, {
            children: "Create Platform App → Server Authentication (with Client Credentials Grant)"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["On the ", _jsx(_components.strong, {
            children: "Configuration"
          }), " tab, set the ", _jsx(_components.strong, {
            children: "App Access Level"
          }), ". ", _jsx(_components.strong, {
            children: "App Access Only"
          }), " (the default) is sufficient — ", _jsx(_components.strong, {
            children: "App + Enterprise Access"
          }), " and ", _jsx(_components.strong, {
            children: "Generate User Access Tokens"
          }), " are needed to authenticate as managed users, but Sim’s saved connection authenticates as the Service Account and does not impersonate those users"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Under ", _jsx(_components.strong, {
            children: "Application Scopes"
          }), ", check ", _jsx(_components.strong, {
            children: "Read all files and folders stored in Box"
          }), " and ", _jsx(_components.strong, {
            children: "Write all files and folders stored in Box"
          }), ". If you'll use Sim's Box Sign operations, also check ", _jsx(_components.strong, {
            children: "Manage signature requests"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Copy the ", _jsx(_components.strong, {
            children: "Client ID"
          }), " and ", _jsx(_components.strong, {
            children: "Client secret"
          }), " from ", _jsx(_components.strong, {
            children: "Configuration"
          }), " → ", _jsx(_components.strong, {
            children: "OAuth 2.0 Credentials"
          }), " (Box requires multi-factor authentication before showing the secret)"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Copy the ", _jsx(_components.strong, {
            children: "Enterprise ID"
          }), " — a numeric value. In the Developer Console, click your account icon in the top right and choose ", _jsx(_components.strong, {
            children: "Copy Enterprise ID"
          }), "; a Box admin can also find it in ", _jsx(_components.strong, {
            children: "Admin Console"
          }), " → ", _jsx(_components.strong, {
            children: "Account & Billing"
          }), " → ", _jsx(_components.strong, {
            children: "Account Information"
          })]
        })
      })]
    }), "\n", _jsx(_components.h3, {
      id: "2-authorize-the-app-in-the-admin-console",
      children: "2. Authorize the app in the Admin Console"
    }), "\n", _jsxs(_components.p, {
      children: ["Token requests fail with ", _jsx(_components.code, {
        children: "unauthorized_client"
      }), " (\"This app is not authorized by the enterprise admin\") until a Box admin authorizes the app:"]
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["A Box admin or co-admin opens ", _jsx(_components.strong, {
            children: "Admin Console"
          }), " → ", _jsx(_components.strong, {
            children: "Apps"
          }), " → ", _jsx(_components.strong, {
            children: "Platform Apps Manager"
          }), " (in some tenants this appears as ", _jsx(_components.strong, {
            children: "Platform"
          }), " → ", _jsx(_components.strong, {
            children: "Platform Apps"
          }), ")"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Add App"
          }), " and enter the app's ", _jsx(_components.strong, {
            children: "Client ID"
          })]
        })
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Alternatively, the developer can click ", _jsx(_components.strong, {
        children: "Review and Submit"
      }), " on the app's ", _jsx(_components.strong, {
        children: "Authorization"
      }), " tab in the Developer Console to send the request to the admin."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: [_jsx(_components.strong, {
          children: "Authorization is a snapshot."
        }), " If you later change the app's scopes or access level — for example, adding the signature scope — the admin must ", _jsx(_components.strong, {
          children: "re-authorize"
        }), " the app in the same Platform Apps Manager section before the change takes effect. Until then, token minting keeps succeeding but the new scopes don't apply, which surfaces as persistent ", _jsx(_components.code, {
          children: "403"
        }), " errors on tools despite correct-looking configuration."]
      })
    }), "\n", _jsx(_components.h3, {
      id: "3-give-the-service-account-access-to-folders",
      children: "3. Give the service account access to folders"
    }), "\n", _jsxs(_components.p, {
      children: ["The Service Account is a brand-new Box user — its email looks like ", _jsx(_components.code, {
        children: "AutomationUser_AppServiceID_RandomString@boxdevedition.com"
      }), " and is shown on the app's ", _jsx(_components.strong, {
        children: "General Settings"
      }), " tab. Its folder tree starts ", _jsx(_components.strong, {
        children: "empty"
      }), ": a fully valid credential sees zero items and gets ", _jsx(_components.code, {
        children: "404"
      }), "s on real files and folders until you grant it access."]
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In Box, invite the Service Account's ", _jsx(_components.code, {
            children: "@boxdevedition.com"
          }), " email as a ", _jsx(_components.strong, {
            children: "collaborator"
          }), " on each folder your workflows should work with — use the ", _jsx(_components.strong, {
            children: "Editor"
          }), " role for read/write access"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Verify by running Sim's Box ", _jsx(_components.strong, {
            children: "List Folder Items"
          }), " on folder ID ", _jsx(_components.code, {
            children: "0"
          }), " — the collaborated folders should appear"]
        })
      })]
    }), "\n", _jsx(_components.p, {
      children: "Invite the Service Account into specific folders rather than relying on access to another user’s root folder."
    }), "\n", _jsx(_components.h2, {
      id: "adding-the-service-account-to-sim",
      children: "Add the service account to Sim"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.strong, {
            children: "Integrations"
          }), " from your workspace sidebar"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Search for \"Box\" and open it, then click ", _jsx(_components.strong, {
            children: "Add to Sim"
          }), " and choose ", _jsx(_components.strong, {
            children: "Add service account"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In the ", _jsx(_components.strong, {
            children: "Add Box service account"
          }), " dialog, paste the ", _jsx(_components.strong, {
            children: "Client ID"
          }), ", ", _jsx(_components.strong, {
            children: "Client secret"
          }), ", and ", _jsx(_components.strong, {
            children: "Enterprise ID"
          }), " (numeric), and optionally set a display name and description"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Add service account"
          }), ". Sim verifies the credentials by minting a real access token from Box — if it fails, the error tells you whether Box rejected the credentials or couldn't be reached. A rejection usually means bad credentials, an app the admin hasn't authorized yet, or values that don't all belong to the same app and enterprise."]
        })
      })]
    }), "\n", _jsx(_components.h2, {
      id: "using-the-service-account-in-workflows",
      children: "Use the service account in workflows"
    }), "\n", _jsx(_components.p, {
      children: "Add a Box block to your workflow. In the credential dropdown, your Box service account appears alongside any OAuth credentials. Configure the operation and its required fields."
    }), "\n", _jsxs(_components.p, {
      children: ["The block calls ", _jsx(_components.code, {
        children: "api.box.com"
      }), " with an access token minted for the Service Account. Operations are subject to the app's scopes and the folders the Service Account can see."]
    }), "\n", _jsxs(_components.p, {
      children: ["Sim's Box block includes Box Sign operations. These need the ", _jsx(_components.strong, {
        children: "Manage signature requests"
      }), " scope on the app ", _jsx(_components.em, {
        children: "and"
      }), " Box Sign enabled on your enterprise's plan — without either, signature operations fail while file and folder operations keep working."]
    }), "\n", _jsx(_components.h2, {
      id: "token-behavior",
      children: "Token behavior"
    }), "\n", _jsx(_components.p, {
      children: "Access tokens minted from the app are short-lived (typically one hour) and there is no refresh token — Sim simply mints a new token when one is needed. The stored Client ID, secret, and Enterprise ID stay valid until you rotate the secret in the Developer Console or the admin removes the app's authorization. If you rotate the secret, update the credential in Sim right away — reconnecting asks you to re-enter all three values."
    }), "\n", _jsx(_components.h2, {
      id: "handle-connection-and-operation-errors",
      children: "Handle connection and operation errors"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Symptom"
          }), _jsx(_components.th, {
            children: "Check"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: ["Credential connects, but a file is missing or returns ", _jsx(_components.code, {
              children: "404"
            })]
          }), _jsx(_components.td, {
            children: "Invite the Service Account as a collaborator on the specific folder. A valid token does not grant access to another user’s content."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "This app is not authorized by the enterprise admin"
            })
          }), _jsx(_components.td, {
            children: "Have an admin or co-admin authorize the app’s Client ID in Platform Apps Manager."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "The grant type is unauthorized for this client_id"
            })
          }), _jsx(_components.td, {
            children: "Confirm that the app uses Server Authentication with Client Credentials Grant, rather than user authentication."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "Grant credentials are invalid"
            })
          }), _jsx(_components.td, {
            children: "Re-copy the Client ID, secret, and Enterprise ID from the same app and enterprise, and confirm authorization."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: ["A newly added scope still returns ", _jsx(_components.code, {
              children: "403"
            })]
          }), _jsx(_components.td, {
            children: "Re-authorize the app after changing its scopes or access level."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Box Sign alone fails"
          }), _jsxs(_components.td, {
            children: ["Confirm ", _jsx(_components.strong, {
              children: "Manage signature requests"
            }), ", re-authorization, and Box Sign availability on the enterprise plan."]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["See Box’s ", _jsx(_components.a, {
        href: "https://developer.box.com/guides/authentication/client-credentials/client-credentials-setup/",
        children: "Client Credentials Grant setup"
      }), ". Sim reports a general authentication error for rejected token requests; the underlying cause may require checking Box’s app configuration."]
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
