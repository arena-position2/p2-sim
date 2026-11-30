import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import __docsImage0 from "@/public/static/enterprise/sso-domains.png";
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
    ul: "ul",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsx(_components.p, {
      children: "Verify an email domain before configuring SSO for it or provisioning members at that domain through SCIM. Organization owners and admins prove ownership with a DNS TXT record. On Sim Cloud, domain verification requires an Enterprise organization."
    }), "\n", _jsxs(_components.p, {
      children: ["A verified domain authorizes your organization to use its identity provider for addresses on that domain. Each domain belongs to one organization; subdomains such as ", _jsx(_components.code, {
        children: "eng.acme.com"
      }), " must be verified separately from ", _jsx(_components.code, {
        children: "acme.com"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "verify-a-domain",
      children: "Verify a domain"
    }), "\n", _jsxs(_components.p, {
      children: ["Open ", _jsx(_components.strong, {
        children: "Settings → Organization → Single sign-on → Domains"
      }), ". The ", _jsx(_components.strong, {
        children: "Verified domains"
      }), " section is shared by sign-in and directory provisioning."]
    }), "\n", _jsx(Image, {
      src: __docsImage0,
      alt: "Domains tab showing a verified domain and the DNS record for a pending domain",
      width: 832,
      height: 663,
      maxWidth: "xl",
      className: "mx-auto h-auto w-full"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Enter the domain, for example ", _jsx(_components.code, {
          children: "acme.com"
        }), ", and select ", _jsx(_components.strong, {
          children: "Add domain"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Copy the TXT host and value shown by Sim: ", _jsx(_components.code, {
          children: "_sim-challenge.acme.com"
        }), " and ", _jsx(_components.code, {
          children: "sim-domain-verification=…"
        }), "."]
      }), "\n", _jsx(_components.li, {
        children: "Add that TXT record at your DNS provider. Keep existing records; the challenge uses its own host."
      }), "\n", _jsxs(_components.li, {
        children: ["Select ", _jsx(_components.strong, {
          children: "Verify"
        }), ". Sim looks up the record and marks the domain ", _jsx(_components.strong, {
          children: "Verified"
        }), " when it matches."]
      }), "\n"]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Some DNS providers append the zone automatically. In the ", _jsx(_components.code, {
          children: "acme.com"
        }), " zone, use ", _jsx(_components.code, {
          children: "_sim-challenge"
        }), " if your provider adds the zone, or ", _jsx(_components.code, {
          children: "_sim-challenge.eng"
        }), " for ", _jsx(_components.code, {
          children: "eng.acme.com"
        }), ". The resulting name must match Sim's full host, without a repeated suffix such as ", _jsx(_components.code, {
          children: "_sim-challenge.acme.com.acme.com"
        }), "."]
      })
    }), "\n", _jsxs(_components.p, {
      children: ["DNS changes can take time to propagate. If verification fails, check the record name and value, then wait and retry. Keep the record published. Sim checks it when you select ", _jsx(_components.strong, {
        children: "Verify"
      }), "; removing the DNS record does not automatically revoke a completed verification."]
    }), "\n", _jsx(_components.p, {
      children: "Domains configured for SSO before domain verification was introduced were preserved as verified by the migration. New claims require verification."
    }), "\n", _jsx(_components.h2, {
      id: "remove-a-verified-domain",
      children: "Remove a verified domain"
    }), "\n", _jsx(_components.p, {
      children: "Removing a domain in Sim stops new SSO sign-ins for that domain, including through an existing provider. SCIM can no longer create accounts or change an account's email to that domain until it is verified again. Existing sessions are not ended by domain removal."
    }), "\n", _jsx(_components.p, {
      children: "Re-add and verify the domain to restore its ownership proof. Another organization cannot claim it while it remains verified for yours."
    }), "\n", _jsx(_components.h2, {
      id: "self-hosted-setup",
      children: "Self-hosted setup"
    }), "\n", _jsxs(_components.p, {
      children: ["Enable SSO to expose ", _jsx(_components.strong, {
        children: "Domains"
      }), " in the single sign-on settings:"]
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
              children: "SSO_ENABLED"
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
              children: "NEXT_PUBLIC_SSO_ENABLED"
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
      children: ["You can instead enable the enterprise suite with both ", _jsx(_components.code, {
        children: "ENTERPRISE_ENABLED=true"
      }), " and ", _jsx(_components.code, {
        children: "NEXT_PUBLIC_ENTERPRISE_ENABLED=true"
      }), ". Set the browser twin too: the login page's SSO entry point reads it before a workspace loads. See ", _jsx(_components.a, {
        href: "/platform/enterprise/self-hosted",
        children: "Self-hosted enterprise"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["The older ", _jsx(_components.code, {
        children: "/workspace/<workspaceId>/settings/domains"
      }), " path still resolves to ", _jsx(_components.strong, {
        children: "Single sign-on → Domains"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "restricted-networks",
      children: "Restricted networks"
    }), "\n", _jsxs(_components.p, {
      children: ["The application server queries ", _jsx(_components.code, {
        children: "1.1.1.1"
      }), " and ", _jsx(_components.code, {
        children: "8.8.8.8"
      }), " directly. Allow outbound DNS on UDP and TCP port 53 to both addresses. Verification uses public DNS, not the server's local resolver or an HTTP proxy."]
    }), "\n", _jsx(_components.p, {
      children: "Publish the TXT record in a publicly delegated zone. Private zones, including Route 53 private hosted zones, are not visible to these resolvers."
    }), "\n", _jsx(_components.h3, {
      id: "skip-dns-verification",
      children: "Skip DNS verification"
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "This option delegates domain-claim authority to every organization owner and admin in the self-hosted instance. They can authorize an identity provider for any unclaimed email domain without proving ownership. Enable it only when the operator trusts those administrators to make that decision. It is off by default and ignored on Sim Cloud."
      })
    }), "\n", _jsx(_components.p, {
      children: "Set the server-only variable and restart the application:"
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
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SSO_SKIP_DOMAIN_VERIFICATION"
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
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Under ", _jsx(_components.strong, {
        children: "Domains"
      }), ", add the domain and select ", _jsx(_components.strong, {
        children: "Verify"
      }), ". No TXT record or DNS access is needed. Sim records the domain as verified for SSO account linking and SCIM provisioning; another organization still cannot claim it. Existing pending domains can be verified the same way."]
    }), "\n", _jsxs(_components.p, {
      children: ["For Helm, the application image must support this variable. Updating the chart alone does not add support to an older image. Override ", _jsx(_components.code, {
        children: "app.image.tag"
      }), " with a compatible released image or your own build, and set ", _jsx(_components.code, {
        children: "app.image.repository"
      }), " if using a custom repository:"]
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
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "app"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  image"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "    tag"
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
              children: " \"<image-tag-with-domain-verification-bypass>\""
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "  env"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "    SSO_SKIP_DOMAIN_VERIFICATION"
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
              children: " \"true\""
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["If ", _jsx(_components.code, {
        children: "app.image.digest"
      }), " is set, replace it with a compatible digest instead; it takes precedence over the tag."]
    }), "\n", _jsxs(_components.p, {
      children: ["Removing the variable or setting it to ", _jsx(_components.code, {
        children: "false"
      }), " restores DNS verification for pending and future claims. Already verified domains stay verified. Remove a domain in ", _jsx(_components.strong, {
        children: "Domains"
      }), " to revoke its trust."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/sso",
          children: "Single sign-on"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/scim",
          children: "Directory provisioning"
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
