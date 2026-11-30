import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {BlockPreview, WorkflowPreview, EVALUATOR_GATE_WORKFLOW} from '@/components/workflow-preview';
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
        children: "Evaluator block"
      }), " asks a model for numeric scores against metrics you define. Use the scores to compare drafts or choose a quality-review path."]
    }), "\n", _jsx(BlockPreview, {
      type: "evaluator"
    }), "\n", _jsx(_components.h2, {
      id: "gate-a-draft",
      children: "Gate a draft"
    }), "\n", _jsx(WorkflowPreview, {
      workflow: EVALUATOR_GATE_WORKFLOW
    }), "\n", _jsxs(_components.p, {
      children: ["Define ", _jsx(_components.strong, {
        children: "Accuracy"
      }), " with a 1–5 range, score ", _jsx(_components.code, {
        children: "<draft.content>"
      }), ", then check ", _jsx(_components.code, {
        children: "<evaluator.accuracy> >= 4"
      }), " in a Condition. Connect the passing branch to the next action and the other to review or revision."]
    }), "\n", _jsx(_components.h2, {
      id: "configuration",
      children: "Configuration"
    }), "\n", _jsx(_components.h3, {
      id: "evaluation-metrics",
      children: "Evaluation metrics"
    }), "\n", _jsxs(_components.p, {
      children: ["Each metric has a ", _jsx(_components.strong, {
        children: "name"
      }), ", ", _jsx(_components.strong, {
        children: "description"
      }), ", and numeric ", _jsx(_components.strong, {
        children: "range"
      }), ":"]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Name"
          }), _jsx(_components.th, {
            children: "Range"
          }), _jsx(_components.th, {
            children: "Description"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Accuracy"
          }), _jsx(_components.td, {
            children: "1–5"
          }), _jsx(_components.td, {
            children: "Are the claims supported by the supplied source material?"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Clarity"
          }), _jsx(_components.td, {
            children: "1–5"
          }), _jsx(_components.td, {
            children: "Can a reader understand the answer without rereading it?"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Relevance"
          }), _jsx(_components.td, {
            children: "1–5"
          }), _jsx(_components.td, {
            children: "Does the answer address the original question?"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Complete every metric's name and range. Unnamed metrics are skipped. A missing range can leave a named score without a rubric; it is not a reliable way to disable a metric."
    }), "\n", _jsx(_components.p, {
      children: "The range guides the model, but Sim does not clamp every returned score to it. Validate bounds downstream if they are required for an action. Compare sample scores with human judgments before relying on a quality gate."
    }), "\n", _jsx(_components.h3, {
      id: "content-and-model",
      children: "Content and model"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Content"
      }), " is the text to score, usually ", _jsx(_components.code, {
        children: "<agent.content>"
      }), ". Structured data is formatted as text. Images and audio are not scored directly."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Model"
      }), " defaults to ", _jsx(_components.code, {
        children: "claude-sonnet-5-5"
      }), ". Select a supported model and evaluate its scores on representative content. ", _jsx(_components.strong, {
        children: "Temperature"
      }), " and ", _jsx(_components.strong, {
        children: "System Prompt"
      }), " are available in advanced fields. Sim Cloud supplies credentials for supported hosted models; other models and self-hosted deployments can require your own credentials."]
    }), "\n", _jsx(_components.h3, {
      id: "fallback-models",
      children: "Fallback models"
    }), "\n", _jsxs(_components.p, {
      children: ["Under ", _jsx(_components.strong, {
        children: "Additional fields"
      }), ", add up to five fallbacks. ", _jsx(_components.strong, {
        children: "Retry on fail"
      }), " exhausts the selected model's attempts first; each fallback is then tried once. Attempts use the same content, metrics, and response schema."]
    }), "\n", _jsx(_components.p, {
      children: "Hosted models use workspace BYOK or platform credentials where available. Same-provider fallbacks reuse the selected key; another provider can need a secret selected on its row. Supported tuning fields appear when settings cannot be inherited. Auto cannot be a fallback."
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
              children: "<evaluator.accuracy>"
            })
          }), _jsx(_components.td, {
            children: "Score for Accuracy; each metric exposes its lowercase name, subject to the fallback behavior below"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<evaluator.content>"
            })
          }), _jsx(_components.td, {
            children: "Original evaluated content"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<evaluator.model>"
            })
          }), _jsx(_components.td, {
            children: "Model that answered"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<evaluator.tokens>"
            })
          }), _jsx(_components.td, {
            children: "Model token usage"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<evaluator.cost>"
            })
          }), _jsxs(_components.td, {
            children: ["Estimated cost in USD, as an object with ", _jsx(_components.code, {
              children: "input"
            }), ", ", _jsx(_components.code, {
              children: "output"
            }), ", and ", _jsx(_components.code, {
              children: "total"
            }), "; read ", _jsx(_components.code, {
              children: "<evaluator.cost.total>"
            }), " for the total"]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["The Logs UI and run-resource API use credits. See ", _jsx(_components.a, {
        href: "/platform/costs",
        children: "Costs"
      }), " for units and billing behavior."]
    }), "\n", _jsx(_components.p, {
      children: "The requested JSON Schema has numeric fields and no extra text. Its field types do not enforce the metric ranges. Keep the same metrics and rubric when comparing variations."
    }), "\n", _jsxs(_components.p, {
      children: ["A missing score or unparseable response can produce ", _jsx(_components.code, {
        children: "0"
      }), " without failing the block. Zero alone does not prove that the model assessed the content. Present scores are converted with ", _jsx(_components.code, {
        children: "Number()"
      }), " without a finite-number check, so malformed values can produce ", _jsx(_components.code, {
        children: "NaN"
      }), " before serialization. Validate that scores are finite and within the required bounds before using them to authorize an action, especially when a low score permits it."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/condition",
          children: "Condition"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/agent",
          children: "Agent"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/parallel",
          children: "Parallel"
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
