import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {Step, Steps} from '@/components/ui/steps';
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
    children: [_jsx(_components.p, {
      children: "A Databricks connection holds a workspace host and how Sim authenticates to it. The Databricks block signs in with a saved connection, so the host and secret live in one place instead of in each block."
    }), "\n", _jsx(Callout, {
      type: "info",
      children: _jsx(_components.p, {
        children: "Databricks blocks added before saved connections, which take a host and personal access token typed into the block, are marked legacy and keep working exactly as they are. Upgrade one by replacing it with the current block and selecting a connection."
      })
    }), "\n", _jsx(_components.h2, {
      id: "choose-how-sim-signs-in",
      children: "Choose how Sim signs in"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Option"
          }), _jsx(_components.th, {
            children: "What Sim stores"
          }), _jsx(_components.th, {
            children: "When to use it"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Service principal (keyless, via Sim OIDC)"
            })
          }), _jsx(_components.td, {
            children: "Nothing secret: the host and the service principal's application ID"
          }), _jsx(_components.td, {
            children: "Recommended. No secret to rotate or leak."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Service principal OAuth secret"
            })
          }), _jsx(_components.td, {
            children: "The application ID and an OAuth secret"
          }), _jsx(_components.td, {
            children: "Machine-to-machine access where federation isn't set up. Sim exchanges the secret for a short-lived token on each run."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Personal access token"
            })
          }), _jsx(_components.td, {
            children: "A personal access token"
          }), _jsx(_components.td, {
            children: "The same behavior as a token typed into the block, shared across blocks."
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Every option resolves on Sim's servers at run time; tokens never appear in block outputs, logs, or anything a model sees."
    }), "\n", _jsx(_components.h2, {
      id: "keyless-service-principal",
      children: "Set up a keyless service principal"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In Sim, add a ", _jsx(_components.strong, {
            children: "Databricks connection"
          }), ", choose ", _jsx(_components.strong, {
            children: "Service principal (keyless, via Sim OIDC)"
          }), ", and enter the workspace host and the service principal's ", _jsx(_components.strong, {
            children: "application ID"
          }), "."]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["A Databricks account admin runs the ", _jsx(_components.strong, {
            children: "Federation policy"
          }), " command from the dialog with the service principal's numeric ID. First sign in to the account with ", _jsx(_components.code, {
            children: "databricks auth login --host <account console URL> --account-id <account ID>"
          }), " (not a workspace profile or the workspace web terminal). Find the numeric ID with ", _jsx(_components.code, {
            children: "databricks account service-principals list --filter 'applicationId eq \"<application ID>\"'"
          }), ", or on the service principal's page in the account console. The policy trusts Sim's issuer, the audience, and this connection's subject only."]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Make sure the service principal can access the workspace and the resources your workflows use, then save. Sim verifies the connection by exchanging a token and reading the service principal's identity, and refuses a policy that would also trust a different subject, since every Sim workspace shares the issuer and audience."
        })
      })]
    }), "\n", _jsx(_components.p, {
      children: "Reconnecting a keyless connection keeps its subject and audience by default, so the federation policy keeps working."
    }), "\n", _jsx(_components.h3, {
      id: "keyless-audience",
      children: "Use your own audience"
    }), "\n", _jsxs(_components.p, {
      children: ["By default Sim's tokens carry the audience ", _jsx(_components.code, {
        children: "sim-databricks"
      }), ", which every Sim connection shares. To pin the federation policy to a value only your tokens carry, such as your Databricks account ID, enter it in the dialog's ", _jsx(_components.strong, {
        children: "Audience"
      }), " field before you copy the command. Sim then issues this connection's tokens for that audience, and the command lists it in the policy's ", _jsx(_components.code, {
        children: "audiences"
      }), ":"]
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
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "databricks"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " account"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " service-principal-federation-policy"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " create"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " <"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SERVICE_PRINCIPAL_NUMERIC_I"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "D"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ">"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --json"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " '{\"oidc_policy\":{\"issuer\":\"<issuer>\",\"audiences\":[\"<your audience>\"],\"subject\":\"<subject>\"}}'"
            })]
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Databricks accepts any non-empty audience; Sim takes up to 255 letters, digits, and ", _jsx(_components.code, {
        children: ". _ ~ : / ? # @ & + = % -"
      }), ", and refuses another cloud's default audience. To change the audience of an existing connection, add the new value to the policy's ", _jsx(_components.code, {
        children: "audiences"
      }), " (with ", _jsx(_components.code, {
        children: "databricks account service-principal-federation-policy update"
      }), "), then reconnect with it. Clearing the field goes back to the default."]
    }), "\n", _jsx(_components.h3, {
      id: "keyless-api-cli",
      children: "From the API or CLI"
    }), "\n", _jsxs(_components.p, {
      children: ["Run ", _jsx(_components.code, {
        children: "sim credentials keyless-subject databricks-service-account"
      }), ", trust the printed subject as above, then add ", _jsx(_components.code, {
        children: "host"
      }), " and ", _jsx(_components.code, {
        children: "clientId"
      }), " (and optionally ", _jsx(_components.code, {
        children: "audience"
      }), ") to its ", _jsx(_components.code, {
        children: "keylessConfig"
      }), " and pass it to ", _jsx(_components.code, {
        children: "sim credentials create databricks-service-account"
      }), ". See ", _jsx(_components.a, {
        href: "/cli/credentials",
        children: "the CLI credentials reference"
      }), " for the full two-step example; the proof expires after 24 hours and works only for the user who requested it. Sim holds an unsaved subject for you for 30 days, so a trust configuration that takes longer to apply still works: reopening the connect dialog offers the same subject, and ", _jsx(_components.code, {
        children: "--subject <subject>"
      }), " renews its proof from the CLI."]
    }), "\n", _jsx(_components.h2, {
      id: "self-hosted-deployments",
      children: "Self-hosted deployments"
    }), "\n", _jsxs(_components.p, {
      children: ["Keyless connections need ", _jsx(_components.code, {
        children: "WORKLOAD_IDENTITY_SIGNING_KEY"
      }), " set and an ", _jsx(_components.code, {
        children: "https"
      }), " issuer Databricks can reach over the public internet. See ", _jsx(_components.a, {
        href: "/integrations/aws-credentials#self-hosted-deployments",
        children: "AWS credentials"
      }), " for the same settings and for rotating the signing key."]
    }), "\n", _jsx(_components.h2, {
      id: "troubleshooting",
      children: "Troubleshooting"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "\"Databricks rejected the token request\":"
        }), " the federation policy's issuer, audience, or subject doesn't match the dialog (the error names the audience Sim sent), or the policy is on a different service principal than the application ID you entered."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "\"This service principal's federation policy also trusts other Sim credentials\":"
        }), " the policy's ", _jsx(_components.code, {
          children: "subject_claim"
        }), " isn't ", _jsx(_components.code, {
          children: "sub"
        }), ", so it matches more than this connection. Recreate it with the command from the dialog."]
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
