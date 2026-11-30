import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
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
      children: "Tags attach structured metadata to documents. Use them to select a department, date range, priority, or status before retrieving chunks."
    }), "\n", _jsxs(_components.p, {
      children: ["A ", _jsx(_components.strong, {
        children: "tag definition"
      }), " belongs to the knowledge base and gives a tag its name and type. A ", _jsx(_components.strong, {
        children: "tag value"
      }), " belongs to a document. For example, define a Text tag named ", _jsx(_components.code, {
        children: "Department"
      }), ", then set ", _jsx(_components.code, {
        children: "Department = \"engineering\""
      }), " on the documents that need it."]
    }), "\n", _jsx(_components.h2, {
      id: "types-and-capacity",
      children: "Types and capacity"
    }), "\n", _jsxs(_components.p, {
      children: ["Each knowledge base has ", _jsx(_components.strong, {
        children: "17 tag slots"
      }), ", shared by its documents and connectors:"]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Type"
          }), _jsx(_components.th, {
            children: "Slots"
          }), _jsx(_components.th, {
            children: "Values"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Text"
          }), _jsx(_components.td, {
            children: "7"
          }), _jsx(_components.td, {
            children: "Strings up to 512 characters; matching is case-insensitive."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Number"
          }), _jsx(_components.td, {
            children: "5"
          }), _jsx(_components.td, {
            children: "Valid numbers."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Date"
          }), _jsx(_components.td, {
            children: "2"
          }), _jsxs(_components.td, {
            children: ["Valid dates in ", _jsx(_components.code, {
              children: "YYYY-MM-DD"
            }), " format."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Boolean"
          }), _jsx(_components.td, {
            children: "3"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "true"
            }), " or ", _jsx(_components.code, {
              children: "false"
            }), "."]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["The type picker shows usage, such as ", _jsx(_components.strong, {
        children: "Text (0/7)"
      }), ", and only offers types with available slots. A connector's metadata tags use the same pool; choose the metadata you need during ", _jsx(_components.a, {
        href: "/knowledgebase/connectors",
        children: "connector setup"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "define-and-manage-tags",
      children: "Define and manage tags"
    }), "\n", _jsx(_components.p, {
      children: "You need workspace write access to create or delete definitions."
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Click the knowledge base name in the header and choose ", _jsx(_components.strong, {
          children: "Tags"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Choose ", _jsx(_components.strong, {
          children: "Add Tag"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Enter a ", _jsx(_components.strong, {
          children: "Tag Name"
        }), ", choose a ", _jsx(_components.strong, {
          children: "Type"
        }), ", and select ", _jsx(_components.strong, {
          children: "Create Tag"
        }), ". Press Enter to submit or Escape to cancel."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Names can be up to 100 characters and must be unique within the base, ignoring case. The Tags modal shows each definition's document count. Click a definition to view the documents with assigned values."
    }), "\n", _jsxs(_components.p, {
      children: ["The modal supports creating and deleting definitions. To rename a definition without clearing its values, use ", _jsx(_components.a, {
        href: "/api-reference/knowledge-bases/updateKnowledgeTag",
        children: "Update knowledge tag"
      }), " in the API."]
    }), "\n", _jsx(_components.p, {
      children: "Deleting a definition clears its values from every document and chunk that uses the slot. The confirmation dialog shows the affected documents. Review this consequence before selecting the trash icon and confirming."
    }), "\n", _jsx(_components.h2, {
      id: "set-document-values",
      children: "Set document values"
    }), "\n", _jsxs(_components.p, {
      children: ["Right-click a document and choose ", _jsx(_components.strong, {
        children: "Tags"
      }), ". Set the values for its defined tags in the document's tag panel."]
    }), "\n", _jsxs(_components.p, {
      children: ["The ", _jsx(_components.strong, {
        children: "Tags"
      }), " column shows assigned values; documents without values show dashes. Use ", _jsx(_components.strong, {
        children: "Filter"
      }), " to narrow the document list by tag values."]
    }), "\n", _jsx(_components.h2, {
      id: "filter-a-workflow-search",
      children: "Filter a workflow search"
    }), "\n", _jsxs(_components.p, {
      children: ["Open the Knowledge block and add ", _jsx(_components.strong, {
        children: "Tag Filters"
      }), ". Each filter has:"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Tag"
        }), " — a definition from the selected base."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Operator"
        }), " — a comparison supported by that type."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Value"
        }), " — a fixed value or a workflow reference, such as ", _jsx(_components.code, {
          children: "<start.department>"
        }), "."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["For example, use ", _jsx(_components.code, {
        children: "Department equals \"engineering\""
      }), " with a query about incident handling. The filter restricts candidate documents, and the query retrieves relevant chunks within them."]
    }), "\n", _jsxs(_components.p, {
      children: ["Add filters with the ", _jsx(_components.strong, {
        children: "+"
      }), " button. Filters combine with AND, including filters on the same tag; a document must match every condition. A document without the required tag value will not match a comparison."]
    }), "\n", _jsx(_components.h3, {
      id: "operators",
      children: "Operators"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Type"
          }), _jsx(_components.th, {
            children: "UI operators"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Text"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "equals"
            }), ", ", _jsx(_components.strong, {
              children: "not equals"
            }), ", ", _jsx(_components.strong, {
              children: "contains"
            }), ", ", _jsx(_components.strong, {
              children: "does not contain"
            }), ", ", _jsx(_components.strong, {
              children: "starts with"
            }), ", ", _jsx(_components.strong, {
              children: "ends with"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Number"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "equals"
            }), ", ", _jsx(_components.strong, {
              children: "not equals"
            }), ", ", _jsx(_components.strong, {
              children: "greater than"
            }), ", ", _jsx(_components.strong, {
              children: "greater than or equal"
            }), ", ", _jsx(_components.strong, {
              children: "less than"
            }), ", ", _jsx(_components.strong, {
              children: "less than or equal"
            }), ", ", _jsx(_components.strong, {
              children: "between"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Date"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "equals"
            }), ", ", _jsx(_components.strong, {
              children: "after"
            }), ", ", _jsx(_components.strong, {
              children: "on or after"
            }), ", ", _jsx(_components.strong, {
              children: "before"
            }), ", ", _jsx(_components.strong, {
              children: "on or before"
            }), ", ", _jsx(_components.strong, {
              children: "between"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Boolean"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "is"
            }), ", ", _jsx(_components.strong, {
              children: "is not"
            })]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "between"
      }), " takes a lower and upper value and includes both bounds. Date comparisons apply to the specified calendar days. Text operators match literal text without case sensitivity."]
    }), "\n", _jsx(_components.h3, {
      id: "query-and-tags",
      children: "Query and tags"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Input"
          }), _jsx(_components.th, {
            children: "Behavior"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Tags only"
          }), _jsxs(_components.td, {
            children: ["Return matching chunks up to ", _jsx(_components.strong, {
              children: "Number of Results"
            }), ", without vector ranking. Each match has ", _jsx(_components.code, {
              children: "similarity: 1"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Query only"
          }), _jsx(_components.td, {
            children: "Retrieve from readable documents using the selected retrieval mode."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Query and tags"
          }), _jsx(_components.td, {
            children: "Filter documents first, then retrieve within the matching set."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Tag-only retrieval does not generate a query embedding. Adding tags to a query narrows candidates but does not reduce the query-embedding charge. See ", _jsx(_components.a, {
        href: "/knowledgebase/using-in-workflows",
        children: "Using a knowledge base in a workflow"
      }), " for retrieval modes and output fields."]
    }), "\n", _jsx(_components.h2, {
      id: "connector-metadata",
      children: "Connector metadata"
    }), "\n", _jsxs(_components.p, {
      children: ["Connectors can define and populate tags from source metadata. Notion can set ", _jsx(_components.strong, {
        children: "Labels"
      }), " and ", _jsx(_components.strong, {
        children: "Last Modified"
      }), "; GitHub can set ", _jsx(_components.strong, {
        children: "Repository"
      }), " and ", _jsx(_components.strong, {
        children: "File Path"
      }), ". You can use these definitions in the same filters as manual tags."]
    }), "\n", _jsx(_components.p, {
      children: "Metadata checkboxes are available during connector setup. Uncheck fields you do not need before connecting. Compatible existing definitions can be reused; new definitions consume available slots. Existing definitions retain their slots until deleted. The connector's Settings tab does not offer a metadata-tag editor, and changing source configuration does not automatically free tag slots."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/knowledgebase/connectors",
          children: "Connectors"
        }), " — select source metadata during setup."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/knowledgebase/using-in-workflows",
          children: "Using a knowledge base in a workflow"
        }), " — combine query and tag inputs."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/knowledgebase/debugging-retrieval",
          children: "Debugging retrieval"
        }), " — diagnose filters that exclude expected results."]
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
