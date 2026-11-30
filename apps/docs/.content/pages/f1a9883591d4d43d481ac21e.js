import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {BlockPreview, WorkflowPreview, GUARDRAILS_JSON_WORKFLOW, GUARDRAILS_HALLUCINATION_WORKFLOW, GUARDRAILS_PII_WORKFLOW} from '@/components/workflow-preview';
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
      children: ["The ", _jsx(_components.strong, {
        children: "Guardrails block"
      }), " checks content and returns a result. Each block runs one validation type; chain blocks for multiple checks. Validation alone does not choose the next path—connect a Condition to act on it."]
    }), "\n", _jsx(BlockPreview, {
      type: "guardrails"
    }), "\n", _jsx(_components.h2, {
      id: "validate-before-parsing",
      children: "Validate before parsing"
    }), "\n", _jsx(WorkflowPreview, {
      workflow: GUARDRAILS_JSON_WORKFLOW
    }), "\n", _jsxs(_components.p, {
      children: ["Select ", _jsx(_components.strong, {
        children: "Valid JSON"
      }), ", check ", _jsx(_components.code, {
        children: "<agent.content>"
      }), ", and branch on ", _jsx(_components.code, {
        children: "<guardrails.passed>"
      }), " before parsing it in Function. This checks JSON syntax, not a schema's required fields or types."]
    }), "\n", _jsx(_components.h2, {
      id: "configuration",
      children: "Configuration"
    }), "\n", _jsxs(_components.p, {
      children: ["Set ", _jsx(_components.strong, {
        children: "Content to Validate"
      }), " to text or an earlier output, then select ", _jsx(_components.strong, {
        children: "Validation Type"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "valid-json",
      children: "Valid JSON"
    }), "\n", _jsxs(_components.p, {
      children: ["Passes when the content parses as JSON. Invalid content returns ", _jsx(_components.code, {
        children: "passed: false"
      }), " and a parse error. Use a Function after this check if you also need schema validation."]
    }), "\n", _jsx(_components.h3, {
      id: "regex-match",
      children: "Regex match"
    }), "\n", _jsxs(_components.p, {
      children: ["Enter ", _jsx(_components.strong, {
        children: "Regex Pattern"
      }), ", for example an email pattern:"]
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
              children: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$"
            })
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Patterns use RE2's linear-time engine. Lookahead, lookbehind, and backreferences are unsupported and fail validation. To require that content does not contain a pattern, match the pattern and invert ", _jsx(_components.code, {
        children: "passed"
      }), " in a Condition."]
    }), "\n", _jsx(_components.h3, {
      id: "hallucination-check",
      children: "Hallucination check"
    }), "\n", _jsxs(_components.p, {
      children: ["Select ", _jsx(_components.strong, {
        children: "Knowledge Base"
      }), " and ", _jsx(_components.strong, {
        children: "Model"
      }), ". There is no default model. The block retrieves relevant chunks and asks the model how well they support the answer."]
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
              children: "Confidence"
            })
          }), _jsx(_components.td, {
            children: "Minimum passing score from 0 to 10; default 3."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Top K"
            })
          }), _jsx(_components.td, {
            children: "Advanced number of retrieved chunks; default 5, maximum 20. More chunks add context, latency, and tokens."
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "The scale runs from 0 (ungrounded) to 10 (fully supported according to the model). It is a model judgment, not proof that every claim is correct. No relevant retrieved context fails the check. Sim Cloud supplies credentials for supported hosted models; other models or deployments can require your own."
    }), "\n", _jsx(_components.h3, {
      id: "pii-detection",
      children: "PII detection"
    }), "\n", _jsxs(_components.p, {
      children: ["Detect personally identifiable information with ", _jsx(_components.a, {
        href: "https://microsoft.github.io/presidio/",
        children: "Microsoft Presidio"
      }), ". Choose the ", _jsx(_components.strong, {
        children: "PII Types to Detect"
      }), ", ", _jsx(_components.strong, {
        children: "Action"
      }), ", and ", _jsx(_components.strong, {
        children: "Language"
      }), "."]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Common"
        }), " includes names, email, phone, credit cards, IP addresses, and other identifiers."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Language"
        }), " defaults to English. English, Spanish, Italian, Polish, and Finnish have configured NLP models; choose the language matching the input. Entity availability can vary by language."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Custom Patterns"
        }), " adds Name, Pattern, and Replacement rows for identifiers not covered by the built-in selection. These PII recognizers use a different engine from Regex Match; do not assume their pattern support is identical."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "With no selected built-in types and no custom patterns, detection uses the analyzer's supported types."
    }), "\n", _jsx(_components.p, {
      children: "The picker groups these regional identifiers. Availability depends on the selected language."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Region"
          }), _jsx(_components.th, {
            children: "Identifiers"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "United States"
          }), _jsx(_components.td, {
            children: "Social Security Number (SSN), driver's license, passport, bank account, Individual Taxpayer Identification Number (ITIN)"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "United Kingdom"
          }), _jsx(_components.td, {
            children: "NHS number, National Insurance Number"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Spain"
          }), _jsx(_components.td, {
            children: "NIF and NIE numbers"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Italy"
          }), _jsx(_components.td, {
            children: "Fiscal code, driver's license, VAT code, passport, identity card"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Poland"
          }), _jsx(_components.td, {
            children: "PESEL number"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Singapore"
          }), _jsx(_components.td, {
            children: "NRIC/FIN, Unique Entity Number (UEN)"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Australia"
          }), _jsx(_components.td, {
            children: "Business Number (ABN), Company Number (ACN), Tax File Number (TFN), Medicare number"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "India"
          }), _jsx(_components.td, {
            children: "Permanent Account Number (PAN), Aadhaar number, vehicle registration, voter ID, passport"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Finland"
          }), _jsx(_components.td, {
            children: "Personal Identity Code"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Action"
          }), _jsx(_components.th, {
            children: "Result when PII is found"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Block Request"
            }), " (default)"]
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "passed: false"
            }), ", detected entities, and an error summary"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Mask PII"
            })
          }), _jsxs(_components.td, {
            children: ["Replaced text in ", _jsx(_components.code, {
              children: "maskedText"
            }), "; ", _jsx(_components.code, {
              children: "passed: true"
            }), " when masking succeeds"]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["With no PII found, Mask returns the original text. Read ", _jsx(_components.code, {
        children: "detectedEntities"
      }), " to distinguish no detection from successful masking."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Use ", _jsx(_components.code, {
          children: "<guardrails.maskedText>"
        }), " downstream in Mask mode. The original content is still available as ", _jsx(_components.code, {
          children: "<guardrails.input>"
        }), "; masking does not replace it everywhere in the run."]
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
              children: "<guardrails.passed>"
            })
          }), _jsx(_components.td, {
            children: "Validation outcome; for Mask, whether masking succeeded"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<guardrails.validationType>"
            })
          }), _jsx(_components.td, {
            children: "Check that ran"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<guardrails.input>"
            })
          }), _jsx(_components.td, {
            children: "Original checked content"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<guardrails.error>"
            })
          }), _jsx(_components.td, {
            children: "Failure message, when present"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "<guardrails.score>"
            }), " / ", _jsx(_components.code, {
              children: "<guardrails.reasoning>"
            })]
          }), _jsx(_components.td, {
            children: "Grounding score and explanation for Hallucination Check"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<guardrails.detectedEntities>"
            })
          }), _jsx(_components.td, {
            children: "PII entities with type, location, detected text, and confidence"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<guardrails.maskedText>"
            })
          }), _jsx(_components.td, {
            children: "Masked text in Mask mode"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "check-grounding",
      children: "Check grounding"
    }), "\n", _jsx(WorkflowPreview, {
      workflow: GUARDRAILS_HALLUCINATION_WORKFLOW
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.code, {
        children: "passed"
      }), " for the configured threshold, or ", _jsx(_components.code, {
        children: "score"
      }), " for an explicit downstream comparison. Hallucination checks run synchronously; choose the model and chunk count according to the latency your workflow allows."]
    }), "\n", _jsx(_components.h2, {
      id: "block-pii-in-input",
      children: "Block PII in input"
    }), "\n", _jsx(WorkflowPreview, {
      workflow: GUARDRAILS_PII_WORKFLOW
    }), "\n", _jsxs(_components.p, {
      children: ["Branch on ", _jsx(_components.code, {
        children: "passed"
      }), " to process clean input or reject detected PII. Selecting only the types relevant to your task keeps the check focused."]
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
          href: "/workflows/blocks/function",
          children: "Function"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/credentials",
          children: "Credentials and execution-log protection"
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
