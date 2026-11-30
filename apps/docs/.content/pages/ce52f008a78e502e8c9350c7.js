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
    table: "table",
    tbody: "tbody",
    td: "td",
    th: "th",
    thead: "thead",
    tr: "tr",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsx(_components.p, {
      children: "Connect Wealthbox with an API access token from the user whose records your workflows should access. The token uses that user's permissions."
    }), "\n", _jsx(_components.h2, {
      id: "prerequisites",
      children: "Prerequisites"
    }), "\n", _jsxs(_components.p, {
      children: ["An expired Wealthbox trial returns ", _jsx(_components.code, {
        children: "402 Trial expired"
      }), "; confirm the account has current API access. If you don't see an ", _jsx(_components.strong, {
        children: "API Access"
      }), " section in your Wealthbox settings, contact Wealthbox support before continuing."]
    }), "\n", _jsx(_components.p, {
      children: "Wealthbox tokens are tied to the user who creates them and carry that user's permissions. For production workflows, create the token from a dedicated service login with adequate record visibility rather than a personal account — the workflow identity is separate from an individual employee. The service login must remain active."
    }), "\n", _jsx(_components.h2, {
      id: "creating-the-api-access-token",
      children: "Create the API access token"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Log in to Wealthbox, open ", _jsx(_components.strong, {
            children: "Settings"
          }), " (the three-dot menu), and go to ", _jsx(_components.strong, {
            children: "API Access"
          }), " (direct link: ", _jsx(_components.a, {
            href: "https://app.crmworkspace.com/settings/access_tokens",
            children: "app.crmworkspace.com/settings/access_tokens"
          }), ")"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Create Access Token"
          }), ", give it a label (e.g. ", _jsx(_components.code, {
            children: "sim-workflows"
          }), "), and save"]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Copy the token. Wealthbox doesn't document an expiry for API access tokens; you can revoke it from this same page at any time."
        })
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "The token carries the full permissions of the user who created it — there is no scope selection. Treat it like a password: do not commit it to source control or share it publicly. Sim encrypts the token at rest."
      })
    }), "\n", _jsx(_components.h2, {
      id: "adding-the-api-access-token-to-sim",
      children: "Add the API access token to Sim"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.strong, {
            children: "Integrations"
          }), " from your workspace sidebar"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Search for \"Wealthbox\" and open it, then click ", _jsx(_components.strong, {
            children: "Add to Sim"
          }), " and choose ", _jsx(_components.strong, {
            children: "Add access token"
          })]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Paste the API access token, and optionally set a display name and description"
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Add access token"
          }), ". Sim verifies the token by calling Wealthbox's ", _jsx(_components.code, {
            children: "/v1/me"
          }), " endpoint — if it fails, you'll see a specific error explaining what went wrong."]
        })
      })]
    }), "\n", _jsx(_components.h2, {
      id: "using-the-credential-in-workflows",
      children: "Use the credential in workflows"
    }), "\n", _jsx(_components.p, {
      children: "Add a Wealthbox block to your workflow. In the credential dropdown, select the saved Wealthbox API access token. Configure the selected operation."
    }), "\n", _jsxs(_components.p, {
      children: ["The block calls Wealthbox's API (", _jsx(_components.code, {
        children: "api.crmworkspace.com"
      }), ") with the token. The credential acts as the Wealthbox user who created the token — contacts, tasks, and notes the workflows touch are the ones that user can see under Wealthbox's permission settings."]
    }), "\n", _jsx(_components.h2, {
      id: "troubleshooting-and-rotation",
      children: "Troubleshooting and rotation"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Problem"
          }), _jsx(_components.th, {
            children: "What to check"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "API Access"
            }), " is missing"]
          }), _jsxs(_components.td, {
            children: ["Ask Wealthbox support whether API access is enabled for the account. An expired trial returns ", _jsx(_components.code, {
              children: "402 Trial expired"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "A valid token is rejected by Sim"
          }), _jsxs(_components.td, {
            children: ["Wealthbox documents the ", _jsx(_components.code, {
              children: "ACCESS_TOKEN"
            }), " header for personal tokens. Sim's existing tools use ", _jsx(_components.code, {
              children: "Authorization: Bearer"
            }), " and reject a token that works only with ", _jsx(_components.code, {
              children: "ACCESS_TOKEN"
            }), "; use OAuth if the token cannot pass Sim's check."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: ["A record returns ", _jsx(_components.code, {
              children: "403"
            })]
          }), _jsx(_components.td, {
            children: "The token's user does not have permission to view or change that record. Adjust access in Wealthbox."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Authentication starts failing"
          }), _jsx(_components.td, {
            children: "Check whether the token was revoked and whether the account remains eligible for API access. Wealthbox does not document a fixed expiry for personal API tokens; indefinite validity is unverified."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["For a user with multiple workspaces, ", _jsx(_components.code, {
        children: "/v1/me"
      }), " reports the token's workspace in ", _jsx(_components.code, {
        children: "current_user.account"
      }), ". Verify that workspace before relying on its data; the credential has no workspace picker."]
    }), "\n", _jsxs(_components.p, {
      children: ["To rotate, create a new token in Wealthbox's ", _jsx(_components.strong, {
        children: "API Access"
      }), " settings, select ", _jsx(_components.strong, {
        children: "Reconnect"
      }), " on the saved credential in Sim, and paste it. Verify a read before revoking the old token. See the ", _jsx(_components.a, {
        href: "https://dev.wealthbox.com/#authentication",
        children: "Wealthbox authentication reference"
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
