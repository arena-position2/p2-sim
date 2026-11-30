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
      children: ["Export a knowledge base as a ", _jsx(_components.code, {
        children: ".simkb.zip"
      }), " archive. It carries the base's configuration, tag definitions and values, stored document files, and completed chunk text, with vectors included by default. Import the archive into any workspace, on this deployment or another, to create a new knowledge base from it."]
    }), "\n", _jsx(_components.h2, {
      id: "access-and-scope",
      children: "Access and scope"
    }), "\n", _jsxs(_components.p, {
      children: ["Export requires at least workspace read access and the ", _jsx(_components.strong, {
        children: "Knowledge Base Export"
      }), " capability. Enterprise permission groups can restrict members' exports. The API accepts supported personal credentials or a workspace API key; OAuth callers need ", _jsx(_components.code, {
        children: "api:read"
      }), ". A workspace API key uses its workspace role and operation policy rather than a member's permission group. See ", _jsx(_components.a, {
        href: "/api-reference/authentication",
        children: "API authentication"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "The archive includes active, included documents readable by the workspace as a whole. It does not include every document a particular member can personally access through source permissions. Archived, deleted, and excluded documents are left out."
    }), "\n", _jsx(_components.p, {
      children: "Documents with neither a stored file nor completed chunks are omitted. A document still processing can contribute its stored file, but not unfinished chunk text. Disabled flags are preserved for documents and chunks that are included."
    }), "\n", _jsx(_components.h2, {
      id: "download-the-archive",
      children: "Download the archive"
    }), "\n", _jsxs(_components.p, {
      children: ["Right-click a base in the knowledge base list and choose ", _jsx(_components.strong, {
        children: "Export"
      }), ", or open the base and choose ", _jsx(_components.strong, {
        children: "Export"
      }), " in its header. The download is named ", _jsx(_components.code, {
        children: "<base name>.simkb.zip"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "api",
      children: "API"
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
              children: "GET"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " /api/v2/knowledge/{knowledgeBaseId}/export?workspaceId={workspaceId}&vectors=true"
            })]
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["The response is the ZIP archive. Set ", _jsx(_components.code, {
        children: "vectors=false"
      }), " to leave out embeddings. See ", _jsx(_components.a, {
        href: "/api-reference/knowledge-bases/exportKnowledgeBase",
        children: "Export knowledge base"
      }), " for the request contract."]
    }), "\n", _jsx(_components.h3, {
      id: "cli",
      children: "CLI"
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
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " knowledge"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " export"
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
              children: "knowledgeBaseI"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "d"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ">"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --output-file"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " kb.zip"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " knowledge"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " export"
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
              children: "knowledgeBaseI"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "d"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ">"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --output-file"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " kb.zip"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --no-vectors"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["The CLI uses the selected workspace profile. An existing output file requires ", _jsx(_components.code, {
        children: "--force"
      }), " to overwrite it. See the ", _jsx(_components.a, {
        href: "/cli/reference",
        children: "CLI reference"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "import-an-archive",
      children: "Import an archive"
    }), "\n", _jsxs(_components.p, {
      children: ["Importing creates a new knowledge base from a ", _jsx(_components.code, {
        children: ".simkb.zip"
      }), " archive. It never changes an existing base."]
    }), "\n", _jsx(_components.h3, {
      id: "access",
      children: "Access"
    }), "\n", _jsxs(_components.p, {
      children: ["Import requires workspace write access and both the ", _jsx(_components.strong, {
        children: "Knowledge Base Creation"
      }), " and ", _jsx(_components.strong, {
        children: "Knowledge Base Uploads"
      }), " capabilities. OAuth callers need ", _jsx(_components.code, {
        children: "api:write"
      }), "; a workspace API key is accepted."]
    }), "\n", _jsx(_components.h3, {
      id: "cli-1",
      children: "CLI"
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
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " knowledge"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " import"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ./kb.simkb.zip"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " knowledge"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " import"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ./kb.simkb.zip"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --name"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \"Product Documentation (copy)\""
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " knowledge"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " import"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ./kb.simkb.zip"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --no-wait"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["The new base takes the archive's name unless you pass ", _jsx(_components.code, {
        children: "--name"
      }), ". Knowledge base names are unique within a workspace, so importing next to the original needs a new name. The command uploads the archive, waits for the import to finish, and prints the new base's id with how many documents were imported. With ", _jsx(_components.code, {
        children: "--no-wait"
      }), " it returns as soon as the import starts."]
    }), "\n", _jsx(_components.p, {
      children: "To check on or stop an import that is still running:"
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
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " knowledge"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " imports"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " get"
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
              children: "importI"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "d"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ">"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " knowledge"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " imports"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " cancel"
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
              children: "importI"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "d"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ">"
            })]
          })]
        })
      })
    }), "\n", _jsx(_components.h3, {
      id: "api-1",
      children: "API"
    }), "\n", _jsx(_components.p, {
      children: "An import is three requests, like other large uploads:"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.code, {
          children: "POST /api/v2/knowledge/imports"
        }), " with the workspace, an optional ", _jsx(_components.code, {
          children: "name"
        }), ", and the archive's file name, type, and size. The response carries the import id, an upload token, and signed transfer instructions."]
      }), "\n", _jsxs(_components.li, {
        children: ["Upload the archive's bytes as instructed. Multipart transfers request part URLs from ", _jsx(_components.code, {
          children: "POST /api/v2/knowledge/imports/{importId}/parts"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.code, {
          children: "POST /api/v2/knowledge/imports/{importId}/complete"
        }), " to start the import."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Poll ", _jsx(_components.code, {
        children: "GET /api/v2/knowledge/imports/{importId}?workspaceId={workspaceId}"
      }), " until ", _jsx(_components.code, {
        children: "status"
      }), " is ", _jsx(_components.code, {
        children: "completed"
      }), ", ", _jsx(_components.code, {
        children: "failed"
      }), ", or ", _jsx(_components.code, {
        children: "canceled"
      }), ". See ", _jsx(_components.a, {
        href: "/api-reference/knowledge-bases/createKnowledgeImport",
        children: "Create knowledge base import"
      }), " for the request contracts."]
    }), "\n", _jsx(_components.h3, {
      id: "what-the-import-creates",
      children: "What the import creates"
    }), "\n", _jsx(_components.p, {
      children: "The new base is created at the workspace root with the archive's description, chunking configuration, and tag definitions. Each document keeps its filename, tag values, and enabled flag, and its original file when the archive has one. It is attributed to the person who imported it."
    }), "\n", _jsx(_components.p, {
      children: "How a document is indexed depends on the embedding model:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Same model"
        }), ": when the archive includes vectors from the embedding model and dimensions this deployment uses, documents are indexed directly from the archive's chunks and vectors. Nothing is re-embedded, so nothing is billed for embeddings, and chunk enabled flags are kept."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Different model or no vectors"
        }), ": documents are processed from their original files, exactly as uploads are, and appear in the base as their processing finishes. A document with chunks but no original file is re-embedded from its chunk text instead."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["A document the archive carries only as chunks, such as one from a ", _jsx(_components.a, {
        href: "/knowledgebase/connectors",
        children: "connector"
      }), ", is stored as a plain-text file holding its chunk text, so it can still be reprocessed later."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "documentsImported"
      }), " counts documents created; re-indexed documents may still be processing when the import completes. Documents that cannot be imported, such as an unsupported file type or a storage limit reached partway through, are skipped and reported in ", _jsx(_components.code, {
        children: "failures"
      }), "; the rest of the import continues."]
    }), "\n", _jsx(_components.h3, {
      id: "limits",
      children: "Limits"
    }), "\n", _jsxs(_components.p, {
      children: ["Archives must be ", _jsx(_components.code, {
        children: ".zip"
      }), " files of at most ", _jsx(_components.strong, {
        children: "5 GiB"
      }), ", and every document file at most ", _jsx(_components.strong, {
        children: "100 MB"
      }), ". The archive is validated before anything is created, so a damaged or modified archive fails without leaving a partial base. Imports count toward storage and usage limits like uploads do."]
    }), "\n", _jsx(_components.p, {
      children: "Canceling stops after the document in progress. Documents already imported stay in the new base. Starting an import records one audit event, naming the knowledge base it creates."
    }), "\n", _jsx(_components.h2, {
      id: "archive-contents",
      children: "Archive contents"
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
              children: "<base name>.simkb.zip"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "├── manifest.json"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "├── files/"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "│   └── <documentId>/<filename>"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "└── chunks/"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "    └── <documentId>.ndjson"
            })
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Files and chunk entries are present when the document has that content."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Entry"
          }), _jsx(_components.th, {
            children: "Contents"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "manifest.json"
            })
          }), _jsxs(_components.td, {
            children: ["Format version ", _jsx(_components.code, {
              children: "1"
            }), ", export time, base name and description, chunking configuration, embedding model and dimensions, whether vectors are included, tag definitions, and the document list."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "files/<documentId>/<filename>"
            })
          }), _jsx(_components.td, {
            children: "The document's original stored file, when available."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "chunks/<documentId>.ndjson"
            })
          }), _jsx(_components.td, {
            children: "One JSON line per chunk: index, content, token count, start/end offsets, enabled flag, and an optional vector. NDJSON is newline-delimited JSON."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Each document entry records its filename, MIME type, file size, enabled flag, tag values, entry paths, and chunk, token, and character counts. ", _jsx(_components.a, {
        href: "/knowledgebase/connectors",
        children: "Connector"
      }), " documents export as plain documents with their text and any stored file."]
    }), "\n", _jsx(_components.h2, {
      id: "vectors-and-portability",
      children: "Vectors and portability"
    }), "\n", _jsx(_components.p, {
      children: "Vectors are the embeddings used to compare chunks with a query. Each exported vector is encoded as base64 float32 values in its chunk's NDJSON line."
    }), "\n", _jsxs(_components.p, {
      children: ["The manifest records the base's embedding model and dimensions. Reusing its vectors requires both to match the destination configuration; equal dimensions alone do not make vectors from different models comparable. Use ", _jsx(_components.code, {
        children: "vectors=false"
      }), " or ", _jsx(_components.code, {
        children: "--no-vectors"
      }), " when you need a text-and-file archive without vectors."]
    }), "\n", _jsx(_components.h2, {
      id: "what-stays-behind",
      children: "What stays behind"
    }), "\n", _jsx(_components.p, {
      children: "The archive does not include:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "Access-control lists or source-permission grants."
      }), "\n", _jsx(_components.li, {
        children: "Connector links and credentials."
      }), "\n", _jsx(_components.li, {
        children: "Uploader identities."
      }), "\n", _jsx(_components.li, {
        children: "Internal storage keys or secret-provenance sidecars."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Live ", _jsx(_components.a, {
        href: "/search",
        children: "Organization Search"
      }), " queries providers directly and has no document index to export. A legacy indexed organization Search backend is also outside a workspace knowledge-base export."]
    }), "\n", _jsx(_components.h2, {
      id: "limits-and-audit",
      children: "Limits and audit"
    }), "\n", _jsxs(_components.p, {
      children: ["Export preflight accepts at most ", _jsx(_components.strong, {
        children: "2,000"
      }), " active, included, workspace-readable document rows. A larger eligible set returns ", _jsx(_components.code, {
        children: "413"
      }), ", even if some empty documents would otherwise be omitted from the archive."]
    }), "\n", _jsxs(_components.p, {
      children: ["The bundle format also bounds each document to ", _jsx(_components.strong, {
        children: "5,000 chunks"
      }), " and each chunk's content to ", _jsx(_components.strong, {
        children: "100,000 characters"
      }), ". These are format limits, independent of vector inclusion."]
    }), "\n", _jsx(_components.p, {
      children: "Each authorized export records an audit event with the base, vector option, and document count."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/knowledgebase",
          children: "Knowledge Base"
        }), " — uploads, processing, and embedding compatibility."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/knowledgebase/connectors",
          children: "Connectors"
        }), " — source content and access methods."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/platform/enterprise/access-control",
          children: "Access control"
        }), " — permission-group restrictions."]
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
