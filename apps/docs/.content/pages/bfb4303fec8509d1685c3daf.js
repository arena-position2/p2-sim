import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import __docsImage0 from "@/public/static/docs-captures/hubspot.webp";
import {Callout} from '@/components/ui/callout';
import {Image} from '@/components/ui/image';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    em: "em",
    h2: "h2",
    h3: "h3",
    li: "li",
    ol: "ol",
    p: "p",
    strong: "strong",
    ul: "ul",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsx(_components.p, {
      children: "Sim connects your HubSpot CRM to AI workflows. Once connected, your workflows can:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Read and write CRM records"
        }), " — create, look up, search, and update contacts, companies, deals, and tickets from any workflow."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "React to CRM changes"
        }), " — start a workflow when a contact, company, deal, or ticket is created or updated in HubSpot."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Combine HubSpot with AI steps"
        }), " — enrich a new contact with an ", _jsx(_components.a, {
          href: "/workflows/blocks/agent",
          children: "Agent block"
        }), ", route deals with a ", _jsx(_components.a, {
          href: "/workflows/blocks/condition",
          children: "Condition"
        }), ", or sync records into ", _jsx(_components.a, {
          href: "/tables",
          children: "Tables"
        }), "."]
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "before-you-begin",
      children: "Before you begin"
    }), "\n", _jsx(_components.p, {
      children: "You need:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: ["A ", _jsx(_components.a, {
          href: "https://www.sim.ai",
          children: "Sim"
        }), " account and a workspace where you have ", _jsx(_components.strong, {
          children: "Write"
        }), " or ", _jsx(_components.strong, {
          children: "Admin"
        }), " permission."]
      }), "\n", _jsx(_components.li, {
        children: "A HubSpot account. To grant the requested scopes, your HubSpot user needs permission to install apps (typically a super admin)."
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "install-the-app-and-connect-hubspot",
      children: "Install the app and connect HubSpot"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["\n", _jsxs(_components.p, {
          children: ["Log in to Sim, open your workspace, and click ", _jsx(_components.strong, {
            children: "Integrations"
          }), " in the sidebar."]
        }), "\n"]
      }), "\n", _jsxs(_components.li, {
        children: ["\n", _jsxs(_components.p, {
          children: ["Search for ", _jsx(_components.strong, {
            children: "HubSpot"
          }), " and open it."]
        }), "\n"]
      }), "\n", _jsxs(_components.li, {
        children: ["\n", _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Add to Sim"
          }), " and choose ", _jsx(_components.strong, {
            children: "Connect with OAuth"
          }), ". For a service key or an existing private app token, follow the ", _jsx(_components.a, {
            href: "/integrations/hubspot-service-account",
            children: "service keys and private app tokens guide"
          }), "."]
        }), "\n"]
      }), "\n"]
    }), "\n", _jsx(Image, {
      src: __docsImage0,
      alt: "The HubSpot integration page in Sim with the Add to Sim button in the top right",
      width: 2400,
      height: 1176,
      variant: "overview",
      background: "ridges"
    }), "\n", _jsxs(_components.ol, {
      start: "4",
      children: ["\n", _jsxs(_components.li, {
        children: ["\n", _jsxs(_components.p, {
          children: ["In the ", _jsx(_components.strong, {
            children: "Connect HubSpot"
          }), " dialog, enter a ", _jsx(_components.strong, {
            children: "Display name"
          }), " for the connection (for example \"Sales HubSpot\"), review the permissions requested, and click ", _jsx(_components.strong, {
            children: "Connect"
          }), "."]
        }), "\n"]
      }), "\n", _jsxs(_components.li, {
        children: ["\n", _jsx(_components.p, {
          children: "You are redirected to HubSpot. Sign in, then choose the HubSpot account you want to connect."
        }), "\n"]
      }), "\n", _jsxs(_components.li, {
        children: ["\n", _jsxs(_components.p, {
          children: ["Review the requested scopes on HubSpot's approval screen and click ", _jsx(_components.strong, {
            children: "Connect app"
          }), "."]
        }), "\n"]
      }), "\n", _jsxs(_components.li, {
        children: ["\n", _jsxs(_components.p, {
          children: ["You are returned to Sim. The connection appears under ", _jsx(_components.strong, {
            children: "Connected"
          }), " on the Integrations page."]
        }), "\n"]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "You can connect more than one HubSpot account — for example, separate sales and support portals — and choose per workflow which one to use."
    }), "\n", _jsx(_components.h2, {
      id: "configure-the-app-in-a-workflow",
      children: "Configure the app in a workflow"
    }), "\n", _jsxs(_components.p, {
      children: ["You can start from a template on the HubSpot page or configure the block directly. Skills such as ", _jsx(_components.em, {
        children: "upsert-contact"
      }), " provide instructions an agent can load for a task."]
    }), "\n", _jsxs(_components.p, {
      children: ["For your own workflows, the integration runs through the ", _jsx(_components.strong, {
        children: "HubSpot block"
      }), "."]
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open a workflow in the editor and add a ", _jsx(_components.strong, {
          children: "HubSpot"
        }), " block."]
      }), "\n", _jsxs(_components.li, {
        children: ["In ", _jsx(_components.strong, {
          children: "HubSpot Account"
        }), ", select the connection you created."]
      }), "\n", _jsxs(_components.li, {
        children: ["Pick an ", _jsx(_components.strong, {
          children: "Operation"
        }), " — for example ", _jsx(_components.em, {
          children: "Create Contact"
        }), ", ", _jsx(_components.em, {
          children: "Search Deals"
        }), ", ", _jsx(_components.em, {
          children: "Update Ticket"
        }), ", or ", _jsx(_components.em, {
          children: "List Companies"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Fill in the operation's fields. Reference outputs from earlier blocks with ", _jsx(_components.a, {
          href: "/workflows/connections",
          children: "connection tags"
        }), ", like ", _jsx(_components.code, {
          children: "<agent.content>"
        }), " or ", _jsx(_components.code, {
          children: "<start.input>"
        }), "."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["The full list of operations, with every input and output, is on the ", _jsx(_components.a, {
        href: "/integrations/hubspot",
        children: "HubSpot integration reference"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "start-workflows-from-hubspot-events",
      children: "Start workflows from HubSpot events"
    }), "\n", _jsxs(_components.p, {
      children: ["The HubSpot block can also act as a trigger. Toggle ", _jsx(_components.strong, {
        children: "Use as Trigger"
      }), ", select the connection, and choose which events to watch — contacts, companies, deals, or tickets, created or updated. Sim polls HubSpot for changes and runs the workflow once per changed record, with the record's fields available to downstream blocks."]
    }), "\n", _jsxs(_components.p, {
      children: ["Triggers run against your workflow's active ", _jsx(_components.a, {
        href: "/workflows/deployment",
        children: "deployment"
      }), ". Deploy it, allow the first poll to establish a baseline, then create or update a record to test the trigger."]
    }), "\n", _jsx(_components.h2, {
      id: "use-the-app",
      children: "Use the app"
    }), "\n", _jsx(_components.p, {
      children: "Once configured, the integration runs automatically:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Workflow actions"
        }), " run whenever the workflow runs — manually from the editor, on a schedule, from an API call, or from a chat."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Triggers"
        }), " run on their own: when a watched record changes in HubSpot, the workflow starts with that record as input."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Every run is recorded in ", _jsx(_components.a, {
        href: "/logs-debugging",
        children: "Logs"
      }), ", block by block, so you can verify exactly what was read from or written to HubSpot."]
    }), "\n", _jsx(_components.h2, {
      id: "disconnect-hubspot-from-sim",
      children: "Disconnect HubSpot from Sim"
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "When you disconnect, workflows that use this HubSpot connection will fail at the HubSpot block on their next run, and HubSpot triggers using it stop firing. Data already written to HubSpot or stored in Sim is not affected."
      })
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["In Sim, click ", _jsx(_components.strong, {
          children: "Integrations"
        }), " in the sidebar."]
      }), "\n", _jsxs(_components.li, {
        children: ["Under ", _jsx(_components.strong, {
          children: "Connected"
        }), ", open your HubSpot connection."]
      }), "\n", _jsxs(_components.li, {
        children: ["Click ", _jsx(_components.strong, {
          children: "Disconnect"
        }), ", and confirm."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Disconnecting deletes the stored OAuth tokens. To use HubSpot again later, reconnect and update your workflows to use the new connection."
    }), "\n", _jsx(_components.h2, {
      id: "uninstall-the-app-from-hubspot",
      children: "Uninstall the app from HubSpot"
    }), "\n", _jsx(_components.p, {
      children: "You can also remove Sim from the HubSpot side, which revokes its access entirely:"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["In HubSpot, go to ", _jsx(_components.strong, {
          children: "Settings → Integrations → Connected apps"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Find ", _jsx(_components.strong, {
          children: "Sim"
        }), " and choose ", _jsx(_components.strong, {
          children: "Uninstall"
        }), "."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["See HubSpot's guide to ", _jsx(_components.a, {
        href: "https://knowledge.hubspot.com/integrations/connect-apps-to-hubspot",
        children: "connecting and uninstalling apps"
      }), " for details. Uninstalling revokes Sim's tokens, so connected workflows fail at the HubSpot block until you reinstall and reconnect. Your HubSpot data itself is not changed or deleted."]
    }), "\n", _jsx(_components.h2, {
      id: "troubleshooting",
      children: "Troubleshooting"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "A HubSpot block fails with an authorization error."
        }), " The connection may have been disconnected or its token revoked. Open ", _jsx(_components.strong, {
          children: "Integrations"
        }), " in the sidebar, check the connection, and reconnect it."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "A trigger isn't firing."
        }), " Confirm the workflow is deployed, and check ", _jsx(_components.a, {
          href: "/logs-debugging",
          children: "Logs"
        }), " for recent runs."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "You manage multiple portals."
        }), " Connect each HubSpot account separately and pick the right connection per block."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Need help? Contact ", _jsx(_components.a, {
        href: "mailto:help@sim.ai",
        children: "help@sim.ai"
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
