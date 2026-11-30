import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {WorkflowPreview, OutputBundle, CLASSIFY_REPLY_WORKFLOW} from '@/components/workflow-preview';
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
      children: "Blocks read earlier results through references. A connection determines when a block runs; a reference determines which value it reads."
    }), "\n", _jsx(WorkflowPreview, {
      workflow: CLASSIFY_REPLY_WORKFLOW,
      height: 180
    }), "\n", _jsxs(_components.p, {
      children: ["Classify reads ", _jsx(_components.code, {
        children: "<start.input>"
      }), ". Reply reads ", _jsx(_components.code, {
        children: "<classify.content>"
      }), " after Classify finishes."]
    }), "\n", _jsx(_components.h2, {
      id: "what-an-output-is",
      children: "What an output is"
    }), "\n", _jsxs(_components.p, {
      children: ["Sim stores each block's result for the run. An output usually contains several named values; ", _jsx(_components.code, {
        children: "<classify.content>"
      }), " reads the ", _jsx(_components.code, {
        children: "content"
      }), " field from the block named Classify."]
    }), "\n", _jsx(OutputBundle, {
      blockName: "classify",
      blockType: "agent",
      blockColor: "#33C482",
      duration: "2.1s",
      values: [{
        key: 'content',
        type: 'string',
        value: '"Billing · high urgency"',
        highlight: true
      }, {
        key: 'model',
        type: 'string',
        value: '"claude-sonnet-5-5"',
        expanded: false
      }, {
        key: 'tokens',
        type: 'object',
        children: [{
          key: 'input',
          type: 'number',
          value: '412'
        }, {
          key: 'output',
          type: 'number',
          value: '38'
        }, {
          key: 'total',
          type: 'number',
          value: '450'
        }]
      }]
    }), "\n", _jsxs(_components.p, {
      children: ["Different blocks produce different fields. An ", _jsx(_components.a, {
        href: "/workflows/blocks/api",
        children: "API"
      }), " returns its successful response body under ", _jsx(_components.code, {
        children: "data"
      }), "; a ", _jsx(_components.a, {
        href: "/workflows/blocks/function",
        children: "Function"
      }), " returns its value under ", _jsx(_components.code, {
        children: "result"
      }), "; a Table query returns rows and ", _jsx(_components.code, {
        children: "rowCount"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "how-a-block-references-an-output",
      children: "How a block references an output"
    }), "\n", _jsxs(_components.p, {
      children: ["Insert a ", _jsx(_components.strong, {
        children: "connection tag"
      }), " into a supported input field, such as an Agent message or API request body. Type ", _jsx(_components.code, {
        children: "<"
      }), " to browse available references, or drag an output into the field."]
    }), "\n", _jsx(_components.p, {
      children: "A referenced output must exist when the receiving block runs. A connection from the source ensures that dependency; when several sources feed one block, it waits for their active paths. A block on an unselected branch produces no output."
    }), "\n", _jsxs(_components.p, {
      children: ["For a known block that did not run, references resolve empty: usually an empty string, or ", _jsx(_components.code, {
        children: "null"
      }), " in Function code. An unknown name can remain unsubstituted, while an invalid field can fail resolution. Inspect the source output rather than assuming every reference failure has the same result."]
    }), "\n", _jsxs(_components.p, {
      children: ["See ", _jsx(_components.a, {
        href: "/workflows/connections",
        children: "connection syntax"
      }), " for name normalization, nested fields, and arrays."]
    }), "\n", _jsx(_components.h2, {
      id: "data-types",
      children: "Data types"
    }), "\n", _jsx(_components.p, {
      children: "The output panel shows each value's type:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Type"
          }), _jsx(_components.th, {
            children: "Example"
          }), _jsx(_components.th, {
            children: "How to use it"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "string"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "\"Billing issue\""
            })
          }), _jsx(_components.td, {
            children: "Include text in a prompt or message"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "number"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "248"
            })
          }), _jsx(_components.td, {
            children: "Calculate or compare"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "boolean"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "true"
            })
          }), _jsx(_components.td, {
            children: "Check a condition"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "object"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "{ \"category\": \"billing\" }"
            })
          }), _jsx(_components.td, {
            children: "Read named fields"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "array"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "[\"billing\", \"urgent\"]"
            })
          }), _jsx(_components.td, {
            children: "Index or iterate"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "null"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "null"
            })
          }), _jsx(_components.td, {
            children: "Handle an absent value"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Files appear as metadata objects, including their name and URL. Table row cells are nested under each row's ", _jsx(_components.code, {
        children: "data"
      }), ". Check the actual output before choosing a path."]
    }), "\n", _jsxs(_components.p, {
      children: ["Use a Function block to reshape or convert a value, then reference its ", _jsx(_components.code, {
        children: "result"
      }), " downstream. Text fields stringify objects; Function code can use the referenced value as its original type."]
    }), "\n", _jsx(_components.h2, {
      id: "choose-the-workflow-result",
      children: "Choose the workflow result"
    }), "\n", _jsx(_components.p, {
      children: "Block output and workflow output are different. A simple chain returns its last block's output. With several terminal branches, the last terminal block to finish supplies the default result, so its identity can vary between runs."
    }), "\n", _jsxs(_components.p, {
      children: ["Join branches into one final block or add a ", _jsx(_components.a, {
        href: "/workflows/blocks/response",
        children: "Response block"
      }), " when a caller needs a deliberate result. Chat deployments and table workflow columns select the fields they consume. API ", _jsx(_components.code, {
        children: "selectedOutputs"
      }), " projects block values separately from the default result; synchronous v2 calls expose that projection in ", _jsx(_components.code, {
        children: "data.blockOutputs"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["The v2 API returns the workflow result in ", _jsx(_components.code, {
        children: "data.output"
      }), ". A Response block does not replace that API's HTTP status, headers, or envelope."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/how-it-runs",
          children: "How workflows run"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/connections",
          children: "Connection syntax"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/logs-debugging",
          children: "Logs"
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
