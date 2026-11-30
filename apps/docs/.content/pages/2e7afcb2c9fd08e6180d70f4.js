import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {WorkflowPreview, LOOP_WORKFLOW} from '@/components/workflow-preview';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    li: "li",
    p: "p",
    pre: "pre",
    span: "span",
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
        children: "Loop"
      }), " container runs its blocks one iteration after another. Use ", _jsx(_components.a, {
        href: "/workflows/blocks/parallel",
        children: "Parallel"
      }), " for independent work that can run concurrently."]
    }), "\n", _jsx(_components.h2, {
      id: "process-a-collection",
      children: "Process a collection"
    }), "\n", _jsx(WorkflowPreview, {
      workflow: LOOP_WORKFLOW,
      height: 340
    }), "\n", _jsxs(_components.p, {
      children: ["Name the container ", _jsx(_components.strong, {
        children: "Process Reviews"
      }), ", select ", _jsx(_components.strong, {
        children: "For Each"
      }), ", and set ", _jsx(_components.strong, {
        children: "Collection Items"
      }), " to your reviews array. Inside, the Agent reads ", _jsx(_components.code, {
        children: "<loop.currentItem>"
      }), ". After it finishes, the summary reads ", _jsx(_components.code, {
        children: "<processreviews.results>"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "loop-types-and-settings",
      children: "Loop types and settings"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Type"
          }), _jsx(_components.th, {
            children: "Setting"
          }), _jsx(_components.th, {
            children: "Behavior"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "For Loop"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Loop Iterations"
            })
          }), _jsx(_components.td, {
            children: "Run a fixed count."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "For Each"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Collection Items"
            })
          }), _jsx(_components.td, {
            children: "Run once per item in an array or object."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "While Loop"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "While Condition"
            })
          }), _jsx(_components.td, {
            children: "Check before each iteration; the body can run zero times."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Do While Loop"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "While Condition"
            })
          }), _jsx(_components.td, {
            children: "Run once, then check whether to repeat. Without a condition, saved fixed-count configuration is used."
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "While conditions are boolean expressions. Calculate updates with Function and assign them with Variables when maintaining a counter:"
    }), "\n", _jsx(_Fragment, {
      children: _jsx(_components.pre, {
        className: "shiki shiki-themes sim-light sim-dark",
        style: {
          "--shiki-light": "#1a1a1a",
          "--shiki-dark": "var(--docs-text)",
          "--shiki-light-bg": "#f3f3f3",
          "--shiki-dark-bg": "var(--docs-surface)"
        },
        children: _jsx(_components.code, {
          children: _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "return"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " <"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "variable.i"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ">"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " + 1;"
            })]
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Set ", _jsx(_components.code, {
        children: "i"
      }), " to that Function's result before the next condition check. A Variables field does not evaluate ", _jsx(_components.code, {
        children: "i + 1"
      }), " itself."]
    }), "\n", _jsx(_components.h2, {
      id: "references-and-outputs",
      children: "References and outputs"
    }), "\n", _jsx(_components.p, {
      children: "Inside a loop, generic references select the current loop context:"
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
              children: "<loop.index>"
            })
          }), _jsx(_components.td, {
            children: "Iteration index, starting at 0"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<loop.currentItem>"
            })
          }), _jsx(_components.td, {
            children: "Current item, for For Each"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<loop.items>"
            })
          }), _jsx(_components.td, {
            children: "Full collection, for For Each"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Arrays yield their values as ", _jsx(_components.code, {
        children: "currentItem"
      }), ". Objects yield ", _jsx(_components.code, {
        children: "[key, value]"
      }), " pairs: ", _jsx(_components.code, {
        children: "{ \"a\": 10 }"
      }), " produces ", _jsx(_components.code, {
        children: "currentItem"
      }), " equal to ", _jsx(_components.code, {
        children: "[\"a\", 10]"
      }), ". Read the key with ", _jsx(_components.code, {
        children: "<loop.currentItem[0]>"
      }), " and the value with ", _jsx(_components.code, {
        children: "<loop.currentItem[1]>"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["After the loop, reference its normalized block name, such as ", _jsx(_components.code, {
        children: "<processreviews.results>"
      }), ". Generic ", _jsx(_components.code, {
        children: "<loop.*>"
      }), " references require an enclosing loop and do not select a completed container by its display name. Names are lowercased with whitespace and periods removed; ", _jsx(_components.code, {
        children: "loop"
      }), ", ", _jsx(_components.code, {
        children: "parallel"
      }), ", and ", _jsx(_components.code, {
        children: "variable"
      }), " are reserved names for new blocks."]
    }), "\n", _jsx(_components.p, {
      children: "Results group the inner block outputs by iteration. For a single Agent in each iteration, an abbreviated result is:"
    }), "\n", _jsx(_Fragment, {
      children: _jsx(_components.pre, {
        className: "shiki shiki-themes sim-light sim-dark",
        style: {
          "--shiki-light": "#1a1a1a",
          "--shiki-dark": "var(--docs-text)",
          "--shiki-light-bg": "#f3f3f3",
          "--shiki-dark-bg": "var(--docs-surface)"
        },
        children: _jsxs(_components.code, {
          children: [_jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "["
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "  [{"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "content"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \"First review score\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " }],"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "  [{"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "content"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \"Second review score\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " }]"
            })]
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "]"
            })
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.code, {
        children: "<processreviews.results[0][0].content>"
      }), " for the first iteration's first block result. Additional blocks can contribute additional outputs per iteration, so results grow with every block inside the loop; see ", _jsx(_components.a, {
        href: "/workflows/large-data#keep-loop-results-small",
        children: "keep loop results small"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "behavior-and-limits",
      children: "Behavior and limits"
    }), "\n", _jsxs(_components.p, {
      children: ["For uses the configured count; For Each uses the collection length. ", _jsx(_components.code, {
        children: "1,000"
      }), " is an execution default for some saved count configurations, not a hard ceiling. Overall workflow execution limits still apply."]
    }), "\n", _jsx(_components.p, {
      children: "An empty array skips the body and returns empty results. Missing, null, or empty-string collection configuration is an error rather than an empty iteration set."
    }), "\n", _jsxs(_components.p, {
      children: ["While and conditional Do While stop after ", _jsx(_components.code, {
        children: "10,000"
      }), " iterations if the condition is still true, and the run fails with an error on the loop. Ensure the condition eventually becomes false. Iterations add sequential execution time; connect error paths inside the loop when an item failure should be handled."]
    }), "\n", _jsx(_components.p, {
      children: "Loops and Parallel containers can nest in either direction. Use the reference picker for the appropriate container scope in a nested flow."
    }), "\n", _jsx(_components.h2, {
      id: "other-patterns",
      children: "Other patterns"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "Fetch API results, process each item, then summarize the collected results."
      }), "\n", _jsx(_components.li, {
        children: "Generate a fixed number of variations and evaluate each one."
      }), "\n", _jsx(_components.li, {
        children: "Repeat a polling step while a status is incomplete, with a Wait between checks."
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/parallel",
          children: "Parallel"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/variables",
          children: "Variables"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/connections",
          children: "Connections"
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
