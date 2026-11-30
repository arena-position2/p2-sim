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
      children: "Connect monday.com with a personal API token. It acts as the user who generated it, with that user's board access. Use a dedicated integration user if the workflows should have a separate identity."
    }), "\n", _jsx(_components.h2, {
      id: "prerequisites",
      children: "Prerequisites"
    }), "\n", _jsx(_components.p, {
      children: "Admins and members can generate their own API token (guests and viewers cannot) — for production use, create a dedicated integration-user seat first. A token generated from a personal account stops working if that person is deactivated."
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["The token's user must be ", _jsx(_components.strong, {
          children: "active"
        }), ", ", _jsx(_components.strong, {
          children: "not view-only"
        }), " (Viewer), and have a ", _jsx(_components.strong, {
          children: "confirmed email address"
        }), ". Tokens from view-only or unconfirmed users are rejected by the monday.com API with a 403 error even though the token itself is valid."]
      })
    }), "\n", _jsx(_components.h2, {
      id: "setting-up-the-token",
      children: "Set up the token"
    }), "\n", _jsx(_components.h3, {
      id: "1-create-a-dedicated-integration-user-recommended",
      children: "1. Create a dedicated integration user"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Have a monday.com admin invite a new member with a shared email like ", _jsx(_components.code, {
            children: "sim-bot@yourcompany.com"
          }), " and confirm the email address"]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Add the integration user to every board your workflows will read or write. The token mirrors the user's board access exactly — a board the user can't see is a board the token can't touch"
        })
      })]
    }), "\n", _jsx(_components.h3, {
      id: "2-generate-the-personal-api-token",
      children: "2. Generate the personal API token"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Log in as the integration user, click your ", _jsx(_components.strong, {
            children: "profile picture"
          }), " (top-right), and choose ", _jsx(_components.strong, {
            children: "Developers"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In the Developer Center, open the ", _jsx(_components.strong, {
            children: "API token"
          }), " tab and click ", _jsx(_components.strong, {
            children: "Show"
          }), " to reveal the token"]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Copy the token exactly as shown — monday.com doesn't document a fixed token format"
        })
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["monday.com issues ", _jsx(_components.strong, {
          children: "one API token per user"
        }), ". Regenerating it immediately invalidates the old token — every integration using it breaks at once, with no overlap window. Don't regenerate the token to \"get a fresh copy\"; reveal and copy the existing one instead."]
      })
    }), "\n", _jsxs(_components.p, {
      children: ["There is no scope picker: personal API tokens carry ", _jsx(_components.strong, {
        children: "all"
      }), " API permission scopes automatically. What limits the token is the user's own access — board membership, item visibility, and account permissions."]
    }), "\n", _jsx(_components.h2, {
      id: "adding-the-api-token-to-sim",
      children: "Add the API token to Sim"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.strong, {
            children: "Integrations"
          }), " from your workspace sidebar"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Search for \"Monday\" and open it, then click ", _jsx(_components.strong, {
            children: "Add to Sim"
          }), " and choose ", _jsx(_components.strong, {
            children: "Add API token"
          })]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Paste the API token and optionally set a display name and description"
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Add API token"
          }), ". Sim verifies the token by querying monday.com's ", _jsx(_components.code, {
            children: "me"
          }), " endpoint — if it fails, you'll see a specific error explaining what went wrong."]
        })
      })]
    }), "\n", _jsx(_components.p, {
      children: "The token is encrypted before being stored."
    }), "\n", _jsx(_components.h2, {
      id: "using-the-credential-in-workflows",
      children: "Use the credential in workflows"
    }), "\n", _jsx(_components.p, {
      children: "Add a monday.com block to your workflow. In the credential dropdown, select the saved monday.com API token. Configure the selected operation."
    }), "\n", _jsxs(_components.p, {
      children: ["The block calls monday.com's single global API endpoint (", _jsx(_components.code, {
        children: "api.monday.com/v2"
      }), ") using the token — there's no per-tenant domain to configure. The token acts as the user it was created by, with that user's board access."]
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
          children: [_jsx(_components.td, {
            children: "A board action fails"
          }), _jsx(_components.td, {
            children: "Give the token's user access to the board, column, or item. Writes also need edit permission; adding the credential checks identity, not every board."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Authentication fails"
          }), _jsx(_components.td, {
            children: "Verify that the user is active, is allowed to use the API, has a confirmed email, and that the token was not regenerated."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "The token needs rotation"
          }), _jsxs(_components.td, {
            children: ["Regenerate it under ", _jsx(_components.strong, {
              children: "Developers → API token"
            }), ", then use ", _jsx(_components.strong, {
              children: "Reconnect"
            }), " on the saved credential in Sim. Regeneration immediately invalidates the old token, so coordinate the update with running workflows."]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["monday.com's documentation does not specify a scheduled expiry for personal tokens. Monitor authentication failures rather than assuming indefinite validity. See ", _jsx(_components.a, {
        href: "https://developer.monday.com/api-reference/docs/authentication",
        children: "authentication and token regeneration"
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
