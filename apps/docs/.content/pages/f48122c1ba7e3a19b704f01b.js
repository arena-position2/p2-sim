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
      children: "Connect a Notion internal integration using its secret. Its capabilities control the operations it can perform, and its page connections control the content it can access."
    }), "\n", _jsx(_components.h2, {
      id: "prerequisites",
      children: "Prerequisites"
    }), "\n", _jsxs(_components.p, {
      children: ["You need a Notion ", _jsx(_components.strong, {
        children: "workspace owner"
      }), " to create the integration. Internal integrations are a workspace-level feature — only workspace owners can access the integrations settings and create them."]
    }), "\n", _jsx(_components.h2, {
      id: "setting-up-the-integration",
      children: "Set up the integration"
    }), "\n", _jsx(_components.h3, {
      id: "1-create-the-internal-integration",
      children: "1. Create the internal integration"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.a, {
            href: "https://www.notion.so/profile/integrations",
            children: "notion.so/profile/integrations"
          }), " (in Notion: ", _jsx(_components.strong, {
            children: "Settings"
          }), " → ", _jsx(_components.strong, {
            children: "Connections"
          }), " → ", _jsx(_components.strong, {
            children: "Develop or manage connections"
          }), ") and create a new integration. Notion is renaming integrations to \"connections\" — newer workspaces see this at app.notion.com/developers/connections with a ", _jsx(_components.strong, {
            children: "Create a new connection"
          }), " button."]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Give it a name (e.g. ", _jsx(_components.code, {
            children: "sim-notion-bot"
          }), "), pick the workspace it belongs to, and make sure you are creating an ", _jsx(_components.strong, {
            children: "internal"
          }), " integration (the default; newer UIs list it under ", _jsx(_components.strong, {
            children: "Internal connections"
          }), ")"]
        })
      }), _jsxs(Step, {
        children: [_jsxs(_components.p, {
          children: ["Under ", _jsx(_components.strong, {
            children: "Capabilities"
          }), ", enable what your workflows need:"]
        }), _jsxs(_components.ul, {
          children: ["\n", _jsxs(_components.li, {
            children: [_jsx(_components.strong, {
              children: "Read content"
            }), " — reading pages and blocks, querying and reading databases, search"]
          }), "\n", _jsxs(_components.li, {
            children: [_jsx(_components.strong, {
              children: "Insert content"
            }), " — creating pages and databases, adding database rows, appending blocks"]
          }), "\n", _jsxs(_components.li, {
            children: [_jsx(_components.strong, {
              children: "Update content"
            }), " — updating pages and blocks, deleting blocks"]
          }), "\n", _jsxs(_components.li, {
            children: [_jsx(_components.strong, {
              children: "Comment capabilities"
            }), " — creating and listing comments"]
          }), "\n", _jsxs(_components.li, {
            children: [_jsx(_components.strong, {
              children: "User capabilities"
            }), " — listing and reading workspace users (choose with or without email)"]
          }), "\n"]
        }), _jsx(_components.p, {
          children: "Enable only what you use — a read-only reporting workflow needs just Read content."
        })]
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Save, then copy the integration's secret from its settings page — depending on your workspace's UI it is labeled ", _jsx(_components.strong, {
            children: "Internal Integration Secret"
          }), " or ", _jsx(_components.strong, {
            children: "Installation access token"
          }), " (under the ", _jsx(_components.strong, {
            children: "Configuration"
          }), " tab). Secrets issued since September 2024 start with ", _jsx(_components.code, {
            children: "ntn_"
          }), "; older ", _jsx(_components.code, {
            children: "secret_"
          }), " tokens remain valid."]
        })
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "The secret is bearer credentials for everything the integration is connected to. Treat it like a password — do not commit it to source control or share it publicly. Sim encrypts the secret at rest."
      })
    }), "\n", _jsx(_components.h3, {
      id: "2-connect-the-integration-to-pages-and-databases",
      children: "2. Connect pages and databases"
    }), "\n", _jsxs(_components.p, {
      children: ["A new internal integration has no page access. Connect each required top-level page or database; its child pages inherit access. You can also select content from the connection's ", _jsx(_components.strong, {
        children: "Content access"
      }), " tab in Notion's Developer portal."]
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsx(_components.p, {
          children: "Open a page or database your workflows need in Notion"
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click the ", _jsx(_components.strong, {
            children: "•••"
          }), " menu in the top-right, choose ", _jsx(_components.strong, {
            children: "Connections"
          }), " (or ", _jsx(_components.strong, {
            children: "Add connections"
          }), "), and select your integration"]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Repeat for each top-level page or database. Connecting a page also grants access to all of its sub-pages."
        })
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["The bot-user check can succeed without page access. A content request can then return ", _jsx(_components.code, {
          children: "404 object_not_found"
        }), "; check both the identifier and the page connection."]
      })
    }), "\n", _jsx(_components.h2, {
      id: "adding-the-internal-integration-to-sim",
      children: "Add the internal integration to Sim"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.strong, {
            children: "Integrations"
          }), " from your workspace sidebar"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Search for \"Notion\" and open it, then click ", _jsx(_components.strong, {
            children: "Add to Sim"
          }), " and choose ", _jsx(_components.strong, {
            children: "Add integration secret"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Paste the ", _jsx(_components.strong, {
            children: "Internal integration secret"
          }), ", and optionally set a display name and description"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Add integration secret"
          }), ". Sim verifies the secret by calling Notion's bot-user endpoint — if it fails, you'll see a specific error explaining what went wrong."]
        })
      })]
    }), "\n", _jsx(_components.h2, {
      id: "using-the-credential-in-workflows",
      children: "Use the credential in workflows"
    }), "\n", _jsx(_components.p, {
      children: "Add a Notion block to your workflow. In the credential dropdown, select the saved Notion internal integration. Configure the selected operation."
    }), "\n", _jsxs(_components.p, {
      children: ["The block calls ", _jsx(_components.code, {
        children: "api.notion.com"
      }), " using the integration secret — the same API request paths as OAuth credentials. Available operations depend on the enabled capabilities and connected pages."]
    }), "\n", _jsx(_components.h2, {
      id: "troubleshooting-and-rotation",
      children: "Troubleshooting and rotation"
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
            children: _jsx(_components.code, {
              children: "404 object_not_found"
            })
          }), _jsx(_components.td, {
            children: "Check the page or database ID and connect that content to the internal integration. A successful bot-user check does not prove page access."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "403 restricted_resource"
            })
          }), _jsx(_components.td, {
            children: "Enable the operation's content, comment, or user capability in the connection settings."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Invalid secret"
          }), _jsxs(_components.td, {
            children: ["Copy the current token from ", _jsx(_components.strong, {
              children: "Configuration"
            }), ". Sim treats tokens as opaque strings and accepts the legacy ", _jsx(_components.code, {
              children: "secret_"
            }), " and newer ", _jsx(_components.code, {
              children: "ntn_"
            }), " prefixes."]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["An internal connection acts as its own bot user. Its access comes from its capabilities and connected pages, and remains independent of the member who shared those pages. See Notion's ", _jsx(_components.a, {
        href: "https://developers.notion.com/guides/get-started/internal-connections",
        children: "internal connection permissions"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["To rotate, refresh the token from ", _jsx(_components.strong, {
        children: "Configuration"
      }), ", then select ", _jsx(_components.strong, {
        children: "Reconnect"
      }), " on the saved credential in Sim's ", _jsx(_components.strong, {
        children: "Integrations"
      }), " page and paste the new token. Plan for the old token to stop working; verify a page read after reconnecting."]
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
