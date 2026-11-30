import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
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
    children: [_jsxs(_components.p, {
      children: ["A ", _jsx(_components.strong, {
        children: "knowledge base"
      }), " stores documents for your agents to search. Sim extracts their text, splits it into passages called chunks, and creates embeddings: numerical representations used to match a question to relevant content. The ", _jsx(_components.a, {
        href: "/knowledgebase/using-in-workflows",
        children: "Knowledge block"
      }), " retrieves those chunks for an Agent to use in its answer."]
    }), "\n", _jsxs(_components.p, {
      children: ["Upload files for a fixed collection, or use a ", _jsx(_components.a, {
        href: "/knowledgebase/connectors",
        children: "connector"
      }), " to keep content in sync with an external source. ", _jsx(_components.a, {
        href: "/search",
        children: "Organization Search"
      }), " has a separate live-provider catalog; connecting a source to a knowledge base does not enable it in Search."]
    }), "\n", _jsx(_components.h2, {
      id: "create-a-knowledge-base",
      children: "Create a knowledge base"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Knowledge bases"
        }), " in the sidebar and select ", _jsx(_components.strong, {
          children: "New base"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Enter a name and, optionally, a description. Leave ", _jsx(_components.strong, {
          children: "Chunking Strategy"
        }), " on ", _jsx(_components.strong, {
          children: "Auto"
        }), " unless you need different boundaries. See ", _jsx(_components.a, {
          href: "/knowledgebase/chunking-strategies",
          children: "chunking strategies"
        }), " for the settings."]
      }), "\n", _jsxs(_components.li, {
        children: ["Add files when creating the base, or open it and choose ", _jsx(_components.strong, {
          children: "New documents"
        }), "."]
      }), "\n", _jsx(_components.li, {
        children: "Wait for processing to finish before searching. A successful upload starts processing; it does not mean the document is indexed yet."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Creating a base and adding documents require workspace write access and the relevant ", _jsx(_components.a, {
        href: "/platform/enterprise/access-control",
        children: "permission-group capabilities"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "supported-files-and-limits",
      children: "Supported files and limits"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Content"
          }), _jsx(_components.th, {
            children: "File extensions"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "PDF"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: ".pdf"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Word"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: ".doc"
            }), ", ", _jsx(_components.code, {
              children: ".docx"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Text and Markdown"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: ".txt"
            }), ", ", _jsx(_components.code, {
              children: ".md"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "HTML"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: ".html"
            }), ", ", _jsx(_components.code, {
              children: ".htm"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Excel and CSV"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: ".xls"
            }), ", ", _jsx(_components.code, {
              children: ".xlsx"
            }), ", ", _jsx(_components.code, {
              children: ".csv"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "PowerPoint"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: ".pptx"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Structured data"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: ".json"
            }), ", ", _jsx(_components.code, {
              children: ".jsonl"
            }), ", ", _jsx(_components.code, {
              children: ".yaml"
            }), ", ", _jsx(_components.code, {
              children: ".yml"
            })]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Each file can be up to ", _jsx(_components.strong, {
        children: "100 MiB"
      }), ". One upload action accepts at most ", _jsx(_components.strong, {
        children: "20 files"
      }), ", with ", _jsx(_components.strong, {
        children: "500 MiB"
      }), " total. Legacy ", _jsx(_components.code, {
        children: ".ppt"
      }), " files are not supported; convert them to ", _jsx(_components.code, {
        children: ".pptx"
      }), " first."]
    }), "\n", _jsxs(_components.p, {
      children: ["Scanned PDFs need Azure-hosted Mistral OCR or ", _jsx(_components.a, {
        href: "https://docs.mistral.ai/studio/document-processing/basic_ocr",
        children: "Mistral OCR"
      }), " configured on the deployment. Password-protected, malformed, or overly complex files can fail processing even when they meet the upload-size limit. Read the document's error to find the required change."]
    }), "\n", _jsx(_components.h2, {
      id: "verify-processing",
      children: "Verify processing"
    }), "\n", _jsx(_components.p, {
      children: "Sim processes documents in the background:"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Extract"
        }), " text using the parser for the file type, with OCR for scanned PDFs."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Chunk"
        }), " the text using the base's settings."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Embed"
        }), " the chunks so a query can match them by meaning."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["A document becomes eligible for search when ", _jsx(_components.code, {
        children: "processingStatus"
      }), " is ", _jsx(_components.code, {
        children: "completed"
      }), ". It and its chunks must also be enabled, included, and readable by the caller. See ", _jsx(_components.a, {
        href: "/knowledgebase/debugging-retrieval",
        children: "debugging retrieval"
      }), " for status and access checks."]
    }), "\n", _jsx(_components.p, {
      children: "Open a completed document to inspect its chunks. For uploaded documents, you can edit, add, disable, or delete chunks. Connector-managed chunks are read-only; change their content at the source and sync again."
    }), "\n", _jsx(_components.h2, {
      id: "retrieve-and-refine",
      children: "Retrieve and refine"
    }), "\n", _jsxs(_components.p, {
      children: ["Add a ", _jsx(_components.a, {
        href: "/knowledgebase/using-in-workflows",
        children: "Knowledge block"
      }), " before an Agent, then reference ", _jsx(_components.code, {
        children: "<knowledge.results>"
      }), " in the Agent's prompt. The block can retrieve by query, by ", _jsx(_components.a, {
        href: "/knowledgebase/tags",
        children: "tags"
      }), ", or by both. Its retrieval mode controls whether a query uses semantic matching alone or combines it with keyword matching."]
    }), "\n", _jsxs(_components.p, {
      children: ["Inspect the returned content before changing settings. Use tags to select the relevant document set, and adjust ", _jsx(_components.a, {
        href: "/knowledgebase/chunking-strategies",
        children: "chunking"
      }), " when passages lose context or combine unrelated topics."]
    }), "\n", _jsx(_components.h2, {
      id: "embedding-compatibility",
      children: "Embedding compatibility"
    }), "\n", _jsxs(_components.p, {
      children: ["Each base records its embedding model and dimensions at creation and retains them for later document processing. The default configuration uses ", _jsx(_components.code, {
        children: "text-embedding-3-small"
      }), " at 1,536 dimensions. Self-hosted operators can choose a supported model and width with ", _jsxs(_components.a, {
        href: "/platform/self-hosting/environment-variables",
        children: [_jsx(_components.code, {
          children: "KB_EMBEDDING_MODEL"
        }), " and ", _jsx(_components.code, {
          children: "EMBEDDING_OUTPUT_DIMS"
        })]
      }), ", including an embedding model on their own Ollama server."]
    }), "\n", _jsx(_components.p, {
      children: "A query search across multiple bases requires the same embedding model and dimensions in every base. Search incompatible bases separately, or rebuild them with matching configuration. Tag-only searches do not compare vectors and do not require this compatibility. Each Knowledge block selects one base; use separate blocks when a workflow needs several."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/knowledgebase/using-in-workflows",
          children: "Using a knowledge base in a workflow"
        }), " for retrieval and Agent setup"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/knowledgebase/connectors",
          children: "Connectors"
        }), " for syncing documents from external sources"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/knowledgebase/tags",
          children: "Tags and filtering"
        }), " for narrowing a search"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/knowledgebase/debugging-retrieval",
          children: "Debugging retrieval"
        }), " for missing or irrelevant results"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/knowledgebase/chunking-strategies",
          children: "Chunking strategies"
        }), " for passage sizes and boundaries"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/knowledgebase/export-import",
          children: "Export and import"
        }), " for moving documents, chunks, tags, and settings between workspaces and deployments"]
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
