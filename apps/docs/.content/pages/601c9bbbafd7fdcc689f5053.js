/*MANUAL-CONTENT-START:intro*/
/*MANUAL-CONTENT-END*/
import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {ReferenceDetails} from "@/components/ui/reference-details";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    h3: "h3",
    h4: "h4",
    p: "p",
    strong: "strong",
    table: "table",
    tbody: "tbody",
    td: "td",
    th: "th",
    thead: "thead",
    tr: "tr",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: ["\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.a, {
        href: "https://pydantic.dev/logfire",
        children: "Pydantic Logfire"
      }), " to query telemetry collected with OpenTelemetry. Search spans and logs by message, service, span name, severity, environment, or exception status, or run PostgreSQL-compatible read-only SQL over the ", _jsx(_components.code, {
        children: "records"
      }), " and ", _jsx(_components.code, {
        children: "metrics"
      }), " tables."]
    }), "\n", _jsx(_components.p, {
      children: "Trace lookup returns spans ordered by time with parent-child relationships for request investigation. Credential lookup identifies the organization and project targeted by a read token."
    }), "\n", _jsxs(_components.p, {
      children: ["Create a project ", _jsx(_components.strong, {
        children: "read token"
      }), " under ", _jsx(_components.strong, {
        children: "Settings → Read tokens"
      }), ". Sim detects the cloud region from its prefix. For a self-hosted instance, set ", _jsx(_components.strong, {
        children: "Host"
      }), " to a publicly resolvable HTTPS base URL that Sim can reach."]
    }), "\n", "\n", _jsx(_components.h2, {
      id: "usage-instructions",
      children: "Use the block"
    }), "\n", _jsx(_components.p, {
      children: "Run SQL over your observability data, search spans and logs with structured filters, pull an entire trace by ID, and confirm which project a read token targets."
    }), "\n", _jsx(_components.h2, {
      id: "actions",
      children: "Actions"
    }), "\n", _jsx(_components.h3, {
      id: "logfire-query",
      children: "Logfire Query"
    }), "\n", _jsx(_components.p, {
      children: "Run a read-only SQL query against Logfire traces, logs, and metrics. Reads the records and metrics tables using PostgreSQL-compatible syntax."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "apiKey"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Logfire read token"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "region"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Logfire data region: auto, us, or eu. Auto reads the region from the token."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "host"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsxs(_components.td, {
              children: ["Base URL of a self-hosted Logfire instance, e.g. ", _jsx(_components.a, {
                href: "https://logfire.example.com",
                children: "https://logfire.example.com"
              }), ". Overrides region. Leave blank for Logfire Cloud."]
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "sql"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "SQL SELECT query to run against the records or metrics table"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "minTimestamp"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "ISO 8601 lower bound on start_timestamp. Defaults to 2020-01-01T00:00:00Z when omitted."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "maxTimestamp"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "ISO 8601 upper bound on start_timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "limit"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Maximum rows to return. Logfire defaults to 100 and caps at 10000."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "timezone"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "IANA timezone used to evaluate the query, for example Europe/Paris"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "environment"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Restrict results to a single deployment environment"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "rows"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Result rows. Row fields depend on the query projection."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "columns"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Column metadata for the result set"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Column name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "datatype"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Arrow datatype of the column"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "nullable"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the column is nullable"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "rowCount"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of rows returned"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "logfire-search-records",
      children: "Logfire Search Records"
    }), "\n", _jsx(_components.p, {
      children: "Search Logfire spans and logs using structured filters for message text, service, span name, severity, environment, and exceptions. Returns the most recent matches first without writing SQL."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-1",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "apiKey"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Logfire read token"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "region"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Logfire data region: auto, us, or eu. Auto reads the region from the token."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "host"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsxs(_components.td, {
              children: ["Base URL of a self-hosted Logfire instance, e.g. ", _jsx(_components.a, {
                href: "https://logfire.example.com",
                children: "https://logfire.example.com"
              }), ". Overrides region. Leave blank for Logfire Cloud."]
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "query"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Case-insensitive text to match within the record message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "service"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Exact service name to filter on"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "spanName"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Exact span name to filter on"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "minLevel"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Minimum severity to include: trace, debug, info, notice, warn, error, or fatal"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "exceptionsOnly"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Only return records that recorded an exception"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "environment"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Restrict results to a single deployment environment"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "minTimestamp"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "ISO 8601 lower bound on start_timestamp. Defaults to 2020-01-01T00:00:00Z when omitted."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "maxTimestamp"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "ISO 8601 upper bound on start_timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "limit"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Maximum records to return. Logfire defaults to 100 and caps at 10000."
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-1",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "rows"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Matching spans and logs, most recent first"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "startTimestamp"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "UTC time the span started"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "endTimestamp"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "UTC time the span ended"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "duration"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Span duration in seconds. Null for logs."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "level"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Severity name, such as info, warn, or error"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Human-readable message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "spanName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Template label for similar records"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "kind"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Record kind: span, log, span_event, or pending_span"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "serviceName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Service that emitted the record"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "deploymentEnvironment"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Deployment environment of the record"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "traceId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Trace this record belongs to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "spanId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Identifier of this span"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "parentSpanId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Parent span identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "isException"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether an exception was recorded on the span"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "exceptionType"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Fully qualified exception class name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "exceptionMessage"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Exception message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "rowCount"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of rows returned"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "sql"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "SQL query that was executed against Logfire"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "logfire-get-trace",
      children: "Logfire Get Trace"
    }), "\n", _jsx(_components.p, {
      children: "Fetch every span and log belonging to a Logfire trace, ordered from earliest to latest, so a single request can be reconstructed end to end."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-2",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "apiKey"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Logfire read token"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "region"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Logfire data region: auto, us, or eu. Auto reads the region from the token."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "host"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsxs(_components.td, {
              children: ["Base URL of a self-hosted Logfire instance, e.g. ", _jsx(_components.a, {
                href: "https://logfire.example.com",
                children: "https://logfire.example.com"
              }), ". Overrides region. Leave blank for Logfire Cloud."]
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "traceId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "32-character hexadecimal trace identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "minTimestamp"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "ISO 8601 lower bound on start_timestamp. Defaults to 2020-01-01T00:00:00Z when omitted."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "maxTimestamp"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "ISO 8601 upper bound on start_timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "limit"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Maximum spans to return. Logfire defaults to 100 and caps at 10000."
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-2",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "rows"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Spans and logs in the trace, earliest first"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "startTimestamp"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "UTC time the span started"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "endTimestamp"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "UTC time the span ended"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "duration"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Span duration in seconds. Null for logs."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "level"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Severity name, such as info, warn, or error"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Human-readable message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "spanName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Template label for similar records"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "kind"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Record kind: span, log, span_event, or pending_span"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "serviceName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Service that emitted the record"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "deploymentEnvironment"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Deployment environment of the record"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "traceId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Trace this record belongs to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "spanId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Identifier of this span"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "parentSpanId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Parent span identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "isException"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether an exception was recorded on the span"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "exceptionType"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Fully qualified exception class name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "exceptionMessage"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Exception message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "rowCount"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of rows returned"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "sql"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "SQL query that was executed against Logfire"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "logfire-get-token-info",
      children: "Logfire Get Token Info"
    }), "\n", _jsx(_components.p, {
      children: "Resolve which Logfire organization and project a read token belongs to. Useful for confirming a credential targets the expected project before querying it."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-3",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "apiKey"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Logfire read token"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "region"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Logfire data region: auto, us, or eu. Auto reads the region from the token."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "host"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsxs(_components.td, {
              children: ["Base URL of a self-hosted Logfire instance, e.g. ", _jsx(_components.a, {
                href: "https://logfire.example.com",
                children: "https://logfire.example.com"
              }), ". Overrides region. Leave blank for Logfire Cloud."]
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-3",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "organizationName"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Logfire organization the read token belongs to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "projectName"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Logfire project the read token belongs to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "expiresAt"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "When the read token expires. Null when it never expires."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "spendingCapReachedAt"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "When the organization's spending cap was reached, which stops queries. Null when it has not been reached."
            })]
          })]
        })]
      })]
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
