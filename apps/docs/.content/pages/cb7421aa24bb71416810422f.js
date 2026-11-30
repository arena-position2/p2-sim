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
    children: ["\n", _jsxs(_components.p, {
      children: [_jsx(_components.a, {
        href: "https://www.crowdstrike.com/",
        children: "CrowdStrike"
      }), " is a cybersecurity platform providing endpoint protection, threat intelligence, and identity security through its Falcon suite. This integration authenticates with a Falcon API client ID and secret against a chosen cloud region and covers the Alerts, Hosts, Host Groups, IOC Management, Spotlight, Real Time Response, Case Management, and Identity Protection APIs."]
    }), "\n", _jsx(_components.p, {
      children: "With this integration, you can:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Triage alerts"
        }), ": Search Falcon alerts with Falcon Query Language, pull full alert records by composite ID, and update status, assignment, tags, comments, and console visibility"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Respond on hosts"
        }), ": Contain or lift containment on a host, and hide or unhide it from the Falcon console"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Manage host groups"
        }), ": Search groups, read group details, and add or remove hosts from static groups"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Manage custom indicators"
        }), ": Search, read, create, update, and delete indicators of compromise"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Review vulnerabilities"
        }), ": Query Spotlight vulnerabilities and read CVE, host, application, and remediation details"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Run read-only Real Time Response"
        }), ": Open a session, run a documented read-only command, poll for output, and close the session"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Read cases"
        }), ": Search Case Management cases and read case details"]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Query identity sensors"
        }), ": Search Identity Protection sensors, fetch sensor details, and run aggregate queries"]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Each operation maps to a specific Falcon API scope — for example ", _jsx(_components.code, {
        children: "Alerts: Read"
      }), " and ", _jsx(_components.code, {
        children: "Alerts: Write"
      }), ", ", _jsx(_components.code, {
        children: "Hosts: Write"
      }), " for containment, ", _jsx(_components.code, {
        children: "Host groups: Read"
      }), "/", _jsx(_components.code, {
        children: "Write"
      }), ", ", _jsx(_components.code, {
        children: "IOC Management: Read"
      }), "/", _jsx(_components.code, {
        children: "Write"
      }), ", ", _jsx(_components.code, {
        children: "Vulnerabilities: Read"
      }), ", ", _jsx(_components.code, {
        children: "Real time response: Read"
      }), ", and ", _jsx(_components.code, {
        children: "Cases: Read"
      }), ". Containment and indicator deletion change live protection behavior, so scope the credential to only the operations your workflows need."]
    }), "\n", _jsx(_components.p, {
      children: "Note that CrowdStrike decommissioned the legacy Detects API (September 30, 2025) and the CrowdScore Incidents API (March 9, 2026). This integration uses the current Alerts API and Case Management API in their place."
    }), "\n", "\n", _jsx(_components.h2, {
      id: "usage-instructions",
      children: "Use the block"
    }), "\n", _jsx(_components.p, {
      children: "Triage alerts, contain hosts, manage host groups and custom indicators of compromise, review Spotlight vulnerabilities, run read-only Real Time Response commands, read Case Management cases, and query Identity Protection sensors."
    }), "\n", _jsx(_components.h2, {
      id: "actions",
      children: "Actions"
    }), "\n", _jsx(_components.h3, {
      id: "crowdstrike-create-indicators",
      children: "CrowdStrike Create Indicators"
    }), "\n", _jsx(_components.p, {
      children: "Create custom CrowdStrike Falcon indicators of compromise (POST /iocs/entities/indicators/v1). Each indicator can allow, detect, or block activity across the fleet, so a wrong value can suppress detections or break legitimate software. Requires the \"IOC Management: Write\" API scope."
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
                children: "clientId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "clientSecret"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client secret"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "cloud"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon cloud region"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "indicators"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "JSON array of indicators to create. Each entry requires type, value, and applied_globally (boolean). type is one of sha256, md5, domain, ipv4, ipv6; action is one of no_action, allow, prevent, detect (prevent_no_ui is widely reported and appears in the Falcon console, but CrowdStrike does not enumerate it in the IOC API docs - call GET /iocs/queries/actions/v1 to read the actions your tenant actually accepts); severity is one of informational, low, medium, high, critical; platforms entries are windows, mac, or linux. Other documented fields: host_groups (array), description, source, tags (array), expiration (ISO 8601), mobile_action, metadata ({ filename }). Either applied_globally must be true or host_groups must be supplied. Tenants can extend these value sets, so treat them as the documented defaults rather than a closed list."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "comment"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Audit comment explaining why these indicators were created"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "retrodetects"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Whether to generate retroactive detections for the new indicators"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "ignoreWarnings"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Whether to create the indicators even when CrowdStrike returns warnings"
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
                children: "indicators"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Created CrowdStrike indicator records"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Indicator identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "type"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Indicator type"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "value"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Indicator value"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "action"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Action taken when the indicator matches"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "mobileAction"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Action taken on mobile platforms when the indicator matches"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "severity"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Indicator severity"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Indicator description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "source"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Indicator source"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "appliedGlobally"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the indicator applies to all hosts"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "platforms"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Platforms the indicator applies to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hostGroups"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Host group IDs the indicator is scoped to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "tags"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Tags applied to the indicator"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "expiration"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Indicator expiration timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "expired"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the indicator has expired"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "deleted"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the indicator is deleted"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "fromParent"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the indicator was inherited from a parent CID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "parentCidName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Parent CID name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "createdBy"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User who created the indicator"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "createdOn"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Indicator creation timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "modifiedBy"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User who last modified the indicator"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "modifiedOn"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Indicator modification timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "metadata"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "File metadata CrowdStrike resolved for the indicator"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "avHits"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Antivirus hit count"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "companyName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Company name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "fileDescription"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "File description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "fileVersion"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "File version"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "filename"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "File name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "originalFilename"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Original file name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "productName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Product name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "productVersion"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Product version"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "signed"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the file is signed"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "count"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of indicators created"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "errors"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Errors CrowdStrike returned alongside a partially successful response"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "code"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "CrowdStrike error code"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Identifier the error applies to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Error message"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "crowdstrike-delete-indicators",
      children: "CrowdStrike Delete Indicators"
    }), "\n", _jsx(_components.p, {
      children: "Permanently delete custom CrowdStrike Falcon indicators of compromise (DELETE /iocs/entities/indicators/v1). Cannot be undone; deleting a blocking indicator removes that protection from every host, and a broad filter can delete far more than intended. Supply an ID list or a filter, never both -- CrowdStrike lets a filter silently override the IDs, so this tool rejects that instead. Requires the \"IOC Management: Write\" API scope."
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
                children: "clientId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "clientSecret"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client secret"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "cloud"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon cloud region"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "indicatorIds"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "JSON array of CrowdStrike IOC IDs to delete. Cannot be combined with a filter."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "filter"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Falcon Query Language filter selecting indicators to delete in bulk. Cannot be combined with an ID list."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "comment"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Audit comment explaining why these indicators were deleted"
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
                children: "deletedIds"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "IOC IDs CrowdStrike deleted"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "count"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of indicators deleted"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "errors"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Errors CrowdStrike returned alongside a partially successful response"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "code"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "CrowdStrike error code"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Identifier the error applies to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Error message"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "crowdstrike-delete-rtr-session",
      children: "CrowdStrike Delete RTR Session"
    }), "\n", _jsx(_components.p, {
      children: "Close an open CrowdStrike Falcon Real Time Response session (DELETE /real-time-response/entities/sessions/v1). Requires the \"Real time response: Read\" API scope."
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
                children: "clientId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "clientSecret"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client secret"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "cloud"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon cloud region"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "sessionId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "RTR session ID to close"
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
                children: "sessionId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "RTR session ID that was closed"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "deleted"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether CrowdStrike accepted the session deletion"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "errors"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Errors CrowdStrike returned alongside a partially successful response"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "code"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "CrowdStrike error code"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Identifier the error applies to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Error message"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "crowdstrike-execute-rtr-command",
      children: "CrowdStrike Execute RTR Command"
    }), "\n", _jsx(_components.p, {
      children: "Run a read-only Real Time Response command in an open CrowdStrike Falcon session (POST /real-time-response/entities/command/v1). baseCommand names the family only (cat, cd, clear, csrutil, env, eventlog, filehash, getsid, help, history, ifconfig, ipconfig, ls, mount, netstat, ps, reg, users); subcommands go in commandString. Host-modifying commands need the Active Responder or Admin endpoints. Requires the \"Real time response: Read\" API scope."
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
                children: "clientId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "clientSecret"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client secret"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "cloud"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon cloud region"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "sessionId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "RTR session ID returned by Init RTR Session"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "baseCommand"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Read-only RTR base command family, one of: cat, cd, clear, csrutil, env, eventlog, filehash, getsid, help, history, ifconfig, ipconfig, ls, mount, netstat, ps, reg, users. Subcommands belong in commandString, not here — and only reg query is read-tier, since reg set and reg delete are Active Responder commands."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "commandString"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Full command line to run, such as \"ls C:\\Windows\" or \"reg query HKLM\\Software\""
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
                children: "cloudRequestId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cloud request ID to poll for command output"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "sessionId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "RTR session the command ran in"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "queuedCommandOffline"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the command was queued for an offline host"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "errors"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Errors CrowdStrike returned alongside a partially successful response"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "code"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "CrowdStrike error code"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Identifier the error applies to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Error message"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "crowdstrike-get-alert-details",
      children: "CrowdStrike Get Alert Details"
    }), "\n", _jsx(_components.p, {
      children: "Get full CrowdStrike Falcon alert records for one or more composite alert IDs (POST /alerts/entities/alerts/v2). Requires the \"Alerts: Read\" API scope."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-4",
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
                children: "clientId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "clientSecret"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client secret"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "cloud"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon cloud region"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "compositeIds"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "JSON array of CrowdStrike composite alert IDs"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "includeHidden"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Include previously hidden alerts (CrowdStrike defaults this to true)"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-4",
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
                children: "alerts"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "CrowdStrike alert records"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "compositeId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Composite alert ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Alert ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "cid"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "CrowdStrike customer identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "aggregateId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Aggregate identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "agentId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Agent (sensor) identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "deviceId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Device identifier from the alert device"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hostname"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Hostname from the alert device"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Alert name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "displayName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Alert display name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Alert description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "type"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Alert type"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "product"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Falcon product that raised the alert"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "platform"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Platform the alert was raised on"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "severity"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Numeric severity"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "severityName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Severity name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "confidence"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Confidence score"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "status"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Alert status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "assignedToName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Assignee display name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "assignedToUid"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Assignee user ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "assignedToUuid"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Assignee user UUID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "tactic"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "MITRE ATT&CK tactic"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "tacticId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "MITRE ATT&CK tactic ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "technique"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "MITRE ATT&CK technique"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "techniqueId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "MITRE ATT&CK technique ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "scenario"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Alert scenario"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "objective"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Adversary objective"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "resolution"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Alert resolution"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "showInUi"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the alert is shown in Falcon"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "tags"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Tags applied to the alert"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "filename"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Triggering file name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "filepath"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Triggering file path"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "cmdline"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Triggering command line"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "sha256"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "SHA256 of the triggering file"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "sha1"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "SHA1 of the triggering file"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "md5"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "MD5 of the triggering file"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "userName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User name associated with the alert"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "userId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User ID associated with the alert"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "patternId"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Detection pattern ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "falconHostLink"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Deep link into the Falcon console"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "controlGraphId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Control graph identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "external"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the alert is external"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "emailSent"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether a notification email was sent"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "isAggregated"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the alert is aggregated"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "isFalconPlatformIoa"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the alert is a Falcon platform IOA"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "dataDomains"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Data domains the alert belongs to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "iocValues"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Indicator values associated with the alert"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "linkedCaseIds"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Case IDs linked to the alert"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "linkedBehavioralDetections"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Behavioral detection IDs linked to the alert"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "timestamp"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Alert timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "createdTimestamp"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Alert creation timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "updatedTimestamp"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Alert update timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "crawledTimestamp"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Alert crawl timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "contextTimestamp"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Alert context timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "count"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of alerts returned"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "errors"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Errors CrowdStrike returned alongside a partially successful response"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "code"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "CrowdStrike error code"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Identifier the error applies to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Error message"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "crowdstrike-get-case-details",
      children: "CrowdStrike Get Case Details"
    }), "\n", _jsx(_components.p, {
      children: "Get CrowdStrike Falcon Case Management case records for one or more case IDs (POST /cases/entities/cases/v2). Requires the \"Cases: Read\" API scope."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-5",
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
                children: "clientId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "clientSecret"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client secret"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "cloud"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon cloud region"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "caseIds"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "JSON array of CrowdStrike case IDs"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-5",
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
                children: "cases"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "CrowdStrike Case Management case records"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Case identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "cid"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "CrowdStrike customer identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Case name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Case description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "descriptionFormat"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Format of the case description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "status"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Case status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "severity"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Numeric case severity"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "severityLevel"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Case severity level name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "referenceId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Human-readable case reference ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "version"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Case version for optimistic concurrency"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "tags"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Tags applied to the case"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "assignedTo"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Falcon user the case is assigned to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "uuid"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Falcon user UUID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "email"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Falcon user email"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "fullName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Falcon user full name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "createdBy"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Falcon user who created the case"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "uuid"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Falcon user UUID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "email"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Falcon user email"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "fullName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Falcon user full name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "lastUpdatedBy"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Falcon user who last updated the case"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "uuid"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Falcon user UUID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "email"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Falcon user email"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "fullName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Falcon user full name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "createdTimestamp"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Case creation timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "updatedTimestamp"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Case update timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "startTimestamp"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Case start timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "endTimestamp"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Case end timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "templateId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Case template identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "templateName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Case template name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "slaId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "SLA identifier applied to the case"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "slaName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "SLA name applied to the case"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "isReadOnly"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the case is read only"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "count"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of cases returned"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "errors"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Errors CrowdStrike returned alongside a partially successful response"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "code"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "CrowdStrike error code"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Identifier the error applies to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Error message"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "crowdstrike-get-host-group-details",
      children: "CrowdStrike Get Host Group Details"
    }), "\n", _jsx(_components.p, {
      children: "Get CrowdStrike Falcon host group records for one or more group IDs (GET /devices/entities/host-groups/v1). Requires the \"Host groups: Read\" API scope."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-6",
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
                children: "clientId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "clientSecret"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client secret"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "cloud"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon cloud region"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "hostGroupIds"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "JSON array of CrowdStrike host group IDs"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-6",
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
                children: "hostGroups"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "CrowdStrike host group records"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Host group identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Host group name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Host group description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "groupType"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Group type (static, dynamic, staticByID)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "assignmentRule"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "FQL assignment rule for dynamic groups"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "createdBy"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User who created the group"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "createdTimestamp"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Group creation timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "modifiedBy"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User who last modified the group"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "modifiedTimestamp"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Group modification timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "count"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of host groups returned"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "errors"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Errors CrowdStrike returned alongside a partially successful response"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "code"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "CrowdStrike error code"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Identifier the error applies to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Error message"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "crowdstrike-get-indicator-details",
      children: "CrowdStrike Get Indicator Details"
    }), "\n", _jsx(_components.p, {
      children: "Get custom CrowdStrike Falcon indicator of compromise (IOC) records for one or more IOC IDs (GET /iocs/entities/indicators/v1). Requires the \"IOC Management: Read\" API scope."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-7",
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
                children: "clientId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "clientSecret"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client secret"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "cloud"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon cloud region"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "indicatorIds"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "JSON array of CrowdStrike IOC IDs"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-7",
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
                children: "indicators"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "CrowdStrike indicator of compromise records"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Indicator identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "type"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Indicator type"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "value"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Indicator value"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "action"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Action taken when the indicator matches"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "mobileAction"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Action taken on mobile platforms when the indicator matches"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "severity"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Indicator severity"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Indicator description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "source"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Indicator source"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "appliedGlobally"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the indicator applies to all hosts"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "platforms"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Platforms the indicator applies to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hostGroups"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Host group IDs the indicator is scoped to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "tags"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Tags applied to the indicator"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "expiration"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Indicator expiration timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "expired"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the indicator has expired"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "deleted"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the indicator is deleted"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "fromParent"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the indicator was inherited from a parent CID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "parentCidName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Parent CID name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "createdBy"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User who created the indicator"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "createdOn"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Indicator creation timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "modifiedBy"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User who last modified the indicator"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "modifiedOn"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Indicator modification timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "metadata"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "File metadata CrowdStrike resolved for the indicator"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "avHits"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Antivirus hit count"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "companyName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Company name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "fileDescription"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "File description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "fileVersion"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "File version"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "filename"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "File name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "originalFilename"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Original file name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "productName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Product name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "productVersion"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Product version"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "signed"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the file is signed"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "count"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of indicators returned"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "errors"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Errors CrowdStrike returned alongside a partially successful response"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "code"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "CrowdStrike error code"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Identifier the error applies to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Error message"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "crowdstrike-get-rtr-command-status",
      children: "CrowdStrike Get RTR Command Status"
    }), "\n", _jsx(_components.p, {
      children: "Get the status and output of a Real Time Response command by cloud request ID (GET /real-time-response/entities/command/v1). Long output is chunked across sequences, so increment the sequence ID to read the next chunk. Requires the \"Real time response: Read\" API scope."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-8",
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
                children: "clientId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "clientSecret"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client secret"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "cloud"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon cloud region"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "cloudRequestId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Cloud request ID returned by Execute RTR Command"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "sequenceId"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Output chunk to retrieve, starting at 0"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-8",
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
                children: "complete"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the command has finished running"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "stdout"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Standard output from the command"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "stderr"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Standard error from the command"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "baseCommand"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Base command that was run"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "sessionId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "RTR session the command ran in"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "taskId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Task identifier for the command"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "sequenceId"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Output chunk sequence this response covers"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "errors"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Errors CrowdStrike returned alongside a partially successful response"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "code"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "CrowdStrike error code"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Identifier the error applies to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Error message"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "crowdstrike-get-sensor-aggregates",
      children: "CrowdStrike Get Sensor Aggregates"
    }), "\n", _jsx(_components.p, {
      children: "Aggregate CrowdStrike Identity Protection sensors from a JSON aggregate query body (POST /identity-protection/aggregates/devices/GET/v1). These are the domain controllers Falcon Identity Protection monitors, not Falcon endpoint sensors. Requires the \"Identity Protection Entities: Read\" API scope."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-9",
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
                children: "clientId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "clientSecret"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client secret"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "cloud"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon cloud region"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "aggregateQuery"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "JSON aggregate query body documented by CrowdStrike for sensor aggregates"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-9",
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
                children: "aggregates"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Aggregate result groups returned by CrowdStrike"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "buckets"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Buckets within the aggregate result"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "count"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Bucket document count"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "from"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Bucket lower bound"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "keyAsString"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "String representation of the bucket key"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "label"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Bucket label object"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "stringFrom"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "String lower bound"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "stringTo"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "String upper bound"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "subAggregates"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Nested aggregate results for this bucket"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "to"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Bucket upper bound"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "value"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Bucket metric value"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "valueAsString"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "String representation of the bucket value"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "docCountErrorUpperBound"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Upper bound for bucket count error"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Aggregate result name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "sumOtherDocCount"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Document count not included in the returned buckets"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "count"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of aggregate result groups returned"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "errors"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Errors CrowdStrike returned alongside a partially successful response"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "code"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "CrowdStrike error code"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Identifier the error applies to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Error message"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "crowdstrike-get-sensor-details",
      children: "CrowdStrike Get Sensor Details"
    }), "\n", _jsx(_components.p, {
      children: "Get CrowdStrike Identity Protection sensor details for one or more device IDs (POST /identity-protection/entities/devices/GET/v1). These are the domain controllers Falcon Identity Protection monitors, not Falcon endpoint sensors. Requires the \"Identity Protection Entities: Read\" API scope."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-10",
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
                children: "clientId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "clientSecret"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client secret"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "cloud"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon cloud region"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "ids"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "JSON array of CrowdStrike sensor device IDs"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-10",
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
                children: "sensors"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "CrowdStrike identity sensor detail records"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "agentVersion"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sensor agent version"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "cid"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "CrowdStrike customer identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "deviceId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sensor device identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "heartbeatTime"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Last heartbeat timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hostname"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sensor hostname"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "idpPolicyId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Assigned Identity Protection policy ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "idpPolicyName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Assigned Identity Protection policy name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "ipAddress"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sensor local IP address"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "kerberosConfig"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Kerberos configuration status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "ldapConfig"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "LDAP configuration status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "ldapsConfig"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "LDAPS configuration status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "machineDomain"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Machine domain"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "ntlmConfig"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "NTLM configuration status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "osVersion"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Operating system version"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "rdpToDcConfig"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "RDP to domain controller configuration status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "smbToDcConfig"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "SMB to domain controller configuration status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "status"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sensor protection status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "statusCauses"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Documented causes behind the current status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "tiEnabled"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Threat intelligence enablement status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "count"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of sensors returned"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pagination"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Pagination metadata (limit, offset, total)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "limit"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Page size used for the query"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "offset"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Offset returned by CrowdStrike"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "total"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Total records available"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "errors"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Errors CrowdStrike returned alongside a partially successful response"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "code"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "CrowdStrike error code"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Identifier the error applies to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Error message"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "crowdstrike-get-vulnerability-details",
      children: "CrowdStrike Get Vulnerability Details"
    }), "\n", _jsx(_components.p, {
      children: "Get CrowdStrike Falcon Spotlight vulnerability records for one or more vulnerability IDs, including CVE, affected host, application, and remediation details (GET /spotlight/entities/vulnerabilities/v2). Requires the spotlight-vulnerabilities:read API scope, shown as \"Vulnerabilities: Read\" in the Falcon API client UI."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-11",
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
                children: "clientId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "clientSecret"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client secret"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "cloud"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon cloud region"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "vulnerabilityIds"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "JSON array of Spotlight vulnerability IDs (maximum 400 per request)"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-11",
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
                children: "vulnerabilities"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "CrowdStrike Spotlight vulnerability records"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Vulnerability identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "aid"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Agent identifier of the affected host"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "cid"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "CrowdStrike customer identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "status"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Vulnerability status (open, closed, reopen)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "confidence"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Detection confidence"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "vulnerabilityId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Underlying vulnerability ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "createdTimestamp"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Creation timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "updatedTimestamp"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Last update timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "closedTimestamp"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Closure timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "cve"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "CVE details for the vulnerability"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "CVE identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "baseScore"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "CVSS base score"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "severity"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "CVE severity"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "exprtRating"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "CrowdStrike ExPRT rating"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "exploitStatus"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Exploit status code"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "exploitabilityScore"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "CVSS exploitability score"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "impactScore"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "CVSS impact score"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "remediationLevel"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "CVSS remediation level"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "CVE description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "publishedDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "CVE publication date"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "vector"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "CVSS vector string"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "types"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "CVE types"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "isCisaKev"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the CVE is in the CISA Known Exploited Vulnerabilities catalog"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "cisaDueDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "CISA remediation due date"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "app"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Affected application"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "productNameNormalized"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Normalized product name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "productNameVersion"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Product name and version"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "vendorNormalized"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Normalized vendor name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hostInfo"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Affected host details"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hostname"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Host name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "localIp"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Local IP address"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "machineDomain"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Machine domain"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "osVersion"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Operating system version"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "platform"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Platform name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "productTypeDesc"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Product type description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "assetCriticality"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Asset criticality"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "internetExposure"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Internet exposure"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "tags"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Host tags"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "groups"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Host group names the host belongs to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "remediationIds"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Remediation IDs for the vulnerability"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "remediations"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Remediation entities for the vulnerability"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Remediation identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "title"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Remediation title"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "action"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Remediation action"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "type"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Remediation type"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "link"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Remediation link"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "reference"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Remediation reference"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "vendorUrl"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Vendor advisory URL"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "suppressionInfo"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Suppression state for the vulnerability"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "isSuppressed"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the finding is suppressed"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "reason"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Suppression reason"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "count"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of vulnerabilities returned"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "errors"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Errors CrowdStrike returned alongside a partially successful response"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "code"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "CrowdStrike error code"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Identifier the error applies to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Error message"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "crowdstrike-init-rtr-session",
      children: "CrowdStrike Init RTR Session"
    }), "\n", _jsx(_components.p, {
      children: "Open a CrowdStrike Falcon Real Time Response session against a host so read-only commands can be run on it (POST /real-time-response/entities/sessions/v1). This connects a live remote shell to the endpoint. Requires the \"Real time response: Read\" API scope."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-12",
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
                children: "clientId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "clientSecret"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client secret"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "cloud"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon cloud region"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "deviceId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike host agent ID (AID) to open the session against"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "queueOffline"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Queue the session so it runs when an offline host comes back online"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "origin"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Optional session origin string recorded by CrowdStrike"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-12",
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
                children: "sessionId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "RTR session ID to use for subsequent commands"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "deviceId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Host agent ID for the session"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "platform"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Platform of the connected host"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pwd"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Working directory the session started in"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "offlineQueued"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the session was queued for an offline host"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "existingAidSessions"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of sessions already open against this host"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "createdAt"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Session creation timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "errors"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Errors CrowdStrike returned alongside a partially successful response"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "code"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "CrowdStrike error code"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Identifier the error applies to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Error message"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "crowdstrike-perform-host-action",
      children: "CrowdStrike Perform Host Action"
    }), "\n", _jsx(_components.p, {
      children: "Act on CrowdStrike Falcon hosts (POST /devices/entities/devices-actions/v2). Actions: contain, lift_containment, hide_host, unhide_host, detection_suppress, detection_unsuppress. contain network-isolates the host so it can only reach the Falcon cloud; hide_host removes the host record from the console. Both are immediately disruptive. Up to 100 host IDs per call. Requires the \"Hosts: Write\" API scope."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-13",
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
                children: "clientId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "clientSecret"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client secret"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "cloud"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon cloud region"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "actionName"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Action to take: contain, lift_containment, hide_host, unhide_host, detection_suppress, or detection_unsuppress. \"contain\" network-isolates the host; \"hide_host\" removes it from the Falcon console."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "deviceIds"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "JSON array of up to 100 CrowdStrike host agent IDs (AIDs) to act on"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-13",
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
                children: "affected"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Entities affected by the action"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Affected entity identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "path"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "API path of the affected entity"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "count"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of hosts the action was applied to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "errors"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Errors CrowdStrike returned alongside a partially successful response"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "code"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "CrowdStrike error code"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Identifier the error applies to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Error message"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "crowdstrike-perform-host-group-action",
      children: "CrowdStrike Perform Host Group Action"
    }), "\n", _jsx(_components.p, {
      children: "Add hosts to or remove hosts from a CrowdStrike Falcon static host group (POST /devices/entities/host-group-actions/v1). Group membership drives policy assignment, so changing it changes which policies apply to those hosts. Requires the \"Host groups: Write\" API scope."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-14",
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
                children: "clientId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "clientSecret"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client secret"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "cloud"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon cloud region"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "actionName"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Action to take: add-hosts or remove-hosts"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "hostGroupId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike host group ID to modify (static groups only)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "deviceIds"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "JSON array of CrowdStrike host agent IDs (AIDs) to add to or remove from the group"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-14",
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
                children: "hostGroups"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Host group records returned after the action"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Host group identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Host group name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Host group description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "groupType"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Group type (static, dynamic, staticByID)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "assignmentRule"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "FQL assignment rule for dynamic groups"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "createdBy"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User who created the group"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "createdTimestamp"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Group creation timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "modifiedBy"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User who last modified the group"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "modifiedTimestamp"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Group modification timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "count"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of host group records returned"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "errors"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Errors CrowdStrike returned alongside a partially successful response"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "code"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "CrowdStrike error code"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Identifier the error applies to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Error message"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "crowdstrike-query-alerts",
      children: "CrowdStrike Query Alerts"
    }), "\n", _jsx(_components.p, {
      children: "Search CrowdStrike Falcon alerts with a Falcon Query Language filter and return their composite IDs. Uses the current Alerts API (GET /alerts/queries/alerts/v2), which replaced the Detects API decommissioned on September 30, 2025. Requires the \"Alerts: Read\" API scope."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-15",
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
                children: "clientId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "clientSecret"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client secret"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "cloud"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon cloud region"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "filter"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Falcon Query Language filter over alert fields"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "q"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Free-text search across all alert metadata"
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
              children: "Maximum number of alert IDs to return (max 10000)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "offset"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Pagination offset for the alert query"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "sort"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Sort expression such as \"created_timestamp|desc\""
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "includeHidden"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Include previously hidden alerts (CrowdStrike defaults this to true)"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-15",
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
                children: "alertIds"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Composite alert IDs matching the query, ready for Get Alert Details"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "count"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of alert IDs returned"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pagination"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Pagination metadata (limit, offset, total)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "limit"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Page size used for the query"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "offset"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Offset returned by CrowdStrike"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "total"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Total records available"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "crowdstrike-query-cases",
      children: "CrowdStrike Query Cases"
    }), "\n", _jsx(_components.p, {
      children: "Search CrowdStrike Falcon Case Management cases with a Falcon Query Language filter and return their IDs (GET /cases/queries/cases/v1). Case Management supersedes the CrowdScore Incidents API, which CrowdStrike has removed from its published API spec. Requires the \"Cases: Read\" API scope."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-16",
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
                children: "clientId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "clientSecret"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client secret"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "cloud"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon cloud region"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "filter"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Falcon Query Language filter. Exact-match fields include cid and id; wildcard fields include assigned_to_name and assigned_to_uuid; range fields include created_timestamp and updated_timestamp."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "q"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Free-text search across all case metadata"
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
              children: "Maximum number of case IDs to return (max 10000, default 100)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "offset"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Pagination offset for the case query"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "sort"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Sort expression such as \"created_timestamp|desc\" or \"status|asc\""
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-16",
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
                children: "caseIds"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Case IDs matching the query"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "count"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of case IDs returned"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pagination"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Pagination metadata (limit, offset, total)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "limit"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Page size used for the query"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "offset"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Offset returned by CrowdStrike"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "total"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Total records available"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "crowdstrike-query-host-groups",
      children: "CrowdStrike Query Host Groups"
    }), "\n", _jsx(_components.p, {
      children: "Search CrowdStrike Falcon host groups with a Falcon Query Language filter and return their IDs (GET /devices/queries/host-groups/v1). Requires the \"Host groups: Read\" API scope."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-17",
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
                children: "clientId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "clientSecret"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client secret"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "cloud"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon cloud region"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "filter"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Falcon Query Language filter over host group fields"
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
              children: "Maximum number of host group IDs to return (1-5000)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "offset"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Pagination offset for the host group query"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "sort"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Sort expression such as \"name.asc\" or \"modified_timestamp.desc\""
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-17",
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
                children: "hostGroupIds"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Host group IDs matching the query"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "count"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of host group IDs returned"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pagination"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Pagination metadata (limit, offset, total)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "limit"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Page size used for the query"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "offset"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Offset returned by CrowdStrike"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "total"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Total records available"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "crowdstrike-query-indicators",
      children: "CrowdStrike Query Indicators"
    }), "\n", _jsx(_components.p, {
      children: "Search custom CrowdStrike Falcon indicators of compromise (IOCs) with a Falcon Query Language filter and return their IDs (GET /iocs/queries/indicators/v1). Requires the \"IOC Management: Read\" API scope."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-18",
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
                children: "clientId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "clientSecret"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client secret"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "cloud"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon cloud region"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "filter"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Falcon Query Language filter over IOC fields"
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
              children: "Maximum number of IOC IDs to return (default 100). CrowdStrike publishes no maximum for this endpoint; Sim caps it at 500 to keep a single request bounded"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "offset"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Pagination offset. Mutually exclusive with the after cursor; use after beyond 10,000 IOCs."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "after"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Pagination cursor from a previous response. Mutually exclusive with offset."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "sort"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Sort expression. Supported fields include action, applied_globally, created_by, created_on, expiration, expired, modified_by, modified_on, severity_number, source, type, and value."
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-18",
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
                children: "indicatorIds"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "IOC IDs matching the query"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "count"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of IOC IDs returned"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pagination"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Pagination metadata (limit, offset, total, after)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "limit"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Page size used for the query"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "offset"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Offset returned by CrowdStrike"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "total"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Total records available"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "after"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor for the next page"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "crowdstrike-query-sensors",
      children: "CrowdStrike Query Sensors"
    }), "\n", _jsx(_components.p, {
      children: "Search CrowdStrike Identity Protection sensors -- the domain controllers Falcon Identity Protection monitors, not Falcon endpoint sensors -- and return their device IDs (GET /identity-protection/queries/devices/v1). Sort uses the dot form, for example status.desc. Requires the \"Identity Protection Entities: Read\" API scope, a separate entitlement from Hosts and Alerts."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-19",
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
                children: "clientId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "clientSecret"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client secret"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "cloud"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon cloud region"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "filter"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Falcon Query Language filter for identity sensor search"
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
              children: "Maximum number of sensor records to return"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "offset"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Pagination offset for the identity sensor query"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "sort"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Sort expression for identity sensor results"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-19",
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
                children: "sensors"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Matching CrowdStrike identity sensor records"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "agentVersion"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sensor agent version"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "cid"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "CrowdStrike customer identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "deviceId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sensor device identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "heartbeatTime"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Last heartbeat timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hostname"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sensor hostname"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "idpPolicyId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Assigned Identity Protection policy ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "idpPolicyName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Assigned Identity Protection policy name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "ipAddress"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sensor local IP address"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "kerberosConfig"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Kerberos configuration status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "ldapConfig"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "LDAP configuration status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "ldapsConfig"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "LDAPS configuration status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "machineDomain"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Machine domain"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "ntlmConfig"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "NTLM configuration status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "osVersion"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Operating system version"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "rdpToDcConfig"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "RDP to domain controller configuration status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "smbToDcConfig"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "SMB to domain controller configuration status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "status"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sensor protection status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "statusCauses"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Documented causes behind the current status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "tiEnabled"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Threat intelligence enablement status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "count"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of sensors returned"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pagination"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Pagination metadata (limit, offset, total)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "limit"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Page size used for the query"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "offset"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Offset returned by CrowdStrike"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "total"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Total records available"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "errors"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Errors CrowdStrike returned alongside a partially successful response"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "code"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "CrowdStrike error code"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Identifier the error applies to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Error message"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "crowdstrike-query-vulnerabilities",
      children: "CrowdStrike Query Vulnerabilities"
    }), "\n", _jsx(_components.p, {
      children: "Search CrowdStrike Falcon Spotlight vulnerabilities with a required Falcon Query Language filter and return their IDs (GET /spotlight/queries/vulnerabilities/v1). Requires the spotlight-vulnerabilities:read API scope, shown as \"Vulnerabilities: Read\" in the Falcon API client UI."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-20",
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
                children: "clientId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "clientSecret"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client secret"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "cloud"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon cloud region"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "filter"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Falcon Query Language filter (required by Spotlight). Filterable fields include status, aid, cid, last_seen_within, cve.id, cve.severity, cve.exprt_rating, cve.is_cisa_kev, cve.base_score, host_info.platform_name, host_info.groups, host_info.tags, host_info.internet_exposure, and suppression_info.is_suppressed."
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
              children: "Maximum number of vulnerability IDs to return (1-400, default 100)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "after"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Pagination cursor from a previous response. Spotlight does not support offset."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "sort"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Sort expression such as \"updated_timestamp|desc\" or \"closed_timestamp|asc\""
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-20",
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
                children: "vulnerabilityIds"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Spotlight vulnerability IDs matching the query"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "count"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of vulnerability IDs returned"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pagination"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Cursor pagination metadata (limit, total, after)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "limit"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Page size used for the query"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "total"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Total records available"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "after"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor for the next page"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "crowdstrike-update-alerts",
      children: "CrowdStrike Update Alerts"
    }), "\n", _jsx(_components.p, {
      children: "Update CrowdStrike Falcon alerts by composite ID: change status, assign or unassign an analyst, add or remove tags, append a comment, or toggle visibility (PATCH /alerts/entities/alerts/v3). This modifies live alerts in the Falcon console. Requires the \"Alerts: Write\" API scope."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-21",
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
                children: "clientId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "clientSecret"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client secret"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "cloud"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon cloud region"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "compositeIds"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "JSON array of CrowdStrike composite alert IDs to update"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "updateStatus"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "New alert status: new, in_progress, reopened, or closed"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "assignToUuid"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Assign the alert to this Falcon user UUID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "assignToUserId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsxs(_components.td, {
              children: ["Assign the alert to this Falcon user ID, such as ", _jsx(_components.a, {
                href: "mailto:user@example.com",
                children: "user@example.com"
              })]
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "assignToName"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Assign the alert to this Falcon username, such as John Doe"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "unassign"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Clear the assigned user UUID, user ID, and username from the alert"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "appendComment"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Comment to append to the alert in the Falcon console"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "addTag"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Tag to add to the alert"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "removeTag"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Tag to remove from the alert"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "removeTagsByPrefix"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Remove every tag on the alert that starts with this prefix"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "showInUi"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Whether the alert is displayed in the Falcon console"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "actionParameters"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Raw JSON array of additional CrowdStrike action parameters, each shaped { \"name\": string, \"value\": string }"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "includeHidden"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Include previously hidden alerts (CrowdStrike defaults this to true)"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-21",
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
                children: "updatedIds"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Composite alert IDs the update was submitted for"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "count"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of alerts the update was submitted for"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "errors"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Errors CrowdStrike returned alongside a partially successful response"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "code"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "CrowdStrike error code"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Identifier the error applies to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Error message"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "crowdstrike-update-indicators",
      children: "CrowdStrike Update Indicators"
    }), "\n", _jsx(_components.p, {
      children: "Update custom CrowdStrike Falcon indicators of compromise by ID (PATCH /iocs/entities/indicators/v1). DESTRUCTIVE: omitted fields may be cleared, so read each indicator with crowdstrike_get_indicator_details first and resend its full field set with your edits applied. Changing action or scope changes prevention behavior fleet-wide. type and value are immutable. Requires the \"IOC Management: Write\" API scope."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-22",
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
                children: "clientId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "clientSecret"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon API client secret"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "cloud"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "CrowdStrike Falcon cloud region"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "indicators"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "JSON array of indicators to update. Each entry requires id, and should also repeat every field it wants to keep: an updatable field the entry omits may be cleared. Updatable fields: action, severity, description, source, tags (array), platforms (array), applied_globally (boolean), host_groups (array), expiration (ISO 8601), mobile_action, metadata ({ filename }). type and value cannot be changed."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "comment"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Audit comment explaining why these indicators were updated"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "retrodetects"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Whether to generate retroactive detections for the updated indicators"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "ignoreWarnings"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Whether to apply the updates even when CrowdStrike returns warnings"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-22",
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
                children: "indicators"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Updated CrowdStrike indicator records"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Indicator identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "type"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Indicator type"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "value"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Indicator value"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "action"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Action taken when the indicator matches"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "mobileAction"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Action taken on mobile platforms when the indicator matches"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "severity"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Indicator severity"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Indicator description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "source"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Indicator source"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "appliedGlobally"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the indicator applies to all hosts"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "platforms"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Platforms the indicator applies to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hostGroups"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Host group IDs the indicator is scoped to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "tags"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Tags applied to the indicator"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "expiration"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Indicator expiration timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "expired"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the indicator has expired"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "deleted"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the indicator is deleted"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "fromParent"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the indicator was inherited from a parent CID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "parentCidName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Parent CID name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "createdBy"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User who created the indicator"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "createdOn"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Indicator creation timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "modifiedBy"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User who last modified the indicator"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "modifiedOn"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Indicator modification timestamp"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "metadata"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "File metadata CrowdStrike resolved for the indicator"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "avHits"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Antivirus hit count"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "companyName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Company name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "fileDescription"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "File description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "fileVersion"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "File version"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "filename"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "File name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "originalFilename"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Original file name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "productName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Product name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "productVersion"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Product version"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "signed"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the file is signed"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "count"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of indicators updated"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "errors"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Errors CrowdStrike returned alongside a partially successful response"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "code"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "CrowdStrike error code"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Identifier the error applies to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Error message"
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
