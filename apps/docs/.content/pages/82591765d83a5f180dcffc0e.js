import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {WorkflowPreview, FILE_SUMMARY_WORKFLOW} from '@/components/workflow-preview';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    h3: "h3",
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
      children: ["Use a File block to read ", _jsx(_components.code, {
        children: "report.pdf"
      }), ", an Agent to summarize it, and another File block to save ", _jsx(_components.code, {
        children: "summary.md"
      }), ". You can also pass a file directly to a compatible block, such as an email attachment or image input."]
    }), "\n", _jsx(WorkflowPreview, {
      workflow: FILE_SUMMARY_WORKFLOW,
      height: 200
    }), "\n", _jsxs(_components.p, {
      children: ["Before running the example, upload ", _jsx(_components.code, {
        children: "report.pdf"
      }), " to workspace ", _jsx(_components.strong, {
        children: "Files"
      }), " and choose an Agent model and provider that support PDF attachments. The execution identity must have access to the file and permission to create the summary."]
    }), "\n", _jsx(_components.h2, {
      id: "reading-a-file-in",
      children: "Read the file"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Add a ", _jsx(_components.a, {
          href: "/integrations/file",
          children: "File"
        }), " block named ", _jsx(_components.code, {
          children: "File"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Select ", _jsx(_components.strong, {
          children: "Read"
        }), " and choose ", _jsx(_components.code, {
          children: "report.pdf"
        }), " in the file picker."]
      }), "\n", _jsxs(_components.li, {
        children: ["Connect it to an Agent block named ", _jsx(_components.code, {
          children: "Agent"
        }), "."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Read returns ", _jsx(_components.code, {
        children: "files"
      }), ", an array of file objects. Reference the first file as ", _jsx(_components.code, {
        children: "<file.files[0]>"
      }), ", or the array as ", _jsx(_components.code, {
        children: "<file.files>"
      }), ". Each object carries its ID, name, URL, byte size, MIME type, and storage key. See the ", _jsx(_components.a, {
        href: "/files/passing-files#file-objects",
        children: "file object fields"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "In advanced mode, Read can take a canonical workspace file ID. Use that for a file saved earlier in the same run. If another block already returned the file object you need, pass that object directly to a compatible input."
    }), "\n", _jsx(_components.h2, {
      id: "processing-the-file",
      children: "Summarize with Agent"
    }), "\n", _jsx(_components.p, {
      children: "In the Agent block:"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Set ", _jsx(_components.strong, {
          children: "Files"
        }), " to ", _jsx(_components.code, {
          children: "<file.files[0]>"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Add the instruction “Summarize this document” to ", _jsx(_components.strong, {
          children: "Messages"
        }), "."]
      }), "\n", _jsx(_components.li, {
        children: "Select a model and provider that support the file's format."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["The summary is available as ", _jsx(_components.code, {
        children: "<agent.content>"
      }), ". Attachment support varies by model and provider. Sim does not automatically turn an unsupported attachment into prompt text; use ", _jsx(_components.strong, {
        children: "Get Content"
      }), " and reference the extracted string in ", _jsx(_components.strong, {
        children: "Messages"
      }), " for a text-only path."]
    }), "\n", _jsx(_components.h2, {
      id: "writing-a-file-out",
      children: "Save the summary"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsx(_components.li, {
        children: "Connect the Agent to a second File block."
      }), "\n", _jsxs(_components.li, {
        children: ["Select ", _jsx(_components.strong, {
          children: "Write"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Set ", _jsx(_components.strong, {
          children: "File Name"
        }), " to ", _jsx(_components.code, {
          children: "summary.md"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Set ", _jsx(_components.strong, {
          children: "Content"
        }), " to ", _jsx(_components.code, {
          children: "<agent.content>"
        }), " and leave ", _jsx(_components.strong, {
          children: "File"
        }), " empty."]
      }), "\n", _jsxs(_components.li, {
        children: ["Run the workflow, then open ", _jsx(_components.strong, {
          children: "Files"
        }), " to verify the saved summary."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Write returns ", _jsx(_components.code, {
        children: "id"
      }), ", ", _jsx(_components.code, {
        children: "name"
      }), ", ", _jsx(_components.code, {
        children: "size"
      }), ", ", _jsx(_components.code, {
        children: "url"
      }), ", ", _jsx(_components.code, {
        children: "version"
      }), ", and ", _jsx(_components.code, {
        children: "revision"
      }), ". By default, a duplicate name in the destination folder gets a numeric suffix. Turn on ", _jsx(_components.strong, {
        children: "Overwrite Existing File"
      }), " only when you want to replace that file's contents."]
    }), "\n", _jsxs(_components.p, {
      children: ["Saving is optional. You can return the summary, send it to Slack, or email it as text without creating a workspace file. To save a binary file returned by another block, use Write's ", _jsx(_components.strong, {
        children: "File"
      }), " input instead of ", _jsx(_components.strong, {
        children: "Content"
      }), "; see ", _jsx(_components.a, {
        href: "/files/generating",
        children: "Generating files"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "the-file-block",
      children: "Choose another file operation"
    }), "\n", _jsx(_components.p, {
      children: "These operations cover common file-processing paths:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Operation"
          }), _jsx(_components.th, {
            children: "Use it for"
          }), _jsx(_components.th, {
            children: "Outputs"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Read"
            })
          }), _jsx(_components.td, {
            children: "Obtain workspace file objects by picker, canonical ID, or folder selection"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "files"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Get Content"
            })
          }), _jsx(_components.td, {
            children: "Extract text from supported files"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "contents"
            }), ", and ", _jsx(_components.code, {
              children: "lineRanges"
            }), " when a line window is requested"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Fetch"
            })
          }), _jsx(_components.td, {
            children: "Download and parse an HTTP(S) file URL, with optional request headers"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "files"
            }), ", ", _jsx(_components.code, {
              children: "combinedContent"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Write"
            })
          }), _jsx(_components.td, {
            children: "Save text or an existing file object to workspace Files"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "id"
            }), ", ", _jsx(_components.code, {
              children: "name"
            }), ", ", _jsx(_components.code, {
              children: "size"
            }), ", ", _jsx(_components.code, {
              children: "url"
            }), ", ", _jsx(_components.code, {
              children: "version"
            }), ", ", _jsx(_components.code, {
              children: "revision"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Append"
            })
          }), _jsx(_components.td, {
            children: "Add text to an existing file"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "id"
            }), ", ", _jsx(_components.code, {
              children: "name"
            }), ", ", _jsx(_components.code, {
              children: "size"
            }), ", ", _jsx(_components.code, {
              children: "url"
            }), ", ", _jsx(_components.code, {
              children: "version"
            }), ", ", _jsx(_components.code, {
              children: "revision"
            })]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["The current File block also supports listing, searching, applying edits, archives, sharing, and folder operations. See the ", _jsx(_components.a, {
        href: "/integrations/file",
        children: "File block reference"
      }), " for their inputs and limits."]
    }), "\n", _jsx(_components.h3, {
      id: "extract-text",
      children: "Extract text"
    }), "\n", _jsxs(_components.p, {
      children: ["Select ", _jsx(_components.strong, {
        children: "Get Content"
      }), " when the next step needs text rather than the original file. Its ", _jsx(_components.code, {
        children: "contents"
      }), " array has one extracted string per selected file: ", _jsx(_components.code, {
        children: "<file.contents[0]>"
      }), " reads the first one. Optional offset and limit fields request a line window; line numbers refer to extracted text, not PDF pages or spreadsheet rows."]
    }), "\n", _jsx(_components.p, {
      children: "Read and Get Content can select folders. A folder selection expands at run time and includes nested folders by default, so newly added files can be picked up by a later run. Turn off the subfolder option to include direct files only."
    }), "\n", _jsx(_components.h3, {
      id: "fetch-a-url",
      children: "Fetch a URL"
    }), "\n", _jsxs(_components.p, {
      children: ["Select ", _jsx(_components.strong, {
        children: "Fetch"
      }), ", enter the file URL, and provide request headers when needed, such as ", _jsx(_components.code, {
        children: "Authorization: Bearer …"
      }), ". The URL must pass the deployment's network validation and download limits. Fetch returns file objects in ", _jsx(_components.code, {
        children: "files"
      }), " and extracted text in ", _jsx(_components.code, {
        children: "combinedContent"
      }), ". It does not automatically save the fetched file to workspace Files."]
    }), "\n", _jsx(_components.h3, {
      id: "process-with-function",
      children: "Process with Function"
    }), "\n", _jsxs(_components.p, {
      children: ["For deterministic CSV or JSON processing, use ", _jsx(_components.strong, {
        children: "Get Content"
      }), " and reference its text in a ", _jsx(_components.a, {
        href: "/workflows/blocks/function",
        children: "Function"
      }), ". For example, parse a JSON file after extraction:"]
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
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " JSON"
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
              children: "parse"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "(<"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "file"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "."
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "contents"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "["
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "0"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "]>);"
            })]
          })
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "For a text file, JavaScript without imports can read the original file bytes with a helper:"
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
              children: "const"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " file "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " <"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "file"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "."
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "files"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "["
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "0"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "]>;"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "return"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " await"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "."
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "files"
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
              children: "readText"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "("
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "file"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ");"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "readText"
      }), " decodes file bytes; it does not extract PDF text. Use Get Content for document parsing. Python, Shell, and JavaScript with imports can use an indexed file-path reference such as ", _jsx(_components.code, {
        children: "<file.files[0].path>"
      }), " to request a sandbox mount under ", _jsx(_components.code, {
        children: "/tmp/sim/inputs"
      }), ". This special reference resolves to the mounted path; ", _jsx(_components.code, {
        children: ".path"
      }), " is not a stored property you can read after assigning the whole object to a variable."]
    }), "\n", _jsxs(_components.p, {
      children: ["Files written under ", _jsx(_components.code, {
        children: "/tmp/sim/outputs"
      }), " return as Function ", _jsx(_components.code, {
        children: "files"
      }), " output. Pass them to a compatible attachment/upload input, or use File Write to save them. See ", _jsx(_components.a, {
        href: "/files/generating#what-produces-file-content",
        children: "Generating files"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "append-to-an-existing-file",
      children: "Append to an existing file"
    }), "\n", _jsxs(_components.p, {
      children: ["Select ", _jsx(_components.strong, {
        children: "Append"
      }), ", choose an existing file, and provide the text to add. Use it for a running ", _jsx(_components.code, {
        children: "notes.md"
      }), " or log. Selecting a file directly avoids ambiguous names; when using a name, specify a folder scope if the name exists in several folders."]
    }), "\n", _jsx(_components.h2, {
      id: "composing-the-steps",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/files/passing-files",
          children: "Passing files"
        }), ": object fields, API input, and authenticated downloads"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/files/generating",
          children: "Generating files"
        }), ": text and binary persistence"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/workflows/blocks/function",
          children: "Function"
        }), ": code, file mounts, and sandbox exports"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/integrations/file",
          children: "File block"
        }), ": complete operation reference"]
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
