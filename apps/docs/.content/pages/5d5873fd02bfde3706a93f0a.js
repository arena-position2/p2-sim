import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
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
    ul: "ul",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsxs(_components.p, {
      children: ["A workflow can produce text, such as a summary or CSV, or a file object, such as an image or audio clip. Save the result to workspace ", _jsx(_components.strong, {
        children: "Files"
      }), " when it needs a stable workspace identity for later runs, editing, or sharing."]
    }), "\n", _jsx(_components.p, {
      children: "A file returned by a block can belong only to the execution. Returning it and saving it to Files are separate actions."
    }), "\n", _jsx(_components.h2, {
      id: "saving-content-with-the-file-block",
      children: "Save text with Write"
    }), "\n", _jsx(_components.p, {
      children: "To save an Agent's summary as Markdown:"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Connect the Agent to a ", _jsx(_components.a, {
          href: "/integrations/file",
          children: "File"
        }), " block."]
      }), "\n", _jsxs(_components.li, {
        children: ["Select ", _jsx(_components.strong, {
          children: "Write"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Set ", _jsx(_components.strong, {
          children: "File Name"
        }), " to ", _jsx(_components.code, {
          children: "research_summary.md"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Set ", _jsx(_components.strong, {
          children: "Content"
        }), " to ", _jsx(_components.code, {
          children: "<agent.content>"
        }), " and leave ", _jsx(_components.strong, {
          children: "File"
        }), " empty."]
      }), "\n", _jsx(_components.li, {
        children: "Choose a destination folder if needed, then run the workflow."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["The saved file appears in workspace ", _jsx(_components.strong, {
        children: "Files"
      }), ". Write returns:"]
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
            children: "Canonical workspace file ID"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "name"
            })
          }), _jsx(_components.td, {
            children: "Saved name, including any suffix added to avoid a duplicate"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "size"
            })
          }), _jsx(_components.td, {
            children: "Stored file size in bytes"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "url"
            })
          }), _jsx(_components.td, {
            children: "File access URL; it does not grant public access"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "version"
            })
          }), _jsx(_components.td, {
            children: "Content version recorded by the write"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "revision"
            })
          }), _jsx(_components.td, {
            children: "Opaque token identifying the written content"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["The content type is inferred from the extension: ", _jsx(_components.code, {
        children: ".md"
      }), " becomes ", _jsx(_components.code, {
        children: "text/markdown"
      }), ", and ", _jsx(_components.code, {
        children: ".csv"
      }), " becomes ", _jsx(_components.code, {
        children: "text/csv"
      }), ". ", _jsx(_components.strong, {
        children: "Content Type"
      }), " in advanced mode overrides it. Setting ", _jsx(_components.code, {
        children: "application/pdf"
      }), " on a text string does not render a PDF; use an actual PDF file for that format."]
    }), "\n", _jsxs(_components.p, {
      children: ["A ", _jsx(_components.a, {
        href: "/workflows/blocks/function",
        children: "Function"
      }), " can build text deterministically, such as CSV or JSON. Use ", _jsx(_components.code, {
        children: "<function.result>"
      }), " as ", _jsx(_components.strong, {
        children: "Content"
      }), " when the returned value is the text you want to store. See ", _jsx(_components.a, {
        href: "/files/using-in-workflows",
        children: "Using files in workflows"
      }), " for the full read → summarize → save example."]
    }), "\n", _jsx(_components.h2, {
      id: "save-an-existing-file",
      children: "Save an existing file"
    }), "\n", _jsxs(_components.p, {
      children: ["If a block already returns a file object, pass it to Write's ", _jsx(_components.strong, {
        children: "File"
      }), " input and leave ", _jsx(_components.strong, {
        children: "Content"
      }), " empty. Set ", _jsx(_components.strong, {
        children: "File Name"
      }), " and the destination folder. Provide exactly one source: text in ", _jsx(_components.strong, {
        children: "Content"
      }), ", or an existing object in ", _jsx(_components.strong, {
        children: "File"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["For example, ElevenLabs text-to-speech returns ", _jsx(_components.code, {
        children: "<elevenlabs.audioFile>"
      }), ". An image generator returns an image file, and a remote Function can return ", _jsx(_components.code, {
        children: "<function.files[0]>"
      }), ". These objects can go directly to compatible attachment or upload inputs. Write's ", _jsx(_components.strong, {
        children: "File"
      }), " input copies their bytes into workspace Files so later runs can reuse them."]
    }), "\n", _jsxs(_components.p, {
      children: ["At the tool level, ", _jsx(_components.code, {
        children: "file_write"
      }), " accepts ", _jsx(_components.code, {
        children: "fileInput"
      }), " and can inherit the source name when ", _jsx(_components.code, {
        children: "fileName"
      }), " is omitted. The current block editor still requires ", _jsx(_components.strong, {
        children: "File Name"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "create-overwrite-or-append",
      children: "Create, overwrite, or append"
    }), "\n", _jsxs(_components.p, {
      children: ["By default, Write keeps an existing file with the same name in the destination folder and adds a numeric suffix to the new file: ", _jsx(_components.code, {
        children: "data.csv"
      }), ", ", _jsx(_components.code, {
        children: "data (1).csv"
      }), ", then ", _jsx(_components.code, {
        children: "data (2).csv"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Turn on ", _jsx(_components.strong, {
        children: "Overwrite Existing File"
      }), " to replace the file at the exact destination name and folder. If that path does not exist, Write creates it. Use ", _jsx(_components.strong, {
        children: "Append"
      }), " to add text to the end of an existing file instead. Select the file directly, or use its name with a folder scope to avoid targeting an ambiguous name."]
    }), "\n", _jsxs(_components.p, {
      children: ["For file tools or API operations that accept ", _jsx(_components.code, {
        children: "expectedRevision"
      }), ", use it to guard a content change based on an earlier read. A version number can stay the same across coalesced collaborative or workflow writes, so it is not an exact content precondition. For Write, ", _jsx(_components.code, {
        children: "expectedRevision"
      }), " requires ", _jsx(_components.code, {
        children: "overwrite: true"
      }), ". See the ", _jsx(_components.a, {
        href: "/api-reference/files/updateFileContent",
        children: "file content API"
      }), " and ", _jsx(_components.a, {
        href: "/api-reference/files/listFileVersions",
        children: "version history API"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "what-produces-file-content",
      children: "Generate files with Function"
    }), "\n", _jsxs(_components.p, {
      children: ["A remote Function can write files under ", _jsx(_components.code, {
        children: "/tmp/sim/outputs"
      }), ". Sim returns those files as the block's ", _jsx(_components.code, {
        children: "files"
      }), " output, ready for a compatible downstream input:"]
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
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "with"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " open"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "("
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "'/tmp/sim/outputs/summary.csv'"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ","
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " 'w'"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ")"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " as"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " handle"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "    handle"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "."
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "write"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "("
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "'category,count"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\n"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "completed,12"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\n"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "failed,2"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\n"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "'"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ")"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Pass ", _jsx(_components.code, {
        children: "<function.files[0]>"
      }), " to File ", _jsx(_components.strong, {
        children: "Write"
      }), " to keep this execution artifact in workspace Files. Automatic exports allow up to 20 files and 50 MiB total; exceeding a cap fails the export rather than returning a partial set."]
    }), "\n", _jsxs(_components.p, {
      children: ["The Chat workbench uses a per-call ", _jsx(_components.code, {
        children: "SIM_OUTPUT_DIR"
      }), "; outputs written there are exported to workspace Files. Use the environment-provided directory in that context. The separate Function tool also supports explicit ", _jsx(_components.code, {
        children: "outputPath"
      }), " and ", _jsx(_components.code, {
        children: "outputSandboxPath"
      }), " persistence. These are tool capabilities, not fields in the current Function block editor."]
    }), "\n", _jsx(_components.h2, {
      id: "where-the-file-goes",
      children: "Reuse and return a file"
    }), "\n", _jsxs(_components.p, {
      children: ["Saved files belong to the workspace. Authorized later runs can select them in a file picker or read them by canonical ID with ", _jsx(_components.strong, {
        children: "Read"
      }), "; use ", _jsx(_components.strong, {
        children: "Get Content"
      }), " when the next step needs extracted text. Renaming or moving a file does not require another workflow to generate it again."]
    }), "\n", _jsxs(_components.p, {
      children: ["A ", _jsx(_components.a, {
        href: "/workflows/blocks/response",
        children: "Response"
      }), " block can return a file object or a saved file ID to an API caller. The response does not create public access. API-key callers download saved workspace files through the Files API, or run-produced files through the run-file endpoint. Optional base64 output can include eligible bytes within its limits. See ", _jsx(_components.a, {
        href: "/files/passing-files#receiving-files-in-api-responses",
        children: "Passing files"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "next",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/files",
          children: "Files"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/files/using-in-workflows",
          children: "Using files in workflows"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/files/passing-files",
          children: "Passing files"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/integrations/file",
          children: "File block"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/deployment/api",
          children: "API deployment"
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
