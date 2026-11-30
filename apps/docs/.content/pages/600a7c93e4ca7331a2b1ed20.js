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
      children: "Connect Cal.com with an API key from the account whose bookings and event types your workflows should manage. The key carries that user's permissions and remains valid until it expires or is revoked."
    }), "\n", _jsx(_components.h2, {
      id: "prerequisites",
      children: "Prerequisites"
    }), "\n", _jsx(_components.p, {
      children: "You need a Cal.com account (cal.com cloud). Create the key from the account your workflow will use; check that its settings permit API access."
    }), "\n", _jsxs(_components.p, {
      children: ["Cal.com API keys are tied to the user who creates them. For production workflows, create the key from a dedicated service login (e.g. ", _jsx(_components.code, {
        children: "sim-bot@yourcompany.com"
      }), ") rather than a personal account — the workflow identity is separate from an individual employee. Its access follows that account; keep it active."]
    }), "\n", _jsx(_components.h2, {
      id: "creating-the-api-key",
      children: "Create the API key"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Log in to Cal.com and go to ", _jsx(_components.strong, {
            children: "Settings"
          }), " → ", _jsx(_components.strong, {
            children: "Developer"
          }), " → ", _jsx(_components.strong, {
            children: "API keys"
          }), " (direct link: ", _jsx(_components.a, {
            href: "https://app.cal.com/settings/developer/api-keys",
            children: "app.cal.com/settings/developer/api-keys"
          }), ")"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "+ Add"
          }), ", give the key a name (e.g. ", _jsx(_components.code, {
            children: "sim-workflows"
          }), "), and set its expiry. Choose the expiry appropriate for your workflows, or ", _jsx(_components.strong, {
            children: "Never expires"
          }), " if available. Record any expiry date so you can rotate before it lapses"]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Copy the key when it's shown. Cal.com only displays it once — if you close the dialog, you'll have to create a new key."
        })
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Live-mode keys start with ", _jsx(_components.code, {
        children: "cal_live_"
      }), "; test-mode keys start with ", _jsx(_components.code, {
        children: "cal_"
      }), ". Either form is accepted."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "The API key carries the full privileges of the user who created it — there is no scope selection. Treat it like a password: do not commit it to source control or share it publicly. Sim encrypts the key at rest."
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
          children: ["Search for \"Cal.com\" and open it, then click ", _jsx(_components.strong, {
            children: "Add to Sim"
          }), " and choose ", _jsx(_components.strong, {
            children: "Add API key"
          })]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Paste the API key, and optionally set a display name and description"
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Add API key"
          }), ". Sim verifies the key by calling Cal.com's ", _jsx(_components.code, {
            children: "/v2/me"
          }), " endpoint — if it fails, you'll see a specific error explaining what went wrong."]
        })
      })]
    }), "\n", _jsx(_components.h2, {
      id: "using-the-credential-in-workflows",
      children: "Use the credential in workflows"
    }), "\n", _jsx(_components.p, {
      children: "Add a Cal.com block to your workflow. In the credential dropdown, select the saved Cal.com API key. Configure the selected operation."
    }), "\n", _jsxs(_components.p, {
      children: ["The block calls Cal.com's API (", _jsx(_components.code, {
        children: "api.cal.com/v2"
      }), ") with the key. The credential acts as the Cal.com user who created the key — bookings, event types, and schedules the workflows touch are the ones that user can see and manage."]
    }), "\n", _jsx(_components.h2, {
      id: "expiry-and-rotation",
      children: "Expiry and rotation"
    }), "\n", _jsxs(_components.p, {
      children: ["If a key expires or is revoked, blocks using it fail authentication. Create a replacement in ", _jsx(_components.strong, {
        children: "Settings → Developer → API keys"
      }), ". A credential Admin can open the connection in Sim's ", _jsx(_components.strong, {
        children: "Integrations"
      }), " page, select ", _jsx(_components.strong, {
        children: "Reconnect"
      }), ", and paste the replacement. Test a booking operation before deleting the old key. Sim does not refresh pasted API keys."]
    }), "\n", _jsxs(_components.p, {
      children: ["Use a ", _jsx(_components.code, {
        children: "cal_live_"
      }), " key for production. A key accepted by ", _jsx(_components.code, {
        children: "/v2/me"
      }), " has passed an identity check; test-mode booking behavior and access to each booking or event type still need verification. Resource permissions follow the key's user, including whether that user hosts the booking."]
    }), "\n", _jsxs(_components.p, {
      children: ["Sim's Cal.com tools call ", _jsx(_components.code, {
        children: "api.cal.com"
      }), "; this credential cannot target a self-hosted Cal.com API host."]
    }), "\n", _jsxs(_components.p, {
      children: ["See Cal.com's ", _jsx(_components.a, {
        href: "https://cal.com/blog/where-is-my-api-key-and-what-can-it-do",
        children: "API key setup"
      }), " for current settings and expiry controls."]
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
