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
      children: ["An AWS credential holds one AWS identity for the whole workspace. Every AWS block (S3, DynamoDB, Lambda, SQS, Athena, CloudWatch, and the rest) signs in with a saved credential, so keys live in one place instead of in each block. The Agent, Router, and Evaluator blocks can also run AWS Bedrock models with a saved credential: choose ", _jsx(_components.strong, {
        children: "Saved AWS credential"
      }), " under ", _jsx(_components.strong, {
        children: "AWS Authentication"
      }), "."]
    }), "\n", _jsx(Callout, {
      type: "info",
      children: _jsx(_components.p, {
        children: "Blocks added before saved credentials, which take access keys typed into the block, are marked legacy and keep working exactly as they are. Upgrade one by replacing it with the current block and selecting a credential."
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
              children: "IAM role (keyless, via Sim OIDC)"
            })
          }), _jsx(_components.td, {
            children: "Nothing secret: only the role ARN"
          }), _jsx(_components.td, {
            children: "Recommended. No long-lived keys to rotate or leak."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Access keys that assume an IAM role"
            })
          }), _jsx(_components.td, {
            children: "An access key pair, used only to assume the role"
          }), _jsx(_components.td, {
            children: "Your AWS account doesn't allow OIDC providers, or you need an external ID."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Access keys"
            })
          }), _jsx(_components.td, {
            children: "An access key pair"
          }), _jsx(_components.td, {
            children: "The same behavior as keys typed into a block, shared across blocks."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Every option resolves on Sim's servers at run time. The saved keys and the sessions Sim gets from them stay out of block outputs, logs, and anything a model sees, with two exceptions AWS requires: an S3 presigned URL made with a temporary session contains that session's token, and actions that issue credentials (STS ", _jsx(_components.strong, {
        children: "Assume Role"
      }), " and ", _jsx(_components.strong, {
        children: "Get Session Token"
      }), ", IAM ", _jsx(_components.strong, {
        children: "Create Access Key"
      }), ") return what they issue. Anyone who can use the credential can run those actions to the extent its IAM permissions allow, so grant it only what your workflows need. Each assumed-role session is named ", _jsx(_components.code, {
        children: "sim-<execution ID>"
      }), ", so runs are traceable in CloudTrail."]
    }), "\n", _jsx(Callout, {
      type: "info",
      children: _jsxs(_components.p, {
        children: ["STS ", _jsx(_components.strong, {
          children: "Get Session Token"
        }), " works only with an ", _jsx(_components.strong, {
          children: "Access keys"
        }), " credential: AWS refuses it for role sessions. An STS ", _jsx(_components.strong, {
          children: "Assume Role"
        }), " call made with a role credential is role chaining, which AWS caps at one hour regardless of the requested duration."]
      })
    }), "\n", _jsx(_components.h2, {
      id: "keyless-role",
      children: "Set up a keyless IAM role"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In Sim, open ", _jsx(_components.strong, {
            children: "Integrations"
          }), ", add an ", _jsx(_components.strong, {
            children: "AWS credential"
          }), ", and choose ", _jsx(_components.strong, {
            children: "IAM role (keyless, via Sim OIDC)"
          }), ". Keep the dialog open; it shows the values for the next steps."]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In the AWS IAM console, open ", _jsx(_components.strong, {
            children: "Identity providers → Add provider"
          }), ", choose ", _jsx(_components.strong, {
            children: "OpenID Connect"
          }), ", and enter the dialog's ", _jsx(_components.strong, {
            children: "Issuer"
          }), " as the ", _jsx(_components.strong, {
            children: "Provider URL"
          }), ", and its ", _jsx(_components.strong, {
            children: "Audience"
          }), ". You only do this once per AWS account."]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Enter the role's ARN (", _jsx(_components.code, {
            children: "arn:aws:iam::<account ID>:role/<role name>"
          }), ") in the dialog first. The ", _jsx(_components.strong, {
            children: "Role trust policy"
          }), " fills in its account ID; until then it shows ", _jsx(_components.code, {
            children: "<AWS_ACCOUNT_ID>"
          }), ", which IAM rejects."]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Create the role with that name (or edit the existing one) and set its trust policy to the ", _jsx(_components.strong, {
            children: "Role trust policy"
          }), " shown in the dialog. It trusts only this credential's ", _jsx(_components.strong, {
            children: "Subject"
          }), ", so no other Sim credential, workspace, or customer can assume the role."]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Attach the permissions your workflows need to the role, then save. Sim verifies the connection by assuming the role before saving it, and refuses a role that would also trust a different subject."
        })
      })]
    }), "\n", _jsx(_components.h3, {
      id: "keyless-audience",
      children: "Use your own audience"
    }), "\n", _jsxs(_components.p, {
      children: ["Tokens Sim signs for a keyless role carry the audience ", _jsx(_components.code, {
        children: "sts.amazonaws.com"
      }), " by default. To have your account accept only tokens issued for it, enter your own ", _jsx(_components.strong, {
        children: "Audience"
      }), " in the dialog (for example your AWS account ID): up to 255 letters, digits, and ", _jsx(_components.code, {
        children: ". _ ~ : / ? # @ & + = % -"
      }), ". The ", _jsx(_components.strong, {
        children: "Role trust policy"
      }), " then uses it in its ", _jsx(_components.code, {
        children: "aud"
      }), " condition."]
    }), "\n", _jsxs(_components.p, {
      children: ["AWS accepts a token only when its audience is one of the identity provider's audiences (client IDs), so add yours to the provider. In the IAM console, open the provider and choose ", _jsx(_components.strong, {
        children: "Add audience"
      }), ", or run:"]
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
              children: "aws"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " iam"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " add-client-id-to-open-id-connect-provider"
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
              children: "  --open-id-connect-provider-arn"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " arn:aws:iam::"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "<"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "account"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " I"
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
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":oidc-provider/"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "<"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "issuer"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " host"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " and"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " pat"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "h"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ">"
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
              children: "  --client-id"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " '<your audience>'"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["A provider holds up to 100 audiences. Once no role relies on ", _jsx(_components.code, {
        children: "sts.amazonaws.com"
      }), " any more, you can remove it from the provider. Reconnecting the credential keeps its audience; clearing the field returns it to the default."]
    }), "\n", _jsx(Callout, {
      type: "info",
      children: _jsxs(_components.p, {
        children: ["The subject is unique to the credential once it is saved. Reconnecting a keyless credential keeps its subject by default, so the role's trust policy keeps working; choose ", _jsx(_components.strong, {
          children: "Issue a new subject"
        }), " only if you also update the trust policy."]
      })
    }), "\n", _jsx(_components.h3, {
      id: "keyless-api-cli",
      children: "From the API or CLI"
    }), "\n", _jsxs(_components.p, {
      children: ["Run ", _jsx(_components.code, {
        children: "sim credentials keyless-subject aws-service-account"
      }), ", trust the printed subject as above, then add ", _jsx(_components.code, {
        children: "roleArn"
      }), " (optionally ", _jsx(_components.code, {
        children: "stsRegion"
      }), ", ", _jsx(_components.code, {
        children: "sessionDurationSeconds"
      }), ", and ", _jsx(_components.code, {
        children: "audience"
      }), ") to its ", _jsx(_components.code, {
        children: "keylessConfig"
      }), " and pass it to ", _jsx(_components.code, {
        children: "sim credentials create aws-service-account"
      }), ". See ", _jsx(_components.a, {
        href: "/cli/credentials",
        children: "the CLI credentials reference"
      }), " for the full two-step example; the proof expires after 24 hours and works only for the user who requested it. Sim holds an unsaved subject for you for 30 days, so a trust configuration that takes longer to apply still works: reopening the connect dialog offers the same subject, and ", _jsx(_components.code, {
        children: "--subject <subject>"
      }), " renews its proof from the CLI."]
    }), "\n", _jsx(_components.h2, {
      id: "use-access-keys",
      children: "Use access keys"
    }), "\n", _jsxs(_components.p, {
      children: ["Create an IAM user (or use an existing one) with an access key, choose ", _jsx(_components.strong, {
        children: "Access keys"
      }), " or ", _jsx(_components.strong, {
        children: "Access keys that assume an IAM role"
      }), ", and enter the key pair. For an assumed role, add the role ARN and, if the role's trust policy requires one, the external ID. For AWS GovCloud or China keys, set the ", _jsx(_components.strong, {
        children: "STS region"
      }), " (for example ", _jsx(_components.code, {
        children: "us-gov-west-1"
      }), "). Sim checks the keys with ", _jsx(_components.code, {
        children: "sts:GetCallerIdentity"
      }), " before saving."]
    }), "\n", _jsx(_components.p, {
      children: "To rotate a key, create the new key in AWS, reconnect the credential with it, confirm a run succeeds, then deactivate and delete the old key. Every block using the credential switches at once."
    }), "\n", _jsx(_components.h2, {
      id: "self-hosted-deployments",
      children: "Self-hosted deployments"
    }), "\n", _jsx(_components.p, {
      children: "Keyless roles need two things on a self-hosted deployment:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.code, {
          children: "WORKLOAD_IDENTITY_SIGNING_KEY"
        }), ": a PKCS#8 PEM RSA private key that signs Sim's tokens."]
      }), "\n", _jsxs(_components.li, {
        children: ["An issuer AWS can reach over the public internet: an ", _jsx(_components.code, {
          children: "https"
        }), " URL on the default port, served by a certificate from a public CA. It defaults to ", _jsx(_components.code, {
          children: "<NEXT_PUBLIC_APP_URL>/oidc/workload"
        }), "; set ", _jsx(_components.code, {
          children: "WORKLOAD_IDENTITY_ISSUER"
        }), " to pin it. A pinned issuer may use another host that reaches Sim. Its path should end in ", _jsx(_components.code, {
          children: "/oidc/workload"
        }), ", because Sim serves ", _jsx(_components.code, {
          children: "/.well-known/openid-configuration"
        }), " and ", _jsx(_components.code, {
          children: "/jwks"
        }), " under that path; any other path works only if a proxy routes it there, and Sim logs a warning for it. Trust policies reference this URL, so never change it once roles trust it. Sim keeps keyless off when the issuer isn't ", _jsx(_components.code, {
          children: "https"
        }), " or names a port, query, or fragment, because AWS can't use it."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Generate a key with ", _jsx(_components.code, {
        children: "openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "To rotate the signing key without failed runs:"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Set the new key as ", _jsx(_components.code, {
          children: "WORKLOAD_IDENTITY_PREVIOUS_KEY"
        }), " and redeploy (including any background workers that run workflows). Sim publishes it but keeps signing with the current key."]
      }), "\n", _jsxs(_components.li, {
        children: ["Wait at least 5 minutes, so every cached copy of the published keys includes the new one. If any keyless ", _jsx(_components.a, {
          href: "/integrations/snowflake-service-account#keyless-service-user",
          children: "Snowflake connection"
        }), " exists, wait 60 minutes instead: Snowflake caches an issuer's keys for up to an hour."]
      }), "\n", _jsxs(_components.li, {
        children: ["Swap them: set the new key as ", _jsx(_components.code, {
          children: "WORKLOAD_IDENTITY_SIGNING_KEY"
        }), " and the old key as ", _jsx(_components.code, {
          children: "WORKLOAD_IDENTITY_PREVIOUS_KEY"
        }), ", and redeploy everything that runs workflows."]
      }), "\n", _jsxs(_components.li, {
        children: ["Once every instance signs with the new key, wait 5 more minutes (10 with keyless Snowflake connections, whose tokens last that long), then remove ", _jsx(_components.code, {
          children: "WORKLOAD_IDENTITY_PREVIOUS_KEY"
        }), "."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Without a signing key, the keyless option is unavailable and access keys work as usual."
    }), "\n", _jsx(_components.h2, {
      id: "troubleshooting",
      children: "Troubleshooting"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsxs(_components.strong, {
          children: [_jsx(_components.code, {
            children: "InvalidIdentityToken"
          }), " or \"No OpenIDConnect provider found\":"]
        }), " the IAM identity provider's URL doesn't match the dialog exactly, its audiences don't include the credential's audience, or AWS can't reach the issuer. Open ", _jsx(_components.code, {
          children: "<issuer>/.well-known/openid-configuration"
        }), " from outside your network; it must load over ", _jsx(_components.code, {
          children: "https"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "\"Sim could not assume this role: Not authorized to perform sts:AssumeRoleWithWebIdentity\":"
        }), " the role's trust policy doesn't trust this credential's subject. Paste the trust policy from the dialog again; if you chose ", _jsx(_components.strong, {
          children: "Issue a new subject"
        }), ", update the policy to the new one."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "\"This role trusts every Sim subject\":"
        }), " the trust policy is missing the ", _jsx(_components.code, {
          children: "sub"
        }), " condition. Use the policy from the dialog."]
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
