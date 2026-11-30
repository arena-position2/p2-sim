import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {BlockPreview} from '@/components/workflow-preview';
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
      children: ["The ", _jsx(_components.strong, {
        children: "Webhook trigger"
      }), " starts a run from an accepted request to its generated URL. Use it when an external service or application has no suitable ", _jsx(_components.a, {
        href: "/integrations",
        children: "integration trigger"
      }), ". This is inbound; the ", _jsx(_components.a, {
        href: "/workflows/blocks/webhook",
        children: "Webhook block"
      }), " sends outbound requests."]
    }), "\n", _jsx(BlockPreview, {
      type: "webhook_trigger"
    }), "\n", _jsx(_components.h2, {
      id: "how-it-works",
      children: "How it works"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsx(_components.li, {
        children: "Add the Webhook trigger and connect the blocks that should receive its payload."
      }), "\n", _jsx(_components.li, {
        children: "Configure authentication and optional input fields."
      }), "\n", _jsxs(_components.li, {
        children: ["Deploy the workflow, then copy ", _jsx(_components.strong, {
          children: "Webhook URL"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Send a request and verify its run in ", _jsx(_components.a, {
          href: "/logs-debugging",
          children: "Logs"
        }), "."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Normal deliveries require the deployed trigger. The URL does not execute an undeployed workflow; provider or explicitly enabled setup-verification responses are separate from execution."
    }), "\n", _jsx(_components.h2, {
      id: "configuration",
      children: "Configuration"
    }), "\n", _jsx(_components.h3, {
      id: "input-format",
      children: "Input format"
    }), "\n", _jsxs(_components.p, {
      children: ["Optionally define expected body fields in ", _jsx(_components.strong, {
        children: "Input Format"
      }), " to document their shape. Use ", _jsx(_components.code, {
        children: "file[]"
      }), " for supported file inputs. Generic payload fields are passed through by name; the definition does not replace the need for downstream validation."]
    }), "\n", _jsx(_components.h3, {
      id: "authentication",
      children: "Authentication"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Require Authentication"
      }), " defaults on for new triggers, with a generated ", _jsx(_components.strong, {
        children: "Authentication Token"
      }), ". Leave ", _jsx(_components.strong, {
        children: "Secret Header Name (Optional)"
      }), " blank to require:"]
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
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "Authorization"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: ":"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " Bearer YOUR_WEBHOOK_TOKEN"
            })]
          })
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "If you set a custom secret header, send the token in that header instead. Only the configured authentication method is accepted; setting a custom header does not also permit Bearer authentication."
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "Keep authentication enabled for workflows that access private data or perform actions. A plain browser link cannot supply the required token header. Validate payload fields before using them to select resources or perform side effects."
      })
    }), "\n", _jsx(_components.h3, {
      id: "http-methods-and-request-headers",
      children: "HTTP methods and request headers"
    }), "\n", _jsxs(_components.p, {
      children: ["POST starts runs by default. Enable ", _jsx(_components.strong, {
        children: "Accept Other HTTP Methods"
      }), " to accept GET, PUT, PATCH, and DELETE as deliveries too. Unsupported methods return ", _jsx(_components.code, {
        children: "405"
      }), "; provider-specific GET verification challenges are separate."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Expose Request Headers"
      }), " defaults off. When enabled, it adds a filtered ", _jsx(_components.code, {
        children: "headers"
      }), " object. Authorization, cookies, known credential headers, the configured secret header, and matching token values are withheld."]
    }), "\n", _jsx(_components.h3, {
      id: "deduplication",
      children: "Deduplication"
    }), "\n", _jsxs(_components.p, {
      children: ["Send a stable ", _jsx(_components.code, {
        children: "Idempotency-Key"
      }), " for each event, or set ", _jsx(_components.strong, {
        children: "Deduplication Field (Optional)"
      }), " to a scalar payload path such as ", _jsx(_components.code, {
        children: "event.id"
      }), ". Reuse that value for retries of the same event. Duplicate delivery identifiers are skipped within the deduplication window, currently seven days."]
    }), "\n", _jsx(_components.p, {
      children: "Without an identifier, repeated identical payloads can start separate runs. A field containing an object is not a scalar delivery identifier."
    }), "\n", _jsx(_components.h3, {
      id: "response",
      children: "Acknowledgement"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Acknowledgement → Default"
      }), " returns a receipt after the run is queued. ", _jsx(_components.strong, {
        children: "Custom"
      }), " lets you set ", _jsx(_components.strong, {
        children: "Response Status Code"
      }), " and ", _jsx(_components.strong, {
        children: "Response Body"
      }), "; a JSON body returns JSON, while other text returns plain text."]
    }), "\n", _jsxs(_components.p, {
      children: ["This acknowledges delivery, not workflow completion. A downstream Response block does not change the acknowledgement. Use ", _jsx(_components.a, {
        href: "/workflows/deployment/api",
        children: "workflow API execution"
      }), " when a caller needs the completed workflow result."]
    }), "\n", _jsxs(_components.p, {
      children: ["Enable ", _jsx(_components.strong, {
        children: "Verify Test Events"
      }), " only when the sender needs a setup-time validation response. It does not make an undeployed workflow runnable."]
    }), "\n", _jsx(_components.h2, {
      id: "outputs",
      children: "Outputs"
    }), "\n", _jsx(_components.p, {
      children: "These examples use a trigger named Webhook:"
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
              children: "<webhook.userId>"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "userId"
            }), " from the body, when present"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<webhook.data>"
            })
          }), _jsxs(_components.td, {
            children: ["The body's ", _jsx(_components.code, {
              children: "data"
            }), " field, when present"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<webhook.query.id>"
            })
          }), _jsx(_components.td, {
            children: "URL query parameter, when supplied"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<webhook.method>"
            })
          }), _jsx(_components.td, {
            children: "HTTP method, when accepting other methods is enabled"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<webhook.headers.x-event-name>"
            })
          }), _jsx(_components.td, {
            children: "Filtered request header, when header exposure is enabled"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Body fields take precedence when they already contain ", _jsx(_components.code, {
        children: "query"
      }), ", ", _jsx(_components.code, {
        children: "method"
      }), ", or ", _jsx(_components.code, {
        children: "headers"
      }), ". Metadata is merged only into object bodies. The generic trigger does not manufacture ", _jsx(_components.code, {
        children: "event"
      }), ", ", _jsx(_components.code, {
        children: "id"
      }), ", or ", _jsx(_components.code, {
        children: "data"
      }), " if the sender omitted them."]
    }), "\n", _jsx(_components.h2, {
      id: "test-it",
      children: "Test it"
    }), "\n", _jsx(_components.p, {
      children: "This example uses the default Bearer authentication and a stable event identifier:"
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
              children: " -X"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " POST"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " 'YOUR_WEBHOOK_URL'"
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
              children: "  -H"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \"Authorization: Bearer "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$WEBHOOK_TOKEN"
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
              children: " 'Idempotency-Key: webhook-test-4821'"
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
              children: " '{\"event\":\"test\",\"userId\":\"123\"}'"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Confirm ", _jsx(_components.code, {
        children: "<webhook.userId>"
      }), " in the run output. Send the request again with the same identifier to check deduplication, and omit the token to check authentication rejection. Use a new identifier for a new test event."]
    }), "\n", _jsx(_components.h2, {
      id: "behavior",
      children: "Behavior"
    }), "\n", _jsx(_components.p, {
      children: "Accepted deliveries are rate-limited and can be deduplicated or refused before execution. Receipt does not guarantee the downstream run succeeds; inspect its log."
    }), "\n", _jsx(_components.p, {
      children: "Push webhooks do not auto-disable after failed runs. Polling triggers such as RSS have separate failure counters and disabling behavior."
    }), "\n", _jsx(_components.h2, {
      id: "service-triggers",
      children: "Service triggers"
    }), "\n", _jsxs(_components.p, {
      children: ["For a service-specific trigger, enable ", _jsx(_components.strong, {
        children: "Use as Trigger"
      }), " on a supported integration block and follow that integration's setup. Provider registration, verification, event filtering, and authentication vary by service. See ", _jsx(_components.a, {
        href: "/integrations",
        children: "integrations"
      }), " for the supported trigger configuration."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/deployment/api",
          children: "API deployment"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/webhook",
          children: "Outbound Webhook block"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/triggers/start",
          children: "Start"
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
