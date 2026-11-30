import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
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
    children: [_jsxs(_components.p, {
      children: ["Look up an action by task, or use your browser's find command to search this page. ", _jsx(_components.code, {
        children: "Mod"
      }), " means ", _jsx(_components.code, {
        children: "Cmd"
      }), " on macOS and ", _jsx(_components.code, {
        children: "Ctrl"
      }), " on Windows and Linux. See ", _jsx(_components.a, {
        href: "/keyboard-shortcuts",
        children: "Keyboard shortcuts"
      }), " for the full shortcut reference."]
    }), "\n", _jsx(_components.p, {
      children: "Edit permissions, Admin permissions, and resource locks determine which controls are available."
    }), "\n", _jsx(_components.h2, {
      id: "workspaces",
      children: "Workspaces"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Task"
          }), _jsx(_components.th, {
            children: "How"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Create a workspace"
          }), _jsxs(_components.td, {
            children: ["Open the workspace dropdown → ", _jsx(_components.strong, {
              children: "New workspace"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Switch workspaces"
          }), _jsx(_components.td, {
            children: "Open the workspace dropdown and select a workspace."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Invite teammates"
          }), _jsxs(_components.td, {
            children: ["Workspace dropdown → ", _jsx(_components.strong, {
              children: "Invite teammates"
            }), ". Workspace Admin permission is required. Internal invites join the organization; external members receive workspace access only. See ", _jsx(_components.a, {
              href: "/platform/permissions",
              children: "Permissions"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Rename a workspace"
          }), _jsxs(_components.td, {
            children: ["In the workspace dropdown, right-click the workspace → ", _jsx(_components.strong, {
              children: "Rename"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Delete a workspace"
          }), _jsxs(_components.td, {
            children: ["In the workspace dropdown, right-click the workspace → ", _jsx(_components.strong, {
              children: "Delete"
            }), ", then review the confirmation."]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "workflows-and-folders",
      children: "Workflows and folders"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Task"
          }), _jsx(_components.th, {
            children: "How"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Create a workflow"
          }), _jsxs(_components.td, {
            children: ["Click ", _jsx(_components.strong, {
              children: "+"
            }), " beside ", _jsx(_components.strong, {
              children: "Workflows"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Reorder or move workflows"
          }), _jsx(_components.td, {
            children: "Drag a workflow within the list or onto a folder."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Import a workflow"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Workflows → More actions → Import workflow"
            }), ", then select the exported file."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Select multiple workflows"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " + click toggles selection; ", _jsx(_components.code, {
              children: "Shift"
            }), " + click selects a range."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Open a workflow in a new tab"
          }), _jsxs(_components.td, {
            children: ["Right-click the workflow → ", _jsx(_components.strong, {
              children: "Open in new tab"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Rename a workflow"
          }), _jsxs(_components.td, {
            children: ["Right-click the workflow → ", _jsx(_components.strong, {
              children: "Rename"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Duplicate a workflow"
          }), _jsxs(_components.td, {
            children: ["Right-click the workflow → ", _jsx(_components.strong, {
              children: "Duplicate"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Export a workflow"
          }), _jsxs(_components.td, {
            children: ["Right-click the workflow → ", _jsx(_components.strong, {
              children: "Export"
            }), ". Inspect literal values and configuration before sharing the export."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Delete a workflow"
          }), _jsxs(_components.td, {
            children: ["Right-click the workflow → ", _jsx(_components.strong, {
              children: "Delete"
            }), ", then review the confirmation. Its deployments become unavailable."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Rename a folder"
          }), _jsxs(_components.td, {
            children: ["Right-click the folder → ", _jsx(_components.strong, {
              children: "Rename"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Create a workflow in a folder"
          }), _jsxs(_components.td, {
            children: ["Right-click the folder → ", _jsx(_components.strong, {
              children: "Create workflow"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Create a folder inside a folder"
          }), _jsxs(_components.td, {
            children: ["Right-click the folder → ", _jsx(_components.strong, {
              children: "Create folder"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Duplicate a folder"
          }), _jsxs(_components.td, {
            children: ["Right-click the folder → ", _jsx(_components.strong, {
              children: "Duplicate"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Export a folder"
          }), _jsxs(_components.td, {
            children: ["Right-click the folder → ", _jsx(_components.strong, {
              children: "Export"
            }), ". Inspect the included workflows before sharing."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Delete a folder"
          }), _jsxs(_components.td, {
            children: ["Right-click the folder → ", _jsx(_components.strong, {
              children: "Delete"
            }), ", then review the confirmation."]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "blocks",
      children: "Blocks"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Task"
          }), _jsx(_components.th, {
            children: "How"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Add a block"
          }), _jsxs(_components.td, {
            children: ["Drag it from ", _jsx(_components.strong, {
              children: "Toolbar"
            }), " into the builder, or right-click empty space → ", _jsx(_components.strong, {
              children: "Add Block"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Select multiple blocks"
          }), _jsxs(_components.td, {
            children: ["Drag over empty space in Select mode, or ", _jsx(_components.code, {
              children: "Shift"
            }), " + drag in Hand mode. ", _jsx(_components.code, {
              children: "Mod"
            }), " or ", _jsx(_components.code, {
              children: "Shift"
            }), " + click adds blocks to the selection."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Copy blocks"
          }), _jsxs(_components.td, {
            children: ["Select the blocks → ", _jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "C"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Paste blocks"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "V"
            }), ". Singleton blocks such as Start and Response cannot be duplicated into the same workflow."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Duplicate blocks"
          }), _jsxs(_components.td, {
            children: ["Right-click the selection → ", _jsx(_components.strong, {
              children: "Duplicate"
            }), ". The action is unavailable for singleton blocks."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Delete blocks"
          }), _jsxs(_components.td, {
            children: ["Select them → ", _jsx(_components.code, {
              children: "Delete"
            }), " or ", _jsx(_components.code, {
              children: "Backspace"
            }), ", or right-click → ", _jsx(_components.strong, {
              children: "Delete"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Rename a block"
          }), _jsxs(_components.td, {
            children: ["Right-click → ", _jsx(_components.strong, {
              children: "Rename"
            }), ", or double-click its name in ", _jsx(_components.strong, {
              children: "Editor"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Enable or disable a block"
          }), _jsxs(_components.td, {
            children: ["Right-click → ", _jsx(_components.strong, {
              children: "Enable"
            }), " or ", _jsx(_components.strong, {
              children: "Disable"
            }), ", depending on its current state."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Lock or unlock a block"
          }), _jsxs(_components.td, {
            children: ["Hover the block and click ", _jsx(_components.strong, {
              children: "Lock"
            }), " or ", _jsx(_components.strong, {
              children: "Unlock"
            }), ", or use its context menu. Workspace Admin permission is required."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Configure a block"
          }), _jsxs(_components.td, {
            children: ["Select it and edit its fields in ", _jsx(_components.strong, {
              children: "Editor"
            }), "."]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "connections",
      children: "Connections"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Task"
          }), _jsx(_components.th, {
            children: "How"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Create a connection"
          }), _jsx(_components.td, {
            children: "Drag from the upstream block's output handle to the downstream block's input handle."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Delete a connection"
          }), _jsxs(_components.td, {
            children: ["Select the edge → ", _jsx(_components.code, {
              children: "Delete"
            }), " or ", _jsx(_components.code, {
              children: "Backspace"
            }), ", or click ", _jsx(_components.strong, {
              children: "Delete connection"
            }), " on the selected edge."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Use an output in another block"
          }), _jsxs(_components.td, {
            children: ["In the downstream block's ", _jsx(_components.strong, {
              children: "Editor → Connections"
            }), ", drag the upstream output field into the input. You can also insert its ", _jsx(_components.a, {
              href: "/workflows/connections",
              children: "reference"
            }), "."]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "panels-and-views",
      children: "Panels and views"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Task"
          }), _jsx(_components.th, {
            children: "How"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Search Toolbar"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "Alt"
            }), " + ", _jsx(_components.code, {
              children: "F"
            }), " opens ", _jsx(_components.strong, {
              children: "Toolbar"
            }), " and focuses its search."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Search workspace resources and commands"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "K"
            }), " opens search."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Enter a manual selector ID"
          }), _jsxs(_components.td, {
            children: ["Where offered, choose ", _jsx(_components.strong, {
              children: "Switch to manual ID"
            }), ". Choose ", _jsx(_components.strong, {
              children: "Switch to selector"
            }), " to return to the option list."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Collapse or expand the sidebar"
          }), _jsxs(_components.td, {
            children: ["Click ", _jsx(_components.strong, {
              children: "Toggle sidebar"
            }), ", or press ", _jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "B"
            }), " outside an editable field."]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "run-and-inspect",
      children: "Run and inspect"
    }), "\n", _jsxs(_components.p, {
      children: ["Workflow test chat runs the current workflow. The panel's ", _jsx(_components.strong, {
        children: "Chat"
      }), " tab is where you ask Sim to help build it."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Task"
          }), _jsx(_components.th, {
            children: "How"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Run a workflow"
          }), _jsxs(_components.td, {
            children: ["Click ", _jsx(_components.strong, {
              children: "Run"
            }), ", or ", _jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "Enter"
            }), " outside an editable field."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Stop a running workflow"
          }), _jsxs(_components.td, {
            children: ["Click ", _jsx(_components.strong, {
              children: "Stop"
            }), ", or ", _jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "Enter"
            }), " while it runs."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Test with chat"
          }), _jsxs(_components.td, {
            children: ["Click ", _jsx(_components.strong, {
              children: "Open chat"
            }), " beside the workflow's More actions menu to open the test chat."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Select outputs to display"
          }), _jsxs(_components.td, {
            children: ["In workflow test chat, open ", _jsx(_components.strong, {
              children: "Outputs"
            }), " and choose the block and output fields."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Clear test chat history"
          }), _jsxs(_components.td, {
            children: ["Workflow test chat → ", _jsx(_components.strong, {
              children: "Chat actions"
            }), " (three dots) → ", _jsx(_components.strong, {
              children: "Clear"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Run from a block"
          }), _jsxs(_components.td, {
            children: ["Hover and click its run control, or right-click → ", _jsx(_components.strong, {
              children: "Run from block"
            }), ". Run upstream blocks first to supply required outputs. Unavailable for notes and blocks inside subflows."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Run until a block"
          }), _jsxs(_components.td, {
            children: ["Right-click → ", _jsx(_components.strong, {
              children: "Run until block"
            }), ". Unavailable for triggers, notes, and blocks inside subflows."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "View execution logs"
          }), _jsxs(_components.td, {
            children: ["Expand ", _jsx(_components.strong, {
              children: "Logs"
            }), " at the bottom, then select a block row to inspect its input and output. ", _jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "L"
            }), " opens the full Logs page."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Filter logs"
          }), _jsxs(_components.td, {
            children: ["Use the workflow Logs filters, or right-click a row → ", _jsx(_components.strong, {
              children: "Filter by Block"
            }), " or ", _jsx(_components.strong, {
              children: "Filter by Status"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Search a block's output"
          }), _jsxs(_components.td, {
            children: ["Select its log row → ", _jsx(_components.strong, {
              children: "Search in output"
            }), ", or right-click inside the output → ", _jsx(_components.strong, {
              children: "Search"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Copy a block's output"
          }), _jsxs(_components.td, {
            children: ["Select its log row → ", _jsx(_components.strong, {
              children: "Copy output"
            }), ", or right-click inside the output → ", _jsx(_components.strong, {
              children: "Copy Selection"
            }), " or ", _jsx(_components.strong, {
              children: "Copy All"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Clear the workflow console"
          }), _jsxs(_components.td, {
            children: ["Click ", _jsx(_components.strong, {
              children: "Clear console"
            }), ", or ", _jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "D"
            }), " outside an editable field. This clears the builder's console, not persisted run logs."]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "deployment",
      children: "Deployment"
    }), "\n", _jsx(_components.p, {
      children: "Deploying and changing the live version require workspace Admin permission. Draft edits do not change an existing deployment until you update it."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Task"
          }), _jsx(_components.th, {
            children: "How"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Deploy a workflow"
          }), _jsxs(_components.td, {
            children: ["Click ", _jsx(_components.strong, {
              children: "Deploy"
            }), " at the top of the workflow panel."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Update a deployment"
          }), _jsxs(_components.td, {
            children: ["Click ", _jsx(_components.strong, {
              children: "Update"
            }), " after changing the draft and deploy the new version."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "View deployment status"
          }), _jsxs(_components.td, {
            children: ["The top chip reads ", _jsx(_components.strong, {
              children: "Deploy"
            }), ", ", _jsx(_components.strong, {
              children: "Update"
            }), ", or ", _jsx(_components.strong, {
              children: "Live"
            }), ". Open it for deployment details."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Restore an earlier live version"
          }), _jsxs(_components.td, {
            children: ["Deployment → ", _jsx(_components.strong, {
              children: "General → Versions → Version actions → Promote to live"
            }), ", then confirm. ", _jsx(_components.strong, {
              children: "Load deployment"
            }), " instead loads that version into the draft."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Add a version description"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "General → Versions → Add description"
            }), " or ", _jsx(_components.strong, {
              children: "Edit description"
            }), ". Enter text or choose ", _jsx(_components.strong, {
              children: "Generate"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Copy an API request example"
          }), _jsxs(_components.td, {
            children: ["Deployment → ", _jsx(_components.strong, {
              children: "API"
            }), " → choose ", _jsx(_components.strong, {
              children: "cURL"
            }), ", then copy the request sample. Keep its authentication headers and required inputs."]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "variables-and-secrets",
      children: "Variables and secrets"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Task"
          }), _jsx(_components.th, {
            children: "How"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Add, edit, or delete a workflow variable"
          }), _jsxs(_components.td, {
            children: ["Workflow More actions menu → ", _jsx(_components.strong, {
              children: "Variables"
            }), ". Click ", _jsx(_components.strong, {
              children: "+"
            }), " to add, edit ", _jsx(_components.strong, {
              children: "Name"
            }), ", ", _jsx(_components.strong, {
              children: "Type"
            }), ", and ", _jsx(_components.strong, {
              children: "Value"
            }), ", or use the variable's delete control."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Add an environment variable"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Settings → Workspace → Secrets"
            }), ". Enter a name and value in a workspace or personal row, then ", _jsx(_components.strong, {
              children: "Save"
            }), ". See ", _jsx(_components.a, {
              href: "/workflows/variables",
              children: "Variables"
            }), " for scope and overrides."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Reference a workflow variable"
          }), _jsxs(_components.td, {
            children: ["Use ", _jsx(_components.code, {
              children: "<variable.name>"
            }), " in a block input."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Reference an environment variable"
          }), _jsxs(_components.td, {
            children: ["Use ", _jsx(_components.code, {
              children: "{{ENV_VAR}}"
            }), " in a block input."]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/keyboard-shortcuts",
          children: "Keyboard shortcuts"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/connections",
          children: "Connections"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/logs-debugging",
          children: "Logs and debugging"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/deployment",
          children: "Deployment"
        })
      }), "\n"]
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
