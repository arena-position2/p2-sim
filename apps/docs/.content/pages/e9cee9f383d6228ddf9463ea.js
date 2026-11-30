import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    h3: "h3",
    h4: "h4",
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
      children: ["Data drains periodically export one source of retained Sim data to a destination you control. Organization owners and admins manage configuration and run history because those records expose destination identifiers and URLs. Billing-enabled deployments require Enterprise; billing-disabled deployments use the feature and scheduler configuration under ", _jsx(_components.a, {
        href: "#self-hosted-setup",
        children: "Self-hosted setup"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["A new drain starts with all retained history. Delivery is at least once: retries, partial acceptance, or a crash after delivery can duplicate rows. Deduplicate downstream by each source row's ", _jsx(_components.code, {
        children: "id"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "create-and-verify-a-drain",
      children: "Create and verify a drain"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsx(_components.li, {
        children: "Prepare the destination and credentials. Sim does not create buckets, containers, datasets, or tables."
      }), "\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Settings → Organization → Data drains"
        }), " and click ", _jsx(_components.strong, {
          children: "Create drain"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["On ", _jsx(_components.strong, {
          children: "New drain"
        }), ", enter a name unique within the organization, choose one source, a destination, and ", _jsx(_components.strong, {
          children: "Every hour"
        }), " or ", _jsx(_components.strong, {
          children: "Every day"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Fill the destination fields below and click ", _jsx(_components.strong, {
          children: "Create"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Open the drain's detail page. Use ", _jsx(_components.strong, {
          children: "Test connection"
        }), ", then ", _jsx(_components.strong, {
          children: "Run now"
        }), " and check ", _jsx(_components.strong, {
          children: "Recent runs"
        }), " and the destination's received rows."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["The detail page shows the last ten runs with status, trigger, time, row count, bytes, and failure details. Destination locators are also available through API run reads. ", _jsx(_components.strong, {
        children: "Run now"
      }), " requires an enabled drain; an overlapping run can be refused. The ", _jsx(_components.strong, {
        children: "Enabled"
      }), " switch pauses future runs without deleting configuration or the cursor."]
    }), "\n", _jsx(_components.h2, {
      id: "sources-and-row-format",
      children: "Sources and row format"
    }), "\n", _jsxs(_components.p, {
      children: ["Create separate drains for different sources. Source rows are JSON-safe NDJSON: one JSON object per line, with an ", _jsx(_components.code, {
        children: "id"
      }), " for deduplication. Destinations such as Sentinel convert these rows to their required ingestion format."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "UI source"
          }), _jsx(_components.th, {
            children: "Wire value"
          }), _jsx(_components.th, {
            children: "Records"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Workflow logs"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "workflow_logs"
            })
          }), _jsx(_components.td, {
            children: "Terminal workflow executions."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Job logs"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "job_logs"
            })
          }), _jsx(_components.td, {
            children: "Terminal background jobs for deployed APIs, schedules, and webhooks."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Audit logs"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "audit_logs"
            })
          }), _jsx(_components.td, {
            children: "Organization and workspace audit events, including departed actors."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Chats"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "copilot_chats"
            })
          }), _jsx(_components.td, {
            children: "Chat snapshots, including organization-owned chats outside a workspace."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Chat runs"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "copilot_runs"
            })
          }), _jsx(_components.td, {
            children: "Terminal Chat runs with correlation context; controller tokens and billing recovery receipts are excluded."
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Workflow, job, and Chat-run cursors use terminal timestamps; audit and Chat cursors use creation time. Reads use the primary database and leave a five-minute stability window. This reduces late-commit gaps but does not guarantee change-data capture."
    }), "\n", _jsxs(_components.p, {
      children: ["Chats are point-in-time snapshots. Later changes to messages, title, or ", _jsx(_components.code, {
        children: "lastSeenAt"
      }), " are not emitted again. An append-only archive therefore does not track every subsequent change to a conversation."]
    }), "\n", _jsxs(_components.p, {
      children: ["The export uses each source's row schema. Inspect representative rows before defining warehouse columns; BigQuery receives top-level fields directly. Drains do not apply a new blanket PII scrub. Workflow log masking depends on the stored ", _jsx(_components.a, {
        href: "/platform/enterprise/data-retention",
        children: "data-retention redaction policy"
      }), " used when the data was persisted; configuring ", _jsx(_components.code, {
        children: "PII_URL"
      }), " alone does not sanitize exported history."]
    }), "\n", _jsx(_components.h2, {
      id: "destination-reference",
      children: "Destination reference"
    }), "\n", _jsx(_components.h3, {
      id: "amazon-s3-and-compatible-stores",
      children: "Amazon S3 and compatible stores"
    }), "\n", _jsx(_components.p, {
      children: "Writes one NDJSON object per chunk."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Field"
          }), _jsx(_components.th, {
            children: "Requirement"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Bucket"
            })
          }), _jsx(_components.td, {
            children: "Existing bucket."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Region"
            })
          }), _jsxs(_components.td, {
            children: ["AWS region, such as ", _jsx(_components.code, {
              children: "us-east-1"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Prefix"
            })
          }), _jsx(_components.td, {
            children: "Optional object prefix; trailing slash is optional."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Access key ID / Secret access key"
            })
          }), _jsxs(_components.td, {
            children: ["Credentials with ", _jsx(_components.code, {
              children: "s3:PutObject"
            }), ". ", _jsx(_components.code, {
              children: "s3:DeleteObject"
            }), " allows cleanup of the zero-byte connection-test probe; without it, the probe can remain."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Endpoint"
            })
          }), _jsxs(_components.td, {
            children: ["Optional HTTPS endpoint for a compatible store; leave blank for AWS. Sim Cloud requires public addresses. Self-hosted Sim can use private MinIO/Ceph or loopback endpoints permitted by its ", _jsx(_components.a, {
              href: "/platform/self-hosting/security#the-ssrf-boundary",
              children: "outbound-network policy"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Force path-style"
            })
          }), _jsx(_components.td, {
            children: "Enable if the provider requires it. Leave off for standard AWS virtual-hosted addressing."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Objects use ", _jsx(_components.code, {
        children: "AES256"
      }), " server-side encryption and this layout:"]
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
              children: "{prefix}/{source}/{drainId}/{yyyy}/{mm}/{dd}/{runId}-{seq}.ndjson"
            })
          })
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "The final SDK hostname is validated and its resolved address pinned. Signed request paths are preserved without redirects. An outbound gateway that cannot preserve signed targets fails closed."
    }), "\n", _jsx(_components.h3, {
      id: "google-cloud-storage",
      children: "Google Cloud Storage"
    }), "\n", _jsxs(_components.p, {
      children: ["Supply an existing ", _jsx(_components.strong, {
        children: "Bucket"
      }), ", optional ", _jsx(_components.strong, {
        children: "Prefix"
      }), ", and the full ", _jsx(_components.strong, {
        children: "Service account JSON key"
      }), ". The service account needs ", _jsx(_components.code, {
        children: "storage.objects.create"
      }), "; ", _jsx(_components.code, {
        children: "storage.objects.delete"
      }), " lets the connection test remove its probe. Sim uses OAuth2 service-account JWT authentication and the GCS JSON API."]
    }), "\n", _jsxs(_components.p, {
      children: ["Object names use the S3 layout above. ", _jsx(_components.code, {
        children: "sim-*"
      }), " object metadata uses ", _jsx(_components.code, {
        children: "x-goog-meta-*"
      }), " headers."]
    }), "\n", _jsx(_components.h3, {
      id: "azure-blob-storage",
      children: "Azure Blob Storage"
    }), "\n", _jsxs(_components.p, {
      children: ["Supply ", _jsx(_components.strong, {
        children: "Account name"
      }), " (3–24 lowercase characters), an existing ", _jsx(_components.strong, {
        children: "Container"
      }), ", optional ", _jsx(_components.strong, {
        children: "Prefix"
      }), ", and an ", _jsx(_components.strong, {
        children: "Account key"
      }), " with write access. Each chunk becomes an NDJSON block blob using the same object layout. Metadata keys are lowercased for Azure."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Endpoint suffix"
      }), " supports ", _jsx(_components.code, {
        children: "blob.core.usgovcloudapi.net"
      }), " for US Gov and ", _jsx(_components.code, {
        children: "blob.core.chinacloudapi.cn"
      }), " for China. Sim also accepts the legacy Germany suffix ", _jsx(_components.code, {
        children: "blob.core.cloudapi.de"
      }), "; verify that the particular account still uses that endpoint before selecting it."]
    }), "\n", _jsx(_components.h3, {
      id: "microsoft-sentinel",
      children: "Microsoft Sentinel"
    }), "\n", _jsxs(_components.p, {
      children: ["Sends JSON arrays through the Azure Monitor Logs Ingestion API into a custom Log Analytics table in your Sentinel workspace. All five drain sources use the same envelope. This destination supports ", _jsx(_components.strong, {
        children: "Azure public cloud with Microsoft Entra client-secret authentication"
      }), "; it does not use the legacy workspace shared-key Data Collector API."]
    }), "\n", _jsx(_components.h4, {
      id: "prepare-azure",
      children: "Prepare Azure"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Create a custom table, for example ", _jsx(_components.code, {
          children: "SimLogs_CL"
        }), ", in the Log Analytics workspace used by Microsoft Sentinel. Use the ", _jsx(_components.strong, {
          children: "Analytics"
        }), " table plan for Sentinel analytics rules."]
      }), "\n", _jsxs(_components.li, {
        children: ["Create a data collection rule (DCR) with an input stream such as ", _jsx(_components.code, {
          children: "Custom-SimLogs"
        }), ". Declare the columns below in both the input stream and the destination table. Route the stream to that workspace/table, with ", _jsx(_components.code, {
          children: "transformKql: \"source\""
        }), " and ", _jsx(_components.code, {
          children: "outputStream: \"Custom-SimLogs_CL\""
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Copy the DCR's ", _jsx(_components.strong, {
          children: "immutable ID"
        }), " (", _jsx(_components.code, {
          children: "dcr-…"
        }), ") and ", _jsx(_components.strong, {
          children: "logs ingestion endpoint"
        }), ". A DCR with direct ingestion can provide its own endpoint. For Azure Private Link, use the linked data collection endpoint (DCE); self-hosted Sim must have network access and an outbound policy permitting the resolved private address."]
      }), "\n", _jsxs(_components.li, {
        children: ["Register a Microsoft Entra application, create a client secret, and assign its service principal ", _jsx(_components.strong, {
          children: "Monitoring Metrics Publisher"
        }), " on the DCR. Copy the tenant ID, application client ID, and secret ", _jsx(_components.strong, {
          children: "value"
        }), ". Role assignment propagation can take up to 30 minutes."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["See Microsoft's ", _jsx(_components.a, {
        href: "https://learn.microsoft.com/en-us/azure/azure-monitor/logs/tutorial-logs-ingestion-portal",
        children: "Logs Ingestion API setup"
      }), " and ", _jsx(_components.a, {
        href: "https://learn.microsoft.com/en-us/azure/azure-monitor/logs/logs-ingestion-api-overview",
        children: "DCR routing requirements"
      }), ". Sim does not provision these Azure resources."]
    }), "\n", _jsx(_components.p, {
      children: "Use this input stream declaration:"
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
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "{"
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "  \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "Custom-SimLogs"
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
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " {"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "    \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "columns"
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
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ["
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "      {"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "name"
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
              children: " \"TimeGenerated\""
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
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "type"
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
              children: " \"datetime\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " },"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "      {"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "name"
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
              children: " \"Source\""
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
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "type"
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
              children: " \"string\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " },"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "      {"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "name"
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
              children: " \"RecordId\""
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
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "type"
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
              children: " \"string\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " },"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "      {"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "name"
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
              children: " \"DrainId\""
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
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "type"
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
              children: " \"string\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " },"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "      {"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "name"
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
              children: " \"RunId\""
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
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "type"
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
              children: " \"string\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " },"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "      {"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "name"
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
              children: " \"Data\""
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
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "type"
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
              children: " \"dynamic\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " }"
            })]
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "    ]"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "  }"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "}"
            })
          })]
        })
      })
    }), "\n", _jsx(_components.h4, {
      id: "configure-and-verify-the-drain",
      children: "Configure and verify the drain"
    }), "\n", _jsxs(_components.p, {
      children: ["Choose ", _jsx(_components.strong, {
        children: "Microsoft Sentinel"
      }), ", then supply ", _jsx(_components.strong, {
        children: "Logs ingestion endpoint"
      }), ", ", _jsx(_components.strong, {
        children: "DCR immutable ID"
      }), ", ", _jsx(_components.strong, {
        children: "Stream name"
      }), ", ", _jsx(_components.strong, {
        children: "Tenant ID"
      }), ", ", _jsx(_components.strong, {
        children: "Client ID"
      }), ", and ", _jsx(_components.strong, {
        children: "Client secret"
      }), ". Enter only the endpoint origin, such as ", _jsx(_components.code, {
        children: "https://my-dcr.eastus-1.ingest.monitor.azure.com"
      }), "; Sim appends the DCR path and API version. Endpoints must use HTTPS on the Azure public-cloud ingestion domain. Sim validates DNS, pins the resolved address and refuses redirects."]
    }), "\n", _jsxs(_components.p, {
      children: ["Sim obtains an access token from the tenant's ", _jsx(_components.code, {
        children: "/oauth2/v2.0/token"
      }), " endpoint using ", _jsx(_components.code, {
        children: "client_credentials"
      }), " and scope ", _jsx(_components.code, {
        children: "https://monitor.azure.com//.default"
      }), ". The client secret uses the existing encrypted drain-credential storage; access tokens stay in memory for the run and are refreshed before expiry."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Test connection writes one probe event"
      }), " with ", _jsx(_components.code, {
        children: "Source: \"connection_test\""
      }), " and ", _jsx(_components.code, {
        children: "Data: {\"sim\":\"connection-test\"}"
      }), ". Successful testing confirms Azure accepted the request, not that a row is already queryable or a Sentinel rule fired. Run the drain and verify receipt in Log Analytics; initial ingestion can take several minutes."]
    }), "\n", _jsx(_components.p, {
      children: "An audit event is delivered as:"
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
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "["
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "  {"
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "    \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "TimeGenerated"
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
              children: " \"2026-10-16T12:00:00.000Z\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ","
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "    \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "Source"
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
              children: " \"audit_logs\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ","
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "    \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "RecordId"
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
              children: " \"audit-event-123\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ","
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "    \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "DrainId"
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
              children: " \"drain-123\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ","
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "    \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "RunId"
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
              children: " \"run-123\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ","
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "    \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "Data"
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
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " {"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "      \""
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
              children: " \"audit-event-123\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ","
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "      \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "createdAt"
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
              children: " \"2026-10-15T09:00:00.000Z\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ","
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "      \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "action"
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
              children: " \"workflow.updated\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ","
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "      \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "actorId"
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
              children: " \"user-123\""
            })]
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "    }"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "  }"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "]"
            })
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "TimeGenerated"
      }), " is the ", _jsx(_components.strong, {
        children: "drain run start"
      }), ", allowing retained-history backfills to be ingested without changing the original event. Source timestamps remain in ", _jsx(_components.code, {
        children: "Data.createdAt"
      }), ", ", _jsx(_components.code, {
        children: "Data.startedAt"
      }), ", ", _jsx(_components.code, {
        children: "Data.endedAt"
      }), ", or ", _jsx(_components.code, {
        children: "Data.completedAt"
      }), ". Use the appropriate original timestamp for security correlation; ingestion time alone does not establish when an action happened. The destination preserves the full original row under ", _jsx(_components.code, {
        children: "Data"
      }), " and does not automatically create Sentinel analytics rules or map entities to ASIM schemas."]
    }), "\n", _jsx(_components.p, {
      children: "For audit events, query and deduplicate by source and record ID:"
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
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SimLogs_CL"
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "| "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "where"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " Source == "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\"audit_logs\""
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "| "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "summarize"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " arg_max"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "(TimeGenerated, *) "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "by"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " Source, RecordId"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "| "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "extend"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " EventTime = "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "todatetime"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "(Data.createdAt),"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "         ActorId = "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "tostring"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "(Data.actorId),"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "         Action = "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "tostring"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "(Data.action)"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "| "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "order"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " by"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " EventTime "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "desc"
            })]
          })]
        })
      })
    }), "\n", _jsx(_components.h4, {
      id: "limits-and-failures",
      children: "Limits and failures"
    }), "\n", _jsxs(_components.p, {
      children: ["Sim splits JSON arrays at ", _jsx(_components.strong, {
        children: "1,000,000 UTF-8 bytes"
      }), " and checkpoints each accepted batch before sending the next. Azure can truncate field values above 64 KB, so Sim conservatively rejects a source row whose serialized ", _jsx(_components.code, {
        children: "Data"
      }), " exceeds ", _jsx(_components.strong, {
        children: "64,000 UTF-8 bytes"
      }), ", before sending that chunk. It never truncates the row to fit. Large Chat transcripts and workflow outputs may need an object-storage drain instead. See ", _jsx(_components.a, {
        href: "https://learn.microsoft.com/en-us/azure/azure-monitor/fundamentals/service-limits#logs-ingestion-api",
        children: "Azure ingestion limits"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Network failures, ", _jsx(_components.code, {
        children: "408"
      }), ", ", _jsx(_components.code, {
        children: "429"
      }), ", and ", _jsx(_components.code, {
        children: "5xx"
      }), " receive up to three retries after the initial attempt. Sim respects ", _jsx(_components.code, {
        children: "Retry-After"
      }), " up to 60 seconds; a longer delay fails the run for later retry rather than sending early. Invalid schema/stream (", _jsx(_components.code, {
        children: "400"
      }), ") and missing DCR permissions (", _jsx(_components.code, {
        children: "403"
      }), ") fail immediately. An ingestion ", _jsx(_components.code, {
        children: "401"
      }), " refreshes authentication once. Errors omit provider response bodies and token values."]
    }), "\n", _jsxs(_components.p, {
      children: ["Delivery remains ", _jsx(_components.strong, {
        children: "at least once"
      }), ". Azure acceptance followed by a lost response or failed checkpoint can replay rows; successful earlier batches remain checkpointed when a later batch fails. Deduplicate using ", _jsx(_components.code, {
        children: "Source"
      }), " and ", _jsx(_components.code, {
        children: "RecordId"
      }), ", including across recreated drains. The standard hourly/daily cadence and five-minute source stability window still apply; this is not real-time streaming."]
    }), "\n", _jsx(_components.h3, {
      id: "google-bigquery",
      children: "Google BigQuery"
    }), "\n", _jsxs(_components.p, {
      children: ["Supply ", _jsx(_components.strong, {
        children: "Project ID"
      }), ", ", _jsx(_components.strong, {
        children: "Dataset ID"
      }), ", ", _jsx(_components.strong, {
        children: "Table ID"
      }), ", and a ", _jsx(_components.strong, {
        children: "Service account JSON key"
      }), ". Domain-scoped project IDs such as ", _jsx(_components.code, {
        children: "example.com:my-project"
      }), " are accepted. The table must already exist with compatible columns for the source's top-level fields; rows are not wrapped in one JSON or STRING column. Sim sets ", _jsx(_components.code, {
        children: "ignoreUnknownValues: false"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["The account needs ", _jsx(_components.code, {
        children: "roles/bigquery.dataEditor"
      }), " for inserts and ", _jsx(_components.code, {
        children: "roles/bigquery.metadataViewer"
      }), " for the ", _jsx(_components.code, {
        children: "tables.get"
      }), " connection probe. Sim uses OAuth2 service-account JWT authentication and ", _jsx(_components.code, {
        children: "tabledata.insertAll"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Each row's ", _jsx(_components.code, {
        children: "insertId"
      }), " uses ", _jsx(_components.code, {
        children: "{drainId}-{runId}-{sequence}-{index}"
      }), "; IDs exceeding 128 characters are hashed. BigQuery offers best-effort deduplication for repeated IDs for up to one minute, so duplicates remain possible during any retry. Partial ", _jsx(_components.code, {
        children: "insertErrors"
      }), " fail the chunk and report row indices; rows already accepted can be repeated. Deduplicate source IDs downstream. See ", _jsx(_components.a, {
        href: "https://docs.cloud.google.com/bigquery/docs/write-api-rest",
        children: "BigQuery streaming behavior"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Sim's request guards are ", _jsx(_components.strong, {
        children: "10 MiB and 50,000 rows"
      }), ". The tighter source-record and chunk limits below normally apply first."]
    }), "\n", _jsx(_components.h3, {
      id: "snowflake",
      children: "Snowflake"
    }), "\n", _jsxs(_components.p, {
      children: ["Supply ", _jsx(_components.strong, {
        children: "Account"
      }), ", ", _jsx(_components.strong, {
        children: "User"
      }), ", ", _jsx(_components.strong, {
        children: "Warehouse"
      }), ", ", _jsx(_components.strong, {
        children: "Database"
      }), ", ", _jsx(_components.strong, {
        children: "Schema"
      }), ", ", _jsx(_components.strong, {
        children: "Table"
      }), ", and an unencrypted PKCS8 RSA ", _jsx(_components.strong, {
        children: "Private key (PEM)"
      }), ". Prefer ", _jsx(_components.code, {
        children: "<orgname>-<acctname>"
      }), "; legacy ", _jsx(_components.code, {
        children: "<locator>.<region>.<cloud>"
      }), " identifiers are also accepted. Register the matching public key on the user with ", _jsx(_components.code, {
        children: "ALTER USER ... SET RSA_PUBLIC_KEY = '...'"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["The user needs ", _jsx(_components.code, {
        children: "INSERT"
      }), " on the existing table and ", _jsx(_components.code, {
        children: "USAGE"
      }), " on its warehouse, database, and schema. ", _jsx(_components.strong, {
        children: "Role"
      }), " is optional. ", _jsx(_components.strong, {
        children: "Column"
      }), " is an existing VARIANT column, defaulting to ", _jsx(_components.code, {
        children: "DATA"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Sim uses key-pair JWT authentication and SQL API v2. Each chunk uses ", _jsx(_components.code, {
        children: "INSERT INTO \"DB\".\"SCHEMA\".\"TABLE\" (\"col\") SELECT PARSE_JSON(column1) FROM VALUES (?), ..."
      }), ", with one TEXT binding per row. Identifiers are quoted to preserve case. The runner polls asynchronous ", _jsx(_components.code, {
        children: "202"
      }), " responses. Sim guards destination JSON at 16 MiB per row; the source-record limit is the tighter 1 MiB. This is a Sim limit rather than a statement of Snowflake's current maximum."]
    }), "\n", _jsx(_components.h3, {
      id: "datadog-logs",
      children: "Datadog Logs"
    }), "\n", _jsxs(_components.p, {
      children: ["Choose ", _jsx(_components.strong, {
        children: "Site"
      }), " from ", _jsx(_components.code, {
        children: "us1"
      }), ", ", _jsx(_components.code, {
        children: "us3"
      }), ", ", _jsx(_components.code, {
        children: "us5"
      }), ", ", _jsx(_components.code, {
        children: "eu1"
      }), ", ", _jsx(_components.code, {
        children: "ap1"
      }), ", ", _jsx(_components.code, {
        children: "ap2"
      }), ", or ", _jsx(_components.code, {
        children: "gov"
      }), ". Supply a logs-write ", _jsx(_components.strong, {
        children: "API key"
      }), ", not an Application key. ", _jsx(_components.strong, {
        children: "Service"
      }), " defaults to ", _jsx(_components.code, {
        children: "sim"
      }), "; optional ", _jsx(_components.strong, {
        children: "Tags"
      }), " are comma-separated."]
    }), "\n", _jsxs(_components.p, {
      children: ["Sim posts to v2 logs intake, exposes top-level row fields as log attributes, and adds ", _jsx(_components.code, {
        children: "sim_drain_id:"
      }), ", ", _jsx(_components.code, {
        children: "sim_run_id:"
      }), ", and ", _jsx(_components.code, {
        children: "sim_source:"
      }), " tags. It sets the reserved ", _jsx(_components.code, {
        children: "ddsource"
      }), ", ", _jsx(_components.code, {
        children: "service"
      }), ", ", _jsx(_components.code, {
        children: "ddtags"
      }), ", and ", _jsx(_components.code, {
        children: "message"
      }), " fields, overriding source fields with those names."]
    }), "\n", _jsxs(_components.p, {
      children: ["Expanded entries are split before compression. Requests are limited to ", _jsx(_components.strong, {
        children: "5,000,000 uncompressed bytes"
      }), ", ", _jsx(_components.strong, {
        children: "1,000 entries"
      }), ", and ", _jsx(_components.strong, {
        children: "1,000,000 bytes per entry"
      }), ", with a defensive 6 MiB wire-size cap. Payloads larger than 1,024 bytes use gzip."]
    }), "\n", _jsx(_components.h3, {
      id: "https-webhook",
      children: "HTTPS webhook"
    }), "\n", _jsxs(_components.p, {
      children: ["Supply ", _jsx(_components.strong, {
        children: "URL"
      }), ", ", _jsx(_components.strong, {
        children: "Signing secret"
      }), ", optional ", _jsx(_components.strong, {
        children: "Bearer token"
      }), ", and optional ", _jsx(_components.strong, {
        children: "Signature header name"
      }), " (default ", _jsx(_components.code, {
        children: "X-Sim-Signature"
      }), "). On Sim Cloud, the URL must use HTTPS and resolve to public addresses. Self-hosted deployments apply their ", _jsx(_components.a, {
        href: "/platform/self-hosting/security#the-ssrf-boundary",
        children: "outbound-network policy"
      }), ": approved private endpoints and loopback are available, with HTTP only where that policy permits it. Sim blocks cloud-metadata addresses and pins the resolved address for the run to prevent DNS rebinding."]
    }), "\n", _jsx(_components.p, {
      children: "Each chunk includes:"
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
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "Content-Type"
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
              children: " application/x-ndjson"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "User-Agent"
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
              children: " Sim-DataDrain/1.0"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "X-Sim-Timestamp"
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
              children: " <unix-seconds>"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "X-Sim-Signature-Version"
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
              children: " v1"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "X-Sim-Signature"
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
              children: " t=<unix-seconds>,v1=<hex-hmac-sha256>"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "X-Sim-Drain-Id"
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
              children: " <drain-id>"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "X-Sim-Run-Id"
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
              children: " <run-id>"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "X-Sim-Source"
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
              children: " <source-wire-value>"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "X-Sim-Sequence"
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
              children: " <zero-based-chunk-index>"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "X-Sim-Row-Count"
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
              children: " <row-count>"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "Idempotency-Key"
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
              children: " <runId>-<sequence>"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Sim signs the exact string ", _jsx(_components.code, {
        children: "${timestamp}.${body}"
      }), " with HMAC-SHA256 and the signing secret. Recompute using the original request body and reject old timestamps—for example, those older than five minutes—to limit replay. A bearer token, when configured, is sent as ", _jsx(_components.code, {
        children: "Authorization: Bearer <token>"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Delivery retries up to three times after the initial attempt: 500 ms, 1 s, and 2 s with ±20% jitter. ", _jsx(_components.code, {
        children: "Retry-After"
      }), " is respected on ", _jsx(_components.code, {
        children: "429"
      }), " and ", _jsx(_components.code, {
        children: "503"
      }), "; non-retryable ", _jsx(_components.code, {
        children: "4xx"
      }), " responses fail immediately."]
    }), "\n", _jsx(_components.h2, {
      id: "checkpoints-bounds-and-failures",
      children: "Checkpoints, bounds, and failures"
    }), "\n", _jsx(_components.p, {
      children: "An opaque cursor advances only after acknowledged delivery. Later failures resume after the last acknowledged chunk, but a crash between remote acceptance and checkpointing can replay data. A database claim prevents overlapping runs for one drain and fences stale workers."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Bound"
          }), _jsx(_components.th, {
            children: "Limit"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Database page"
          }), _jsx(_components.td, {
            children: "100 rows"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Source record, transcript, or execution archive before materialization"
          }), _jsx(_components.td, {
            children: "1 MiB"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "NDJSON chunk"
          }), _jsx(_components.td, {
            children: "4 MiB"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "One run"
          }), _jsx(_components.td, {
            children: "100 chunks, 10,000 rows, or 100 MiB"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Work window / hard deadline"
          }), _jsx(_components.td, {
            children: "20 minutes / 25 minutes"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "A queued run that reaches its work window schedules continuation. Oversized records and missing execution archives fail visibly without advancing past the incomplete record."
    }), "\n", _jsx(_components.p, {
      children: "The webhook idempotency key covers retries of one chunk within one run. A later replay has a new run ID; partially accepted destination requests can also repeat rows. Keep source-ID deduplication even when the destination offers its own deduplication."
    }), "\n", _jsx(_components.h2, {
      id: "pair-with-data-retention",
      children: "Pair with data retention"
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "Retention does not wait for a drain. Failed delivery or backlog can let cleanup delete records before export. Set a cadence shorter than the retention window and monitor recent runs, progress, and destination receipt."
      })
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Source"
          }), _jsx(_components.th, {
            children: "Retention category"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Workflow logs and Job logs"
          }), _jsx(_components.td, {
            children: "Log retention"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Chats and Chat runs"
          }), _jsx(_components.td, {
            children: "Task cleanup"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Audit logs"
          }), _jsx(_components.td, {
            children: "No age-based audit-retention setting currently"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["For a 30-day log window, ", _jsx(_components.strong, {
        children: "Every hour"
      }), " or ", _jsx(_components.strong, {
        children: "Every day"
      }), " provides opportunities to export before expiry; cadence alone does not guarantee every row arrives. Source deletion, workspace scope changes, late commits, and persistent failures can still leave gaps."]
    }), "\n", _jsx(_components.p, {
      children: "Your destination owns exported data lifecycle and erasure after delivery. Sim does not remove external objects when source data or a drain is deleted."
    }), "\n", _jsx(_components.h2, {
      id: "rotate-credentials-or-delete-a-drain",
      children: "Rotate credentials or delete a drain"
    }), "\n", _jsx(_components.p, {
      children: "Destination credentials are encrypted at rest using key-rotation-aware encryption and are not returned by API reads. An API update can supply a complete replacement credential payload; omitting credentials preserves the stored secret. Source and destination type cannot be changed on an existing drain."
    }), "\n", _jsxs(_components.p, {
      children: ["The current settings detail page edits ", _jsx(_components.strong, {
        children: "Enabled"
      }), " only. Changing credentials there requires recreating the drain, which starts retained-history backfill again and can duplicate archived data. Use a supported API credential replacement when cursor continuity matters; do not delete the existing drain merely to rotate a key."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Delete"
      }), " removes configuration and run history, without deleting exported bytes. Create, update, delete, manual-run, and connection-test actions emit best-effort ", _jsx(_components.a, {
        href: "/platform/enterprise/audit-logs",
        children: "audit events"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "self-hosted-setup",
      children: "Self-hosted setup"
    }), "\n", _jsx(_components.p, {
      children: "Enable the feature through enterprise configuration or explicitly set:"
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
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "DATA_DRAINS_ENABLED"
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
              children: "NEXT_PUBLIC_DATA_DRAINS_ENABLED"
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
    }), "\n", _jsxs(_components.p, {
      children: ["An explicit feature value takes precedence over ", _jsx(_components.code, {
        children: "ENTERPRISE_ENABLED"
      }), ". When disabled, the page is hidden, mutating drain requests return ", _jsx(_components.code, {
        children: "404"
      }), ", and the dispatcher does no work. Billing-enabled deployments retain the Enterprise gate. Keep server and public feature configuration aligned; ", _jsx(_components.code, {
        children: "bunx sim-setup doctor"
      }), " checks the pair. See ", _jsx(_components.a, {
        href: "/platform/enterprise/self-hosted",
        children: "self-hosted enterprise setup"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["The dispatcher requires scheduled calls to ", _jsx(_components.code, {
        children: "GET /api/cron/run-data-drains"
      }), ". Set the same ", _jsx(_components.code, {
        children: "CRON_SECRET"
      }), " on the app and its caller; the endpoint returns ", _jsx(_components.code, {
        children: "401"
      }), " when it is unset. Generate a secret if needed, then install it in both configurations:"]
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
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "openssl"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " rand"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -hex"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " 32"
            })]
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Helm's ", _jsx(_components.code, {
        children: "cronjobs.jobs.runDataDrains"
      }), " and Docker Compose's ", _jsx(_components.code, {
        children: "cron"
      }), " service call it hourly when their schedulers are enabled. If neither runs, configure an external scheduler:"]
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
              children: "  https://sim.example.com/api/cron/run-data-drains"
            })
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Trigger.dev is optional. The database backend executes the registered runner with at most two active drain jobs per app process; Trigger.dev uses serialized per-drain jobs. Database claims apply in both modes. Verify scheduler calls and actual destination receipt after enabling the feature."
    }), "\n", _jsxs(_components.p, {
      children: ["When upgrading to add the Sentinel destination, apply the additive database migration and deploy the updated app ", _jsx(_components.strong, {
        children: "and all drain workers"
      }), " before creating Sentinel drains. Older versions do not recognize the new destination type, so creating them during a mixed-version rollout is unsupported."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/data-retention",
          children: "Data retention"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/audit-logs",
          children: "Audit logs"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/background-jobs",
          children: "Background jobs"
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
