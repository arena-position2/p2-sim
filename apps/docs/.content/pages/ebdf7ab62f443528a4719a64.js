import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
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
        children: "Auto"
      }), " is the default chunking strategy. Start with its default settings, inspect the chunks returned by real questions, then change settings when passages combine unrelated topics or lose needed context."]
    }), "\n", _jsx(_components.p, {
      children: "Choose a different strategy when you need specific boundaries:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Need"
          }), _jsx(_components.th, {
            children: "Strategy"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "General prose"
          }), _jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "#text",
              children: "Text"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Custom structure or code markers"
          }), _jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "#recursive",
              children: "Recursive"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Whole sentences where possible"
          }), _jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "#sentence",
              children: "Sentence"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "A fixed sliding window"
          }), _jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "#token",
              children: "Token"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Explicit delimiters"
          }), _jsx(_components.td, {
            children: _jsx(_components.a, {
              href: "#regex",
              children: "Regex"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Structured records"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.a, {
              href: "#one-record-per-chunk",
              children: "Auto with JSONL"
            }), ", with batching and oversized-record limits"]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "settings",
      children: "Settings"
    }), "\n", _jsx(_components.p, {
      children: "Set these values when creating a base:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Setting"
          }), _jsx(_components.th, {
            children: "Unit"
          }), _jsx(_components.th, {
            children: "Default"
          }), _jsx(_components.th, {
            children: "Range"
          }), _jsx(_components.th, {
            children: "Behavior"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Max Chunk Size"
            })
          }), _jsx(_components.td, {
            children: "Estimated tokens"
          }), _jsx(_components.td, {
            children: "1,024"
          }), _jsx(_components.td, {
            children: "100–4,000"
          }), _jsx(_components.td, {
            children: "Size target before overlap; splitters can append overlapping text afterward."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Min Chunk Size"
            })
          }), _jsx(_components.td, {
            children: "Characters"
          }), _jsx(_components.td, {
            children: "100"
          }), _jsx(_components.td, {
            children: "1–2,000"
          }), _jsx(_components.td, {
            children: "Minimum fragment size in strategies that apply it; it is not enforced by every splitter."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Overlap"
            })
          }), _jsx(_components.td, {
            children: "Estimated tokens"
          }), _jsx(_components.td, {
            children: "200"
          }), _jsx(_components.td, {
            children: "0–500"
          }), _jsx(_components.td, {
            children: "Context repeated between adjacent chunks in strategies that support overlap."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Overlap must be smaller than Max Chunk Size. Min Chunk Size must be smaller than Max Chunk Size converted to characters (", _jsx(_components.code, {
        children: "maxSize × 4"
      }), ")."]
    }), "\n", _jsx(_components.p, {
      children: "The prose splitters estimate one token as roughly four characters. Tabular chunking uses a denser estimate of roughly three characters per token. These estimates guide splitting; they are not exact model-tokenizer counts."
    }), "\n", _jsx(_components.p, {
      children: "Text, Recursive, Sentence, and Regex retain small fragments rather than applying the minimum-size filter. Token can filter small windows, with a fallback that retains them when filtering would remove every window. JSON/YAML applies the minimum in some paths; tabular chunking groups rows independently of this setting."
    }), "\n", _jsx(_components.p, {
      children: "Overlap increases stored text and can produce similar hits from neighboring chunks. Text, Recursive, and non-strict Regex append overlap after forming chunks, so the final chunk can exceed the base size target. Token uses overlapping windows, and Sentence tries to repeat whole sentences."
    }), "\n", _jsx(_components.h2, {
      id: "auto",
      children: "Auto"
    }), "\n", _jsx(_components.p, {
      children: "Auto chooses from the parsed document type, MIME type, and tabular content shape:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "JSON, JSONL, and YAML use structural chunking when they parse as objects or arrays."
      }), "\n", _jsx(_components.li, {
        children: "CSV and Excel content is grouped by row with headers preserved. Delimited text can also be detected as tabular content."
      }), "\n", _jsx(_components.li, {
        children: "Other content, including ordinary PDF, Word, text, Markdown, HTML, and PowerPoint documents, uses Text."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.code, {
        children: ".json"
      }), ", ", _jsx(_components.code, {
        children: ".jsonl"
      }), ", ", _jsx(_components.code, {
        children: ".yaml"
      }), ", or ", _jsx(_components.code, {
        children: ".yml"
      }), " when you need structural parsing. A plain ", _jsx(_components.code, {
        children: ".txt"
      }), " upload is not automatically treated as JSON just because it contains valid JSON. ", _jsx(_components.code, {
        children: ".tsv"
      }), " is not an offered knowledge-base upload extension; use an accepted format such as ", _jsx(_components.code, {
        children: ".csv"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "Structural chunking keeps records together when they fit, batches small records, and splits oversized records or rows. Auto is not a guarantee of one record per chunk."
    }), "\n", _jsx(_components.h2, {
      id: "text",
      children: "Text"
    }), "\n", _jsx(_components.p, {
      children: "Text splits general prose using a separator hierarchy:"
    }), "\n", _jsxs(_components.p, {
      children: ["Horizontal rules → Markdown headings → paragraphs (", _jsx(_components.code, {
        children: "\\n\\n"
      }), ") → lines (", _jsx(_components.code, {
        children: "\\n"
      }), ") → sentence punctuation (", _jsx(_components.code, {
        children: ". "
      }), ", ", _jsx(_components.code, {
        children: "! "
      }), ", ", _jsx(_components.code, {
        children: "? "
      }), ") → clause punctuation (", _jsx(_components.code, {
        children: "; "
      }), ", ", _jsx(_components.code, {
        children: ", "
      }), ") → spaces."]
    }), "\n", _jsx(_components.p, {
      children: "It tries larger structural boundaries first and falls back when a piece is too large. Adjacent pieces can be packed together up to the size target before overlap is added."
    }), "\n", _jsx(_components.h2, {
      id: "recursive",
      children: "Recursive"
    }), "\n", _jsxs(_components.p, {
      children: ["Recursive uses the same approach with a separator hierarchy you provide. For example, split code on ", _jsx(_components.code, {
        children: "\\nclass "
      }), ", then ", _jsx(_components.code, {
        children: "\\nfunction "
      }), ", then ", _jsx(_components.code, {
        children: "\\n\\n"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Enter custom separators in the creation form. The v2 API also accepts the built-in ", _jsx(_components.code, {
        children: "plain"
      }), ", ", _jsx(_components.code, {
        children: "markdown"
      }), ", and ", _jsx(_components.code, {
        children: "code"
      }), " recipes through ", _jsx(_components.code, {
        children: "strategyOptions.recipe"
      }), " with ", _jsx(_components.code, {
        children: "strategy: \"recursive\""
      }), ". Use Recursive when your content has markers the Text hierarchy misses."]
    }), "\n", _jsx(_components.h2, {
      id: "sentence",
      children: "Sentence"
    }), "\n", _jsx(_components.p, {
      children: "Sentence splits at sentence boundaries, with abbreviation handling, then packs whole sentences up to the size target. A sentence that exceeds the target is split at word boundaries."
    }), "\n", _jsx(_components.p, {
      children: "Use it when an incomplete sentence would change the meaning, such as Q&A or legal text. Overlap prefers whole sentences; when none fits, it falls back to a text tail."
    }), "\n", _jsx(_components.h2, {
      id: "token",
      children: "Token"
    }), "\n", _jsx(_components.p, {
      children: "Token uses a fixed sliding window aligned to word boundaries. It does not recognize paragraphs or sentences, and its token sizes are estimates rather than exact tokenizer counts."
    }), "\n", _jsx(_components.p, {
      children: "Use it when a regular window is more useful than structural boundaries."
    }), "\n", _jsx(_components.h2, {
      id: "regex",
      children: "Regex"
    }), "\n", _jsxs(_components.p, {
      children: ["Regex splits text at a pattern you supply, then normally packs adjacent segments up to the size target. A pattern such as ", _jsx(_components.code, {
        children: "(?=\\n\\s*\\{\\s*\"id\"\\s*:)"
      }), " can find record boundaries, but small segments can still share a chunk."]
    }), "\n", _jsxs(_components.p, {
      children: ["A consuming delimiter is removed from the split text. Positive lookaround preserves it: ", _jsx(_components.code, {
        children: "(?=X)"
      }), " splits before ", _jsx(_components.code, {
        children: "X"
      }), ", and ", _jsx(_components.code, {
        children: "(?<=X)"
      }), " splits after it."]
    }), "\n", _jsxs(_components.p, {
      children: ["Patterns can be up to ", _jsx(_components.strong, {
        children: "500 characters"
      }), ". Negative lookaround, backreferences, and repeat counts above ", _jsx(_components.strong, {
        children: "1,000"
      }), " are unsupported. Positive lookaround is supported."]
    }), "\n", _jsx(_components.h3, {
      id: "strict-boundaries",
      children: "Strict boundaries"
    }), "\n", _jsxs(_components.p, {
      children: ["Enable ", _jsx(_components.strong, {
        children: "Each match is its own chunk (don't merge)"
      }), " under ", _jsx(_components.strong, {
        children: "Chunk Boundaries"
      }), " to keep each nonempty segment separate:"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "Adjacent segments are not merged."
      }), "\n", _jsx(_components.li, {
        children: "Overlap is disabled."
      }), "\n", _jsx(_components.li, {
        children: "Oversized segments produced by a successful split are divided at word boundaries."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "The checkbox refers to the segments separated by matches, not to returning only the matched delimiter text."
    }), "\n", _jsx(_components.p, {
      children: "For example, given:"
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
              children: "Question: How long do refunds take?"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "Answer: Refunds are issued within 14 days."
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {})
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "Question: Where can I find invoices?"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "Answer: Open Billing in workspace settings."
            })
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Use this pattern to split before the next question while retaining its label:"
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
          children: _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "(?=\\nQuestion:)"
            })
          })
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "With strict boundaries enabled, each question-and-answer segment is separate, provided it fits the size target. Check the generated chunks to confirm the pattern matches your actual source."
    }), "\n", _jsx(_components.h3, {
      id: "if-the-pattern-does-not-split",
      children: "If the pattern does not split"
    }), "\n", _jsx(_components.p, {
      children: "The prose splitters normalize text before splitting:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.code, {
          children: "\\r\\n"
        }), " and lone ", _jsx(_components.code, {
          children: "\\r"
        }), " become ", _jsx(_components.code, {
          children: "\\n"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Three or more newlines become ", _jsx(_components.code, {
          children: "\\n\\n"
        }), "."]
      }), "\n", _jsx(_components.li, {
        children: "Tabs become spaces, and repeated spaces collapse to one."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Adjust patterns that depend on the original whitespace. In non-strict mode, content that already fits the size target returns as one chunk without applying the pattern. If an oversized document produces no splits, non-strict mode falls back to word boundaries; strict mode returns it as a single chunk. Fix the pattern before relying on strict record boundaries."
    }), "\n", _jsx(_components.h2, {
      id: "one-record-per-chunk",
      children: "One record per chunk"
    }), "\n", _jsx(_components.p, {
      children: "For structured input, JSONL makes record boundaries explicit:"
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
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "{"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "\""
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
              children: "\"refunds\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ","
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "question"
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
              children: "\"How long do refunds take?\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ","
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "answer"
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
              children: "\"Within 14 days.\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "}"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "{"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "\""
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
              children: "\"invoices\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ","
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "question"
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
              children: "\"Where can I find invoices?\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ","
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "answer"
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
              children: "\"In Billing settings.\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "}"
            })]
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Auto can batch these small records into one chunk. Lowering Max Chunk Size reduces batching, but records that exceed the target can still be split. Use strict Regex boundaries when each delimited segment must stay separate, subject to its oversized-segment behavior."
    }), "\n", _jsx(_components.p, {
      children: "Structural parsing is useful for nested records and escaped values. It does not guarantee recovery of malformed entries; inspect parsing errors and the resulting chunks."
    }), "\n", _jsx(_components.h2, {
      id: "change-settings-on-an-existing-base",
      children: "Change settings on an existing base"
    }), "\n", _jsx(_components.p, {
      children: "The UI selects the strategy at creation and displays existing chunking settings as read-only. To use a different strategy through the UI, create a base with that strategy and upload the documents again."
    }), "\n", _jsxs(_components.p, {
      children: ["The ", _jsx(_components.a, {
        href: "/api-reference/knowledge-bases/updateKnowledgeBase",
        children: "Update knowledge base API"
      }), " can change the sizes, overlap, strategy, and strategy options. It replaces the configuration object rather than merging it: read the current configuration, change the intended fields, and send back every setting you want to retain. Omitted size fields take their defaults, and an omitted strategy uses Auto. Changed settings apply to later document processing; existing chunks are not automatically rebuilt."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/knowledgebase/debugging-retrieval",
          children: "Debugging retrieval"
        }), " — decide whether the problem comes from chunk boundaries."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/knowledgebase/using-in-workflows",
          children: "Using a knowledge base in a workflow"
        }), " — inspect retrieved content and order."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/knowledgebase",
          children: "Knowledge Base"
        }), " — supported uploads and processing."]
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
