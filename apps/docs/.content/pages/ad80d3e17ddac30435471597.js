import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {BlockPreview} from '@/components/workflow-preview';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    li: "li",
    ol: "ol",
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
      children: ["The ", _jsx(_components.strong, {
        children: "Table trigger"
      }), " reacts to committed row inserts, updates, or deletes in a ", _jsx(_components.a, {
        href: "/tables",
        children: "Sim table"
      }), ". For example, start enrichment when a row is added or send a notification when a watched status changes."]
    }), "\n", _jsx(BlockPreview, {
      type: "table_v2"
    }), "\n", _jsx(_components.h2, {
      id: "configuration",
      children: "Configuration"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Select ", _jsx(_components.strong, {
          children: "Table"
        }), ", or enter ", _jsx(_components.strong, {
          children: "Table ID"
        }), " in advanced mode. Choose a table in the workflow's workspace."]
      }), "\n", _jsxs(_components.li, {
        children: ["Choose ", _jsx(_components.strong, {
          children: "Event"
        }), ": ", _jsx(_components.strong, {
          children: "Row Inserted"
        }), ", ", _jsx(_components.strong, {
          children: "Row Updated"
        }), ", or ", _jsx(_components.strong, {
          children: "Row Deleted"
        }), ". The default is Row Inserted."]
      }), "\n", _jsxs(_components.li, {
        children: ["For updates, optionally select ", _jsx(_components.strong, {
          children: "Watch Columns"
        }), ". Leave it empty to react to any update."]
      }), "\n", _jsxs(_components.li, {
        children: ["Choose ", _jsx(_components.strong, {
          children: "Map Row Values to Headers"
        }), ", on by default, then connect the downstream blocks."]
      }), "\n", _jsxs(_components.li, {
        children: ["Deploy the workflow and make the corresponding row change. Verify the run in ", _jsx(_components.a, {
          href: "/logs-debugging",
          children: "Logs"
        }), "."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "One trigger watches one event type. Use separate trigger blocks to handle several event types."
    }), "\n", _jsx(_components.h2, {
      id: "outputs",
      children: "Outputs"
    }), "\n", _jsx(_components.p, {
      children: "These examples use a trigger named Table:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Reference"
          }), _jsx(_components.th, {
            children: "Value"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<table.row>"
            })
          }), _jsxs(_components.td, {
            children: ["Name-keyed row with missing schema columns filled, when header mapping is on; otherwise ", _jsx(_components.code, {
              children: "null"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<table.rawRow>"
            })
          }), _jsx(_components.td, {
            children: "Row values projected to column names, including select option names"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<table.previousRow>"
            })
          }), _jsxs(_components.td, {
            children: ["Previous row for an update, deleted row data for a delete, or ", _jsx(_components.code, {
              children: "null"
            }), " for an insert"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<table.changedColumns>"
            })
          }), _jsx(_components.td, {
            children: "Changed column names for an update; empty for inserts and deletes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<table.rowId>"
            })
          }), _jsx(_components.td, {
            children: "Row ID"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<table.headers>"
            })
          }), _jsx(_components.td, {
            children: "Table column names"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<table.tableId>"
            })
          }), _jsx(_components.td, {
            children: "Table ID"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<table.tableName>"
            })
          }), _jsx(_components.td, {
            children: "Table name"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<table.timestamp>"
            })
          }), _jsx(_components.td, {
            children: "Event time in ISO format"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Watch Columns applies only to updates. If none of the watched columns changed, that update does not start a run."
    }), "\n", _jsx(_components.h2, {
      id: "delivery-behavior",
      children: "Delivery behavior"
    }), "\n", _jsx(_components.p, {
      children: "Table events fire directly after the row mutation rather than waiting for a poll. Workflow dispatch is fire-and-forget: a workflow failure does not undo the committed table change. Runs use the deployed trigger configuration, so deploy an update after changing its event or watched columns."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/tables",
          children: "Tables"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/deployment",
          children: "Deployment"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/connections",
          children: "Connection syntax"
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
