import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {Step, Steps} from '@/components/ui/steps';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    h3: "h3",
    li: "li",
    p: "p",
    pre: "pre",
    strong: "strong",
    table: "table",
    tbody: "tbody",
    td: "td",
    th: "th",
    thead: "thead",
    tr: "tr",
    ul: "ul",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsxs(_components.p, {
      children: ["Connect Zoom with a ", _jsx(_components.strong, {
        children: "Server-to-Server OAuth app"
      }), ". Activate the app, grant the scopes your workflows need, and add its Account ID, Client ID, and client secret to Sim."]
    }), "\n", _jsx(_components.h2, {
      id: "prerequisites",
      children: "Prerequisites"
    }), "\n", _jsxs(_components.p, {
      children: ["You need a Zoom ", _jsx(_components.strong, {
        children: "admin"
      }), " whose role has permission to view and edit Server-to-Server OAuth apps, plus permission for the scopes the app will use. The ", _jsx(_components.strong, {
        children: "Develop"
      }), " option in the Zoom Marketplace only appears for accounts with this permission."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "Scope selection is capped by the creating admin's own role permissions, and Zoom automatically removes admin-level scopes from the app if that admin's role is later downgraded — workflows then start failing with scope errors even though nothing changed in Sim. Create the app from an admin account you expect to keep."
      })
    }), "\n", _jsx(_components.h2, {
      id: "setting-up-the-server-to-server-oauth-app",
      children: "Set up the Server-to-Server OAuth app"
    }), "\n", _jsx(_components.h3, {
      id: "1-create-the-app",
      children: "1. Create the app"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Sign in at ", _jsx(_components.a, {
            href: "https://marketplace.zoom.us",
            children: "marketplace.zoom.us"
          }), " as a Zoom admin, click ", _jsx(_components.strong, {
            children: "Develop"
          }), " → ", _jsx(_components.strong, {
            children: "Build an app"
          }), ", select ", _jsx(_components.strong, {
            children: "Server-to-Server OAuth app"
          }), ", and click ", _jsx(_components.strong, {
            children: "Create"
          }), ". Give it a name (e.g. ", _jsx(_components.code, {
            children: "Sim"
          }), ")"]
        })
      }), _jsxs(Step, {
        children: [_jsxs(_components.p, {
          children: ["On the ", _jsx(_components.strong, {
            children: "App Credentials"
          }), " page, copy the ", _jsx(_components.strong, {
            children: "Account ID"
          }), ", ", _jsx(_components.strong, {
            children: "Client ID"
          }), ", and ", _jsx(_components.strong, {
            children: "Client secret"
          }), " — these are the three values you'll paste into Sim"]
        }), _jsx(Callout, {
          type: "warn",
          children: _jsxs(_components.p, {
            children: ["Use the Account ID from this ", _jsx(_components.strong, {
              children: "App Credentials"
            }), " page — it's an opaque string, not a number. The numeric account number shown in your Zoom web-portal profile is a different value, and pasting it is a documented common mistake that produces \"bad request\" errors when minting tokens."]
          })
        })]
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In the ", _jsx(_components.strong, {
            children: "Information"
          }), " section, fill in the required short description, company name, and developer name and email — the app can't be activated without them"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In ", _jsx(_components.strong, {
            children: "Scopes"
          }), ", click ", _jsx(_components.strong, {
            children: "Add Scopes"
          }), " and add the admin-level granular scopes your workflows need (see the list below)"]
        })
      }), _jsxs(Step, {
        children: [_jsxs(_components.p, {
          children: ["In ", _jsx(_components.strong, {
            children: "Activation"
          }), ", resolve any remaining blockers and activate the app"]
        }), _jsx(Callout, {
          type: "warn",
          children: _jsx(_components.p, {
            children: "Tokens cannot be minted until the app is activated — and deactivating it later immediately kills every token it has issued, stopping all workflows that use the credential."
          })
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "2-choose-scopes",
      children: "2. Choose scopes"
    }), "\n", _jsxs(_components.p, {
      children: ["Server-to-Server OAuth apps use Zoom's granular scopes with account-level (", _jsx(_components.code, {
        children: ":admin"
      }), ") variants. Grant only what your workflows use. The set Sim's Zoom tools can draw on is:"]
    }), "\n", _jsx(_components.p, {
      children: _jsx(_components.strong, {
        children: "Users:"
      })
    }), "\n", _jsx(_components.pre, {
      "data-language": "text",
      "data-code": "user:read:user:admin",
      children: _jsx(_components.code, {
        children: "user:read:user:admin\n"
      })
    }), "\n", _jsx(_components.p, {
      children: _jsx(_components.strong, {
        children: "Meetings:"
      })
    }), "\n", _jsx(_components.pre, {
      "data-language": "text",
      "data-code": "meeting:read:meeting:admin\nmeeting:read:list_meetings:admin\nmeeting:write:meeting:admin\nmeeting:update:meeting:admin\nmeeting:delete:meeting:admin\nmeeting:read:invitation:admin\nmeeting:read:list_past_participants:admin",
      children: _jsx(_components.code, {
        children: "meeting:read:meeting:admin\nmeeting:read:list_meetings:admin\nmeeting:write:meeting:admin\nmeeting:update:meeting:admin\nmeeting:delete:meeting:admin\nmeeting:read:invitation:admin\nmeeting:read:list_past_participants:admin\n"
      })
    }), "\n", _jsx(_components.p, {
      children: _jsx(_components.strong, {
        children: "Cloud recordings:"
      })
    }), "\n", _jsx(_components.pre, {
      "data-language": "text",
      "data-code": "cloud_recording:read:list_user_recordings:admin\ncloud_recording:read:list_recording_files:admin\ncloud_recording:delete:recording_file:admin\ncloud_recording:delete:meeting_recording:admin",
      children: _jsx(_components.code, {
        children: "cloud_recording:read:list_user_recordings:admin\ncloud_recording:read:list_recording_files:admin\ncloud_recording:delete:recording_file:admin\ncloud_recording:delete:meeting_recording:admin\n"
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Deleting a specific recording file uses ", _jsx(_components.code, {
        children: "cloud_recording:delete:recording_file:admin"
      }), ". Omitting ", _jsx(_components.code, {
        children: "recordingId"
      }), " deletes the meeting's recordings and requires ", _jsx(_components.code, {
        children: "cloud_recording:delete:meeting_recording:admin"
      }), ". See Zoom's ", _jsx(_components.a, {
        href: "https://developers.zoom.us/docs/integrations/oauth-scopes-granular/",
        children: "granular scope reference"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Match these against what the Marketplace ", _jsx(_components.strong, {
        children: "Scopes"
      }), " picker actually offers — Zoom's granular-scope catalog shows the ", _jsx(_components.code, {
        children: ":admin"
      }), " variants for account-level apps, but names occasionally differ from the user-level scopes Sim's OAuth flow requests. If a picker entry differs slightly from this list, prefer the picker's name for the matching action."]
    }), "\n", _jsxs(_components.p, {
      children: ["A missing scope surfaces at run time as a ", _jsx(_components.code, {
        children: "4xx"
      }), " error from the Zoom API naming a scope problem. Add the scope in the app's ", _jsx(_components.strong, {
        children: "Scopes"
      }), " section and re-run the workflow — no changes are needed in Sim."]
    }), "\n", _jsx(_components.h3, {
      id: "3-copy-the-credentials",
      children: "3. Copy the credentials"
    }), "\n", _jsx(_components.p, {
      children: "The Client secret is bearer material for your entire Zoom account, limited only by the app's scopes. Treat it like a password — do not commit it to source control or share it publicly. Sim encrypts it at rest."
    }), "\n", _jsx(_components.p, {
      children: "Regenerating the Client secret in the Zoom Marketplace invalidates the stored pair. If you rotate it, update the credential in Sim right away."
    }), "\n", _jsx(_components.h2, {
      id: "adding-the-server-to-server-app-to-sim",
      children: "Add the Server-to-Server app to Sim"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.strong, {
            children: "Integrations"
          }), " from your workspace sidebar"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Search for \"Zoom\" and open it, then click ", _jsx(_components.strong, {
            children: "Add to Sim"
          }), " and choose ", _jsx(_components.strong, {
            children: "Add server-to-server app"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In the ", _jsx(_components.strong, {
            children: "Add Zoom server-to-server app"
          }), " dialog, paste the ", _jsx(_components.strong, {
            children: "Client ID"
          }), ", ", _jsx(_components.strong, {
            children: "Client secret"
          }), ", and ", _jsx(_components.strong, {
            children: "Account ID"
          }), ", and optionally set a display name and description"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Add server-to-server app"
          }), ". Sim verifies the credentials by minting a real access token from Zoom — if it fails, the error tells you whether Zoom rejected the credentials or couldn't be reached. A rejection usually means bad credentials, an app that isn't a Server-to-Server OAuth app, or an app that hasn't been activated."]
        })
      })]
    }), "\n", _jsx(_components.h2, {
      id: "using-the-credential-in-workflows",
      children: "Use the credential in workflows"
    }), "\n", _jsx(_components.p, {
      children: "Add a Zoom block to your workflow. In the credential dropdown, select the saved Zoom server-to-server app. Configure the selected operation."
    }), "\n", _jsxs(_components.p, {
      children: ["The block calls ", _jsx(_components.code, {
        children: "api.zoom.us"
      }), " using a minted access token. Operations use the same API request paths as the OAuth flow, subject to app scopes and account access."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: [_jsxs(_components.strong, {
          children: ["The ", _jsx(_components.code, {
            children: "me"
          }), " keyword does not work with service accounts."]
        }), " With a personal OAuth connection, user-scoped operations (create meeting, list meetings, list recordings) accept ", _jsx(_components.code, {
          children: "me"
        }), " for the connected user. A Server-to-Server app has no user context — Zoom rejects ", _jsx(_components.code, {
          children: "me"
        }), " with an error like \"This API does not support client credentials for authorization.\" Always pass an explicit user ID or email address in the block's user field when using a service account."]
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Sim's Zoom tools call the standard ", _jsx(_components.code, {
        children: "api.zoom.us"
      }), " host. Standard commercial Zoom accounts work as-is; Zoom for Government and other regionally partitioned accounts may not be reachable at that host and aren't currently supported with service accounts."]
    }), "\n", _jsx(_components.h2, {
      id: "token-behavior",
      children: "Token behavior"
    }), "\n", _jsx(_components.p, {
      children: "Access tokens minted from the app live for one hour and there is no refresh token — Sim simply mints a new token when one is needed. Zoom explicitly allows multiple concurrently valid tokens, so minting never invalidates workflows already in flight. Account changes can interrupt access:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Deactivating the app"
        }), " — all minted tokens die immediately and no new ones can be issued until it's reactivated"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Regenerating the Client secret"
        }), " — the stored credentials cannot mint new tokens; reconnect the credential in Sim with the new secret"]
      }), "\n"]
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
            children: "Token request is rejected"
          }), _jsxs(_components.td, {
            children: ["Copy all three values from the app's ", _jsx(_components.strong, {
              children: "App Credentials"
            }), " page. Use its opaque Account ID, rather than the numeric account number from your Zoom profile."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Unsupported grant or inactive app"
          }), _jsxs(_components.td, {
            children: ["Confirm that the credentials belong to a ", _jsx(_components.strong, {
              children: "Server-to-Server OAuth app"
            }), " and that it is activated. A regular OAuth app cannot use this grant."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "A user-scoped action rejects client credentials"
          }), _jsxs(_components.td, {
            children: ["Replace ", _jsx(_components.code, {
              children: "me"
            }), " with the target Zoom user's ID or email address."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Scope errors after a role change"
          }), _jsx(_components.td, {
            children: "Inspect the app's scopes and the creating admin's permissions, restore the required scopes, and retry."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["To rotate, regenerate the client secret in ", _jsx(_components.strong, {
        children: "App Credentials"
      }), ", then select ", _jsx(_components.strong, {
        children: "Reconnect"
      }), " on the saved Zoom credential in Sim and paste the new credentials. Coordinate the change: the old stored secret stops working when it is replaced."]
    }), "\n", _jsxs(_components.p, {
      children: ["See Zoom's ", _jsx(_components.a, {
        href: "https://developers.zoom.us/docs/internal-apps/s2s-oauth/",
        children: "Server-to-Server OAuth guide"
      }), " for activation, role permissions, and token behavior."]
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
