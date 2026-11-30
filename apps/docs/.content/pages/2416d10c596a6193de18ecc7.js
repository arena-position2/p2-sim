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
    ul: "ul",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsx(_components.p, {
      children: "Connect HubSpot with a private app access token created by a super admin. Select the CRM scopes your workflows need and keep the creating admin's account permissions in mind when managing the app."
    }), "\n", _jsx(_components.h2, {
      id: "legacy-app-availability",
      children: "Legacy app availability"
    }), "\n", _jsxs(_components.p, {
      children: ["HubSpot ", _jsx(_components.a, {
        href: "https://developers.hubspot.com/changelog/legacy-private-app-creation-sunset",
        children: "ended legacy private-app creation"
      }), " on September 28, 2026 for accounts created on or after that date. Creation ends on October 26, 2026 for older accounts. Existing legacy private apps continue to work; the creation steps below apply only while the option remains available in your account."]
    }), "\n", _jsxs(_components.p, {
      children: ["For a new Sim connection when that option is unavailable, use ", _jsx(_components.a, {
        href: "/integrations/hubspot-setup",
        children: "HubSpot OAuth"
      }), ". HubSpot recommends Service Keys for new direct integrations, but this guide does not establish that those keys are compatible with Sim’s private-app-token connection."]
    }), "\n", _jsx(_components.h2, {
      id: "prerequisites",
      children: "Prerequisites"
    }), "\n", _jsxs(_components.p, {
      children: ["You need a HubSpot ", _jsx(_components.strong, {
        children: "super admin"
      }), " to create the private app. Private apps can only be created and managed by super admins in the portal."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["The token is tied to the super admin who created the private app. If that user is later removed from the portal (or its permissions change), some API calls start failing with ", _jsx(_components.code, {
          children: "USER_DOES_NOT_HAVE_PERMISSIONS"
        }), " — association calls are commonly reported. Create the app from an account you expect to keep, and rotate the token if the creator ever leaves."]
      })
    }), "\n", _jsx(_components.h2, {
      id: "setting-up-the-private-app",
      children: "Set up the private app"
    }), "\n", _jsx(_components.h3, {
      id: "1-create-the-private-app",
      children: "1. Create the private app"
    }), "\n", _jsxs(Steps, {
      children: [_jsxs(Step, {
        children: [_jsxs(_components.p, {
          children: ["In HubSpot, navigate to ", _jsx(_components.strong, {
            children: "Development"
          }), " in the left sidebar, then ", _jsx(_components.strong, {
            children: "Legacy apps"
          })]
        }), _jsxs(_components.p, {
          children: ["Existing private apps are under ", _jsx(_components.strong, {
            children: "Development → Legacy apps"
          }), ". Creation availability is described above. If you don't see ", _jsx(_components.strong, {
            children: "Development"
          }), ", look for ", _jsx(_components.strong, {
            children: "Private Apps"
          }), " under ", _jsx(_components.strong, {
            children: "Settings"
          }), " → ", _jsx(_components.strong, {
            children: "Integrations"
          }), " in older portals."]
        })]
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Create legacy app"
          }), " in the top right, select ", _jsx(_components.strong, {
            children: "Private"
          }), ", and give it a name (e.g. ", _jsx(_components.code, {
            children: "sim-hubspot-bot"
          }), ") and description"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open the ", _jsx(_components.strong, {
            children: "Scopes"
          }), " tab and select the scopes your workflows need (see the list below)"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Create app"
          }), ", confirm, and copy the access token from the app's ", _jsx(_components.strong, {
            children: "Auth"
          }), " tab"]
        })
      })]
    }), "\n", _jsx(_components.h3, {
      id: "2-choose-scopes",
      children: "2. Choose scopes"
    }), "\n", _jsx(_components.p, {
      children: "Private apps use the same scope catalog as HubSpot OAuth apps. Grant only what your workflows use. The full set Sim's HubSpot tools can draw on is:"
    }), "\n", _jsx(_components.p, {
      children: _jsx(_components.strong, {
        children: "CRM objects (read/write as needed):"
      })
    }), "\n", _jsx(_components.pre, {
      "data-language": "text",
      "data-code": "crm.objects.contacts.read\ncrm.objects.contacts.write\ncrm.objects.companies.read\ncrm.objects.companies.write\ncrm.objects.deals.read\ncrm.objects.deals.write\ncrm.objects.line_items.read\ncrm.objects.line_items.write\ncrm.objects.appointments.read\ncrm.objects.appointments.write\ncrm.objects.owners.read\ncrm.objects.users.read\ncrm.objects.marketing_events.read\ncrm.objects.quotes.read\ncrm.objects.carts.read",
      children: _jsx(_components.code, {
        children: "crm.objects.contacts.read\ncrm.objects.contacts.write\ncrm.objects.companies.read\ncrm.objects.companies.write\ncrm.objects.deals.read\ncrm.objects.deals.write\ncrm.objects.line_items.read\ncrm.objects.line_items.write\ncrm.objects.appointments.read\ncrm.objects.appointments.write\ncrm.objects.owners.read\ncrm.objects.users.read\ncrm.objects.marketing_events.read\ncrm.objects.quotes.read\ncrm.objects.carts.read\n"
      })
    }), "\n", _jsx(_components.p, {
      children: _jsx(_components.strong, {
        children: "Tickets, emails, and lists:"
      })
    }), "\n", _jsx(_components.pre, {
      "data-language": "text",
      "data-code": "tickets\nsales-email-read\ncrm.lists.read\ncrm.lists.write",
      children: _jsx(_components.code, {
        children: "tickets\nsales-email-read\ncrm.lists.read\ncrm.lists.write\n"
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Ticket tools need ", _jsx(_components.code, {
        children: "tickets"
      }), ", email tools need ", _jsx(_components.code, {
        children: "sales-email-read"
      }), ", list tools need ", _jsx(_components.code, {
        children: "crm.lists.*"
      }), ", and each object type's tools need its ", _jsx(_components.code, {
        children: "crm.objects.*"
      }), " scope. Notes and association tools need the CRM object scopes of the records involved. A missing scope surfaces at run time as a ", _jsx(_components.code, {
        children: "403"
      }), " error with category ", _jsx(_components.code, {
        children: "MISSING_SCOPES"
      }), " naming the scopes required — widen the app's scopes from the same Scopes tab, commit the change in HubSpot, and re-run the workflow. If the ", _jsx(_components.code, {
        children: "403"
      }), " persists, rotate the token and update the credential in Sim."]
    }), "\n", _jsxs(_components.p, {
      children: ["Sim's OAuth flow also requests an ", _jsx(_components.code, {
        children: "oauth"
      }), " scope — that one is OAuth-app-only and doesn't exist for private apps. You don't need it and can't grant it."]
    }), "\n", _jsx(_components.h3, {
      id: "3-copy-the-token",
      children: "3. Copy the token"
    }), "\n", _jsxs(_components.p, {
      children: ["The token looks like ", _jsx(_components.code, {
        children: "pat-na1-…"
      }), " (North America) or ", _jsx(_components.code, {
        children: "pat-eu1-…"
      }), " (EU data residency). Both work — Sim calls ", _jsx(_components.code, {
        children: "api.hubapi.com"
      }), ", which serves both regions."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "The access token is bearer credentials for your entire portal, limited only by its scopes. Treat it like a password — do not commit it to source control or share it publicly. Sim encrypts the token at rest."
      })
    }), "\n", _jsx(_components.h2, {
      id: "adding-the-private-app-token-to-sim",
      children: "Add the private app token to Sim"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.strong, {
            children: "Integrations"
          }), " from your workspace sidebar"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Search for \"HubSpot\" and open it, then click ", _jsx(_components.strong, {
            children: "Add to Sim"
          }), " and choose ", _jsx(_components.strong, {
            children: "Add private app token"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Paste the ", _jsx(_components.strong, {
            children: "Private app access token"
          }), ", and optionally set a display name and description"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Add private app token"
          }), ". Sim checks HubSpot’s token-info endpoint and, for ambiguous responses, its Account Information API — if it fails, you'll see a specific error explaining what went wrong."]
        })
      })]
    }), "\n", _jsx(_components.h2, {
      id: "using-the-credential-in-workflows",
      children: "Use the credential in workflows"
    }), "\n", _jsx(_components.p, {
      children: "Add a HubSpot block or the HubSpot CRM Trigger to your workflow. In the credential dropdown, select the saved HubSpot private app token. Configure the operation and its required fields. Private app tokens also work with the polling trigger. If the creating admin leaves or loses permissions, follow the account-management guidance above."
    }), "\n", _jsxs(_components.p, {
      children: ["The block calls ", _jsx(_components.code, {
        children: "api.hubapi.com"
      }), " using the private app token — the same API requests used by the OAuth connection. Availability depends on the app’s scopes and account access."]
    }), "\n", _jsx(_components.h2, {
      id: "rotating-the-token",
      children: "Rotate the token"
    }), "\n", _jsx(_components.p, {
      children: "Private app tokens don't auto-expire, but HubSpot recommends rotating them every six months and emails super admins once a token hasn't rotated in about 180 days. From the app's Auth tab you can:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Rotate and expire now"
        }), " — the old token dies immediately"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Rotate and expire later"
        }), " — the old token keeps working for 7 days while you migrate"]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Prefer the 7-day option: rotate in HubSpot, paste the new token into the credential in Sim, confirm your workflows run, and let the old token lapse."
    }), "\n", _jsx(_components.h2, {
      id: "handle-permission-failures",
      children: "Handle permission failures"
    }), "\n", _jsxs(_components.p, {
      children: ["A successful connection does not prove access to every CRM operation. For HTTP ", _jsx(_components.code, {
        children: "403"
      }), " with ", _jsx(_components.code, {
        children: "MISSING_SCOPES"
      }), ", add the scopes named in the error, save the app’s scope changes, and retry. Account downgrades can also remove access to features even when the token string stays unchanged."]
    }), "\n", _jsxs(_components.p, {
      children: ["If the creating user is removed and calls return ", _jsx(_components.code, {
        children: "USER_DOES_NOT_HAVE_PERMISSIONS"
      }), ", have a super admin rotate the token and update Sim, or restore that user’s access where appropriate. See ", _jsx(_components.a, {
        href: "https://developers.hubspot.com/docs/apps/legacy-apps/private-apps/overview",
        children: "HubSpot’s legacy private-app guidance"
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
