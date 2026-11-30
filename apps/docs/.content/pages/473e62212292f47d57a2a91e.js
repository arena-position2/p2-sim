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
      children: ["Inspect the Knowledge block's output in ", _jsx(_components.a, {
        href: "/logs-debugging",
        children: "Logs"
      }), " before changing the Agent's prompt. Check which chunks came back, whether they answer the question, and which documents they came from."]
    }), "\n", _jsx(_components.h2, {
      id: "read-the-results",
      children: "Read the results"
    }), "\n", _jsxs(_components.p, {
      children: ["A search returns a ", _jsx(_components.code, {
        children: "results"
      }), " array. An empty array means no eligible chunk was returned. For a populated result, inspect:"]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Field"
          }), _jsx(_components.th, {
            children: "What to check"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "content"
            })
          }), _jsx(_components.td, {
            children: "Does the passage contain the answer and enough context to interpret it?"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "documentName"
            }), ", ", _jsx(_components.code, {
              children: "documentId"
            })]
          }), _jsx(_components.td, {
            children: "Is this the intended source document?"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "sourceUrl"
            })
          }), _jsxs(_components.td, {
            children: ["Open the external source when available; uploaded files without an external source have ", _jsx(_components.code, {
              children: "null"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "chunkIndex"
            })
          }), _jsxs(_components.td, {
            children: ["Find the passage within the document. Index ", _jsx(_components.code, {
              children: "0"
            }), " is the first chunk."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "metadata"
            })
          }), _jsx(_components.td, {
            children: "Compare the document's tag values, keyed by display name, with your filters."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "rank"
            })
          }), _jsx(_components.td, {
            children: "The result's one-based position in the returned order."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "rankScore"
            })
          }), _jsx(_components.td, {
            children: "Retrieval score, or reranker score when reranking is applied."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "similarity"
            })
          }), _jsx(_components.td, {
            children: "Cosine similarity to the query. It does not determine Hybrid or reranker ordering."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "rerankerScore"
            })
          }), _jsx(_components.td, {
            children: "Present when a reranker applied its relevance ordering."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Read the content alongside the scores. A high similarity means the passage is close in meaning; it does not guarantee that it answers the question. There is no universal relevance cutoff across embedding models and document collections. Recency policy can also affect returned order, so use ", _jsx(_components.code, {
        children: "rank"
      }), " to read that order."]
    }), "\n", _jsxs(_components.p, {
      children: ["Tag-only retrieval has no query to compare and returns ", _jsx(_components.code, {
        children: "similarity: 1"
      }), " for every match. It returns up to ", _jsx(_components.strong, {
        children: "Number of Results"
      }), " without vector ranking."]
    }), "\n", _jsx(_components.h2, {
      id: "empty-results",
      children: "Empty results"
    }), "\n", _jsx(_components.h3, {
      id: "check-processing",
      children: "Check processing"
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.strong, {
        children: "List Documents"
      }), " to inspect ", _jsx(_components.code, {
        children: "processingStatus"
      }), ". Only ", _jsx(_components.code, {
        children: "completed"
      }), " documents are eligible for search:"]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: _jsx(_components.code, {
              children: "processingStatus"
            })
          }), _jsx(_components.th, {
            children: "Meaning"
          }), _jsx(_components.th, {
            children: "Eligible for search"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "pending"
            })
          }), _jsx(_components.td, {
            children: "Queued for processing."
          }), _jsx(_components.td, {
            children: "No"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "processing"
            })
          }), _jsx(_components.td, {
            children: "Text extraction, chunking, or embedding is in progress."
          }), _jsx(_components.td, {
            children: "No"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "completed"
            })
          }), _jsx(_components.td, {
            children: "Processing finished."
          }), _jsx(_components.td, {
            children: "Yes, if enabled, included, and accessible."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "failed"
            })
          }), _jsx(_components.td, {
            children: "Processing failed."
          }), _jsx(_components.td, {
            children: "No"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["An upload or sync request can succeed before indexing finishes. For ", _jsx(_components.code, {
        children: "pending"
      }), " or ", _jsx(_components.code, {
        children: "processing"
      }), ", wait and check the status again. For ", _jsx(_components.code, {
        children: "failed"
      }), ", inspect ", _jsx(_components.code, {
        children: "processingError"
      }), " with ", _jsx(_components.strong, {
        children: "Get Document"
      }), ", fix the cause, and choose ", _jsx(_components.strong, {
        children: "Retry"
      }), " from the document menu. Replace or re-upload the file when the error calls for different content or a supported format."]
    }), "\n", _jsxs(_components.p, {
      children: ["The UI can also show ", _jsx(_components.strong, {
        children: "Skipped"
      }), ", a separate indexing outcome for content that cannot be indexed safely. Read its reason. Decorative connector images can complete with zero chunks; they have no text to retrieve."]
    }), "\n", _jsx(_components.h3, {
      id: "check-enabled-state-and-access",
      children: "Check enabled state and access"
    }), "\n", _jsxs(_components.p, {
      children: ["Confirm that both the document and its relevant chunks are enabled. ", _jsx(_components.strong, {
        children: "Update Chunk"
      }), " with ", _jsx(_components.code, {
        children: "enabled: false"
      }), " removes a chunk from search without deleting it; connector-managed chunks are read-only."]
    }), "\n", _jsxs(_components.p, {
      children: ["Excluded, archived, or deleted documents do not appear in search. For connector documents, inspect whether they are included and whether the acting principal has current source access. A workspace-shared connection and a permission-aware connection can expose different document sets. See ", _jsx(_components.a, {
        href: "/knowledgebase/connectors",
        children: "Connectors"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "check-tag-filters",
      children: "Check tag filters"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.a, {
        href: "/knowledgebase/tags",
        children: "Tag filters"
      }), " combine with AND. ", _jsx(_components.code, {
        children: "Department equals \"engineering\""
      }), " excludes documents without that value, and an additional date or status filter can exclude the remaining documents."]
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.strong, {
        children: "Get Document"
      }), " to inspect assigned values and ", _jsx(_components.strong, {
        children: "List Tags"
      }), " to check definitions. Text matching is case-insensitive; other types need valid values. Remove filters temporarily and search by query alone to isolate the cause."]
    }), "\n", _jsx(_components.p, {
      children: "Connector metadata uses the same tag slots as manual definitions. Check the definition and its actual values instead of assuming an available slot belongs to your manual tag."
    }), "\n", _jsx(_components.h3, {
      id: "check-the-stored-content",
      children: "Check the stored content"
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.strong, {
        children: "List Chunks"
      }), " for the expected document and read the text Sim indexed. If the answer is absent, update the uploaded content or the connector source. If it is present, try a more specific query and check the ", _jsx(_components.a, {
        href: "/knowledgebase/using-in-workflows#retrieval-mode",
        children: "retrieval mode"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "wrong-results-or-low-relevance",
      children: "Wrong results or low relevance"
    }), "\n", _jsx(_components.p, {
      children: "If chunks return but do not answer the question, work through these changes:"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Use the exact identifier."
        }), " For error codes, SKUs, or ticket keys, include the literal string and try ", _jsx(_components.strong, {
          children: "Hybrid (full-text + vector)"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Narrow the scope."
        }), " Use a tag filter when the question belongs to a known department, date range, or document category. Check that the filter describes the intended content."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Retrieve more candidates."
        }), " Increase ", _jsx(_components.strong, {
          children: "Number of Results"
        }), " if the useful passage falls outside the returned set."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Try reranking."
        }), " Enable ", _jsx(_components.strong, {
          children: "Rerank Results"
        }), " when the initial set contains relevant passages but the order is unhelpful. Its advanced candidate-count setting can widen the second pass."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Inspect chunk boundaries."
        }), " Large chunks can mix topics; small ones can separate an answer from its subject or definition. Try a different size on representative content and compare the results. For example, evaluate 256–512-token chunks against the default 1,024-token setting rather than assuming one size suits every source."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Overlap can preserve context across adjacent chunks. Its default is 200 tokens for strategies that apply overlap. See ", _jsx(_components.a, {
        href: "/knowledgebase/chunking-strategies",
        children: "chunking strategies"
      }), " before changing boundaries or reprocessing documents."]
    }), "\n", _jsxs(_components.p, {
      children: ["Reranking adds a model call and latency. Completed hosted-key calls are metered as one search unit; BYOK calls are billed by the provider. If the reranker is unavailable, the search retains its retrieval order and does not add ", _jsx(_components.code, {
        children: "rerankerScore"
      }), ". See ", _jsx(_components.a, {
        href: "/knowledgebase/using-in-workflows",
        children: "workflow retrieval"
      }), " and ", _jsx(_components.a, {
        href: "/platform/costs",
        children: "Costs"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "duplicates",
      children: "Duplicates"
    }), "\n", _jsxs(_components.p, {
      children: ["Compare ", _jsx(_components.code, {
        children: "documentId"
      }), ", ", _jsx(_components.code, {
        children: "documentName"
      }), ", and ", _jsx(_components.code, {
        children: "chunkIndex"
      }), " on repeated results:"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Same document, adjacent chunk indexes:"
        }), " overlap can make neighboring chunks share text and both match. Lower overlap to reduce repetition, then check whether queries still retrieve enough context."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Different documents, identical content:"
        }), " the material may have been uploaded twice or synced from multiple locations. Consolidate duplicate uploads or exclude the unwanted connector document."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Do not sort Hybrid results by ", _jsx(_components.code, {
        children: "similarity"
      }), " to remove apparent ordering differences. Keep the returned order and inspect whether repeated chunks provide distinct context."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/knowledgebase/using-in-workflows",
          children: "Using a knowledge base in a workflow"
        }), " — settings and result fields."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/knowledgebase/chunking-strategies",
          children: "Chunking strategies"
        }), " — sizes, overlap, and record boundaries."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/knowledgebase/tags",
          children: "Tags and filtering"
        }), " — types and filter operators."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/knowledgebase/connectors",
          children: "Connectors"
        }), " — source access, exclusions, and sync errors."]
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
