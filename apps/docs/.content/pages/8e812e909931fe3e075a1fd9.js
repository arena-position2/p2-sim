import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Tab, Tabs} from '@/components/ui/tabs';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    li: "li",
    ol: "ol",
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
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsx(_components.p, {
      children: "Pass a file object to a compatible file input, or reference one of its properties when a block needs a specific value. Workflow file objects, API upload descriptors, and the API's run-file download records have different shapes."
    }), "\n", _jsx(_components.h2, {
      id: "file-objects",
      children: "File objects"
    }), "\n", _jsxs(_components.p, {
      children: ["Blocks that return platform files use a ", _jsx(_components.code, {
        children: "UserFile"
      }), " object. For example, a workspace file includes:"]
    }), "\n", _jsx(_Fragment, {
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
              children: "id"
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
              children: " \"wf_V1StGXR8z5jdHi6BmyT7q\""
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
              children: "  \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "name"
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
              children: " \"report.pdf\""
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
              children: "  \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "url"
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
              children: " \"https://www.sim.ai/api/files/serve/ENCODED_STORAGE_KEY?context=workspace\""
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
              children: "  \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "size"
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
              children: " 245678"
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
              children: "  \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "type"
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
              children: " \"application/pdf\""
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
              children: "  \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "key"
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
              children: " \"workspace/WORKSPACE_ID/FILE_STORAGE_KEY\""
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
              children: "  \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "context"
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
              children: " \"workspace\""
            })]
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
    }), "\n", _jsx(_components.p, {
      children: "The IDs, key, and URL above illustrate the fields. Use the values Sim returns; do not construct them yourself."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Field"
          }), _jsx(_components.th, {
            children: "Meaning"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "id"
            })
          }), _jsx(_components.td, {
            children: "Opaque file identifier"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "name"
            })
          }), _jsx(_components.td, {
            children: "Filename, including its extension"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "url"
            })
          }), _jsx(_components.td, {
            children: "Access URL; authentication and lifetime depend on its source"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "size"
            })
          }), _jsx(_components.td, {
            children: "Recorded file size in bytes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "type"
            })
          }), _jsx(_components.td, {
            children: "MIME type"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "key"
            })
          }), _jsx(_components.td, {
            children: "Storage locator used by Sim; it is not a public access grant"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "context"
            })
          }), _jsxs(_components.td, {
            children: ["Optional storage context, such as ", _jsx(_components.code, {
              children: "workspace"
            }), " or ", _jsx(_components.code, {
              children: "execution"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "base64"
            })
          }), _jsx(_components.td, {
            children: "Optional encoded bytes; not included on every object"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "version"
            })
          }), _jsx(_components.td, {
            children: "Optional content version for a workspace file"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["The internal ", _jsx(_components.code, {
        children: "key"
      }), " and ", _jsx(_components.code, {
        children: "context"
      }), " fields may be omitted from output pickers and displayed logs. Their absence in a preview does not mean a file reference is unusable."]
    }), "\n", _jsx(_components.p, {
      children: "Generated documents can store generation source separately from the rendered download. Their recorded size or type can differ from the bytes a download returns."
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Read"
      }), " returns file objects. ", _jsx(_components.strong, {
        children: "Get Content"
      }), " returns extracted text in ", _jsx(_components.code, {
        children: "contents"
      }), "; ", _jsx(_components.strong, {
        children: "Fetch"
      }), " returns file objects and ", _jsx(_components.code, {
        children: "combinedContent"
      }), ". For the operation settings, see ", _jsx(_components.a, {
        href: "/files/using-in-workflows#the-file-block",
        children: "Using files in workflows"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "passing-files-between-blocks",
      children: "Pass files between blocks"
    }), "\n", _jsxs(_components.p, {
      children: ["Use the output picker or type ", _jsx(_components.code, {
        children: "<"
      }), " in a reference-capable input to select an earlier block's output. Keep the array index when selecting one file:"]
    }), "\n", _jsx(_Fragment, {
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
              children: "<file.files>"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "<file.files[0]>"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "<gmail.attachments[0]>"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "<gmail.attachments[0].name>"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "<file.contents[0]>"
            })
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Pass the full object to a file input when possible. The receiving block determines which formats, object or array inputs, and sizes it supports. Sim does not convert every file format for every block."
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.code, {
        children: ".base64"
      }), " only when the object includes it. JavaScript without imports can explicitly read bytes with ", _jsx(_components.code, {
        children: "await sim.files.readBase64(file)"
      }), " or text with ", _jsx(_components.code, {
        children: "await sim.files.readText(file)"
      }), " under the Function helper limits. In remote Function code, ", _jsx(_components.code, {
        children: "<file.files[0].path>"
      }), " requests a file mount; it is a special indexed reference, not a UserFile property. See ", _jsx(_components.a, {
        href: "/workflows/blocks/function#files",
        children: "Function files"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "triggering-workflows-with-files",
      children: "Supply files to the API"
    }), "\n", _jsxs(_components.p, {
      children: ["Before calling the workflow, add a ", _jsx(_components.strong, {
        children: "Files"
      }), " input named ", _jsx(_components.code, {
        children: "document"
      }), " to the entry trigger's input format and deploy that version. The UI uses the field type ", _jsx(_components.code, {
        children: "file[]"
      }), "; ", _jsx(_components.code, {
        children: "files"
      }), " remains a legacy compatibility alias. With a Start block named ", _jsx(_components.code, {
        children: "Start"
      }), ", the first processed file is available as ", _jsx(_components.code, {
        children: "<start.document[0]>"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Set ", _jsx(_components.code, {
        children: "WORKFLOW_ID"
      }), " and ", _jsx(_components.code, {
        children: "SIM_API_KEY"
      }), " in your shell. On self-hosted Sim, replace the Cloud origin with your deployment URL. Put workflow fields inside the v2 request's ", _jsx(_components.code, {
        children: "input"
      }), " object."]
    }), "\n", _jsxs(Tabs, {
      items: ['Base64', 'URL'],
      children: [_jsxs(Tab, {
        value: "Base64",
        children: [_jsxs(_components.p, {
          children: ["This example uploads a small text file containing ", _jsx(_components.code, {
            children: "Hello, Sim."
          }), " followed by a newline. For another file, replace the encoded bytes, MIME type, and name together."]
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
              children: [_jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "curl"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " --fail-with-body"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " -X"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " POST"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: " \\"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "  \"https://www.sim.ai/api/v2/workflows/"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$WORKFLOW_ID"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "/execute\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: " \\"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "  -H"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \"X-API-Key: "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$SIM_API_KEY"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: " \\"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "  -H"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " 'Content-Type: application/json'"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: " \\"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "  -d"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " '{"
                })]
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "    \"input\": {"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "      \"document\": [{"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "        \"type\": \"file\","
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "        \"data\": \"data:text/plain;base64,SGVsbG8sIFNpbS4K\","
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "        \"name\": \"notes.txt\","
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "        \"mime\": \"text/plain\""
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "      }]"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "    }"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "  }'"
                })
              })]
            })
          })
        })]
      }), _jsxs(Tab, {
        value: "URL",
        children: [_jsx(_components.p, {
          children: "Replace the example URL with a downloadable file URL that passes your deployment's network policy."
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
              children: [_jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "curl"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " --fail-with-body"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " -X"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " POST"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: " \\"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "  \"https://www.sim.ai/api/v2/workflows/"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$WORKFLOW_ID"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "/execute\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: " \\"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "  -H"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \"X-API-Key: "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$SIM_API_KEY"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: " \\"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "  -H"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " 'Content-Type: application/json'"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: " \\"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "  -d"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " '{"
                })]
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "    \"input\": {"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "      \"document\": [{"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "        \"type\": \"url\","
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "        \"data\": \"https://example.com/report.pdf\","
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "        \"name\": \"report.pdf\","
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "        \"mime\": \"application/pdf\""
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "      }]"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "    }"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "  }'"
                })
              })]
            })
          })
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["For a new file, ", _jsx(_components.code, {
        children: "type"
      }), " selects ", _jsx(_components.code, {
        children: "file"
      }), " or ", _jsx(_components.code, {
        children: "url"
      }), "; it is not the MIME type. ", _jsx(_components.code, {
        children: "data"
      }), " is a base64 data URL or a download URL, ", _jsx(_components.code, {
        children: "name"
      }), " is required, and ", _jsx(_components.code, {
        children: "mime"
      }), " is optional. The engine stores accepted new input files in execution storage and supplies an array of UserFile objects to the file-typed field before blocks run."]
    }), "\n", _jsxs(_components.p, {
      children: ["Authorized workspace-member callers can also supply an existing stored reference such as ", _jsx(_components.code, {
        children: "{ \"id\": \"CANONICAL_FILE_ID\" }"
      }), " or ", _jsx(_components.code, {
        children: "{ \"key\": \"STORAGE_KEY\" }"
      }), ". Public or system callers cannot use an arbitrary ID or key to read workspace files; their supplied stored references are limited to files already authorized for that execution. A caller-provided identifier does not grant access to neighboring files or another workspace."]
    }), "\n", _jsx(_components.h2, {
      id: "receiving-files-in-api-responses",
      children: "Download files from API responses"
    }), "\n", _jsxs(_components.p, {
      children: ["Return the file object or saved file ID through a ", _jsx(_components.a, {
        href: "/workflows/blocks/response",
        children: "Response"
      }), " block. A synchronous v2 response wraps the result in ", _jsx(_components.code, {
        children: "data.output"
      }), " and includes ", _jsx(_components.code, {
        children: "data.runId"
      }), ", ", _jsx(_components.code, {
        children: "data.status"
      }), ", and ", _jsx(_components.code, {
        children: "data.error"
      }), ". Check the run status even when the HTTP request succeeds."]
    }), "\n", _jsx(_components.p, {
      children: "For a completed run that returned an execution-produced file:"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Set ", _jsx(_components.code, {
          children: "RUN_ID"
        }), " to the returned run ID."]
      }), "\n", _jsxs(_components.li, {
        children: ["Read the run with ", _jsx(_components.code, {
          children: "includeOutput=true"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Take the file's ", _jsx(_components.code, {
          children: "id"
        }), " or ", _jsx(_components.code, {
          children: "downloadPath"
        }), " from ", _jsx(_components.code, {
          children: "data.files"
        }), " and download it with the same authentication."]
      }), "\n"]
    }), "\n", _jsx(_Fragment, {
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
          children: [_jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "curl"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --fail-with-body"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " \\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "  \"https://www.sim.ai/api/v2/workflows/"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$WORKFLOW_ID"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "/runs/"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$RUN_ID"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "?includeOutput=true\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " \\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  -H"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \"X-API-Key: "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$SIM_API_KEY"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Each projected entry in ", _jsx(_components.code, {
        children: "data.files"
      }), " has this shape:"]
    }), "\n", _jsx(_Fragment, {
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
              children: "id"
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
              children: " \"file_123\""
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
              children: "  \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "name"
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
              children: " \"output.png\""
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
              children: "  \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "size"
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
              children: " 34567"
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
              children: "  \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "type"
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
              children: " \"image/png\""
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
              children: "  \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "downloadPath"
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
              children: " \"/api/v2/workflows/WORKFLOW_ID/runs/RUN_ID/files/file_123\""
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
              children: "  \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "base64"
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
              children: " null"
            })]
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
    }), "\n", _jsxs(_components.p, {
      children: ["Set ", _jsx(_components.code, {
        children: "FILE_ID"
      }), " to the returned file ID:"]
    }), "\n", _jsx(_Fragment, {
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
          children: [_jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "curl"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --fail-with-body"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " \\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "  \"https://www.sim.ai/api/v2/workflows/"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$WORKFLOW_ID"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "/runs/"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$RUN_ID"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "/files/"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$FILE_ID"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " \\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  -H"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \"X-API-Key: "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$SIM_API_KEY"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " \\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  --output"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " output.png"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["The ordinary ", _jsx(_components.code, {
        children: "/api/files/serve/..."
      }), " URL in a workflow file object requires a session and does not accept ", _jsx(_components.code, {
        children: "X-API-Key"
      }), ". Use the ", _jsx(_components.a, {
        href: "/api-reference/workflow-runs/downloadWorkflowRunFileV2",
        children: "run-file download endpoint"
      }), " for execution artifacts. If you saved a workspace file with Write and returned its ID, use ", _jsx(_components.a, {
        href: "/api-reference/files/downloadFile",
        children: "Download file"
      }), " at ", _jsx(_components.code, {
        children: "/api/v2/files/{fileId}?workspaceId={workspaceId}"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Execution files follow the run's retention lifecycle and may later return ", _jsx(_components.code, {
        children: "404"
      }), ". Save them to Files when later runs need a workspace resource. Returning a pointer or downloading it does not make a public share link."]
    }), "\n", _jsxs(_components.p, {
      children: ["To inline eligible output bytes, request ", _jsx(_components.code, {
        children: "includeFileBase64: true"
      }), ". The execute request's ", _jsx(_components.code, {
        children: "base64MaxBytes"
      }), " can lower the 16 MiB total inline ceiling; it cannot raise it. Async execution rejects these options. On a run read, base64 requires ", _jsx(_components.code, {
        children: "includeOutput=true"
      }), " and has a per-file ceiling; an oversized file can return ", _jsx(_components.code, {
        children: "413"
      }), " with its download path. Use authenticated downloads for large outputs. See ", _jsx(_components.a, {
        href: "/api-reference/workflows/executeWorkflowV2",
        children: "Execute workflow"
      }), " and ", _jsx(_components.a, {
        href: "/api-reference/workflow-runs/getWorkflowRunV2",
        children: "Get workflow run"
      }), " for the full option contracts."]
    }), "\n", _jsx(_components.h2, {
      id: "file-limits",
      children: "File limits"
    }), "\n", _jsx(_components.p, {
      children: "There is no single limit for every upload or read path. Storage quota, parser limits, sandbox budgets, and the receiving provider's limits apply independently."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Path"
          }), _jsx(_components.th, {
            children: "Current hard limit"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Workspace direct upload"
          }), _jsx(_components.td, {
            children: "5 GiB per file, subject to workspace storage quota"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Legacy buffered workspace upload"
          }), _jsx(_components.td, {
            children: "100 MiB per file"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "New base64 or URL input processed for a workflow file field"
          }), _jsx(_components.td, {
            children: "20 MiB per file"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "File Fetch"
          }), _jsx(_components.td, {
            children: "100 MiB download; 30-second download timeout"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "File Get Content"
          }), _jsx(_components.td, {
            children: "64 MiB source per file and 64 MiB combined extracted text"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "File Write text or existing-file input"
          }), _jsx(_components.td, {
            children: "50 MiB per file"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Function buffered mounts"
          }), _jsx(_components.td, {
            children: "10 MiB per file; 50 MiB total"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Function URL mounts"
          }), _jsx(_components.td, {
            children: "500 MiB per file; 2 GiB total"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Function automatic exports"
          }), _jsx(_components.td, {
            children: "20 files; 50 MiB total"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Workspace uploads use upload sessions for large transfers; API callers should follow the ", _jsx(_components.a, {
        href: "/api-reference/files/createFileUpload",
        children: "file upload API"
      }), " rather than assume a multipart JSON or buffered upload shares the 5 GiB ceiling. A large stored file can still exceed a parser, model, or third-party upload limit. See ", _jsx(_components.a, {
        href: "/workflows/blocks/function",
        children: "Function"
      }), " and the receiving block's reference before processing it."]
    }), "\n", _jsx(_components.h2, {
      id: "blocks-that-work-with-files",
      children: "Blocks that work with files"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Task"
          }), _jsx(_components.th, {
            children: "Examples"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Read or extract content"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.a, {
              href: "/integrations/file",
              children: "File"
            }), ", ", _jsx(_components.a, {
              href: "/workflows/blocks/agent",
              children: "Agent"
            }), ", ", _jsx(_components.a, {
              href: "/integrations/mistral_parse",
              children: "Mistral Parser"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Analyze an image or transcribe audio"
          }), _jsx(_components.td, {
            children: "Vision, STT"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Receive or send attachments"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.a, {
              href: "/integrations/gmail",
              children: "Gmail"
            }), ", ", _jsx(_components.a, {
              href: "/integrations/slack",
              children: "Slack"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Generate media"
          }), _jsx(_components.td, {
            children: "TTS, Image Generator, Video Generator"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Store files externally"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.a, {
              href: "/integrations/supabase",
              children: "Supabase"
            }), ", ", _jsx(_components.a, {
              href: "/integrations/s3",
              children: "S3"
            }), ", ", _jsx(_components.a, {
              href: "/integrations/google_drive",
              children: "Google Drive"
            }), ", ", _jsx(_components.a, {
              href: "/integrations/dropbox",
              children: "Dropbox"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "These integrations support particular file operations; check their format and authentication requirements. Agent attachment support depends on the selected model and provider."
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
