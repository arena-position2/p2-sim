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
    table: "table",
    tbody: "tbody",
    td: "td",
    th: "th",
    thead: "thead",
    tr: "tr",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: ["\n", _jsx(_components.p, {
      children: "Use NeverBounce to verify an email address and read remaining paid and free verification credits. Results classify the address as valid, invalid, disposable, catch-all, or unknown and include role-account and free-provider flags. Treat catch-all and unknown results as inconclusive rather than confirmed delivery."
    }), "\n", "\n", _jsx(_components.h2, {
      id: "usage-instructions",
      children: "Use the block"
    }), "\n", _jsx(_components.p, {
      children: "Integrate NeverBounce to verify email deliverability in real time — classify addresses as valid, invalid, catch-all, disposable, or unknown — and check your remaining verification credits."
    }), "\n", _jsx(_components.h2, {
      id: "actions",
      children: "Actions"
    }), "\n", _jsx(_components.h3, {
      id: "neverbounce-verify-email",
      children: "NeverBounce Verify Email"
    }), "\n", _jsx(_components.p, {
      children: "Verify the deliverability of an email address. Uses one verification credit."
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
                children: "email"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsxs(_components.td, {
              children: ["Email address to verify (e.g., ", _jsx(_components.a, {
                href: "mailto:john@example.com",
                children: "john@example.com"
              }), ")"]
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "apiKey"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "NeverBounce API Key"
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
                children: "email"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "The verified email address"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "status"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Verification status (valid, invalid, catch_all, disposable, unknown)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "deliverable"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the email is valid and safe to send"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "roleAccount"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the address is a role account (e.g., info@, sales@)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "freeEmail"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the address is on a free email provider"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "didYouMean"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Suggested correction for a likely typo"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "flags"
              })
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Raw NeverBounce flags for the address"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "neverbounce-get-credits",
      children: "NeverBounce Get Credits"
    }), "\n", _jsx(_components.p, {
      children: "Retrieve the remaining paid and free verification credits for the account."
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
                children: "apiKey"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "NeverBounce API Key"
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
                children: "credits"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Remaining paid verification credits"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "freeCredits"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Remaining free verification credits"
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
