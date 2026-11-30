import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {WorkflowPreview, OutputBundle, SUPPORT_KB_WORKFLOW} from '@/components/workflow-preview';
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
      children: ["Use a ", _jsx(_components.strong, {
        children: "Knowledge block"
      }), " to retrieve passages from a ", _jsx(_components.a, {
        href: "/knowledgebase",
        children: "knowledge base"
      }), ", then pass them to an ", _jsx(_components.a, {
        href: "/workflows/blocks/agent",
        children: "Agent"
      }), ". In this example, the workflow searches product docs for a customer's question and answers from the returned content."]
    }), "\n", _jsx(WorkflowPreview, {
      workflow: SUPPORT_KB_WORKFLOW,
      height: 180
    }), "\n", _jsx(_components.h2, {
      id: "search-and-answer",
      children: "Search and answer"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Set the Knowledge block's ", _jsx(_components.strong, {
          children: "Operation"
        }), " to ", _jsx(_components.strong, {
          children: "Search"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Select a ", _jsx(_components.strong, {
          children: "Knowledge Base"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Set ", _jsx(_components.strong, {
          children: "Search Query"
        }), " to ", _jsx(_components.code, {
          children: "<start.input>"
        }), ", the customer's question."]
      }), "\n", _jsxs(_components.li, {
        children: ["Connect the Knowledge block to an Agent. Reference ", _jsx(_components.code, {
          children: "<knowledge.results>"
        }), " in the Agent's prompt, and tell it to answer from the returned ", _jsx(_components.code, {
          children: "content"
        }), " and cite ", _jsx(_components.code, {
          children: "documentName"
        }), " or ", _jsx(_components.code, {
          children: "sourceUrl"
        }), " where available."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Number of Results"
      }), " (", _jsx(_components.code, {
        children: "topK"
      }), ") defaults to ", _jsx(_components.strong, {
        children: "10"
      }), " and accepts ", _jsx(_components.strong, {
        children: "1–100"
      }), " chunks. Increase it when relevant passages fall outside the returned set; decrease it when the Agent receives too much unrelated content."]
    }), "\n", _jsxs(_components.p, {
      children: ["Search only returns completed, enabled, included documents and enabled chunks that the acting principal can read. An upload or connector sync can finish its initial request before indexing completes. See ", _jsx(_components.a, {
        href: "/knowledgebase/debugging-retrieval",
        children: "debugging retrieval"
      }), " if expected content is missing."]
    }), "\n", _jsx(_components.h2, {
      id: "query-and-tag-filters",
      children: "Query and tag filters"
    }), "\n", _jsxs(_components.p, {
      children: ["A query matches chunks by meaning. For example, “refund timelines” can match “we process returns within 14 days.” Hybrid retrieval also uses keywords, as described under ", _jsx(_components.a, {
        href: "#retrieval-mode",
        children: "Retrieval mode"
      }), "."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Input"
          }), _jsx(_components.th, {
            children: "Behavior"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Query only"
          }), _jsx(_components.td, {
            children: "Search readable documents using the selected retrieval mode."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Tags only"
          }), _jsxs(_components.td, {
            children: ["Return matching chunks up to ", _jsx(_components.strong, {
              children: "Number of Results"
            }), ", without vector ranking or a query-embedding call."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Query and tags"
          }), _jsx(_components.td, {
            children: "Narrow the document set with tags, then retrieve within that set."
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Provide a query, tag filters, or both."
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Tag Filters"
      }), " have a ", _jsx(_components.strong, {
        children: "Tag"
      }), ", ", _jsx(_components.strong, {
        children: "Operator"
      }), ", and ", _jsx(_components.strong, {
        children: "Value"
      }), ". For example, ", _jsx(_components.code, {
        children: "Department equals \"Billing\""
      }), " restricts the search to billing documents. Add filters with the ", _jsx(_components.strong, {
        children: "+"
      }), " button; they combine with AND, so a document must match all of them. Values can be fixed strings or references such as ", _jsx(_components.code, {
        children: "<start.department>"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Tags narrow candidates; they do not reduce the query-embedding charge. See ", _jsx(_components.a, {
        href: "/knowledgebase/tags",
        children: "Tags and filtering"
      }), " for types, operators, and slot limits."]
    }), "\n", _jsx(_components.h2, {
      id: "outputs",
      children: "Outputs"
    }), "\n", _jsxs(_components.p, {
      children: ["The block stores its output under its name. A later block reads ", _jsx(_components.code, {
        children: "results"
      }), " with ", _jsx(_components.code, {
        children: "<knowledge.results>"
      }), ":"]
    }), "\n", _jsx(OutputBundle, {
      blockName: "knowledge",
      blockType: "knowledge",
      blockColor: "#00B0B0",
      duration: "312ms",
      values: [{
        key: 'results',
        type: 'array',
        highlight: true,
        children: [{
          key: '0',
          type: 'object',
          children: [{
            key: 'content',
            type: 'string',
            value: '"Refunds are issued within 14 days…"'
          }, {
            key: 'documentName',
            type: 'string',
            value: '"refund-policy.pdf"'
          }, {
            key: 'similarity',
            type: 'number',
            value: '0.92'
          }, {
            key: 'rankScore',
            type: 'number',
            value: '0.92'
          }, {
            key: 'rank',
            type: 'number',
            value: '1'
          }, {
            key: 'sourceUrl',
            type: 'null',
            expanded: false
          }]
        }]
      }, {
        key: 'query',
        type: 'string',
        value: '"refund policy"'
      }, {
        key: 'totalResults',
        type: 'number',
        value: '1'
      }]
    }), "\n", _jsx(_components.p, {
      children: "This example shows one result from Vector only retrieval without reranking. Each result can include:"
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
              children: "content"
            })
          }), _jsx(_components.td, {
            children: "The chunk text the Agent reads."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "documentName"
            })
          }), _jsx(_components.td, {
            children: "The source document's name, useful for citation."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "sourceUrl"
            })
          }), _jsxs(_components.td, {
            children: ["The original source link when available; ", _jsx(_components.code, {
              children: "null"
            }), " for uploaded files without an external source."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "documentId"
            })
          }), _jsx(_components.td, {
            children: "The source document's ID."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "chunkIndex"
            })
          }), _jsxs(_components.td, {
            children: ["The chunk's position in its document; ", _jsx(_components.code, {
              children: "0"
            }), " is the first chunk."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "metadata"
            })
          }), _jsx(_components.td, {
            children: "Document tags, keyed by their display names."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "similarity"
            })
          }), _jsxs(_components.td, {
            children: ["Cosine similarity to the query; higher values mean a closer match. It remains this value in Hybrid mode and is ", _jsx(_components.code, {
              children: "1"
            }), " for tag-only matches."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "rankScore"
            })
          }), _jsx(_components.td, {
            children: "Retrieval score: cosine similarity for Vector only, fused score for Hybrid, or reranker score when reranking is applied."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "rank"
            })
          }), _jsx(_components.td, {
            children: "One-based position in the returned order. Recency policy can affect this order."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "rerankerScore"
            })
          }), _jsx(_components.td, {
            children: "Relevance score, present when reranking is applied."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["The output also includes ", _jsx(_components.code, {
        children: "query"
      }), " and ", _jsx(_components.code, {
        children: "totalResults"
      }), ", the number of returned chunks. Keep the returned order when passing results to the Agent; sorting by ", _jsx(_components.code, {
        children: "similarity"
      }), " can discard Hybrid, recency, or reranker ordering."]
    }), "\n", _jsxs(_components.p, {
      children: ["See ", _jsx(_components.a, {
        href: "/workflows/data-flow",
        children: "data flow"
      }), " for references between blocks."]
    }), "\n", _jsx(_components.h2, {
      id: "retrieval-mode",
      children: "Retrieval mode"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Retrieval Mode"
      }), " is available in advanced mode:"]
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
              children: "Automatic"
            })
          }), _jsx(_components.td, {
            children: "The default. Use the workspace's retrieval policy."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Hybrid (full-text + vector)"
            })
          }), _jsx(_components.td, {
            children: "Combine keyword and semantic rankings."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Vector only"
            })
          }), _jsx(_components.td, {
            children: "Retrieve by semantic similarity."
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Automatic uses Hybrid with a recency boost where member-scoped knowledge access is enabled, and Vector only without that boost elsewhere. An explicit mode overrides the retrieval choice; recency boosting remains a workspace policy."
    }), "\n", _jsxs(_components.p, {
      children: ["Try Hybrid for error codes, ticket keys such as ", _jsx(_components.code, {
        children: "PROJ-1234"
      }), ", SKUs, or rare names that readers search for verbatim. The keyword pass runs in the database and adds no model API call."]
    }), "\n", _jsx(_components.h2, {
      id: "rerank-results",
      children: "Rerank results"
    }), "\n", _jsxs(_components.p, {
      children: ["Enable ", _jsx(_components.strong, {
        children: "Rerank Results"
      }), " when retrieval finds relevant passages but puts them in an unhelpful order. Select a ", _jsx(_components.strong, {
        children: "Rerank Model"
      }), "; self-hosted deployments also supply a ", _jsx(_components.strong, {
        children: "Cohere API Key"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Reranking sends candidates to a relevance model for a second pass. By default, Sim retrieves up to four times ", _jsx(_components.strong, {
        children: "Number of Results"
      }), ", capped at 100 candidates. In advanced mode, ", _jsx(_components.strong, {
        children: "Documents Sent to Reranker"
      }), " lets you choose the candidate count; Sim uses at least the requested result count and at most 100. These candidates are chunks, rather than whole source files."]
    }), "\n", _jsxs(_components.p, {
      children: ["A reranker model call adds latency. Completed calls using a hosted key are metered as one search unit; with your own key, the provider bills your account. See ", _jsx(_components.a, {
        href: "/platform/costs",
        children: "Costs"
      }), " for the deployment's billing policy."]
    }), "\n", _jsxs(_components.p, {
      children: ["If reranking is unavailable, the search still succeeds: results keep their retrieval order and omit ", _jsx(_components.code, {
        children: "rerankerScore"
      }), ". Tag-only searches and searches with no candidates skip reranking."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/knowledgebase/debugging-retrieval",
          children: "Debugging retrieval"
        }), " — check returned content, processing, filters, and ranking."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/knowledgebase/tags",
          children: "Tags and filtering"
        }), " — define the metadata used by ", _jsx(_components.strong, {
          children: "Tag Filters"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/knowledgebase/chunking-strategies",
          children: "Chunking strategies"
        }), " — change how documents become passages."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/integrations/knowledge",
          children: "Knowledge block reference"
        }), " — document, chunk, tag, and connector operations."]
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
