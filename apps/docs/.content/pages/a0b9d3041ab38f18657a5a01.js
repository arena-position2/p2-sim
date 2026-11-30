import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {BlockPreview} from '@/components/workflow-preview';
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
      children: ["The ", _jsx(_components.strong, {
        children: "RSS trigger"
      }), " polls an RSS or Atom feed and starts a run for each selected unseen item. It needs a feed URL, with no connected account."]
    }), "\n", _jsx(BlockPreview, {
      type: "rss"
    }), "\n", _jsx(_components.h2, {
      id: "configuration",
      children: "Configuration"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Add an RSS trigger and enter ", _jsx(_components.strong, {
          children: "Feed URL"
        }), "."]
      }), "\n", _jsx(_components.li, {
        children: "Connect the blocks that should process each item."
      }), "\n", _jsx(_components.li, {
        children: "Deploy the workflow to register the trigger."
      }), "\n", _jsxs(_components.li, {
        children: ["Confirm new item runs in ", _jsx(_components.a, {
          href: "/logs-debugging",
          children: "Logs"
        }), "."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Polling normally occurs once a minute. Self-hosted deployments need the RSS polling job configured; see ", _jsx(_components.a, {
        href: "/platform/self-hosting/background-jobs",
        children: "background jobs"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "outputs",
      children: "Outputs"
    }), "\n", _jsx(_components.p, {
      children: "These examples use a trigger named RSS. Use your block's normalized name if different."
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
              children: "<rss.title>"
            })
          }), _jsx(_components.td, {
            children: "Item title"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<rss.link>"
            })
          }), _jsx(_components.td, {
            children: "Item link"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<rss.pubDate>"
            })
          }), _jsx(_components.td, {
            children: "Publication date"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<rss.item>"
            })
          }), _jsx(_components.td, {
            children: "Parsed item with its available fields"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<rss.feed>"
            })
          }), _jsxs(_components.td, {
            children: ["Feed ", _jsx(_components.code, {
              children: "title"
            }), ", ", _jsx(_components.code, {
              children: "link"
            }), ", and ", _jsx(_components.code, {
              children: "description"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<rss.timestamp>"
            })
          }), _jsx(_components.td, {
            children: "Processing timestamp"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Read fields such as ", _jsx(_components.code, {
        children: "<rss.item.author>"
      }), " or ", _jsx(_components.code, {
        children: "<rss.feed.description>"
      }), ". Item fields can include ", _jsx(_components.code, {
        children: "guid"
      }), ", ", _jsx(_components.code, {
        children: "summary"
      }), ", ", _jsx(_components.code, {
        children: "content"
      }), ", ", _jsx(_components.code, {
        children: "contentSnippet"
      }), ", ", _jsx(_components.code, {
        children: "author"
      }), ", ", _jsx(_components.code, {
        children: "categories"
      }), ", ", _jsx(_components.code, {
        children: "enclosure"
      }), ", and ", _jsx(_components.code, {
        children: "isoDate"
      }), ", depending on the feed. Feed metadata is a limited projection, not every field in the original feed."]
    }), "\n", _jsx(_components.h2, {
      id: "polling-and-deduplication",
      children: "Polling and deduplication"
    }), "\n", _jsx(_components.p, {
      children: "Sim remembers up to 500 recent item identifiers. It uses the item's GUID, link, or title/publication-date combination when available, and an idempotency layer prevents repeated runs for the same identified item."
    }), "\n", _jsx(_components.p, {
      children: "Dated items at or before the subscription's creation time are excluded. Items without a usable date cannot be filtered by that historical boundary and may run even if they were already present in the feed. The last poll time is not the exclusion boundary, so a cached feed can reveal an unseen item later."
    }), "\n", _jsx(_components.p, {
      children: "Each poll selects at most 25 unseen items, newest first. Remaining unseen items stay eligible on later polls while they remain in the feed. Items left unattempted after an execution-admission refusal are also eligible later. This does not guarantee replay of an item that disappears from the feed before processing."
    }), "\n", _jsx(_components.h2, {
      id: "fetch-failures",
      children: "Fetch failures"
    }), "\n", _jsxs(_components.p, {
      children: ["An unreachable feed or unsuccessful fetch counts as a failed poll and introduces backoff. The retry delay grows up to an hour, or longer when the source's ", _jsx(_components.code, {
        children: "Retry-After"
      }), " asks for it; skipped backoff polls do not count as failures."]
    }), "\n", _jsx(_components.p, {
      children: "After 100 consecutive failed polls, the trigger disables itself. A successful poll resets the failure counter. Check the feed URL, reachability, and trigger status before reactivating it. Feed responses are bounded to 10 MiB."
    }), "\n", _jsx(_components.h2, {
      id: "use-cases",
      children: "Use a feed item"
    }), "\n", _jsxs(_components.p, {
      children: ["For release tracking, pass ", _jsx(_components.code, {
        children: "<rss.title>"
      }), " and ", _jsx(_components.code, {
        children: "<rss.link>"
      }), " to an Agent for a summary, then send that summary through an integration block. The trigger starts a separate run for each selected release item."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/deployment",
          children: "Deployment"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/connections",
          children: "Connection syntax"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/logs-debugging",
          children: "Logs"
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
