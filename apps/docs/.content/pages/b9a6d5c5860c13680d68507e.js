import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import __docsImage0 from "@/public/static/docs-captures/tables.webp";
import {Image} from '@/components/ui/image';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    h3: "h3",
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
    children: [_jsx(_components.p, {
      children: "A table stores rows of typed data in your workspace. Use one for reference data, workflow results, or records that an agent processes."
    }), "\n", _jsxs(_components.p, {
      children: ["Start in ", _jsx(_components.a, {
        href: "/chat/tables",
        children: "Chat"
      }), ": describe the columns you need, or name an existing table and ask Sim to query it. Open the table beside the conversation to inspect the rows and make changes directly."]
    }), "\n", _jsx(Image, {
      variant: "overview",
      background: "san-francisco",
      src: __docsImage0,
      alt: "Sim summarizing shipped and planned work in Chat beside the release tracker table",
      width: 2400,
      height: 1200
    }), "\n", _jsx(_components.h2, {
      id: "create-and-edit-a-table",
      children: "Create and edit a table"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Tables"
        }), " in the sidebar and select ", _jsx(_components.strong, {
          children: "New table"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Use ", _jsx(_components.strong, {
          children: "New column"
        }), " to define your columns and their types."]
      }), "\n", _jsxs(_components.li, {
        children: ["Enter values in cells, paste rows from a spreadsheet, or use ", _jsx(_components.strong, {
          children: "Import CSV"
        }), " to load data."]
      }), "\n", _jsxs(_components.li, {
        children: ["Use the toolbar to filter and sort the view without changing stored values. See ", _jsx(_components.a, {
          href: "/keyboard-shortcuts",
          children: "Keyboard shortcuts"
        }), " for editing and navigation."]
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "column-types",
      children: "Column types"
    }), "\n", _jsx(_components.p, {
      children: "The type determines how a column stores and displays values."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Type"
          }), _jsx(_components.th, {
            children: "Holds"
          }), _jsx(_components.th, {
            children: "Example"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Text"
            })
          }), _jsx(_components.td, {
            children: "A string"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "\"Acme Corp\""
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Number"
            })
          }), _jsx(_components.td, {
            children: "A numeric value"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "42"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Currency"
            })
          }), _jsx(_components.td, {
            children: "A number displayed in the column's selected currency"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "$1,234.56"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Boolean"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "true"
            }), " or ", _jsx(_components.code, {
              children: "false"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "true"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Date"
            })
          }), _jsx(_components.td, {
            children: "A date, or date and time"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "2026-03-16"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Expiration"
            })
          }), _jsxs(_components.td, {
            children: ["A deletion timestamp with ", _jsx(_components.code, {
              children: "Z"
            }), " or an explicit UTC offset"]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "2026-12-01T00:00:00Z"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "JSON"
            })
          }), _jsx(_components.td, {
            children: "Any JSON value"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "{ \"tier\": \"pro\" }"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Select"
            })
          }), _jsx(_components.td, {
            children: "One or several configured options"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "Pro"
            })
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Safe conversions are accepted, such as a numeric string into a Number column. Unsupported optional values can become empty in the editor or workflow writes; the public v2 API rejects invalid writes. Produce typed values and inspect the saved result."
    }), "\n", _jsx(_components.p, {
      children: "Currency stores the number itself, which filters, sorts, and exports use. Changing the selected currency relabels existing amounts; it does not convert them."
    }), "\n", _jsx(_components.h3, {
      id: "expiration",
      children: "Expiration"
    }), "\n", _jsx(_components.p, {
      children: "A table can have one Expiration column. Rows with a timestamp at or before the cleanup time are eligible for scheduled deletion; blank values do not expire. Shipped Compose and Helm schedules check every 15 minutes, so deletion is not immediate at the timestamp. Delete locks can prevent cleanup. Set this column only when scheduled removal is intended."
    }), "\n", _jsx(_components.h2, {
      id: "use-tables-in-workflows",
      children: "Use tables in workflows"
    }), "\n", _jsxs(_components.p, {
      children: ["A ", _jsx(_components.a, {
        href: "/tables/using-in-workflows",
        children: "Table block"
      }), " reads and writes rows within a workflow. A ", _jsx(_components.a, {
        href: "/tables/workflow-columns",
        children: "workflow column"
      }), " runs per-row work and writes selected outputs beside the source data. Use a Function or Agent block for calculations; tables do not evaluate spreadsheet formulas. Tables are also available through the ", _jsx(_components.a, {
        href: "/api-reference/getting-started",
        children: "API"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "limits-and-behavior",
      children: "Limits and behavior"
    }), "\n", _jsx(_components.p, {
      children: "Row and table counts depend on the plan and deployment configuration. The maximum row-data size defaults to 400 KiB and is configurable per deployment. Tables have a fixed ceiling of 1,000 columns. Query pages have a default 5 MiB row-data budget, which can be configured for bounded pages. A query requesting all matches has a fixed 5 MiB budget. Use pagination for large reads."
    }), "\n", _jsx(_components.p, {
      children: "Individual row writes are atomic, but a workflow's read → process → write sequence is not one transaction. Concurrent workflows can operate on the same table and affect the same records."
    }), "\n", _jsxs(_components.p, {
      children: ["In the editor, ", _jsx(_components.code, {
        children: "Cmd/Ctrl+Z"
      }), " undoes recent cell edits, row insertions, and row deletions. That history clears when you leave the editor and does not include changes made through the API."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/tables/using-in-workflows",
          children: "Using tables in workflows"
        }), " for Table block operations and pagination"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/tables/workflow-columns",
          children: "Workflow columns"
        }), " for per-row enrichments and workflows"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/keyboard-shortcuts",
          children: "Keyboard shortcuts"
        }), " for table editing"]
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
