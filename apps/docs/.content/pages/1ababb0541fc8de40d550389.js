import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import __docsImage0 from "@/public/static/enterprise/data-retention-override.png";
import __docsImage1 from "@/public/static/enterprise/data-retention-pii.png";
import {Callout} from '@/components/ui/callout';
import {Image} from '@/components/ui/image';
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
    children: [_jsx(_components.p, {
      children: "Data retention controls age-based cleanup of logs, deleted resources, Chat data, and previous file versions. The same policy can redact PII in workflow inputs, block outputs, or persisted logs."
    }), "\n", _jsxs(_components.p, {
      children: ["Organization owners and admins set the organization policy and workspace overrides. Billing-enabled deployments require Enterprise to configure these policies. Billing-disabled deployments can configure them; applying cleanup also requires the feature and a scheduler. See ", _jsx(_components.a, {
        href: "#self-hosted-setup",
        children: "self-hosted setup"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "defaults",
      children: "Defaults"
    }), "\n", _jsx(_components.p, {
      children: "Cloud plan defaults apply when no configurable policy takes precedence:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Deployment or plan"
          }), _jsx(_components.th, {
            children: "Execution/job logs"
          }), _jsx(_components.th, {
            children: "Soft-deleted resources"
          }), _jsx(_components.th, {
            children: "Chat task cleanup"
          }), _jsx(_components.th, {
            children: "Previous file versions"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Free Cloud"
          }), _jsx(_components.td, {
            children: "30 days"
          }), _jsx(_components.td, {
            children: "30 days"
          }), _jsx(_components.td, {
            children: "No default age expiry"
          }), _jsx(_components.td, {
            children: "30 days"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Pro or Max Cloud, including Teams"
          }), _jsx(_components.td, {
            children: "No default age expiry"
          }), _jsx(_components.td, {
            children: "90 days"
          }), _jsx(_components.td, {
            children: "No default age expiry"
          }), _jsx(_components.td, {
            children: "180 days"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Enterprise"
          }), _jsx(_components.td, {
            children: "No default age expiry"
          }), _jsx(_components.td, {
            children: "No default age expiry"
          }), _jsx(_components.td, {
            children: "No default age expiry"
          }), _jsx(_components.td, {
            children: "No default age expiry"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Billing-disabled self-hosting"
          }), _jsx(_components.td, {
            children: "No plan-based age expiry"
          }), _jsx(_components.td, {
            children: "No plan-based age expiry"
          }), _jsx(_components.td, {
            children: "No plan-based age expiry"
          }), _jsx(_components.td, {
            children: "No plan-based age expiry"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Enterprise and billing-disabled deployments retain data without an age-based expiry until configured otherwise. This does not prevent manual deletion, storage cleanup, or the file-version count limits below. PII redaction is off until a stored policy enables a stage and selects entities or patterns."
    }), "\n", _jsx(_components.h2, {
      id: "configure-a-policy",
      children: "Configure a policy"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Settings → Organization → Data retention"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Open the ", _jsx(_components.strong, {
          children: "Organization"
        }), " default row, or choose ", _jsx(_components.strong, {
          children: "Add override"
        }), " for selected workspaces."]
      }), "\n", _jsx(_components.li, {
        children: "Choose retention periods and any PII stages, entities, languages, and custom patterns."
      }), "\n", _jsx(_components.li, {
        children: "Save the policy and verify its summary in the policy list."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["The three UI retention fields offer ", _jsx(_components.strong, {
        children: "1 day"
      }), ", ", _jsx(_components.strong, {
        children: "3 days"
      }), ", ", _jsx(_components.strong, {
        children: "7 days"
      }), ", ", _jsx(_components.strong, {
        children: "14 days"
      }), ", ", _jsx(_components.strong, {
        children: "30 days"
      }), ", ", _jsx(_components.strong, {
        children: "60 days"
      }), ", ", _jsx(_components.strong, {
        children: "90 days"
      }), ", ", _jsx(_components.strong, {
        children: "180 days"
      }), ", ", _jsx(_components.strong, {
        children: "1 year"
      }), ", ", _jsx(_components.strong, {
        children: "5 years"
      }), ", or ", _jsx(_components.strong, {
        children: "Forever"
      }), ". One year is 365 days and five years is 1,825 days. The API accepts integer hours from 24 to 43,800, or ", _jsx(_components.code, {
        children: "null"
      }), " for Forever."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "Shortening a retention period makes older data eligible for permanent deletion on the next successful cleanup passes. Once removed, that data cannot be recovered by restoring the old policy."
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Cleanup runs in bounded scheduled passes rather than at the exact expiry time. ", _jsx(_components.strong, {
        children: "Forever"
      }), " disables age-based deletion for that category; it does not remove count caps or undo a manual deletion."]
    }), "\n", _jsx(_components.h3, {
      id: "workspace-overrides",
      children: "Workspace overrides"
    }), "\n", _jsxs(_components.p, {
      children: ["An override can target one or more workspaces, and a workspace can belong to only one override. Each retention field can ", _jsx(_components.strong, {
        children: "Inherit from organization"
      }), " independently or set a period, including Forever. An omitted API field inherits; ", _jsx(_components.code, {
        children: "null"
      }), " explicitly disables age expiry."]
    }), "\n", _jsxs(_components.p, {
      children: ["PII settings use ", _jsx(_components.strong, {
        children: "Inherit"
      }), " or ", _jsx(_components.strong, {
        children: "Override"
      }), " for the whole policy. Override replaces the organization's redaction policy for that workspace; stages are not merged. Removing an override restores organization defaults."]
    }), "\n", _jsx(Image, {
      src: __docsImage0,
      alt: "Workspace override with Log retention set to 30 days, other retention fields inherited, and a PII Inherit or Override choice",
      width: 2000,
      height: 1194
    }), "\n", _jsx(_components.h2, {
      id: "what-each-retention-field-removes",
      children: "What each retention field removes"
    }), "\n", _jsx(_components.h3, {
      id: "log-retention",
      children: "Log retention"
    }), "\n", _jsxs(_components.p, {
      children: ["Cleans workflow execution logs and background job logs for deployed APIs, schedules, and webhooks, based on ", _jsx(_components.code, {
        children: "startedAt"
      }), ". Related execution files are also scheduled for storage cleanup; logical record deletion does not guarantee immediate physical removal of every object."]
    }), "\n", _jsx(_components.p, {
      children: "Logs and referenced files for an active paused execution are protected while that execution still has live paused state. They become eligible after that protection ends and the retention window applies."
    }), "\n", _jsx(_components.h3, {
      id: "soft-deletion-cleanup",
      children: "Soft deletion cleanup"
    }), "\n", _jsx(_components.p, {
      children: "Permanently removes resources that have remained soft-deleted beyond the window:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "Workflows and workflow folders"
      }), "\n", _jsx(_components.li, {
        children: "Knowledge bases and their documents"
      }), "\n", _jsx(_components.li, {
        children: "Tables and files"
      }), "\n", _jsx(_components.li, {
        children: "MCP server configurations"
      }), "\n", _jsx(_components.li, {
        children: "Agent memory"
      }), "\n", _jsx(_components.li, {
        children: "Chat conversations"
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Recover supported resources through Recently Deleted before cleanup removes them. Not every stored resource in this list has a corresponding recovery action in that interface. Permanent cleanup cannot be undone."
    }), "\n", _jsx(_components.h3, {
      id: "task-cleanup",
      children: "Task cleanup"
    }), "\n", _jsx(_components.p, {
      children: "Removes old Chat conversations, run history, checkpoints, async tool calls, and inbox tasks. Chat conversations and runs use their last update time; inbox tasks use creation time. This is separate from execution-log retention and soft-deletion cleanup."
    }), "\n", _jsx(_components.h3, {
      id: "previous-file-versions",
      children: "Previous file versions"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "fileVersionRetentionHours"
      }), " is available through the data-retention API, including workspace overrides; it is not yet a settings-page field. Read or revert versions through the ", _jsx(_components.a, {
        href: "/api-reference/files/listFileVersions",
        children: "Files API"
      }), ", ", _jsx(_components.a, {
        href: "/cli/files",
        children: "CLI"
      }), ", or MCP."]
    }), "\n", _jsx(_components.p, {
      children: "File edits can coalesce into an editing session rather than create a version for every keystroke. Sessions have a ten-minute window and five-minute idle threshold. Age cleanup protects the current version and nine newest previous versions, regardless of age. Superseded versions also have a 500-version ceiling; Free cleanup keeps at most 99 previous versions. Forever prevents age expiry but does not remove that ceiling."
    }), "\n", _jsx(_components.h2, {
      id: "pii-redaction",
      children: "PII redaction"
    }), "\n", _jsxs(_components.p, {
      children: ["A stored policy must enable a redaction stage and select entity types or custom patterns. A reachable ", _jsx(_components.code, {
        children: "PII_URL"
      }), " alone does not enable redaction. Matches are replaced with tokens such as ", _jsx(_components.code, {
        children: "<EMAIL_ADDRESS>"
      }), " using the Presidio service."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Stage"
          }), _jsx(_components.th, {
            children: "Effect"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Logs"
            })
          }), _jsx(_components.td, {
            children: "Masks workflow data as logs are persisted. Execution uses the original data."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Workflow input"
            })
          }), _jsx(_components.td, {
            children: "Masks inputs before execution, so the workflow computes on masked values."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Block outputs"
            })
          }), _jsx(_components.td, {
            children: "Masks outputs before downstream blocks consume them."
          })]
        })]
      })]
    }), "\n", _jsx(Image, {
      src: __docsImage1,
      alt: "PII redaction controls with Block outputs selected and entity types grouped by region",
      width: 2000,
      height: 1194
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "Workflow input and Block outputs redaction alter computation. Test affected workflows with representative values before applying these stages: masking can change outputs and add execution latency."
      })
    }), "\n", _jsx(_components.h3, {
      id: "entity-types-and-languages",
      children: "Entity types and languages"
    }), "\n", _jsx(_components.p, {
      children: "Choose entities separately for each stage:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Group"
          }), _jsx(_components.th, {
            children: "Available entity families"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Common"
          }), _jsx(_components.td, {
            children: "Person name, email, phone, credit card, IP address, location, date/time, URL, IBAN, crypto wallet, nationality/religious/political group, medical license, VIN"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "United States"
          }), _jsx(_components.td, {
            children: "SSN, passport, driver's license, bank account, ITIN"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "United Kingdom"
          }), _jsx(_components.td, {
            children: "NHS number, National Insurance number"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Other regions"
          }), _jsx(_components.td, {
            children: "Spanish NIF/NIE; Italian fiscal code, driver's licence, VAT code, passport, identity card; Polish PESEL; Singaporean NRIC/FIN and UEN; Australian ABN, ACN, TFN, Medicare; Indian PAN, Aadhaar, vehicle registration, voter ID, passport; Finnish personal identity code"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "English, Spanish, Italian, Polish, and Finnish are supported. The selected language filters which recognizers and identifiers are available."
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Block outputs"
      }), " supports regex- and checksum-based recognizers only. It does not offer person name, location, date/time, or nationality/religious/political group detection that depends on name models. SSN, US bank-account, and date/time recognizers can match loosely without a checksum; enable them where false positives are acceptable."]
    }), "\n", _jsx(_components.h3, {
      id: "custom-patterns",
      children: "Custom patterns"
    }), "\n", _jsxs(_components.p, {
      children: ["Add up to 20 patterns per stage. Each has a name, regular expression, and replacement text. For example, replacement ", _jsx(_components.code, {
        children: "EMPLOYEE_ID"
      }), " produces ", _jsx(_components.code, {
        children: "<EMPLOYEE_ID>"
      }), " for each match. Use patterns for identifiers such as employee IDs, internal URLs, or ticket numbers."]
    }), "\n", _jsx(_components.h3, {
      id: "scope-and-failures",
      children: "Scope and failures"
    }), "\n", _jsx(_components.p, {
      children: "Redaction applies to text strings at the configured workflow stages. It does not retroactively sanitize retained history, inspect every binary file, or intercept every arbitrary outbound request. Detection can miss PII or mask unrelated text; review the selected recognizers and patterns against your data."
    }), "\n", _jsxs(_components.p, {
      children: ["If log redaction fails, affected strings are replaced with ", _jsx(_components.code, {
        children: "[REDACTION_FAILED]"
      }), " rather than stored unmasked. Failure at Workflow input or Block outputs stops the run instead of passing unredacted values downstream."]
    }), "\n", _jsxs(_components.p, {
      children: ["Base64-encoded file content, such as a ", _jsx(_components.code, {
        children: "data:"
      }), " URL or a long base64 string, can't be checked for PII as text, because any PII is inside the encoded file. In stored logs it is replaced with ", _jsx(_components.code, {
        children: "[BINARY_CONTENT_REDACTED]"
      }), ". At Workflow input and Block outputs it is masked like any other string. ", _jsx(_components.strong, {
        children: "Run from block"
      }), " and re-running with a previous run's input read that run's log, so they see the marker in place of that content, the same way they see masked PII."]
    }), "\n", _jsx(_components.h2, {
      id: "self-hosted-setup",
      children: "Self-hosted setup"
    }), "\n", _jsx(_components.h3, {
      id: "enable-cleanup-and-schedule-it",
      children: "Enable cleanup and schedule it"
    }), "\n", _jsx(_components.p, {
      children: "On billing-disabled deployments, enable retention through enterprise configuration or explicitly set:"
    }), "\n", _jsx(_Fragment, {
      children: _jsx(_components.pre, {
        className: "shiki shiki-themes sim-light sim-dark",
        style: {
          "--shiki-light": "#1a1a1a",
          "--shiki-dark": "var(--docs-text)",
          "--shiki-light-bg": "#f3f3f3",
          "--shiki-dark-bg": "var(--docs-surface)"
        },
        children: _jsxs(_components.code, {
          children: [_jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "DATA_RETENTION_ENABLED"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "true"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "NEXT_PUBLIC_DATA_RETENTION_ENABLED"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "true"
            })]
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "An explicit feature value takes precedence over the enterprise master configuration. No plan-based default window is introduced: configure the windows you intend to apply."
    }), "\n", _jsxs(_components.p, {
      children: ["Deletion requires all three: an enabled feature, an effective retention period, and a scheduled authenticated request. Set ", _jsx(_components.code, {
        children: "CRON_SECRET"
      }), " on the app and use the same secret on the scheduler."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Category"
          }), _jsx(_components.th, {
            children: "Endpoint"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Execution and job logs"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GET /api/logs/cleanup"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Soft-deleted resources"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GET /api/cron/cleanup-soft-deletes"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Chat data and runs"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GET /api/cron/cleanup-tasks"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Previous file versions"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GET /api/cron/cleanup-file-versions"
            })
          })]
        })]
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["The shipped Helm and Docker Compose schedules omit these four endpoints. Add calls through Helm's ", _jsx(_components.code, {
          children: "cronjobs.jobs"
        }), " or an external scheduler; enabling the feature alone performs no deletion."]
      })
    }), "\n", _jsx(_Fragment, {
      children: _jsx(_components.pre, {
        className: "shiki shiki-themes sim-light sim-dark",
        style: {
          "--shiki-light": "#1a1a1a",
          "--shiki-dark": "var(--docs-text)",
          "--shiki-light-bg": "#f3f3f3",
          "--shiki-dark-bg": "var(--docs-surface)"
        },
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
              children: " --fail-with-body"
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
              children: "$CRON_SECRET"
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
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "  https://sim.example.com/api/logs/cleanup"
            })
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Use the secret already configured on the app. A newly generated token that was not installed there returns ", _jsx(_components.code, {
        children: "401"
      }), ". Schedule each category you use, then check cleanup results. Trigger.dev is optional: without it, the dispatcher runs bounded cleanup chunks inline. A successful request is not a guarantee that all eligible stored bytes disappeared in one pass."]
    }), "\n", _jsx(_components.h3, {
      id: "deploy-the-pii-service",
      children: "Deploy the PII service"
    }), "\n", _jsxs(_components.p, {
      children: ["Deploy ", _jsx(_components.code, {
        children: "apps/pii"
      }), ", which exposes ", _jsx(_components.code, {
        children: "/analyze"
      }), " and ", _jsx(_components.code, {
        children: "/anonymize"
      }), ", and set its reachable URL:"]
    }), "\n", _jsx(_Fragment, {
      children: _jsx(_components.pre, {
        className: "shiki shiki-themes sim-light sim-dark",
        style: {
          "--shiki-light": "#1a1a1a",
          "--shiki-dark": "var(--docs-text)",
          "--shiki-light-bg": "#f3f3f3",
          "--shiki-dark-bg": "var(--docs-surface)"
        },
        children: _jsx(_components.code, {
          children: _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "PII_URL"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "http://pii:5001"
            })]
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["On Helm, ", _jsx(_components.code, {
        children: "pii.enabled"
      }), " deploys and wires the bundled service automatically; a manual ", _jsx(_components.code, {
        children: "PII_URL"
      }), " is ignored while it is enabled. For an external service, set ", _jsx(_components.code, {
        children: "pii.enabled: false"
      }), " and supply ", _jsx(_components.code, {
        children: "PII_URL"
      }), ". The bundled service is ", _jsx(_components.code, {
        children: "<release>-sim-pii"
      }), ", or ", _jsx(_components.code, {
        children: "<release>-pii"
      }), " when the release name already contains ", _jsx(_components.code, {
        children: "sim"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Docker Compose does not ship a PII service. Add one to the project or point to a reachable external service. After verifying service access, save a policy with enabled stages and selected entities or patterns under ", _jsx(_components.strong, {
        children: "Data retention"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/data-drains",
          children: "Data drains"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/files",
          children: "Files"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/logs-debugging/logging",
          children: "Execution logs"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/self-hosted",
          children: "Self-hosted enterprise setup"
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
