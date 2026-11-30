import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    h3: "h3",
    li: "li",
    p: "p",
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
      children: [_jsx(_components.code, {
        children: "Mod"
      }), " means ", _jsx(_components.code, {
        children: "Cmd"
      }), " on macOS and ", _jsx(_components.code, {
        children: "Ctrl"
      }), " on Windows and Linux. Editing shortcuts act on the focused surface. Some workspace commands also work while you are typing; an editor can keep a shortcut it owns."]
    }), "\n", _jsxs(_components.p, {
      children: ["The macOS app adds window, tab, and browser controls. See ", _jsx(_components.a, {
        href: "/desktop#keyboard-shortcuts",
        children: "Sim Desktop"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "workspace-navigation",
      children: "Workspace navigation"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Shortcut"
          }), _jsx(_components.th, {
            children: "Action"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "K"
            })]
          }), _jsx(_components.td, {
            children: "Open search"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "B"
            })]
          }), _jsx(_components.td, {
            children: "Collapse or expand the sidebar, outside an editable field"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "Shift"
            }), " + ", _jsx(_components.code, {
              children: "P"
            })]
          }), _jsx(_components.td, {
            children: "Create a workflow, outside an editable field"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "L"
            })]
          }), _jsx(_components.td, {
            children: "Open Logs; a focused Desktop browser uses it for the address bar"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "workflow-builder",
      children: "Workflow builder"
    }), "\n", _jsx(_components.h3, {
      id: "keyboard-actions",
      children: "Keyboard actions"
    }), "\n", _jsx(_components.p, {
      children: "Keep focus outside an editable field for running, clipboard, history, layout, and Toolbar shortcuts."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Shortcut"
          }), _jsx(_components.th, {
            children: "Action"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "Enter"
            })]
          }), _jsx(_components.td, {
            children: "Run the workflow, or stop it while running"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "Shift"
            }), " + ", _jsx(_components.code, {
              children: "A"
            })]
          }), _jsx(_components.td, {
            children: "Add an Agent block to the active workflow"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "Z"
            })]
          }), _jsx(_components.td, {
            children: "Undo"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "Shift"
            }), " + ", _jsx(_components.code, {
              children: "Z"
            })]
          }), _jsx(_components.td, {
            children: "Redo"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "C"
            }), " / ", _jsx(_components.code, {
              children: "X"
            }), " / ", _jsx(_components.code, {
              children: "V"
            })]
          }), _jsx(_components.td, {
            children: "Copy / cut / paste selected blocks"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Delete"
            }), " or ", _jsx(_components.code, {
              children: "Backspace"
            })]
          }), _jsx(_components.td, {
            children: "Delete selected blocks or connections"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Shift"
            }), " + ", _jsx(_components.code, {
              children: "L"
            })]
          }), _jsx(_components.td, {
            children: "Auto-layout the workflow"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "Shift"
            }), " + ", _jsx(_components.code, {
              children: "F"
            })]
          }), _jsx(_components.td, {
            children: "Fit the workflow to the view"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "F"
            })]
          }), _jsx(_components.td, {
            children: "Open workflow search and replace"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "Shift"
            }), " + ", _jsx(_components.code, {
              children: "Enter"
            })]
          }), _jsx(_components.td, {
            children: "Accept Sim's proposed workflow changes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "Alt"
            }), " + ", _jsx(_components.code, {
              children: "F"
            })]
          }), _jsx(_components.td, {
            children: "Open Toolbar and focus its search"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "D"
            })]
          }), _jsx(_components.td, {
            children: "Clear the workflow console; persisted run logs remain"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "pointer-controls",
      children: "Pointer controls"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Task"
          }), _jsx(_components.th, {
            children: "Control"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Pan the builder"
          }), _jsx(_components.td, {
            children: "Middle-drag, left-drag in Hand mode, or scroll / use a trackpad"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Select multiple blocks"
          }), _jsxs(_components.td, {
            children: ["Left-drag on empty space in Select mode, or ", _jsx(_components.code, {
              children: "Shift"
            }), " + drag in Hand mode"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Move a block"
          }), _jsx(_components.td, {
            children: "Left-drag its header"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Add blocks to the selection"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " or ", _jsx(_components.code, {
              children: "Shift"
            }), " + click"]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "tables",
      children: "Tables"
    }), "\n", _jsx(_components.p, {
      children: "Select a cell and keep the table focused. Navigation and selection shortcuts apply while no cell is being edited. Editing, cut, paste, clearing cells, and adding rows require the corresponding permissions; table locks can prevent changes."
    }), "\n", _jsx(_components.h3, {
      id: "navigation",
      children: "Navigation"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Shortcut"
          }), _jsx(_components.th, {
            children: "Action"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Arrow keys"
          }), _jsx(_components.td, {
            children: "Move one cell"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " + Arrow keys"]
          }), _jsx(_components.td, {
            children: "Jump to the edge of the table"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Tab"
            }), " / ", _jsx(_components.code, {
              children: "Shift"
            }), " + ", _jsx(_components.code, {
              children: "Tab"
            })]
          }), _jsx(_components.td, {
            children: "Move to the next / previous cell"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "Escape"
            })
          }), _jsx(_components.td, {
            children: "Close table find if open; otherwise clear the selection"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "selection",
      children: "Selection"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Shortcut"
          }), _jsx(_components.th, {
            children: "Action"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Shift"
            }), " + Arrow keys"]
          }), _jsx(_components.td, {
            children: "Extend the selection by one cell"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "Shift"
            }), " + Arrow keys"]
          }), _jsx(_components.td, {
            children: "Extend the selection to the edge"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Shift"
            }), " + ", _jsx(_components.code, {
              children: "Space"
            })]
          }), _jsx(_components.td, {
            children: "Select the current row"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "Space"
            })]
          }), _jsx(_components.td, {
            children: "Select the current column"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "A"
            })]
          }), _jsx(_components.td, {
            children: "Select all table rows; press again to clear the selection"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "editing",
      children: "Editing"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Shortcut"
          }), _jsx(_components.th, {
            children: "Action"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Enter"
            }), " or ", _jsx(_components.code, {
              children: "F2"
            })]
          }), _jsx(_components.td, {
            children: "Open the selected cell's editor; toggle a boolean cell"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Any character"
          }), _jsx(_components.td, {
            children: "Start editing the selected cell with that character"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "Escape"
            })
          }), _jsx(_components.td, {
            children: "Cancel the current edit"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Shift"
            }), " + ", _jsx(_components.code, {
              children: "Enter"
            })]
          }), _jsx(_components.td, {
            children: "Insert a row below; open the new-row form when required fields need values"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "Space"
            })
          }), _jsx(_components.td, {
            children: "Open the selected row's editor"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "D"
            })]
          }), _jsx(_components.td, {
            children: "Fill selected cells down from the top of the selection"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "clipboard-and-history",
      children: "Clipboard and history"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Shortcut"
          }), _jsx(_components.th, {
            children: "Action"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "C"
            }), " / ", _jsx(_components.code, {
              children: "X"
            }), " / ", _jsx(_components.code, {
              children: "V"
            })]
          }), _jsx(_components.td, {
            children: "Copy / cut / paste cells"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Delete"
            }), " or ", _jsx(_components.code, {
              children: "Backspace"
            })]
          }), _jsx(_components.td, {
            children: "Clear selected cells"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "Z"
            })]
          }), _jsx(_components.td, {
            children: "Undo"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "Y"
            })]
          }), _jsx(_components.td, {
            children: "Redo"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "find",
      children: "Find"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Shortcut"
          }), _jsx(_components.th, {
            children: "Action"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Mod"
            }), " + ", _jsx(_components.code, {
              children: "F"
            })]
          }), _jsx(_components.td, {
            children: "Open table find"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "Escape"
            })
          }), _jsx(_components.td, {
            children: "Close table find"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/quick-reference",
          children: "Quick reference"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/tables",
          children: "Tables"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/desktop#keyboard-shortcuts",
          children: "Sim Desktop"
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
