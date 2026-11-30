import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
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
    children: [_jsx(_components.p, {
      children: "Sim stores block outputs larger than 8 MiB with the run and loads them only when a block reads them. Read the fields a block needs rather than a whole large output, and keep loop results small."
    }), "\n", _jsx(_components.h2, {
      id: "size-limits",
      children: "Size limits"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Limit"
          }), _jsx(_components.th, {
            children: "Size"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "One stored value"
          }), _jsx(_components.td, {
            children: "64 MiB"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "One stored value loaded by a block at once"
          }), _jsx(_components.td, {
            children: "16 MiB"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "One file read by Function code"
          }), _jsx(_components.td, {
            children: "64 MiB"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: ["One ", _jsx(_components.code, {
              children: "sim.files"
            }), " read or chunk"]
          }), _jsx(_components.td, {
            children: "10 MiB"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Sim stores large fields and array chunks as separate values, so a whole block output can exceed 64 MiB when no single piece does. A block that exceeds a limit fails with an ", _jsx(_components.code, {
        children: "Execution memory limit exceeded"
      }), " error that names the size and the limit."]
    }), "\n", _jsx(_components.h2, {
      id: "reference-fields-not-whole-outputs",
      children: "Reference fields, not whole outputs"
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.code, {
        children: "<api.data.items[0].id>"
      }), " instead of ", _jsx(_components.code, {
        children: "<api.data>"
      }), ". Sim stores large arrays in chunks, so an indexed path loads only the chunk it reads. A field inside a large object still loads that whole object, so the object must fit the 16 MiB limit; when it does not, have the block that produces it return less."]
    }), "\n", _jsxs(_components.p, {
      children: ["Only JavaScript Function code without imports can receive a whole large value; Sim loads it when the code runs, up to 16 MiB. Agent, API, and other block inputs, Python and Shell code, and JavaScript with imports must reference a smaller field. A reference to an object that contains a large value fails with ", _jsx(_components.code, {
        children: "contains nested large values"
      }), "; reference the nested field instead."]
    }), "\n", _jsx(_components.p, {
      children: "An Agent prompt is also bound by its model's context window. Pass a summary or the fields the model needs, not a full dataset."
    }), "\n", _jsx(_components.h2, {
      id: "keep-loop-results-small",
      children: "Keep loop results small"
    }), "\n", _jsxs(_components.p, {
      children: ["A Loop or Parallel ", _jsx(_components.code, {
        children: "results"
      }), " value holds every block output from every iteration. It grows with both the iteration count and the number of blocks inside, so a loop that reads a table on each pass stores a copy of those rows for every iteration."]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "Read data that does not change between iterations once, before the loop."
      }), "\n", _jsxs(_components.li, {
        children: ["Read one entry with an indexed path, such as ", _jsx(_components.code, {
          children: "<processreviews.results[0][0].content>"
        }), ". Indexed paths load only that entry."]
      }), "\n", _jsxs(_components.li, {
        children: ["To collect a summary from a Loop, have its last block return a compact record and append it to a ", _jsx(_components.a, {
          href: "/workflows/variables",
          children: "workflow variable"
        }), " or a Table row. Read that after the loop instead of ", _jsx(_components.code, {
          children: "results"
        }), ". In a Parallel, write each branch's record to a Table rather than a shared variable."]
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "large-files",
      children: "Large files"
    }), "\n", _jsxs(_components.p, {
      children: ["A file output is metadata: ", _jsx(_components.code, {
        children: "<file.name>"
      }), " and ", _jsx(_components.code, {
        children: "<file.url>"
      }), " do not load its contents. In JavaScript Function code without imports, read contents with the ", _jsxs(_components.a, {
        href: "/workflows/blocks/function#large-inputs",
        children: [_jsx(_components.code, {
          children: "sim.files"
        }), " helpers"]
      }), ". For files over 10 MiB, read in chunks with ", _jsx(_components.code, {
        children: "readTextChunk"
      }), " or ", _jsx(_components.code, {
        children: "readBase64Chunk"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "keep-reusable-datasets-in-a-table",
      children: "Keep reusable datasets in a Table"
    }), "\n", _jsxs(_components.p, {
      children: ["For data that several blocks or runs need, write it to a ", _jsx(_components.a, {
        href: "/tables",
        children: "Table"
      }), " and query the rows each step needs. Pass row IDs or filters between blocks instead of the rows themselves."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/data-flow",
          children: "How blocks pass data"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/connections",
          children: "Connection syntax"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/loop",
          children: "Loop"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/parallel",
          children: "Parallel"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/function",
          children: "Function"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/tables/using-in-workflows",
          children: "Tables in workflows"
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
