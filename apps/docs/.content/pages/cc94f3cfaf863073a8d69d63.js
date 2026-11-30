import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {WorkflowPreview, PARALLEL_WORKFLOW} from '@/components/workflow-preview';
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
      children: ["The ", _jsx(_components.strong, {
        children: "Parallel"
      }), " container runs its blocks for multiple items or instances concurrently. Use it when the work is independent; use ", _jsx(_components.a, {
        href: "/workflows/blocks/loop",
        children: "Loop"
      }), " when iterations must run in sequence."]
    }), "\n", _jsx(_components.h2, {
      id: "process-tasks-in-batches",
      children: "Process tasks in batches"
    }), "\n", _jsx(WorkflowPreview, {
      workflow: PARALLEL_WORKFLOW,
      height: 340
    }), "\n", _jsxs(_components.p, {
      children: ["Name the container ", _jsx(_components.strong, {
        children: "Process Tasks"
      }), " and distribute a task array. The inner API reads ", _jsx(_components.code, {
        children: "<parallel.currentItem>"
      }), ". After every batch finishes, the Function reads ", _jsx(_components.code, {
        children: "<processtasks.results>"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "configuration",
      children: "Configuration"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Setting"
          }), _jsx(_components.th, {
            children: "Behavior"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Parallel Count"
            })
          }), _jsx(_components.td, {
            children: "Run a configured number of copies of the contained flow."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Parallel Each"
            })
          }), _jsx(_components.td, {
            children: "Distribute an array or object across instances."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Parallel Batch Size"
            })
          }), _jsx(_components.td, {
            children: "Concurrent branches, from 1 to 20; default 20."
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Counts or collections larger than Parallel Batch Size run in serial batches. Lower Parallel Batch Size for rate-limited APIs. A Wait within each branch spaces that branch's work, but does not impose a global request rate across all branches or runs."
    }), "\n", _jsx(_components.h2, {
      id: "references-and-outputs",
      children: "References and outputs"
    }), "\n", _jsx(_components.p, {
      children: "Inside the container:"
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
              children: "<parallel.index>"
            })
          }), _jsx(_components.td, {
            children: "Instance index, starting at 0"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<parallel.currentItem>"
            })
          }), _jsx(_components.td, {
            children: "Current item, for collection-based execution"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<parallel.items>"
            })
          }), _jsx(_components.td, {
            children: "Full collection, for collection-based execution"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Arrays yield their values as ", _jsx(_components.code, {
        children: "currentItem"
      }), ". Objects yield ", _jsx(_components.code, {
        children: "[key, value]"
      }), " pairs, so ", _jsx(_components.code, {
        children: "<parallel.currentItem[0]>"
      }), " is the key and ", _jsx(_components.code, {
        children: "<parallel.currentItem[1]>"
      }), " is its value."]
    }), "\n", _jsxs(_components.p, {
      children: ["After completion, use the container's normalized name: ", _jsx(_components.code, {
        children: "<processtasks.results>"
      }), ". Generic ", _jsx(_components.code, {
        children: "<parallel.*>"
      }), " references select an enclosing parallel context, not a completed container outside it."]
    }), "\n", _jsxs(_components.p, {
      children: ["Results retain input/instance order, even when branches finish out of order. Each entry contains that branch's block outputs. For a single API per branch, read a field with ", _jsx(_components.code, {
        children: "<processtasks.results[10][0].data.id>"
      }), ". Indexed paths hydrate oversized entries only when needed. See ", _jsx(_components.a, {
        href: "/workflows/large-data#keep-loop-results-small",
        children: "keep loop results small"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "state-and-failures",
      children: "State and failures"
    }), "\n", _jsx(_components.p, {
      children: "Each branch has its own item, index, and block outputs. Workflow variables are shared across branches; they are not an isolated per-branch store."
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "Avoid concurrent writes to the same workflow variable. An unhandled branch error fails the run and stops new work from starting, though already-running branches may finish. Connect an error path inside the container when other items should continue."
      })
    }), "\n", _jsx(_components.p, {
      children: "An empty collection skips the body and returns empty results. Parallel and Loop containers can nest in either direction; use the reference picker to select the intended scope."
    }), "\n", _jsx(_components.h2, {
      id: "parallel-or-loop",
      children: "Parallel or Loop"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Behavior"
          }), _jsx(_components.th, {
            children: "Parallel"
          }), _jsx(_components.th, {
            children: "Loop"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Execution"
          }), _jsx(_components.td, {
            children: "Concurrent within each batch"
          }), _jsx(_components.td, {
            children: "Sequential"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Completion order"
          }), _jsx(_components.td, {
            children: "Can differ from input order"
          }), _jsx(_components.td, {
            children: "Iteration order"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Result order"
          }), _jsx(_components.td, {
            children: "Input/instance order"
          }), _jsx(_components.td, {
            children: "Iteration order"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Use when"
          }), _jsx(_components.td, {
            children: "Each item can stand alone"
          }), _jsx(_components.td, {
            children: "Later iterations depend on earlier work"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "A Parallel can compare the same prompt across several models or call an API for each record. Bound concurrency and collection size according to provider limits and the workflow's execution budget."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/loop",
          children: "Loop"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/wait",
          children: "Wait"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/variables",
          children: "Variables"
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
