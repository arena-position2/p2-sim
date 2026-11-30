import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Tab, Tabs} from '@/components/ui/tabs';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    h3: "h3",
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
      children: [_jsx(_components.strong, {
        children: "Start"
      }), " is the default entry point on a new workflow. It accepts editor input, API input, and deployed chat messages. Keep it when those callers should share the same downstream logic; add other triggers for events or schedules."]
    }), "\n", _jsx(_components.h2, {
      id: "input-format",
      children: "Input format"
    }), "\n", _jsxs(_components.p, {
      children: ["Open Start's ", _jsx(_components.strong, {
        children: "Inputs"
      }), " and add fields. Each field has a name, type, description, and optional default value."]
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
            children: "Name"
          }), _jsxs(_components.td, {
            children: ["Downstream reference, such as ", _jsx(_components.code, {
              children: "<start.customerId>"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Type"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "string"
            }), ", ", _jsx(_components.code, {
              children: "number"
            }), ", ", _jsx(_components.code, {
              children: "boolean"
            }), ", ", _jsx(_components.code, {
              children: "object"
            }), ", ", _jsx(_components.code, {
              children: "array"
            }), ", or a file field (", _jsx(_components.code, {
              children: "file[]"
            }), " / ", _jsx(_components.code, {
              children: "files"
            }), ")"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Description"
          }), _jsx(_components.td, {
            children: "Explains the input; also supplies the default MCP parameter description"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Default value"
          }), _jsxs(_components.td, {
            children: ["Prefills editor runs and supplies a fallback when input is omitted or ", _jsx(_components.code, {
              children: "null"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Order"
          }), _jsx(_components.td, {
            children: "Controls the editor form's field order"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "A supplied value overrides the default, including an empty string. Sim coerces supported primitive values; an invalid declared number or boolean can fail the run at input validation. Add an early Condition when your workflow needs stricter validation, such as a nonempty customer ID."
    }), "\n", _jsx(_components.h2, {
      id: "per-entry-point",
      children: "Per entry point"
    }), "\n", _jsxs(Tabs, {
      items: ['Editor run', 'API', 'Chat'],
      children: [_jsx(Tab, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Run"
          }), " to fill the form created from Inputs. Defaults prefill it; submitting sends those values to ", _jsx(_components.code, {
            children: "<start.fieldName>"
          }), ". File fields accept uploads into their named output."]
        })
      }), _jsxs(Tab, {
        children: [_jsxs(_components.p, {
          children: ["Put fields inside the API request's ", _jsx(_components.code, {
            children: "input"
          }), " value:"]
        }), _jsx(_Fragment, {
          children: _jsx(_components.pre, {
            className: "shiki shiki-themes sim-light sim-dark",
            style: {
              "--shiki-light": "#1a1a1a",
              "--shiki-dark": "var(--docs-text)",
              "--shiki-light-bg": "#f3f3f3",
              "--shiki-dark-bg": "var(--docs-surface)"
            },
            tabIndex: "0",
            children: _jsxs(_components.code, {
              children: [_jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "{"
                })
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "  \""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "input"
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
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " {"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "    \""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "customerId"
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
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: " 4821"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ","
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "    \""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "message"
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
                  children: " \"Please check my order\""
                })]
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "  }"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "}"
                })
              })]
            })
          })
        }), _jsxs(_components.p, {
          children: ["These values are available as ", _jsx(_components.code, {
            children: "<start.customerId>"
          }), " and ", _jsx(_components.code, {
            children: "<start.message>"
          }), ". File fields use uploaded-file metadata: upload the file first, then invoke the workflow. See ", _jsx(_components.a, {
            href: "/workflows/deployment/api",
            children: "API deployment"
          }), "."]
        })]
      }), _jsxs(Tab, {
        children: [_jsxs(_components.p, {
          children: ["Deployed chat supplies the latest message in ", _jsx(_components.code, {
            children: "<start.input>"
          }), ", the conversation ID in ", _jsx(_components.code, {
            children: "<start.conversationId>"
          }), ", and attachments in ", _jsx(_components.code, {
            children: "<start.files>"
          }), ". Custom fields use their declared defaults unless the execution surface supplies a matching value."]
        }), _jsxs(_components.p, {
          children: ["The public chat POST accepts ", _jsx(_components.code, {
            children: "input"
          }), ", ", _jsx(_components.code, {
            children: "conversationId"
          }), ", and ", _jsx(_components.code, {
            children: "files"
          }), ", plus its authentication fields; it is not a general structured-input launch API. Configure ", _jsx(_components.a, {
            href: "/workflows/blocks/agent#memory",
            children: "Agent Memory"
          }), " if later messages should use prior conversation context."]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "outputs",
      children: "Outputs"
    }), "\n", _jsx(_components.p, {
      children: "These examples use a block named Start:"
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
              children: "<start.fieldName>"
            })
          }), _jsx(_components.td, {
            children: "A named input field"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<start.input>"
            })
          }), _jsx(_components.td, {
            children: "Built-in input, including the latest message for Chat"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<start.conversationId>"
            })
          }), _jsx(_components.td, {
            children: "Supplied conversation ID, commonly from Chat"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<start.files>"
            })
          }), _jsx(_components.td, {
            children: "Supplied attachments normalized for the run"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "The built-in fields are not restricted to Chat; they are populated when the caller or configured input supplies them. Start also passes through supported additional runtime fields. Check the output panel rather than assuming a missing field is populated."
    }), "\n", _jsx(_components.h3, {
      id: "run-metadata",
      children: "Run metadata"
    }), "\n", _jsxs(_components.p, {
      children: ["In advanced mode, enable ", _jsx(_components.strong, {
        children: "Add run metadata"
      }), " to expose trusted server-built identity and run context under ", _jsx(_components.code, {
        children: "<start.metadata>"
      }), ": ", _jsx(_components.code, {
        children: "subject"
      }), ", ", _jsx(_components.code, {
        children: "workspaceId"
      }), ", ", _jsx(_components.code, {
        children: "workflowId"
      }), ", ", _jsx(_components.code, {
        children: "executionId"
      }), ", ", _jsx(_components.code, {
        children: "executionType"
      }), ", ", _jsx(_components.code, {
        children: "executionMode"
      }), ", and ", _jsx(_components.code, {
        children: "startTime"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["The subject identifies the authenticated Sim user, chat email, or supported external identity without exposing credentials. When enabled, ", _jsx(_components.code, {
        children: "metadata"
      }), " is reserved; a caller cannot replace it with its own value. Execution-control field names are also reserved and rejected as Start outputs."]
    }), "\n", _jsx(_components.h2, {
      id: "multiple-triggers",
      children: "Multiple triggers"
    }), "\n", _jsx(_components.p, {
      children: "A workflow can have several trigger blocks. When the editor chooses among alternatives on the same path, Start takes priority, followed by Schedule and external triggers. Choose an external trigger explicitly when testing that entry point; its expected output shape can supply a mock payload."
    }), "\n", _jsxs(_components.p, {
      children: ["The v2 manual API requires ", _jsx(_components.code, {
        children: "run.entry.blockId"
      }), " when several triggers are runnable. If you request a mock payload, do not also supply ", _jsx(_components.code, {
        children: "input"
      }), ". Each execution begins at its selected trigger; deployment is required for automatic events, while editor runs test the draft."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/deployment/api",
          children: "API deployment"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/deployment/chat",
          children: "Chat deployment"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/triggers/webhook",
          children: "Webhook"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/triggers/schedule",
          children: "Schedule"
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
