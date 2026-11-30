import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {Step, Steps} from '@/components/ui/steps';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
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
    children: [_jsx(_components.p, {
      children: "Connect Oracle NetSuite with certificate-based OAuth 2.0 client credentials. Add the SuiteTalk URL, Client ID, Certificate ID, and matching private key once, then select the saved credential in each NetSuite block."
    }), "\n", _jsx(_components.h2, {
      id: "prerequisites",
      children: "Prerequisites"
    }), "\n", _jsx(_components.p, {
      children: "In Sim, you need workspace write access and permission to manage integrations."
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: ["A dedicated NetSuite integration role with ", _jsx(_components.strong, {
          children: "REST Web Services"
        }), " and ", _jsx(_components.strong, {
          children: "Log in using OAuth 2.0 Access Tokens"
        }), ", plus the record and SuiteAnalytics permissions your workflows require."]
      }), "\n", _jsxs(_components.li, {
        children: ["An integration record with ", _jsx(_components.strong, {
          children: "Client Credentials (Machine to Machine) Grant"
        }), " and the ", _jsx(_components.strong, {
          children: "REST Web Services"
        }), " scope enabled."]
      }), "\n", _jsx(_components.li, {
        children: "A 3072- or 4096-bit RSA key pair, or a P-256, P-384, or P-521 EC key pair, and a public certificate generated through your organization's certificate process. Sim requires a PEM private key without passphrase protection; NetSuite limits certificate validity to two years."
      }), "\n", _jsxs(_components.li, {
        children: ["Access to ", _jsx(_components.strong, {
          children: "OAuth 2.0 Client Credentials (M2M) Setup"
        }), " and ", _jsx(_components.strong, {
          children: "Company URLs"
        }), " in the target NetSuite environment."]
      }), "\n"]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "Create and map credentials separately in production, sandbox, and Release Preview. A sandbox refresh removes its OAuth 2.0 client-credential mappings, and each environment has a different authoritative SuiteTalk URL."
      })
    }), "\n", _jsx(_components.h2, {
      id: "configure-netsuite",
      children: "Configure NetSuite"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In ", _jsx(_components.strong, {
            children: "Setup → Company → Enable Features"
          }), ", enable ", _jsx(_components.strong, {
            children: "REST Web Services"
          }), " and ", _jsx(_components.strong, {
            children: "OAuth 2.0"
          }), ". Enable ", _jsx(_components.strong, {
            children: "SuiteAnalytics Workbook"
          }), " if workflows will use datasets."]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Create a dedicated integration role and grant only the record, transaction, subsidiary, and analytics permissions the workflows need. Avoid using Administrator."
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Under ", _jsx(_components.strong, {
            children: "Setup → Integration → Manage Integrations"
          }), ", create or edit an integration, enable the machine-to-machine client-credentials grant and REST Web Services scope, then save its ", _jsx(_components.strong, {
            children: "Client ID"
          }), "."]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Go to ", _jsx(_components.strong, {
            children: "Setup → Integration → Manage Authentication → OAuth 2.0 Client Credentials (M2M) Setup"
          }), " and upload only the public certificate. Map it to the integration, entity, and dedicated role, then save the generated ", _jsx(_components.strong, {
            children: "Certificate ID"
          }), ". Keep the private key outside NetSuite."]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Under ", _jsx(_components.strong, {
            children: "Setup → Company → Company Information → Company URLs"
          }), ", copy the complete ", _jsx(_components.strong, {
            children: "SuiteTalk (SOAP and REST Web Services)"
          }), " URL for this environment."]
        })
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Oracle documents the ", _jsx(_components.a, {
        href: "https://docs.oracle.com/en/cloud/saas/netsuite/ns-online-help/section_157771510070.html",
        children: "role setup"
      }), ", ", _jsx(_components.a, {
        href: "https://docs.oracle.com/en/cloud/saas/netsuite/ns-online-help/section_157771733782.html",
        children: "integration record"
      }), ", ", _jsx(_components.a, {
        href: "https://docs.oracle.com/en/cloud/saas/netsuite/ns-online-help/subsect_162755332391.html",
        children: "certificate requirements"
      }), ", and ", _jsx(_components.a, {
        href: "https://docs.oracle.com/en/cloud/saas/netsuite/ns-online-help/section_162686838198.html",
        children: "client-credential mapping"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "add-the-credential-to-sim",
      children: "Add the credential to Sim"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Add an ", _jsx(_components.strong, {
            children: "Oracle NetSuite"
          }), " block to a workflow and open the ", _jsx(_components.strong, {
            children: "NetSuite Account"
          }), " dropdown."]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Choose to add a credential, then enter the authoritative SuiteTalk URL, Client ID, Certificate ID, and PEM private key that matches the uploaded certificate."
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Save the credential. Sim validates the URL and key policy, signs a client assertion, and performs a real token exchange before storing the encrypted credential."
        })
      })]
    }), "\n", _jsx(_components.p, {
      children: "Select this credential in each NetSuite block. The private key stays encrypted in Sim; you do not need to paste it into individual blocks."
    }), "\n", _jsx(_components.h2, {
      id: "use-pickers-and-manual-values",
      children: "Use pickers and manual values"
    }), "\n", _jsx(_components.p, {
      children: "Selecting the credential enables these account-backed fields:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Field"
          }), _jsx(_components.th, {
            children: "Lists"
          }), _jsx(_components.th, {
            children: "Additional scope"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Record Type"
          }), _jsx(_components.td, {
            children: "Up to 1,000 record types visible in the metadata catalog"
          }), _jsx(_components.td, {
            children: "credential"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Async Task"
          }), _jsx(_components.td, {
            children: "Up to 100 tasks belonging to a known batch job"
          }), _jsx(_components.td, {
            children: "job ID"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Picker results reflect the selected role's permissions. Switch any picker to Advanced mode to type an identifier or reference an upstream output. Enter SuiteAnalytics dataset IDs manually after finding them with ", _jsx(_components.strong, {
        children: "List SuiteAnalytics Datasets"
      }), ". Record IDs, job IDs, transform targets, actions, fields, forms, subresources, and relationship IDs also remain manual because NetSuite does not expose bounded universal listings that would make those choices complete and reliable."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Create Record"
      }), " without ", _jsx(_components.code, {
        children: "replace"
      }), " returns HTTP 204 with no response body; with ", _jsx(_components.code, {
        children: "replace"
      }), ", it returns HTTP 201 and the created record object. Both responses expose NetSuite's validated ", _jsx(_components.code, {
        children: "location"
      }), ". The ", _jsx(_components.code, {
        children: "replace"
      }), " option applies to create and update, not upsert."]
    }), "\n", _jsx(_components.h2, {
      id: "rotate-or-revoke",
      children: "Rotate or revoke"
    }), "\n", _jsx(_components.p, {
      children: "To rotate a certificate, create and upload the replacement certificate and create its new NetSuite mapping. Then reconnect the existing Sim credential by re-entering all four required fields: SuiteTalk URL, Client ID, the new Certificate ID, and the replacement private key. Later runs use the replacement certificate and key."
    }), "\n", _jsx(_components.p, {
      children: "After confirming workflows succeed, remove the old certificate mapping in NetSuite so the previous certificate can no longer mint tokens. Deleting a Sim credential removes its workflow bindings but does not revoke the corresponding NetSuite certificate mapping."
    }), "\n", _jsx(_components.h2, {
      id: "verify-the-connection",
      children: "Verify the connection"
    }), "\n", _jsx(_components.p, {
      children: "Run a read operation against a record visible to the integration role, then test any write or analytics action your workflow needs. Connection validation confirms that a token can be minted; it does not grant additional NetSuite permissions."
    }), "\n", _jsx(_components.p, {
      children: "If a picker is empty, check the selected role's metadata-catalog or job permissions. Use Advanced mode when you already know the resource ID. After a sandbox refresh, recreate the NetSuite certificate mapping and reconnect the Sim credential with the new Certificate ID."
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
