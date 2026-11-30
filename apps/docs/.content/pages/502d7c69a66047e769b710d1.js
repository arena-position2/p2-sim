import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {BlockPreview, WorkflowPreview, API_FETCH_WORKFLOW} from '@/components/workflow-preview';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    h3: "h3",
    li: "li",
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
        children: "API block"
      }), " calls an HTTP endpoint. Use it to fetch data, create a record, or invoke an external service."]
    }), "\n", _jsx(BlockPreview, {
      type: "api"
    }), "\n", _jsx(_components.h2, {
      id: "fetch-and-summarize-data",
      children: "Fetch and summarize data"
    }), "\n", _jsx(WorkflowPreview, {
      workflow: API_FETCH_WORKFLOW
    }), "\n", _jsxs(_components.p, {
      children: ["Set ", _jsx(_components.strong, {
        children: "URL"
      }), " to ", _jsx(_components.code, {
        children: "https://api.example.com/users/<start.input>"
      }), " and ", _jsx(_components.strong, {
        children: "Method"
      }), " to ", _jsx(_components.strong, {
        children: "GET"
      }), ". The next Agent reads ", _jsx(_components.code, {
        children: "<api.data>"
      }), ". Replace the example endpoint and supply its required authentication."]
    }), "\n", _jsx(_components.h2, {
      id: "configuration",
      children: "Configuration"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Field"
          }), _jsx(_components.th, {
            children: "Behavior"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "URL"
            })
          }), _jsxs(_components.td, {
            children: ["Static URL or a URL containing ", _jsx(_components.a, {
              href: "/workflows/connections",
              children: "references"
            }), ", such as ", _jsx(_components.code, {
              children: "https://api.example.com/users/<start.userId>"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Method"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "GET"
            }), " (default), ", _jsx(_components.strong, {
              children: "POST"
            }), ", ", _jsx(_components.strong, {
              children: "PUT"
            }), ", ", _jsx(_components.strong, {
              children: "DELETE"
            }), ", or ", _jsx(_components.strong, {
              children: "PATCH"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Query Params"
            })
          }), _jsx(_components.td, {
            children: "Key-value pairs appended as URL query parameters."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Headers"
            })
          }), _jsxs(_components.td, {
            children: ["Request headers, such as ", _jsx(_components.code, {
              children: "Authorization: Bearer {{API_KEY}}"
            }), ". Your values override automatic User-Agent, Accept, Cache-Control, and other defaults."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Body"
            })
          }), _jsx(_components.td, {
            children: "Request payload. JSON is the default for POST, PUT, and PATCH; other supported Content-Type values can change body encoding."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Keep keys and proxy credentials in ", _jsx(_components.a, {
        href: "/platform/credentials",
        children: "secrets"
      }), ", referenced with ", _jsx(_components.code, {
        children: "{{NAME}}"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "advanced-settings",
      children: "Advanced settings"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Field"
          }), _jsx(_components.th, {
            children: "Default and limit"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Timeout (ms)"
            })
          }), _jsx(_components.td, {
            children: "300,000 ms (5 minutes); maximum 600,000 ms (10 minutes)."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Retries"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "0"
            }), ". When enabled, retry timeouts, connection resets, ", _jsx(_components.code, {
              children: "429"
            }), ", and ", _jsx(_components.code, {
              children: "5xx"
            }), " responses; not a host that does not resolve or refuses the connection, and not ordinary ", _jsx(_components.code, {
              children: "400"
            }), " or ", _jsx(_components.code, {
              children: "404"
            }), " errors."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Retry delay (ms)"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "500"
            }), "; exponential backoff starts here."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Max retry delay (ms)"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "30,000"
            }), "; caps the backoff delay."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Retry non-idempotent methods"
            })
          }), _jsx(_components.td, {
            children: "Off. Enable POST/PATCH retries only when repeated requests are safe."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Send credentials on cross-origin redirects"
            })
          }), _jsx(_components.td, {
            children: "On by default for compatibility. Disable it when a redirect to a different scheme, host, or port should not receive the same credential-bearing headers."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Proxy URL"
            })
          }), _jsxs(_components.td, {
            children: ["Optional publicly reachable ", _jsx(_components.code, {
              children: "http://"
            }), " proxy, such as ", _jsx(_components.code, {
              children: "{{PROXY_URL}}"
            }), ". An HTTPS target still uses a secure tunnel through the HTTP proxy."]
          })]
        })]
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "Retries can repeat an external write. Use idempotency support from the destination API before enabling retries for POST or PATCH."
      })
    }), "\n", _jsx(_components.h2, {
      id: "outputs",
      children: "Outputs"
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
              children: "<api.data>"
            })
          }), _jsx(_components.td, {
            children: "Response body: parsed JSON, or text for other content types"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<api.status>"
            })
          }), _jsx(_components.td, {
            children: "HTTP status code on a successful response"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<api.headers>"
            })
          }), _jsx(_components.td, {
            children: "Response headers"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Use narrow references such as ", _jsx(_components.code, {
        children: "<api.data.id>"
      }), " when a later step needs only one field. The HTTP response itself is limited to 10 MiB; selecting a narrow field does not bypass that fetch-time limit."]
    }), "\n", _jsx(_components.h2, {
      id: "handle-failures",
      children: "Handle failures"
    }), "\n", _jsx(_components.p, {
      children: "Non-2xx responses, network failures, and timeouts fail the API block. Connect its error port to handle them. Without an error path, an unhandled failure stops the run."
    }), "\n", _jsxs(_components.p, {
      children: ["A normal downstream Condition on ", _jsx(_components.code, {
        children: "<api.status>"
      }), " can distinguish successful responses, such as ", _jsx(_components.code, {
        children: "200"
      }), " and ", _jsx(_components.code, {
        children: "201"
      }), "; it does not receive a failed ", _jsx(_components.code, {
        children: "404"
      }), " response on the normal path."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/connections",
          children: "Connections and error paths"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/webhook",
          children: "Webhook"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/condition",
          children: "Condition"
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
