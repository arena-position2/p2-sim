import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import __docsImage0 from "@/public/static/docs-captures/integrations.webp";
import __docsImage1 from "@/public/static/docs-captures/hubspot-connect.webp";
import {Callout} from '@/components/ui/callout';
import {Image} from '@/components/ui/image';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    em: "em",
    h2: "h2",
    li: "li",
    ol: "ol",
    p: "p",
    strong: "strong",
    ul: "ul",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsx(_components.p, {
      children: "Connect workflows to Gmail, Slack, GitHub, HubSpot, and other services using OAuth, a supported API token, or a service account. Select the saved connection in the block that needs it."
    }), "\n", _jsxs(_components.p, {
      children: ["You can connect ", _jsx(_components.strong, {
        children: "multiple accounts per service"
      }), ", such as separate work and personal Gmail accounts."]
    }), "\n", _jsx(_components.h2, {
      id: "the-integrations-page",
      children: "The Integrations page"
    }), "\n", _jsxs(_components.p, {
      children: ["Click ", _jsx(_components.strong, {
        children: "Integrations"
      }), " in the workspace sidebar. Search for a service or choose one from ", _jsx(_components.strong, {
        children: "Featured"
      }), ". Saved accounts appear under ", _jsx(_components.strong, {
        children: "Connected"
      }), "."]
    }), "\n", _jsx(Image, {
      src: __docsImage0,
      alt: "The current Integrations page with search, featured services, and categorized integrations",
      width: 1640,
      height: 1000,
      variant: "overview",
      background: "ridges"
    }), "\n", _jsxs(_components.p, {
      children: ["The page's second tab, ", _jsx(_components.strong, {
        children: "Skills"
      }), ", holds your workspace's ", _jsx(_components.a, {
        href: "/agents/skills",
        children: "agent skills"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "Open a service to see what it offers:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Skills"
        }), " — ready-made capabilities you add with one click, like ", _jsx(_components.em, {
          children: "upsert-contact"
        }), " for HubSpot."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Templates"
        }), " — starter workflows built around the service."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "+ Add to Sim"
        }), " — connects your account."]
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "connecting-with-oauth",
      children: "Connecting with OAuth"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open the service's page and click ", _jsx(_components.strong, {
          children: "Add to Sim"
        }), ". If a menu appears, choose ", _jsx(_components.strong, {
          children: "Connect with OAuth"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Enter a ", _jsx(_components.strong, {
          children: "Display name"
        }), " to identify this connection (e.g. \"Work Gmail\" or \"Sales HubSpot\"), and optionally a ", _jsx(_components.strong, {
          children: "Description"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Review the ", _jsx(_components.strong, {
          children: "Permissions requested"
        }), " — these are the scopes Sim will ask the provider for."]
      }), "\n", _jsxs(_components.li, {
        children: ["Click ", _jsx(_components.strong, {
          children: "Connect"
        }), " and complete the provider's sign-in and approval flow."]
      }), "\n"]
    }), "\n", _jsx(Image, {
      src: __docsImage1,
      alt: "The connect dialog (HubSpot shown) with display name, description, and the permissions requested",
      width: 990,
      height: 1070,
      variant: "detail",
      background: "architecture",
      maxWidth: "xl",
      className: "mx-auto w-full"
    }), "\n", _jsxs(_components.p, {
      children: ["When the provider redirects you back, the connection appears under ", _jsx(_components.strong, {
        children: "Connected"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["For API tokens and service accounts, select the corresponding option from ", _jsx(_components.strong, {
        children: "Add to Sim"
      }), " and follow the setup guide under that service. These connections have different fields and rotation requirements."]
    }), "\n", _jsx(_components.h2, {
      id: "using-integrations-in-workflows",
      children: "Using integrations in workflows"
    }), "\n", _jsx(_components.p, {
      children: "Blocks that require authentication (e.g. Gmail, Slack, HubSpot) display an account selector. Select the connected account you want that block to use."
    }), "\n", _jsxs(_components.p, {
      children: ["You can also connect another account directly from the block by selecting ", _jsx(_components.strong, {
        children: "Connect another [service] account"
      }), " at the bottom of the dropdown."]
    }), "\n", _jsx(_components.p, {
      children: "If a block requires an integration and none is selected, the workflow will fail at that step."
    }), "\n", _jsx(_components.h2, {
      id: "using-a-credential-id",
      children: "Using a credential ID"
    }), "\n", _jsx(_components.p, {
      children: "Use a connection's credential ID to select it dynamically, such as routing workflow runs to different Gmail accounts based on a variable."
    }), "\n", _jsxs(_components.p, {
      children: ["To copy a credential ID, open the connection from the ", _jsx(_components.strong, {
        children: "Connected"
      }), " list and use the copy control next to its name."]
    }), "\n", _jsxs(_components.p, {
      children: ["Click ", _jsx(_components.strong, {
        children: "Switch to manual ID"
      }), " next to the block's account selector."]
    }), "\n", _jsxs(_components.p, {
      children: ["Paste or reference the credential ID in that field. You can use a ", _jsx(_components.code, {
        children: "{{SECRET}}"
      }), " reference or a block output variable to make it dynamic."]
    }), "\n", _jsx(_components.h2, {
      id: "managing-a-connection",
      children: "Managing a connection"
    }), "\n", _jsxs(_components.p, {
      children: ["Open a connection from the ", _jsx(_components.strong, {
        children: "Connected"
      }), " list to manage it:"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Edit the ", _jsx(_components.strong, {
          children: "Display name"
        }), " and ", _jsx(_components.strong, {
          children: "Description"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Manage ", _jsx(_components.strong, {
          children: "Members"
        }), " — invite teammates and assign them an ", _jsx(_components.strong, {
          children: "Admin"
        }), " or ", _jsx(_components.strong, {
          children: "Member"
        }), " role. Admins can edit, reconnect, disconnect, and manage access; Members can use the connection in workflows. When you connect an account, you are its Admin."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Reconnect"
        }), " — re-authorize if the connection expired or you need updated permissions."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Disconnect"
        }), " — remove the connection entirely."]
      }), "\n"]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "If you disconnect an integration that is used in a workflow, that workflow will fail at any block referencing it. Update blocks before disconnecting."
      })
    }), "\n", _jsx(_components.h2, {
      id: "token-renewal-and-connection-failures",
      children: "Token renewal and connection failures"
    }), "\n", _jsxs(_components.p, {
      children: ["Sim attempts OAuth token renewal when a provider supports it and the connection has a usable refresh token. A revoked or expired refresh token can make a block fail even when the saved connection still appears in ", _jsx(_components.strong, {
        children: "Integrations"
      }), ". A credential Admin can open it and select ", _jsx(_components.strong, {
        children: "Reconnect"
      }), " to authorize again."]
    }), "\n", _jsx(_components.p, {
      children: "OAuth tokens are encrypted before storage. The account selector and credential ID reference the saved connection; they do not expose its token. API tokens and service-account secrets have provider-specific rotation rules documented in their setup guides."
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
