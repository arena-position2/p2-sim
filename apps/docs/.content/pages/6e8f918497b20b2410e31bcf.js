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
        href: "https://www.vanta.com/",
        children: "Vanta"
      }), " is a trust management platform that automates security and compliance for frameworks like SOC 2, ISO 27001, HIPAA, and GDPR. It continuously monitors your infrastructure, people, and vendors through automated tests, and centralizes the evidence auditors need."]
    }), "\n", _jsx(_components.p, {
      children: "With the Vanta integration in Sim, you can:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Monitor compliance posture"
        }), ": List frameworks with control, document, and test completion counts, and drill into individual controls and their mapped tests and evidence documents."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Triage failing tests"
        }), ": List automated compliance tests by status, framework, integration, or category, and pull the exact failing resource entities that need remediation."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Manage evidence documents"
        }), ": List and inspect evidence documents, upload evidence files with descriptions and effective dates, download previously uploaded files, and submit document collections for auditor review."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Track people and security tasks"
        }), ": List people with employment status, group membership, and outstanding security tasks (trainings, policy acceptance, background checks, device monitoring)."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Review policies and vendors"
        }), ": Check policy approval status and versions, and track vendors with risk levels, contract dates, and security review schedules."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Stay on top of vulnerabilities"
        }), ": List vulnerabilities with severity and SLA deadline filters, review remediation history, and inspect the vulnerable assets behind each finding."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Watch device compliance"
        }), ": List monitored computers with screenlock, disk encryption, password manager, and antivirus check outcomes."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Manage risk scenarios"
        }), ": Query risk register scenarios with likelihood/impact scores, treatment decisions, and review status."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Create a ", _jsx(_components.strong, {
        children: "Manage Vanta"
      }), " application in Vanta's Developer Console, then add a Vanta credential in Sim with its client ID, client secret, and deployment. Select that saved credential in your Vanta blocks. Sim stores the credentials securely and obtains access tokens automatically; there is no browser authorization redirect or shared Sim OAuth application to configure."]
    }), "\n", _jsxs(_components.p, {
      children: ["Standard Vanta deployments, including US, EU, and AU tenants, use ", _jsx(_components.code, {
        children: "api.vanta.com"
      }), "; Vanta Gov uses ", _jsx(_components.code, {
        children: "api.vanta-gov.com"
      }), ". Read operations require ", _jsx(_components.code, {
        children: "vanta-api.all:read"
      }), "; submitting documents also requires ", _jsx(_components.code, {
        children: "vanta-api.all:write"
      }), "; evidence uploads require ", _jsx(_components.code, {
        children: "vanta-api.documents:upload"
      }), ". Grant the scopes needed for your workflows when creating the application. See ", _jsx(_components.a, {
        href: "https://developer.vanta.com/reference/manage-vanta/overview",
        children: "Vanta's authentication documentation"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "The first successful connection sets this application's permissions in Sim. Every connection to that application must always use the same permissions, including after tokens expire or credentials are reconnected. Leave permissions blank on reconnect to retain the current choice. To choose different permissions, create a separate Manage Vanta application and connect it in Sim."
    }), "\n", _jsx(_components.p, {
      children: "If your workflow entered credentials directly on a Vanta block, create and select a saved Vanta credential before running it again. Use a dedicated Vanta application for Sim: Vanta allows one active access token per application, so another client obtaining a new token can invalidate Sim's token."
    }), "\n", "\n", _jsx(_components.h2, {
      id: "usage-instructions",
      children: "Use the block"
    }), "\n", _jsx(_components.p, {
      children: "Monitor compliance frameworks, controls, and automated tests; find failing test entities; manage evidence documents including file upload, download, and submission; and track people, policies, vendors, monitored computers, vulnerabilities, and risk scenarios. Select a saved Vanta credential created with your Vanta application client ID and client secret."
    }), "\n", _jsx(_components.h2, {
      id: "actions",
      children: "Actions"
    }), "\n", _jsx(_components.h3, {
      id: "vanta-list-frameworks",
      children: "Vanta List Frameworks"
    }), "\n", _jsx(_components.p, {
      children: "List the compliance frameworks (e.g., SOC 2, ISO 27001) available in a Vanta account with completion counts"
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
                children: "pageSize"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Maximum number of items per page (1-100, default 10)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageCursor"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Pagination cursor: pass the endCursor from the previous response to fetch the next page"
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
                children: "frameworks"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Frameworks in the Vanta account"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The framework's unique ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "displayName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The framework's display name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "shorthandName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The short version of the framework's name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The framework's description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "numControlsCompleted"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of completed controls in the framework"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "numControlsTotal"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Total number of controls in the framework"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "numDocumentsPassing"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of passing documents in the framework"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "numDocumentsTotal"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Total number of documents in the framework"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "numTestsPassing"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of passing tests in the framework"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "numTestsTotal"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Total number of tests in the framework"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageInfo"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Cursor pagination info for the returned page; pass endCursor as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "startCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the start of the current page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "endCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the end of the current page; pass as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasNextPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether another page exists after this one"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasPreviousPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether a page exists before this one"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-get-framework",
      children: "Vanta Get Framework"
    }), "\n", _jsx(_components.p, {
      children: "Get a Vanta compliance framework by ID, including its requirement categories and mapped controls"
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
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "frameworkId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Unique ID of the framework (e.g., soc2)"
            })]
          })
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
                children: "framework"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The requested framework with requirement categories"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The framework's unique ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "displayName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The framework's display name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "shorthandName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The short version of the framework's name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The framework's description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "numControlsCompleted"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of completed controls in the framework"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "numControlsTotal"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Total number of controls in the framework"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "numDocumentsPassing"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of passing documents in the framework"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "numDocumentsTotal"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Total number of documents in the framework"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "numTestsPassing"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of passing tests in the framework"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "numTestsTotal"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Total number of tests in the framework"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "requirementCategories"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "The framework's requirement categories, each with requirements and mapped controls"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Requirement category ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Requirement category name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "shorthand"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Requirement category short name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "requirements"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Requirements in this category, each listing its mapped controls"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Requirement ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Requirement name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "shorthand"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Requirement shorthand"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Requirement description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "controls"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Controls mapped to the requirement"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Control ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "externalId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "External control ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Control name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Control description"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-list-framework-controls",
      children: "Vanta List Framework Controls"
    }), "\n", _jsx(_components.p, {
      children: "List the controls that belong to a specific Vanta compliance framework"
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
                children: "frameworkId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Unique ID of the framework (e.g., soc2)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageSize"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Maximum number of items per page (1-100, default 10)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageCursor"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Pagination cursor: pass the endCursor from the previous response to fetch the next page"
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
                children: "controls"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Controls belonging to the framework"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The control's unique ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "externalId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The control's external ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The control's name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The control's description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "source"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The control source, either \"Vanta\" or \"Custom\""
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "domains"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Security domains the control belongs to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "owner"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The control's owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique ID of the owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "displayName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Display name of the owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "emailAddress"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Email address of the owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "role"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The control's GDPR role, if applicable"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "customFields"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Custom field values configured in the Vanta instance"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "label"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Custom field label"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "value"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Custom field value (string or list of strings)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "creationDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "When the control was created (null for Vanta library controls)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "modificationDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "When the control was last modified (null for Vanta library controls)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageInfo"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Cursor pagination info for the returned page; pass endCursor as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "startCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the start of the current page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "endCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the end of the current page; pass as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasNextPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether another page exists after this one"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasPreviousPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether a page exists before this one"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-list-controls",
      children: "Vanta List Controls"
    }), "\n", _jsx(_components.p, {
      children: "List the security controls in a Vanta account, optionally filtered by framework"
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
                children: "frameworkMatchesAny"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Comma-separated framework IDs to filter controls by (e.g., soc2,iso27001)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageSize"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Maximum number of items per page (1-100, default 10)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageCursor"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Pagination cursor: pass the endCursor from the previous response to fetch the next page"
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
                children: "controls"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Controls matching the filters"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The control's unique ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "externalId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The control's external ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The control's name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The control's description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "source"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The control source, either \"Vanta\" or \"Custom\""
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "domains"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Security domains the control belongs to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "owner"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The control's owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique ID of the owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "displayName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Display name of the owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "emailAddress"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Email address of the owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "role"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The control's GDPR role, if applicable"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "customFields"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Custom field values configured in the Vanta instance"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "label"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Custom field label"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "value"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Custom field value (string or list of strings)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "creationDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "When the control was created (null for Vanta library controls)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "modificationDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "When the control was last modified (null for Vanta library controls)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageInfo"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Cursor pagination info for the returned page; pass endCursor as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "startCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the start of the current page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "endCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the end of the current page; pass as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasNextPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether another page exists after this one"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasPreviousPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether a page exists before this one"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-get-control",
      children: "Vanta Get Control"
    }), "\n", _jsx(_components.p, {
      children: "Get a Vanta security control by ID, including its status and evidence pass/fail counts"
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
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "controlId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Unique ID of the control"
            })]
          })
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
                children: "control"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The requested control with status and evidence counts"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The control's unique ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "externalId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The control's external ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The control's name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The control's description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "source"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The control source, either \"Vanta\" or \"Custom\""
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "domains"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Security domains the control belongs to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "owner"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The control's owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique ID of the owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "displayName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Display name of the owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "emailAddress"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Email address of the owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "role"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The control's GDPR role, if applicable"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "customFields"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Custom field values configured in the Vanta instance"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "label"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Custom field label"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "value"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Custom field value (string or list of strings)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "creationDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "When the control was created (null for Vanta library controls)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "modificationDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "When the control was last modified (null for Vanta library controls)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "note"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "A user-created note for the control"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "status"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Control status (NO_EVIDENCE_MAPPED, NOT_STARTED, IN_PROGRESS, or COMPLETED)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "numDocumentsPassing"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of passing documents linked to the control"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "numDocumentsTotal"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Total number of documents linked to the control"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "numTestsPassing"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of passing tests linked to the control"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "numTestsTotal"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Total number of tests linked to the control"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-list-control-tests",
      children: "Vanta List Control Tests"
    }), "\n", _jsx(_components.p, {
      children: "List the automated tests mapped to a specific Vanta control"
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
                children: "controlId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Unique ID of the control"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageSize"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Maximum number of items per page (1-100, default 10)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageCursor"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Pagination cursor: pass the endCursor from the previous response to fetch the next page"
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
                children: "tests"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Tests mapped to the control"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The test's unique ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The test's name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The test's description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "failureDescription"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The test's failure description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "remediationDescription"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The test's remediation description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "category"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The test's category"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "status"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Test run status (OK, DEACTIVATED, NEEDS_ATTENTION, IN_PROGRESS, INVALID, or NOT_APPLICABLE)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "integrations"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "The test's third-party integration dependencies"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "lastTestRunDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Timestamp of the last test run"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "latestFlipDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Most recent date the test flipped status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "version"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The test's version"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "major"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Major version number"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "minor"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Minor version number"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "deactivatedStatusInfo"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The test's deactivation status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "isDeactivated"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the test is deactivated"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "deactivatedReason"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Reason for deactivation"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "lastUpdatedDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date of the last deactivation status update"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "remediationStatusInfo"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The test's remediation status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "status"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Remediation status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "soonestRemediateByDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Soonest remediate-by date"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "itemCount"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of items needing remediation"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "owner"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The test's owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique ID of the owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "displayName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Display name of the owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "emailAddress"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Email address of the owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageInfo"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Cursor pagination info for the returned page; pass endCursor as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "startCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the start of the current page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "endCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the end of the current page; pass as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasNextPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether another page exists after this one"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasPreviousPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether a page exists before this one"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-list-control-documents",
      children: "Vanta List Control Documents"
    }), "\n", _jsx(_components.p, {
      children: "List the evidence documents mapped to a specific Vanta control"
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
                children: "controlId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Unique ID of the control"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageSize"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Maximum number of items per page (1-100, default 10)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageCursor"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Pagination cursor: pass the endCursor from the previous response to fetch the next page"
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
                children: "documents"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Documents mapped to the control"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The document's unique ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "title"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The document's title"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The document's description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "category"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The document's category"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "ownerId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User ID of the document's owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "isSensitive"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the document is sensitive"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "uploadStatus"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Document status (\"Needs document\", \"Needs update\", \"Not relevant\", or \"OK\")"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "uploadStatusDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date the upload status last changed"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "url"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "URL to view the document within Vanta"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageInfo"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Cursor pagination info for the returned page; pass endCursor as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "startCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the start of the current page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "endCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the end of the current page; pass as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasNextPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether another page exists after this one"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasPreviousPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether a page exists before this one"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-list-tests",
      children: "Vanta List Tests"
    }), "\n", _jsx(_components.p, {
      children: "List the automated compliance tests in a Vanta account, with filters for status, framework, integration, control, owner, and category"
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
                children: "statusFilter"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Filter by test status: OK, DEACTIVATED, NEEDS_ATTENTION, IN_PROGRESS, INVALID, or NOT_APPLICABLE"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "frameworkFilter"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Filter by framework ID (e.g., soc2)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "integrationFilter"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Filter by integration ID (e.g., aws)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "controlFilter"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Filter by control ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "ownerFilter"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Filter by owner user ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "categoryFilter"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Filter by test category (e.g., ACCOUNTS_ACCESS, COMPUTERS, INFRASTRUCTURE, POLICIES, VULNERABILITY_MANAGEMENT)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "isInRollout"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Filter by whether the test is in rollout"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageSize"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Maximum number of items per page (1-100, default 10)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageCursor"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Pagination cursor: pass the endCursor from the previous response to fetch the next page"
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
                children: "tests"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Tests matching the filters"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The test's unique ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The test's name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The test's description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "failureDescription"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The test's failure description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "remediationDescription"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The test's remediation description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "category"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The test's category"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "status"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Test run status (OK, DEACTIVATED, NEEDS_ATTENTION, IN_PROGRESS, INVALID, or NOT_APPLICABLE)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "integrations"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "The test's third-party integration dependencies"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "lastTestRunDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Timestamp of the last test run"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "latestFlipDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Most recent date the test flipped status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "version"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The test's version"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "major"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Major version number"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "minor"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Minor version number"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "deactivatedStatusInfo"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The test's deactivation status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "isDeactivated"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the test is deactivated"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "deactivatedReason"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Reason for deactivation"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "lastUpdatedDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date of the last deactivation status update"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "remediationStatusInfo"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The test's remediation status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "status"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Remediation status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "soonestRemediateByDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Soonest remediate-by date"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "itemCount"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of items needing remediation"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "owner"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The test's owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique ID of the owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "displayName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Display name of the owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "emailAddress"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Email address of the owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageInfo"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Cursor pagination info for the returned page; pass endCursor as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "startCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the start of the current page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "endCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the end of the current page; pass as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasNextPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether another page exists after this one"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasPreviousPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether a page exists before this one"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-get-test",
      children: "Vanta Get Test"
    }), "\n", _jsx(_components.p, {
      children: "Get a Vanta automated compliance test by ID, including its status and remediation info"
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
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "testId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Unique ID of the test (e.g., test-aws-cloudtrail-enabled)"
            })]
          })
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
                children: "test"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The requested test"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The test's unique ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The test's name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The test's description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "failureDescription"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The test's failure description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "remediationDescription"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The test's remediation description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "category"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The test's category"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "status"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Test run status (OK, DEACTIVATED, NEEDS_ATTENTION, IN_PROGRESS, INVALID, or NOT_APPLICABLE)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "integrations"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "The test's third-party integration dependencies"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "lastTestRunDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Timestamp of the last test run"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "latestFlipDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Most recent date the test flipped status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "version"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The test's version"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "major"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Major version number"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "minor"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Minor version number"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "deactivatedStatusInfo"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The test's deactivation status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "isDeactivated"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the test is deactivated"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "deactivatedReason"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Reason for deactivation"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "lastUpdatedDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date of the last deactivation status update"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "remediationStatusInfo"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The test's remediation status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "status"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Remediation status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "soonestRemediateByDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Soonest remediate-by date"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "itemCount"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Number of items needing remediation"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "owner"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The test's owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique ID of the owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "displayName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Display name of the owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "emailAddress"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Email address of the owner"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-list-test-entities",
      children: "Vanta List Test Entities"
    }), "\n", _jsx(_components.p, {
      children: "List the failing or deactivated resource entities for a specific Vanta test, useful for finding exactly which resources need remediation"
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
                children: "testId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Unique ID of the test (e.g., test-aws-cloudtrail-enabled)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "entityStatus"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Filter entities by status: FAILING or DEACTIVATED"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageSize"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Maximum number of items per page (1-100, default 10)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageCursor"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Pagination cursor: pass the endCursor from the previous response to fetch the next page"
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
                children: "entities"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Resource entities for the test"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Identifier of the entity"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "entityStatus"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Entity status (FAILING or DEACTIVATED)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "displayName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Display name of the entity"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "responseType"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Response type of the entity"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "deactivatedReason"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Reason for deactivation"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "createdDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date the entity was first detected"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "lastUpdatedDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date of the last update to the entity"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageInfo"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Cursor pagination info for the returned page; pass endCursor as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "startCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the start of the current page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "endCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the end of the current page; pass as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasNextPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether another page exists after this one"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasPreviousPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether a page exists before this one"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-list-documents",
      children: "Vanta List Documents"
    }), "\n", _jsx(_components.p, {
      children: "List the evidence documents in a Vanta account, optionally filtered by framework or document status"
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
                children: "frameworkMatchesAny"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Comma-separated framework IDs to filter documents by (e.g., soc2,iso27001)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "statusMatchesAny"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Comma-separated document statuses to filter by: \"Needs document\", \"Needs update\", \"Not relevant\", \"OK\""
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageSize"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Maximum number of items per page (1-100, default 10)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageCursor"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Pagination cursor: pass the endCursor from the previous response to fetch the next page"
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
                children: "documents"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Documents matching the filters"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The document's unique ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "title"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The document's title"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The document's description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "category"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The document's category"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "ownerId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User ID of the document's owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "isSensitive"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the document is sensitive"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "uploadStatus"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Document status (\"Needs document\", \"Needs update\", \"Not relevant\", or \"OK\")"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "uploadStatusDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date the upload status last changed"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "url"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "URL to view the document within Vanta"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageInfo"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Cursor pagination info for the returned page; pass endCursor as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "startCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the start of the current page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "endCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the end of the current page; pass as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasNextPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether another page exists after this one"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasPreviousPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether a page exists before this one"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-get-document",
      children: "Vanta Get Document"
    }), "\n", _jsx(_components.p, {
      children: "Get a Vanta evidence document by ID, including its renewal schedule and deactivation status"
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
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "documentId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Unique ID of the document"
            })]
          })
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
                children: "document"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The requested document"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The document's unique ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "title"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The document's title"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The document's description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "category"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The document's category"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "ownerId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User ID of the document's owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "isSensitive"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the document is sensitive"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "uploadStatus"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Document status (\"Needs document\", \"Needs update\", \"Not relevant\", or \"OK\")"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "uploadStatusDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date the upload status last changed"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "url"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "URL to view the document within Vanta"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "note"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "A user note for the document"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "nextRenewalDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "When the document needs to be renewed"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "renewalCadence"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "How often the document must be renewed"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "reminderWindow"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Reminder window ahead of the renewal date (P0D, P1D, P1W, P1M, or P3M)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "subscribers"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Emails subscribed to the document"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "deactivatedStatus"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The document's deactivation status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "isDeactivated"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the document is deactivated"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "reason"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Reason the document was deactivated"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "creationDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date the document was deactivated"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "expiration"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date the deactivation expires"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-list-document-uploads",
      children: "Vanta List Document Uploads"
    }), "\n", _jsx(_components.p, {
      children: "List the files uploaded to a specific Vanta evidence document"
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
                children: "documentId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Unique ID of the document"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageSize"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Maximum number of items per page (1-100, default 10)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageCursor"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Pagination cursor: pass the endCursor from the previous response to fetch the next page"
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
                children: "uploads"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Files uploaded to the document"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique ID of the uploaded file"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "fileName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "File name of the upload"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "title"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Title of the upload"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Description of the upload"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "mimeType"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "MIME type of the uploaded file"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "uploadedBy"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Actor who uploaded the file (a user or an application)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Actor ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "type"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Actor type (USER or APPLICATION)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "creationDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date the file was uploaded"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "updatedDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date the file was last updated"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "deletionDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date the file was deleted (null if not deleted)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "effectiveDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The file's effective date"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "url"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The file's URL"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageInfo"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Cursor pagination info for the returned page; pass endCursor as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "startCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the start of the current page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "endCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the end of the current page; pass as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasNextPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether another page exists after this one"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasPreviousPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether a page exists before this one"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-upload-document-file",
      children: "Vanta Upload Document File"
    }), "\n", _jsx(_components.p, {
      children: "Upload an evidence file to a Vanta document. Requires credentials with the vanta-api.documents:upload scope."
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
                children: "documentId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Unique ID of the document to attach the file to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "file"
              })
            }), _jsx(_components.td, {
              children: "file"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "The evidence file to upload"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "fileName"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Optional file name override"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "mimeType"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "MIME type of the file (e.g., application/pdf). Applies only to the base64 upload path; a file from the File input always sends the content type resolved from storage."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "description"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Description of the uploaded evidence (e.g., \"Q3 access review evidence\")"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "effectiveAtDate"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "ISO 8601 date indicating when the document is effective from"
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
                children: "upload"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Metadata of the uploaded file"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique ID of the uploaded file"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "fileName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "File name of the upload"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "title"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Title of the upload"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Description of the upload"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "mimeType"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "MIME type of the uploaded file"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "uploadedBy"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Actor who uploaded the file (a user or an application)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Actor ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "type"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Actor type (USER or APPLICATION)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "creationDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date the file was uploaded"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "updatedDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date the file was last updated"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "deletionDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date the file was deleted (null if not deleted)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "effectiveDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The file's effective date"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "url"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The file's URL"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-download-document-file",
      children: "Vanta Download Document File"
    }), "\n", _jsx(_components.p, {
      children: "Download a file previously uploaded to a Vanta evidence document and store it in execution files"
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
                children: "documentId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Unique ID of the document"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "uploadedFileId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Unique ID of the uploaded file (from List Document Uploads)"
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
                children: "file"
              })
            }), _jsx(_components.td, {
              children: "file"
            }), _jsx(_components.td, {
              children: "Downloaded file stored in execution files"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "name"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Name of the downloaded file"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "mimeType"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "MIME type of the downloaded file"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "size"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Size of the downloaded file in bytes"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-submit-document",
      children: "Vanta Submit Document"
    }), "\n", _jsx(_components.p, {
      children: "Submit a Vanta document collection for review so uploaded evidence becomes visible to auditors. Requires credentials with write access."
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
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "documentId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Unique ID of the document to submit"
            })]
          })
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
                children: "documentId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "ID of the submitted document"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "submitted"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the document collection was submitted"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-list-people",
      children: "Vanta List People"
    }), "\n", _jsx(_components.p, {
      children: "List the people tracked in a Vanta account with employment status, group membership, and security task completion"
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
                children: "emailAndNameFilter"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Filter people by email address or name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "employmentStatus"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Filter by employment status: UPCOMING, CURRENT, ON_LEAVE, INACTIVE, or FORMER"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "groupIdsMatchesAny"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Comma-separated group IDs to filter people by"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "tasksSummaryStatusMatchesAny"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Comma-separated task summary statuses to filter by: NONE, DUE_SOON, OVERDUE, COMPLETE, PAUSED, OFFBOARDING_DUE_SOON, OFFBOARDING_OVERDUE, OFFBOARDING_COMPLETE"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "taskTypeMatchesAny"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Comma-separated task types to filter by: COMPLETE_TRAININGS, ACCEPT_POLICIES, COMPLETE_CUSTOM_TASKS, COMPLETE_CUSTOM_OFFBOARDING_TASKS, INSTALL_DEVICE_MONITORING, COMPLETE_BACKGROUND_CHECKS"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "taskStatusMatchesAny"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Comma-separated task statuses to filter by: COMPLETE, DUE_SOON, OVERDUE, NONE"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageSize"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Maximum number of items per page (1-100, default 10)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageCursor"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Pagination cursor: pass the endCursor from the previous response to fetch the next page"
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
                children: "people"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "People matching the filters"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The person's unique ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "userId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "ID of the associated Vanta user account, if one exists"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "emailAddress"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The person's email address"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "name"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The person's name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "first"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "First (given) name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "last"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Last (family) name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "display"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Display name used in Vanta"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "employment"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The person's employment information"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "status"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Employment status (UPCOMING, CURRENT, ON_LEAVE, INACTIVE, or FORMER)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "startDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Employment start date"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "endDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Employment end date, if present"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "jobTitle"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Job title"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "leaveInfo"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The person's active or upcoming leave, if any"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "status"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Leave status (ACTIVE or UPCOMING)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "startDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Start of the leave"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "endDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "End of the leave (null implies indefinite leave)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "groupIds"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "IDs of the groups the person belongs to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "tasksSummary"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Aggregated status of the person's tasks"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "status"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Overall task status (e.g., NONE, DUE_SOON, OVERDUE, COMPLETE, PAUSED, or an OFFBOARDING_* variant)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "dueDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Due date of the person's earliest-due task"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "completionDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date the person's tasks were completed"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageInfo"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Cursor pagination info for the returned page; pass endCursor as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "startCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the start of the current page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "endCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the end of the current page; pass as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasNextPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether another page exists after this one"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasPreviousPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether a page exists before this one"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-get-person",
      children: "Vanta Get Person"
    }), "\n", _jsx(_components.p, {
      children: "Get a person tracked in Vanta by ID, including employment, leave, and security task status"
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
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "personId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Unique ID of the person"
            })]
          })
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
                children: "person"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The requested person"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The person's unique ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "userId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "ID of the associated Vanta user account, if one exists"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "emailAddress"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The person's email address"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "name"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The person's name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "first"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "First (given) name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "last"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Last (family) name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "display"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Display name used in Vanta"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "employment"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The person's employment information"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "status"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Employment status (UPCOMING, CURRENT, ON_LEAVE, INACTIVE, or FORMER)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "startDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Employment start date"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "endDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Employment end date, if present"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "jobTitle"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Job title"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "leaveInfo"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The person's active or upcoming leave, if any"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "status"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Leave status (ACTIVE or UPCOMING)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "startDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Start of the leave"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "endDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "End of the leave (null implies indefinite leave)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "groupIds"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "IDs of the groups the person belongs to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "tasksSummary"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Aggregated status of the person's tasks"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "status"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Overall task status (e.g., NONE, DUE_SOON, OVERDUE, COMPLETE, PAUSED, or an OFFBOARDING_* variant)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "dueDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Due date of the person's earliest-due task"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "completionDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date the person's tasks were completed"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-list-policies",
      children: "Vanta List Policies"
    }), "\n", _jsx(_components.p, {
      children: "List the security policies in a Vanta account with approval status and version info"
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
                children: "pageSize"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Maximum number of items per page (1-100, default 10)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageCursor"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Pagination cursor: pass the endCursor from the previous response to fetch the next page"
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
                children: "policies"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Policies in the Vanta account"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The policy's unique ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The policy's name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The policy's description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "status"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Policy status (OK or NEEDS_REMEDIATION)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "approvedAtDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The policy's most recent approval date, if applicable"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "latestVersionStatus"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Status of the policy's latest version (NOT_STARTED, DRAFT, PENDING_APPROVAL, APPROVED, RENEW_SOON, or EXPIRED)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "latestApprovedVersion"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The latest approved version of the policy, if available"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "versionId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "ID of the latest approved version"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "documents"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Available policy document versions, organized by language"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "language"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Document language"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "slugId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Document slug ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "url"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Document URL"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageInfo"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Cursor pagination info for the returned page; pass endCursor as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "startCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the start of the current page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "endCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the end of the current page; pass as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasNextPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether another page exists after this one"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasPreviousPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether a page exists before this one"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-get-policy",
      children: "Vanta Get Policy"
    }), "\n", _jsx(_components.p, {
      children: "Get a Vanta security policy by ID, including its approval status and latest approved version documents"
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
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "policyId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Unique ID of the policy"
            })]
          })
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
                children: "policy"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The requested policy"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The policy's unique ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The policy's name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The policy's description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "status"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Policy status (OK or NEEDS_REMEDIATION)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "approvedAtDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The policy's most recent approval date, if applicable"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "latestVersionStatus"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Status of the policy's latest version (NOT_STARTED, DRAFT, PENDING_APPROVAL, APPROVED, RENEW_SOON, or EXPIRED)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "latestApprovedVersion"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The latest approved version of the policy, if available"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "versionId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "ID of the latest approved version"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "documents"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Available policy document versions, organized by language"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "language"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Document language"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "slugId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Document slug ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "url"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Document URL"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-list-vendors",
      children: "Vanta List Vendors"
    }), "\n", _jsx(_components.p, {
      children: "List the vendors tracked in a Vanta account with risk levels, contract dates, and security review schedules"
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
                children: "name"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Filter vendors by name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "statusMatchesAny"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Comma-separated vendor statuses to filter by: MANAGED, ARCHIVED, IN_PROCUREMENT"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageSize"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Maximum number of items per page (1-100, default 10)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageCursor"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Pagination cursor: pass the endCursor from the previous response to fetch the next page"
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
                children: "vendors"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Vendors matching the filters"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The vendor's unique ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The vendor's display name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "status"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Vendor status (MANAGED, ARCHIVED, or IN_PROCUREMENT)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "websiteUrl"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The vendor's website URL"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "category"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Display name of the vendor's category"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "servicesProvided"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Services provided by the vendor"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "additionalNotes"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Additional notes about the vendor"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "accountManagerName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The vendor's external account manager name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "accountManagerEmail"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The vendor's external account manager email"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "securityOwnerUserId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Vanta user ID of the vendor's security owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "businessOwnerUserId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Vanta user ID of the vendor's business owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "inherentRiskLevel"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Inherent risk level (CRITICAL, HIGH, MEDIUM, LOW, or UNSCORED)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "residualRiskLevel"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Residual risk level (CRITICAL, HIGH, MEDIUM, LOW, or UNSCORED)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "isRiskAutoScored"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the vendor's risk is automatically scored"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "isVisibleToAuditors"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether auditors can view this vendor"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "riskAttributeIds"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Risk attribute IDs assigned to the vendor"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "vendorHeadquarters"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Country code of the vendor's headquarters"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "contractStartDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date the vendor contract began"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "contractRenewalDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date the vendor contract is up for renewal"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "contractTerminationDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date the vendor contract was terminated"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "contractAmount"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Contract amount for the vendor"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "amount"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Amount of the contract"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "currency"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Currency of the contract"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "nextSecurityReviewDueDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Next due date for a security review"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "lastSecurityReviewCompletionDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Most recent date a security review was completed"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "authDetails"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The vendor's authentication details"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "method"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Authentication method (e.g., SSO, OKTA, USERNAME_PASSWORD)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "passwordMFA"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether passwords require multi-factor authentication"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "passwordMinimumLength"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Minimum password length"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "passwordRequiresNumber"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether passwords require a number"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "passwordRequiresSymbol"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether passwords require a symbol"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "customFields"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Custom field values configured in the Vanta instance"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "label"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Custom field label"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "value"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Custom field value (string or list of strings)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "latestDecision"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The vendor's latest decision (null when no decision has been made)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "status"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Decision status (APPROVED, CONDITIONALLY_APPROVED, or NOT_APPROVED)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "lastUpdatedAt"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "When the decision was last updated"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "linkedTaskTrackerTaskProcurementRequest"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Linked task tracker procurement request, if any"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "url"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "URL of the procurement request"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "service"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Task tracker service"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageInfo"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Cursor pagination info for the returned page; pass endCursor as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "startCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the start of the current page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "endCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the end of the current page; pass as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasNextPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether another page exists after this one"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasPreviousPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether a page exists before this one"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-get-vendor",
      children: "Vanta Get Vendor"
    }), "\n", _jsx(_components.p, {
      children: "Get a Vanta vendor by ID, including risk levels, contract details, and authentication info"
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
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "vendorId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Unique ID of the vendor"
            })]
          })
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
                children: "vendor"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The requested vendor"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The vendor's unique ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The vendor's display name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "status"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Vendor status (MANAGED, ARCHIVED, or IN_PROCUREMENT)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "websiteUrl"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The vendor's website URL"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "category"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Display name of the vendor's category"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "servicesProvided"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Services provided by the vendor"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "additionalNotes"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Additional notes about the vendor"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "accountManagerName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The vendor's external account manager name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "accountManagerEmail"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The vendor's external account manager email"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "securityOwnerUserId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Vanta user ID of the vendor's security owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "businessOwnerUserId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Vanta user ID of the vendor's business owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "inherentRiskLevel"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Inherent risk level (CRITICAL, HIGH, MEDIUM, LOW, or UNSCORED)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "residualRiskLevel"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Residual risk level (CRITICAL, HIGH, MEDIUM, LOW, or UNSCORED)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "isRiskAutoScored"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the vendor's risk is automatically scored"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "isVisibleToAuditors"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether auditors can view this vendor"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "riskAttributeIds"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Risk attribute IDs assigned to the vendor"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "vendorHeadquarters"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Country code of the vendor's headquarters"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "contractStartDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date the vendor contract began"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "contractRenewalDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date the vendor contract is up for renewal"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "contractTerminationDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date the vendor contract was terminated"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "contractAmount"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Contract amount for the vendor"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "amount"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Amount of the contract"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "currency"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Currency of the contract"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "nextSecurityReviewDueDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Next due date for a security review"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "lastSecurityReviewCompletionDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Most recent date a security review was completed"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "authDetails"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The vendor's authentication details"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "method"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Authentication method (e.g., SSO, OKTA, USERNAME_PASSWORD)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "passwordMFA"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether passwords require multi-factor authentication"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "passwordMinimumLength"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Minimum password length"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "passwordRequiresNumber"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether passwords require a number"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "passwordRequiresSymbol"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether passwords require a symbol"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "customFields"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Custom field values configured in the Vanta instance"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "label"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Custom field label"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "value"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Custom field value (string or list of strings)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "latestDecision"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The vendor's latest decision (null when no decision has been made)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "status"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Decision status (APPROVED, CONDITIONALLY_APPROVED, or NOT_APPROVED)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "lastUpdatedAt"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "When the decision was last updated"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "linkedTaskTrackerTaskProcurementRequest"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Linked task tracker procurement request, if any"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "url"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "URL of the procurement request"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "service"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Task tracker service"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-list-monitored-computers",
      children: "Vanta List Monitored Computers"
    }), "\n", _jsx(_components.p, {
      children: "List the monitored computers in a Vanta account with screenlock, disk encryption, password manager, and antivirus check outcomes"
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
                children: "complianceStatusFilterMatchesAny"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Comma-separated compliance issues to filter by: PWM_NOT_INSTALLED, HD_NOT_ENCRYPTED, AV_NOT_INSTALLED, SCREENLOCK_NOT_CONFIGURED, LAST_CHECK_OVER_14_DAYS"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageSize"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Maximum number of items per page (1-100, default 10)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageCursor"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Pagination cursor: pass the endCursor from the previous response to fetch the next page"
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
                children: "computers"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Monitored computers matching the filters"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique identifier of the monitored computer"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "integrationId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Integration that reports this computer"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "lastCheckDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date of the computer's most recent report"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "screenlock"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Screenlock check outcome (PASS, FAIL, IN_PROGRESS, or NA)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "diskEncryption"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Disk encryption check outcome (PASS, FAIL, IN_PROGRESS, or NA)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "passwordManager"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Password manager check outcome (PASS, FAIL, IN_PROGRESS, or NA)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "antivirusInstallation"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Antivirus check outcome (PASS, FAIL, IN_PROGRESS, or NA)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "operatingSystem"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The computer's operating system"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "type"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Operating system type (macOS, linux, or windows)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "version"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Operating system version"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "owner"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The computer's owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique ID of the owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "displayName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Display name of the owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "emailAddress"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Email address of the owner"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "serialNumber"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Serial number of the computer"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "udid"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Universal device ID of the computer"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageInfo"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Cursor pagination info for the returned page; pass endCursor as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "startCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the start of the current page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "endCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the end of the current page; pass as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasNextPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether another page exists after this one"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasPreviousPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether a page exists before this one"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-list-vulnerabilities",
      children: "Vanta List Vulnerabilities"
    }), "\n", _jsx(_components.p, {
      children: "List the vulnerabilities detected across a Vanta account with filters for severity, fixability, SLA deadlines, package, and integration"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-23",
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
                children: "q"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Search query for vulnerabilities"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "severity"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Filter by severity: LOW, MEDIUM, HIGH, or CRITICAL"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "isFixAvailable"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Filter by whether a fix is available"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "isDeactivated"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Filter by whether vulnerability monitoring is deactivated"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "includeVulnerabilitiesWithoutSlas"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Include vulnerabilities that have no SLA deadline"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "packageIdentifier"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Filter by the affected package identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "externalVulnerabilityId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Filter by external vulnerability ID (e.g., a CVE identifier)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "integrationId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Filter by the integration that detected the vulnerability"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "vulnerableAssetId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Filter by the vulnerable asset ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "slaDeadlineAfterDate"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Only include vulnerabilities with an SLA deadline after this ISO 8601 date"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "slaDeadlineBeforeDate"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Only include vulnerabilities with an SLA deadline before this ISO 8601 date"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageSize"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Maximum number of items per page (1-100, default 10)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageCursor"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Pagination cursor: pass the endCursor from the previous response to fetch the next page"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-23",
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
              children: "Vulnerabilities matching the filters"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique identifier of the vulnerability"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Display name of the vulnerability"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Description of the vulnerability"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "severity"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Severity (LOW, MEDIUM, HIGH, or CRITICAL)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "vulnerabilityType"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Vulnerability type (CONFIGURATION, COMMON, or GROUPED)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "integrationId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Integration that scans this vulnerability"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "targetId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "ID of the resource the vulnerability was found on"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "packageIdentifier"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Identifier of the affected package (COMMON and GROUPED vulnerabilities only)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "cvssSeverityScore"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "CVSS severity score"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "scannerScore"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Scanner score"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "isFixable"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the vulnerability is fixable"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "fixedVersion"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Package version that remediates the vulnerability"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "remediateByDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "SLA date by which the vulnerability should be remediated"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "firstDetectedDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date first detected by Vanta"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "sourceDetectedDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date first detected by the source"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "lastDetectedDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date last detected"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "scanSource"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Scanning tool that detected the vulnerability"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "externalURL"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "External URL for the vulnerability"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "relatedVulns"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Related vulnerabilities (GROUPED vulnerabilities only)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "relatedUrls"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Related URLs"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "deactivateMetadata"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Deactivation metadata, if the vulnerability was deactivated"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "isVulnDeactivatedIndefinitely"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether deactivated indefinitely"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "deactivatedUntilDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date the vulnerability will be reactivated"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "deactivationReason"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Reason for deactivation"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "deactivatedOnDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date the vulnerability was deactivated"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "deactivatedBy"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User who deactivated the vulnerability"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageInfo"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Cursor pagination info for the returned page; pass endCursor as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "startCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the start of the current page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "endCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the end of the current page; pass as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasNextPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether another page exists after this one"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasPreviousPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether a page exists before this one"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-list-vulnerability-remediations",
      children: "Vanta List Vulnerability Remediations"
    }), "\n", _jsx(_components.p, {
      children: "List remediated vulnerabilities in a Vanta account with detection, SLA deadline, and remediation dates"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-24",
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
                children: "integrationId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Filter by the integration that detected the vulnerability"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "severity"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Filter by severity: LOW, MEDIUM, HIGH, or CRITICAL"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "isRemediatedOnTime"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Filter by whether the vulnerability was remediated before its SLA deadline"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "remediatedAfterDate"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Only include remediations completed after this ISO 8601 date"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "remediatedBeforeDate"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Only include remediations completed before this ISO 8601 date"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageSize"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Maximum number of items per page (1-100, default 10)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageCursor"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Pagination cursor: pass the endCursor from the previous response to fetch the next page"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-24",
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
                children: "remediations"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Vulnerability remediations matching the filters"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique identifier of the remediation"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "vulnerabilityId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "ID of the remediated vulnerability"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "vulnerableAssetId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "ID of the vulnerable asset"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "severity"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Severity of the vulnerability"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "detectedDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date the vulnerability was first detected"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "slaDeadlineDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "SLA deadline for remediation"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "remediationDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date the vulnerability was remediated"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageInfo"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Cursor pagination info for the returned page; pass endCursor as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "startCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the start of the current page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "endCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the end of the current page; pass as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasNextPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether another page exists after this one"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasPreviousPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether a page exists before this one"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-list-vulnerable-assets",
      children: "Vanta List Vulnerable Assets"
    }), "\n", _jsx(_components.p, {
      children: "List the assets associated with vulnerabilities in a Vanta account (servers, repositories, workstations, and more)"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-25",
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
                children: "q"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Search query for vulnerable assets"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "integrationId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Filter by the integration scanning the asset"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "assetType"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Filter by asset type: SERVER, SERVERLESS_FUNCTION, CONTAINER, CONTAINER_REPOSITORY, CONTAINER_REPOSITORY_IMAGE, CODE_REPOSITORY, MANIFEST_FILE, WORKSTATION, or OTHER"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "assetExternalAccountId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Filter by the external account ID the asset belongs to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageSize"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Maximum number of items per page (1-100, default 10)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageCursor"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Pagination cursor: pass the endCursor from the previous response to fetch the next page"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-25",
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
                children: "assets"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Vulnerable assets matching the filters"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique identifier of the vulnerable asset"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Display name of the vulnerable asset"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "assetType"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Asset type (e.g., SERVER, SERVERLESS_FUNCTION, CONTAINER_REPOSITORY, CODE_REPOSITORY, WORKSTATION)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasBeenScanned"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the asset has been scanned"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "imageScanTag"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Container image tag that vulnerabilities are retrieved for (container repositories only)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "scanners"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Integrations scanning this asset, with per-scanner asset details (resource ID, hostnames, IPs, image metadata)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "resourceId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Vanta resource ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "integrationId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Scanning integration ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "targetId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Asset identifier in the scanning source"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "imageDigest"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Container image digest"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "imagePushedAtDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Container image push date"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "parentAccountOrOrganization"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Parent account or organization"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "biosUuid"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "BIOS UUID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "imageTags"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Container image tags"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "ipv4s"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "IPv4 addresses"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "ipv6s"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "IPv6 addresses"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "macAddresses"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "MAC addresses"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hostnames"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Host names"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "fqdns"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Fully qualified domain names"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "operatingSystems"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Operating systems"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "assetTags"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Tags from the scanning source"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "key"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Tag key"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "value"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Tag value"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageInfo"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Cursor pagination info for the returned page; pass endCursor as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "startCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the start of the current page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "endCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the end of the current page; pass as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasNextPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether another page exists after this one"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasPreviousPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether a page exists before this one"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-get-vulnerable-asset",
      children: "Vanta Get Vulnerable Asset"
    }), "\n", _jsx(_components.p, {
      children: "Get a vulnerable asset in Vanta by ID, including the scanners reporting it and per-scanner asset details"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-26",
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
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "vulnerableAssetId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Unique ID of the vulnerable asset"
            })]
          })
        })]
      }), _jsx(_components.h4, {
        id: "output-26",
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
                children: "asset"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The requested vulnerable asset"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique identifier of the vulnerable asset"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Display name of the vulnerable asset"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "assetType"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Asset type (e.g., SERVER, SERVERLESS_FUNCTION, CONTAINER_REPOSITORY, CODE_REPOSITORY, WORKSTATION)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasBeenScanned"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the asset has been scanned"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "imageScanTag"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Container image tag that vulnerabilities are retrieved for (container repositories only)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "scanners"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Integrations scanning this asset, with per-scanner asset details (resource ID, hostnames, IPs, image metadata)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "resourceId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Vanta resource ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "integrationId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Scanning integration ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "targetId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Asset identifier in the scanning source"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "imageDigest"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Container image digest"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "imagePushedAtDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Container image push date"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "parentAccountOrOrganization"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Parent account or organization"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "biosUuid"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "BIOS UUID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "imageTags"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Container image tags"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "ipv4s"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "IPv4 addresses"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "ipv6s"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "IPv6 addresses"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "macAddresses"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "MAC addresses"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hostnames"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Host names"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "fqdns"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Fully qualified domain names"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "operatingSystems"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Operating systems"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "assetTags"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Tags from the scanning source"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "key"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Tag key"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "value"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Tag value"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-list-risk-scenarios",
      children: "Vanta List Risk Scenarios"
    }), "\n", _jsx(_components.p, {
      children: "List the risk scenarios in a Vanta risk register with likelihood/impact scores, treatment decisions, and review status"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-27",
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
                children: "searchString"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Search string to filter risk scenarios"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "includeIgnored"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Include ignored risk scenarios"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "type"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Filter by scenario type: \"Risk Scenario\" or \"Enterprise Risk\""
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "ownerMatchesAny"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Comma-separated owner emails to filter by"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "categoryMatchesAny"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Comma-separated risk categories to filter by"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "ciaCategoryMatchesAny"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Comma-separated CIA categories to filter by: Confidentiality, Integrity, Availability"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "treatmentTypeMatchesAny"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Comma-separated treatments to filter by: Mitigate, Transfer, Avoid, Accept"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "inherentScoreGroupMatchesAny"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Comma-separated inherent score groups to filter by: \"Very low\", Low, Med, High, Critical"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "residualScoreGroupMatchesAny"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Comma-separated residual score groups to filter by: \"Very low\", Low, Med, High, Critical"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "reviewStatusMatchesAny"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Comma-separated review statuses to filter by: APPROVED, DRAFT, NOT_REVIEWED, AWAITING_SUBMISSION, PENDING_APPROVAL, REQUESTED_CHANGES"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "orderBy"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Field to order results by: description or createdAt"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageSize"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Maximum number of items per page (1-100, default 10)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageCursor"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Pagination cursor: pass the endCursor from the previous response to fetch the next page"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-27",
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
                children: "riskScenarios"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Risk scenarios matching the filters"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "riskId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique user-specified ID of the risk scenario"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Description of the risk scenario"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "likelihood"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Likelihood score (defaults to a 1-5 range; null when unscored)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "impact"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Impact score (defaults to a 1-5 range; null when unscored)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "residualLikelihood"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Residual likelihood score after treatments"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "residualImpact"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Residual impact score after treatments"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "categories"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Categories this risk scenario belongs to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "ciaCategories"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "CIA categories (Confidentiality, Integrity, Availability)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "treatment"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Risk treatment decision (Mitigate, Transfer, Avoid, or Accept)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "owner"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Email of the person responsible for this risk"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "note"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Additional context about the risk scenario"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "riskRegister"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Name of the associated risk register"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "customFields"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Custom field values configured in the Vanta instance"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "label"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Custom field label"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "value"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Custom field value (string or list of strings)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "isArchived"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the scenario is archived"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "reviewStatus"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Review status (APPROVED, DRAFT, NOT_REVIEWED, AWAITING_SUBMISSION, PENDING_APPROVAL, or REQUESTED_CHANGES)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "requiredApprovers"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Required approvers for this risk scenario"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "type"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Scenario type (\"Risk Scenario\" or \"Enterprise Risk\")"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "identificationDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date this risk was identified"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "pageInfo"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Cursor pagination info for the returned page; pass endCursor as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "startCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the start of the current page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "endCursor"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Cursor pointing to the end of the current page; pass as pageCursor to fetch the next page"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasNextPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether another page exists after this one"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "hasPreviousPage"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether a page exists before this one"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "vanta-get-risk-scenario",
      children: "Vanta Get Risk Scenario"
    }), "\n", _jsx(_components.p, {
      children: "Get a Vanta risk scenario by ID, including its scores, treatment decision, and review status"
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-28",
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
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "riskScenarioId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Unique ID of the risk scenario"
            })]
          })
        })]
      }), _jsx(_components.h4, {
        id: "output-28",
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
                children: "riskScenario"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "The requested risk scenario"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "riskId"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique user-specified ID of the risk scenario"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Description of the risk scenario"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "likelihood"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Likelihood score (defaults to a 1-5 range; null when unscored)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "impact"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Impact score (defaults to a 1-5 range; null when unscored)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "residualLikelihood"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Residual likelihood score after treatments"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "residualImpact"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Residual impact score after treatments"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "categories"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Categories this risk scenario belongs to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "ciaCategories"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "CIA categories (Confidentiality, Integrity, Availability)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "treatment"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Risk treatment decision (Mitigate, Transfer, Avoid, or Accept)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "owner"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Email of the person responsible for this risk"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "note"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Additional context about the risk scenario"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "riskRegister"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Name of the associated risk register"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "customFields"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Custom field values configured in the Vanta instance"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "label"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Custom field label"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "value"
              })]
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Custom field value (string or list of strings)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "isArchived"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the scenario is archived"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "reviewStatus"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Review status (APPROVED, DRAFT, NOT_REVIEWED, AWAITING_SUBMISSION, PENDING_APPROVAL, or REQUESTED_CHANGES)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "requiredApprovers"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Required approvers for this risk scenario"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "type"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Scenario type (\"Risk Scenario\" or \"Enterprise Risk\")"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "identificationDate"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Date this risk was identified"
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
