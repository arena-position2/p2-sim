import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {Step, Steps} from '@/components/ui/steps';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    li: "li",
    p: "p",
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
    children: [_jsx(_components.p, {
      children: "Connect DocuSign with JWT Grant when a workflow should keep working without anyone signing in again. Sim signs a short-lived assertion with your app's RSA private key, exchanges it for an access token that acts as one DocuSign user, and repeats that every hour. DocuSign issues no refresh token for JWT Grant, so nothing expires as long as the key and the user's consent stay in place."
    }), "\n", _jsx(_components.p, {
      children: "Every envelope, template, and download runs as the impersonated user, with that user's DocuSign permissions. Use a dedicated user when you can."
    }), "\n", _jsx(_components.h2, {
      id: "prerequisites",
      children: "Prerequisites"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "A DocuSign account in the environment you want: a free developer account (demo) or a production account"
      }), "\n", _jsxs(_components.li, {
        children: ["Admin access to ", _jsx(_components.strong, {
          children: "Apps and Keys"
        }), " in that account, to create the integration key"]
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "creating-the-integration-key",
      children: "Create the integration key"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In DocuSign, open the ", _jsx(_components.strong, {
            children: "Apps and Keys"
          }), " page and add an app. Give it a name (e.g. ", _jsx(_components.code, {
            children: "Sim workflows"
          }), ") and click ", _jsx(_components.strong, {
            children: "ADD"
          })]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Copy the integration key DocuSign assigns (a GUID)"
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Under ", _jsx(_components.strong, {
            children: "RSA key pair"
          }), ", click ", _jsx(_components.strong, {
            children: "GENERATE RSA"
          }), ". Copy the private key before you close the dialog, including its ", _jsx(_components.code, {
            children: "BEGIN"
          }), " and ", _jsx(_components.code, {
            children: "END"
          }), " lines. DocuSign masks it afterwards and can't show it again"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Under ", _jsx(_components.strong, {
            children: "Redirect URI"
          }), ", click ", _jsx(_components.strong, {
            children: "ADD URI"
          }), " and enter the address you open Sim at (for example ", _jsx(_components.code, {
            children: "https://sim.ai"
          }), "). DocuSign requires a redirect URI for the consent step; Sim never uses what it receives there"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Leave ", _jsx(_components.strong, {
            children: "User Application"
          }), " set to ", _jsx(_components.strong, {
            children: "Yes"
          }), " (the default) and click ", _jsx(_components.strong, {
            children: "SAVE"
          })]
        })
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "The private key lets anyone holding it act as any user who has consented to this integration key. Sim encrypts it at rest and never shows it again. Treat it like a password."
      })
    }), "\n", _jsx(_components.h2, {
      id: "finding-the-user-id",
      children: "Find the user ID"
    }), "\n", _jsxs(_components.p, {
      children: ["The ", _jsx(_components.strong, {
        children: "Apps and Keys"
      }), " page shows your ", _jsx(_components.strong, {
        children: "User ID"
      }), " and ", _jsx(_components.strong, {
        children: "API Account ID"
      }), ", both GUIDs. To act as a different user, use that user's ID instead. Use the user ID, not an email address."]
    }), "\n", _jsx(_components.p, {
      children: "The account ID is optional. Sim uses the user's default account unless you enter one, so you only need it when the user belongs to more than one account."
    }), "\n", _jsx(_components.h2, {
      id: "adding-the-credential-to-sim",
      children: "Add the credential to Sim"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.strong, {
            children: "Integrations"
          }), " from your workspace sidebar"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Search for \"DocuSign\" and open it, then click ", _jsx(_components.strong, {
            children: "Add to Sim"
          }), " and choose ", _jsx(_components.strong, {
            children: "Add JWT Grant app"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Choose the ", _jsx(_components.strong, {
            children: "Environment"
          }), " the integration key was created in: ", _jsx(_components.strong, {
            children: "Developer (demo)"
          }), " or ", _jsx(_components.strong, {
            children: "Production"
          }), ". A key that hasn't gone live only works in the developer environment"]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Paste the integration key, the impersonated user ID, the RSA private key, and optionally the account ID"
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Add JWT Grant app"
          }), ". Sim requests a token and reads the user's accounts once to check everything matches"]
        })
      })]
    }), "\n", _jsx(_components.h2, {
      id: "granting-consent",
      children: "Grant consent"
    }), "\n", _jsxs(_components.p, {
      children: ["DocuSign won't issue tokens for a user until that user (or an organization admin) consents to the integration key. The first time you add the credential, Sim shows an error with the exact consent link for your integration key and environment. Open the link signed in as the impersonated user and click ", _jsx(_components.strong, {
        children: "Accept"
      }), ". DocuSign then redirects to the redirect URI you added; the page it lands on doesn't matter, so close it and add the credential again."]
    }), "\n", _jsx(_components.p, {
      children: "You only need to consent once per user and integration key, unless the user revokes it."
    }), "\n", _jsx(_components.h2, {
      id: "using-the-credential-in-workflows",
      children: "Use the credential in workflows"
    }), "\n", _jsx(_components.p, {
      children: "Add a DocuSign block and select the saved credential in the account dropdown. Every DocuSign operation works with it the same way as with a connected account. Sim calls the eSignature REST API for the account it found when it last requested a token, in the environment stored on the credential."
    }), "\n", _jsx(_components.p, {
      children: "Knowledge base syncs from DocuSign can use the credential too. They read the same account in the same environment, and envelope links open in that environment's DocuSign web app."
    }), "\n", _jsx(_components.h2, {
      id: "fix-connection-errors",
      children: "Fix connection errors"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Error"
          }), _jsx(_components.th, {
            children: "What to check"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Needs the impersonated user's consent"
          }), _jsx(_components.td, {
            children: "Open the consent link from the error signed in as that user, accept, and add the credential again. Consent can also be revoked later, which stops runs until it is granted again"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Couldn't authenticate"
          }), _jsx(_components.td, {
            children: "The integration key, user ID, and private key must belong to the same app, in the environment you chose. A key created in the developer environment isn't valid in production until it goes live. A private key from a deleted keypair no longer works"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "User isn't a member of the account"
          }), _jsx(_components.td, {
            children: "The account ID you entered isn't one the user belongs to. Check it, or leave it blank"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["To rotate the key, generate a new RSA keypair on the integration key, reconnect the credential in Sim with the new private key, test a workflow, then delete the old keypair. DocuSign allows up to five keypairs per integration key. See ", _jsx(_components.a, {
        href: "https://developers.docusign.com/platform/auth/jwt/jwt-get-token/",
        children: "DocuSign's JWT Grant documentation"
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
