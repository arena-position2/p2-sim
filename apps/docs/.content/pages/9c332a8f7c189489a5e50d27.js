import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {TabsList, TabsTrigger} from '@/components/ui/tabs';
import {Tab, Tabs} from '@/components/ui/tabs';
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
      children: "Single sign-on (SSO) lets members authenticate through your organization's identity provider. Sim supports OpenID Connect (OIDC) and SAML 2.0, with multiple providers per organization."
    }), "\n", _jsxs(_components.p, {
      children: ["SSO authenticates accounts. First-sign-in provisioning can add organization membership, but workspace access is granted separately. Use ", _jsx(_components.a, {
        href: "/platform/enterprise/scim",
        children: "directory provisioning"
      }), " to manage members and group-based access from your directory."]
    }), "\n", _jsx(_components.h2, {
      id: "before-you-start",
      children: "Before you start"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "On Sim Cloud, use an Enterprise organization and an organization owner or admin account."
      }), "\n", _jsxs(_components.li, {
        children: ["On self-hosted deployments, enable the ", _jsx(_components.a, {
          href: "#self-hosted-setup",
          children: "SSO flags"
        }), " and create an organization."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/platform/enterprise/verified-domains",
          children: "Verify the email domain"
        }), " before saving its provider."]
      }), "\n", _jsxs(_components.li, {
        children: ["Choose a ", _jsx(_components.strong, {
          children: "Provider ID"
        }), " before configuring the identity provider. It is globally unique across Sim organizations, appears in callback URLs, and cannot be changed after saving. Use an organization-specific ID such as ", _jsx(_components.code, {
          children: "acme-okta"
        }), "."]
      }), "\n"]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "Domain verification authorizes your identity provider to sign in accounts on that domain. Removing the verified domain in Sim stops new SSO sign-ins through its providers until verification is restored. It does not end existing sessions."
      })
    }), "\n", _jsx(_components.h2, {
      id: "configure-a-provider",
      children: "Configure a provider"
    }), "\n", _jsxs(_components.p, {
      children: ["Open ", _jsx(_components.strong, {
        children: "Settings → Organization → Single sign-on"
      }), ". The page has these tabs:"]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Tab"
          }), _jsx(_components.th, {
            children: "Configure"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Sign-in"
            })
          }), _jsx(_components.td, {
            children: "Identity providers, callback URLs, first-sign-in membership, and allowed sign-in methods"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Domains"
            })
          }), _jsx(_components.td, {
            children: "Domain ownership shared by SSO and SCIM"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Provisioning"
            })
          }), _jsx(_components.td, {
            children: "SCIM connection, tokens, rules, group mappings, and activity"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["On self-hosted deployments, ", _jsx(_components.strong, {
        children: "Provisioning"
      }), " appears when SCIM is enabled. Switching tabs preserves an unsaved sign-in draft while you remain on this page. Select ", _jsx(_components.strong, {
        children: "Save"
      }), " or ", _jsx(_components.strong, {
        children: "Update"
      }), " to commit changes. The selected tab and provider are in the URL, so you can bookmark or share them."]
    }), "\n", _jsxs(_components.p, {
      children: ["Under ", _jsx(_components.strong, {
        children: "Sign-in"
      }), ", select ", _jsx(_components.strong, {
        children: "Add identity provider"
      }), ", or select an existing provider to view it. Use ", _jsx(_components.strong, {
        children: "Domains"
      }), " to verify ownership first."]
    }), "\n", _jsx(_components.h3, {
      id: "choose-a-protocol",
      children: "Choose a protocol"
    }), "\n", _jsx(_components.p, {
      children: "Use OIDC when your provider supports OpenID Connect, or SAML 2.0 for a SAML connection. The provider guides below cover Okta, Microsoft Entra ID, Google Workspace, and AD FS."
    }), "\n", _jsx(_components.h3, {
      id: "enter-the-required-fields",
      children: "Enter the required fields"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Field"
          }), _jsx(_components.th, {
            children: "Value"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Provider ID"
            })
          }), _jsxs(_components.td, {
            children: ["Letters, numbers, and dashes only. Choose a globally unique ID, such as ", _jsx(_components.code, {
              children: "acme-okta"
            }), ". Sim rejects an ID already used by another organization."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Issuer URL"
            })
          }), _jsx(_components.td, {
            children: "Your identity provider's HTTPS issuer URL"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Domain"
            })
          }), _jsxs(_components.td, {
            children: ["The verified email domain served by this connection, such as ", _jsx(_components.code, {
              children: "acme.com"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "On first SSO sign-in"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Automatic"
            }), " adds new organization members; ", _jsx(_components.strong, {
              children: "Invite only"
            }), " authenticates without adding membership. See ", _jsx(_components.a, {
              href: "#membership-and-account-linking",
              children: "membership behavior"
            }), "."]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["For OIDC, also enter ", _jsx(_components.strong, {
        children: "Client ID"
      }), " and ", _jsx(_components.strong, {
        children: "Client secret"
      }), ". Sim discovers authorization, token, UserInfo, and JWKS endpoints from ", _jsx(_components.code, {
        children: "{issuer}/.well-known/openid-configuration"
      }), ". Under ", _jsx(_components.strong, {
        children: "Advanced options"
      }), ", you can set ", _jsx(_components.strong, {
        children: "Scopes"
      }), " (default ", _jsx(_components.code, {
        children: "openid,profile,email"
      }), ") and override authorization, token, or JWKS endpoints if discovery does not supply usable values."]
    }), "\n", _jsxs(_components.p, {
      children: ["For SAML, also enter ", _jsx(_components.strong, {
        children: "Entry point URL"
      }), ", the provider's SSO service URL, and ", _jsx(_components.strong, {
        children: "Identity provider certificate"
      }), ", its Base64 X.509 certificate. Under ", _jsx(_components.strong, {
        children: "Advanced options"
      }), ", you can configure Audience, Callback URL override, signed-assertion requirements, NameID format, and IdP metadata XML. Metadata does not replace the required certificate."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Attribute mapping"
      }), " lets either protocol override the email, name, and stable user-ID claim names. Leave a mapping blank to use the protocol default."]
    }), "\n", _jsx(_components.h3, {
      id: "register-the-callback-url",
      children: "Register the callback URL"
    }), "\n", _jsxs(_components.p, {
      children: ["Copy ", _jsx(_components.strong, {
        children: "Callback URL"
      }), " for OIDC or ", _jsx(_components.strong, {
        children: "ACS URL (Reply URL)"
      }), " for SAML, then register it in your identity provider:"]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Protocol"
          }), _jsx(_components.th, {
            children: "Callback format"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "OIDC"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "https://<your-sim-domain>/api/auth/sso/callback/{provider-id}"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "SAML"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "https://<your-sim-domain>/api/auth/sso/saml2/callback/{provider-id}"
            })
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Sim Cloud uses ", _jsx(_components.code, {
        children: "www.sim.ai"
      }), "; self-hosted deployments use their public domain. Use your chosen ", _jsx(_components.strong, {
        children: "Provider ID"
      }), " in both systems. For SAML, register the ", _jsx(_components.strong, {
        children: "SP Entity ID"
      }), " as the provider's audience/Entity ID. If you set a ", _jsx(_components.strong, {
        children: "Callback URL override"
      }), ", Sim's copyable ACS URL uses that override."]
    }), "\n", _jsx(_components.h2, {
      id: "provider-guides",
      children: "Provider guides"
    }), "\n", _jsxs(Tabs, {
      updateAnchor: true,
      defaultValue: "okta",
      children: [_jsxs(TabsList, {
        children: [_jsx(TabsTrigger, {
          value: "okta",
          "aria-controls": "okta",
          children: "Okta (OIDC)"
        }), _jsx(TabsTrigger, {
          value: "microsoft-entra-id-with-oidc",
          "aria-controls": "microsoft-entra-id-with-oidc",
          children: "Microsoft Entra ID (OIDC)"
        }), _jsx(TabsTrigger, {
          value: "microsoft-entra-id-with-saml",
          "aria-controls": "microsoft-entra-id-with-saml",
          children: "Microsoft Entra ID (SAML)"
        }), _jsx(TabsTrigger, {
          value: "google-workspace",
          "aria-controls": "google-workspace",
          children: "Google Workspace (OIDC)"
        }), _jsx(TabsTrigger, {
          value: "ad-fs",
          "aria-controls": "ad-fs",
          children: "AD FS (SAML)"
        })]
      }), _jsxs(Tab, {
        value: "okta",
        id: "okta",
        children: [_jsxs(_components.ol, {
          children: ["\n", _jsxs(_components.li, {
            children: ["In the Okta Admin Console, open ", _jsx(_components.strong, {
              children: "Applications and Resources → Applications → Create App Integration"
            }), ". These steps use ", _jsx(_components.strong, {
              children: "Classic experience"
            }), "; select ", _jsx(_components.strong, {
              children: "OIDC - OpenID Connect"
            }), ", then ", _jsx(_components.strong, {
              children: "Web Application"
            }), "."]
          }), "\n", _jsxs(_components.li, {
            children: ["Set ", _jsx(_components.strong, {
              children: "Sign-in redirect URI"
            }), " to your chosen Sim callback:", "\n", _jsx(_components.pre, {
              "data-language": "text",
              "data-code": "https://<your-sim-domain>/api/auth/sso/callback/acme-okta",
              children: _jsx(_components.code, {
                children: "https://<your-sim-domain>/api/auth/sso/callback/acme-okta\n"
              })
            }), "\n"]
          }), "\n", _jsxs(_components.li, {
            children: ["Under ", _jsx(_components.strong, {
              children: "Assignments"
            }), ", grant access to the people or groups who should sign in."]
          }), "\n", _jsxs(_components.li, {
            children: ["Copy ", _jsx(_components.strong, {
              children: "Client ID"
            }), " and ", _jsx(_components.strong, {
              children: "Client Secret"
            }), " from ", _jsx(_components.strong, {
              children: "General"
            }), "."]
          }), "\n", _jsxs(_components.li, {
            children: ["Copy your Okta organization domain from the Admin Console account menu, for example ", _jsx(_components.code, {
              children: "dev-1234567.okta.com"
            }), ". Do not use its ", _jsx(_components.code, {
              children: "-admin"
            }), " hostname."]
          }), "\n"]
        }), _jsxs(_components.table, {
          children: [_jsx(_components.thead, {
            children: _jsxs(_components.tr, {
              children: [_jsx(_components.th, {
                children: "Sim field"
              }), _jsx(_components.th, {
                children: "Value"
              })]
            })
          }), _jsxs(_components.tbody, {
            children: [_jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Provider type"
                })
              }), _jsx(_components.td, {
                children: "OIDC"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Provider ID"
                })
              }), _jsx(_components.td, {
                children: _jsx(_components.code, {
                  children: "acme-okta"
                })
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Issuer URL"
                })
              }), _jsx(_components.td, {
                children: _jsx(_components.code, {
                  children: "https://dev-1234567.okta.com"
                })
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Domain"
                })
              }), _jsx(_components.td, {
                children: _jsx(_components.code, {
                  children: "acme.com"
                })
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Client ID"
                })
              }), _jsx(_components.td, {
                children: "From the Okta app"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Client secret"
                })
              }), _jsx(_components.td, {
                children: "From the Okta app"
              })]
            })]
          })]
        }), _jsxs(_components.p, {
          children: ["Use the organization issuer for ordinary sign-in. A custom authorization server requires API Access Management and uses ", _jsx(_components.code, {
            children: "https://<your-okta-domain>/oauth2/<authorization-server-id>"
          }), ". The ", _jsx(_components.code, {
            children: "default"
          }), " custom server is included in the Integrator Free Plan but not every production organization. See ", _jsx(_components.a, {
            href: "https://developer.okta.com/docs/concepts/auth-servers/",
            children: "Okta authorization servers"
          }), " and ", _jsx(_components.a, {
            href: "https://developer.okta.com/docs/guides/find-your-domain/main/",
            children: "Find your Okta domain"
          }), "."]
        }), _jsxs(_components.p, {
          children: ["To launch Sim from an Okta dashboard tile, set ", _jsx(_components.strong, {
            children: "Login initiated by"
          }), " to ", _jsx(_components.strong, {
            children: "Either Okta or App"
          }), ", show the icon, and choose the flow that redirects to the app to initiate OIDC login. Set ", _jsx(_components.strong, {
            children: "Initiate login URI"
          }), " to the saved provider's ", _jsx(_components.strong, {
            children: "Initiate login URL"
          }), " from Sim:"]
        }), _jsx(_components.pre, {
          "data-language": "text",
          "data-code": "https://<your-sim-domain>/sso/launch/acme-okta",
          children: _jsx(_components.code, {
            children: "https://<your-sim-domain>/sso/launch/acme-okta\n"
          })
        }), _jsxs(_components.p, {
          children: ["See ", _jsx(_components.a, {
            href: "https://help.okta.com/en-us/content/topics/apps/apps_app_integration_wizard_oidc.htm",
            children: "Okta OIDC setup"
          }), ". For SCIM, the creation experience matters: Classic OIDC apps need a separate provisioning integration, while the newer Okta Integration Wizard can support SCIM on OIDC. See ", _jsx(_components.a, {
            href: "/platform/enterprise/scim/okta",
            children: "Okta provisioning"
          }), "."]
        })]
      }), _jsxs(Tab, {
        value: "microsoft-entra-id-with-oidc",
        id: "microsoft-entra-id-with-oidc",
        children: [_jsxs(_components.ol, {
          children: ["\n", _jsxs(_components.li, {
            children: ["Open ", _jsx(_components.strong, {
              children: "Microsoft Entra ID → App registrations → New registration"
            }), "."]
          }), "\n", _jsxs(_components.li, {
            children: ["Under ", _jsx(_components.strong, {
              children: "Redirect URI"
            }), ", select ", _jsx(_components.strong, {
              children: "Web"
            }), " and enter:", "\n", _jsx(_components.pre, {
              "data-language": "text",
              "data-code": "https://<your-sim-domain>/api/auth/sso/callback/acme-entra",
              children: _jsx(_components.code, {
                children: "https://<your-sim-domain>/api/auth/sso/callback/acme-entra\n"
              })
            }), "\n"]
          }), "\n", _jsxs(_components.li, {
            children: ["Open ", _jsx(_components.strong, {
              children: "Certificates & secrets → New client secret"
            }), ". Copy the secret value immediately; it is shown once."]
          }), "\n", _jsxs(_components.li, {
            children: ["From ", _jsx(_components.strong, {
              children: "Overview"
            }), ", copy ", _jsx(_components.strong, {
              children: "Application (client) ID"
            }), " and ", _jsx(_components.strong, {
              children: "Directory (tenant) ID"
            }), "."]
          }), "\n", _jsxs(_components.li, {
            children: ["Keep ", _jsx(_components.code, {
              children: "email"
            }), " in Sim's OIDC scopes. You can also request ", _jsx(_components.strong, {
              children: "email"
            }), " under ", _jsx(_components.strong, {
              children: "Token configuration → Add optional claim → ID"
            }), ". Confirm that the account supplies an email in your verified domain: a user principal name is not necessarily that address, and the email claim is not guaranteed for every account."]
          }), "\n", _jsxs(_components.li, {
            children: ["If ", _jsx(_components.strong, {
              children: "Enterprise applications → your app → Properties → Assignment required"
            }), " is ", _jsx(_components.strong, {
              children: "Yes"
            }), ", assign the people or groups who should sign in. Entra rejects unassigned accounts before they reach Sim."]
          }), "\n"]
        }), _jsxs(_components.table, {
          children: [_jsx(_components.thead, {
            children: _jsxs(_components.tr, {
              children: [_jsx(_components.th, {
                children: "Sim field"
              }), _jsx(_components.th, {
                children: "Value"
              })]
            })
          }), _jsxs(_components.tbody, {
            children: [_jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Provider type"
                })
              }), _jsx(_components.td, {
                children: "OIDC"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Provider ID"
                })
              }), _jsx(_components.td, {
                children: _jsx(_components.code, {
                  children: "acme-entra"
                })
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Issuer URL"
                })
              }), _jsx(_components.td, {
                children: _jsx(_components.code, {
                  children: "https://login.microsoftonline.com/{tenant-id}/v2.0"
                })
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Domain"
                })
              }), _jsx(_components.td, {
                children: _jsx(_components.code, {
                  children: "acme.com"
                })
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Client ID"
                })
              }), _jsx(_components.td, {
                children: "Application (client) ID"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Client secret"
                })
              }), _jsx(_components.td, {
                children: "Secret value"
              })]
            })]
          })]
        }), _jsxs(_components.p, {
          children: ["See ", _jsx(_components.a, {
            href: "https://learn.microsoft.com/en-us/entra/identity-platform/quickstart-register-app",
            children: "Microsoft app registration"
          }), " and ", _jsx(_components.a, {
            href: "https://learn.microsoft.com/en-us/entra/identity-platform/id-token-claims-reference",
            children: "ID token claims"
          }), "."]
        })]
      }), _jsxs(Tab, {
        value: "microsoft-entra-id-with-saml",
        id: "microsoft-entra-id-with-saml",
        children: [_jsxs(_components.ol, {
          children: ["\n", _jsxs(_components.li, {
            children: ["Open ", _jsx(_components.strong, {
              children: "Enterprise applications → New application → Create your own application"
            }), ". Choose ", _jsx(_components.strong, {
              children: "Integrate any other application you don't find in the gallery"
            }), "."]
          }), "\n", _jsxs(_components.li, {
            children: ["Open ", _jsx(_components.strong, {
              children: "Single sign-on"
            }), " and select ", _jsx(_components.strong, {
              children: "SAML"
            }), "."]
          }), "\n", _jsxs(_components.li, {
            children: ["In ", _jsx(_components.strong, {
              children: "Basic SAML Configuration"
            }), ", set ", _jsx(_components.strong, {
              children: "Identifier (Entity ID)"
            }), " to Sim's ", _jsx(_components.strong, {
              children: "SP Entity ID"
            }), ", and ", _jsx(_components.strong, {
              children: "Reply URL (Assertion Consumer Service URL)"
            }), " to Sim's ", _jsx(_components.strong, {
              children: "ACS URL (Reply URL)"
            }), "."]
          }), "\n", _jsxs(_components.li, {
            children: ["Under ", _jsx(_components.strong, {
              children: "Attributes & Claims"
            }), ", retain the standard schema claim URIs for email, name, and name identifier, or configure matching ", _jsx(_components.strong, {
              children: "Attribute mapping"
            }), " in Sim."]
          }), "\n", _jsxs(_components.li, {
            children: ["Under ", _jsx(_components.strong, {
              children: "SAML Certificates"
            }), ", download ", _jsx(_components.strong, {
              children: "Certificate (Base64)"
            }), " for Sim's required certificate field. You can also download ", _jsx(_components.strong, {
              children: "Federation Metadata XML"
            }), " for ", _jsx(_components.strong, {
              children: "IdP metadata XML"
            }), " under Advanced options; it does not replace the certificate."]
          }), "\n", _jsxs(_components.li, {
            children: ["From the application's ", _jsx(_components.strong, {
              children: "Set up"
            }), " panel, copy ", _jsx(_components.strong, {
              children: "Login URL"
            }), " and ", _jsx(_components.strong, {
              children: "Microsoft Entra Identifier"
            }), "."]
          }), "\n", _jsxs(_components.li, {
            children: ["Under ", _jsx(_components.strong, {
              children: "Users and groups"
            }), ", assign the people who should sign in. Entra rejects unassigned accounts before they reach Sim."]
          }), "\n"]
        }), _jsxs(_components.table, {
          children: [_jsx(_components.thead, {
            children: _jsxs(_components.tr, {
              children: [_jsx(_components.th, {
                children: "Sim field"
              }), _jsx(_components.th, {
                children: "Value"
              })]
            })
          }), _jsxs(_components.tbody, {
            children: [_jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Provider type"
                })
              }), _jsx(_components.td, {
                children: "SAML"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Provider ID"
                })
              }), _jsx(_components.td, {
                children: _jsx(_components.code, {
                  children: "acme-entra-saml"
                })
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Issuer URL"
                })
              }), _jsxs(_components.td, {
                children: ["Microsoft Entra Identifier, such as ", _jsx(_components.code, {
                  children: "https://sts.windows.net/{tenant-id}/"
                })]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Domain"
                })
              }), _jsx(_components.td, {
                children: _jsx(_components.code, {
                  children: "acme.com"
                })
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Entry point URL"
                })
              }), _jsx(_components.td, {
                children: "Login URL"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Identity provider certificate"
                })
              }), _jsx(_components.td, {
                children: "Contents of Certificate (Base64)"
              })]
            })]
          })]
        }), _jsx(Callout, {
          type: "warn",
          children: _jsxs(_components.p, {
            children: ["The Entity ID registered in Entra must match Sim's ", _jsx(_components.strong, {
              children: "SP Entity ID"
            }), " exactly. Sim validates the assertion's audience against it; a mismatch prevents sign-in."]
          })
        }), _jsxs(_components.p, {
          children: ["See ", _jsx(_components.a, {
            href: "https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/add-application-portal-setup-sso",
            children: "Microsoft SAML setup"
          }), "."]
        })]
      }), _jsxs(Tab, {
        value: "google-workspace",
        id: "google-workspace",
        children: [_jsxs(_components.ol, {
          children: ["\n", _jsxs(_components.li, {
            children: ["In Google Cloud Console, configure ", _jsx(_components.strong, {
              children: "Google Auth platform → Audience"
            }), " as ", _jsx(_components.strong, {
              children: "Internal"
            }), " if sign-in should be restricted to your Google Workspace organization. Branding and consent settings live under ", _jsx(_components.strong, {
              children: "Google Auth platform → Branding"
            }), "."]
          }), "\n", _jsxs(_components.li, {
            children: ["Open ", _jsx(_components.strong, {
              children: "APIs & Services → Credentials → Create Credentials → OAuth 2.0 Client ID"
            }), " and choose ", _jsx(_components.strong, {
              children: "Web application"
            }), "."]
          }), "\n", _jsxs(_components.li, {
            children: ["Add this ", _jsx(_components.strong, {
              children: "Authorized redirect URI"
            }), ":", "\n", _jsx(_components.pre, {
              "data-language": "text",
              "data-code": "https://<your-sim-domain>/api/auth/sso/callback/acme-google",
              children: _jsx(_components.code, {
                children: "https://<your-sim-domain>/api/auth/sso/callback/acme-google\n"
              })
            }), "\n"]
          }), "\n", _jsxs(_components.li, {
            children: ["Copy ", _jsx(_components.strong, {
              children: "Client ID"
            }), " and ", _jsx(_components.strong, {
              children: "Client Secret"
            }), "."]
          }), "\n"]
        }), _jsxs(_components.table, {
          children: [_jsx(_components.thead, {
            children: _jsxs(_components.tr, {
              children: [_jsx(_components.th, {
                children: "Sim field"
              }), _jsx(_components.th, {
                children: "Value"
              })]
            })
          }), _jsxs(_components.tbody, {
            children: [_jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Provider type"
                })
              }), _jsx(_components.td, {
                children: "OIDC"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Provider ID"
                })
              }), _jsx(_components.td, {
                children: _jsx(_components.code, {
                  children: "acme-google"
                })
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Issuer URL"
                })
              }), _jsx(_components.td, {
                children: _jsx(_components.code, {
                  children: "https://accounts.google.com"
                })
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Domain"
                })
              }), _jsx(_components.td, {
                children: _jsx(_components.code, {
                  children: "acme.com"
                })
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Client ID"
                })
              }), _jsx(_components.td, {
                children: "From Google Cloud Console"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Client secret"
                })
              }), _jsx(_components.td, {
                children: "From Google Cloud Console"
              })]
            })]
          })]
        }), _jsxs(_components.p, {
          children: [_jsx(_components.strong, {
            children: "Internal"
          }), " restricts the OAuth app to your Workspace organization; Sim's verified ", _jsx(_components.strong, {
            children: "Domain"
          }), " selects the email domain this SSO connection serves. See ", _jsx(_components.a, {
            href: "https://developers.google.com/identity/openid-connect/openid-connect",
            children: "Google OpenID Connect"
          }), " and ", _jsx(_components.a, {
            href: "https://developers.google.com/workspace/guides/configure-oauth-consent",
            children: "OAuth consent setup"
          }), "."]
        })]
      }), _jsxs(Tab, {
        value: "ad-fs",
        id: "ad-fs",
        children: [_jsxs(_components.ol, {
          children: ["\n", _jsxs(_components.li, {
            children: ["Open ", _jsx(_components.strong, {
              children: "AD FS Management → Relying Party Trusts → Add Relying Party Trust"
            }), "."]
          }), "\n", _jsxs(_components.li, {
            children: ["Choose ", _jsx(_components.strong, {
              children: "Claims aware"
            }), ", then ", _jsx(_components.strong, {
              children: "Enter data about the relying party manually"
            }), "."]
          }), "\n", _jsxs(_components.li, {
            children: ["Set ", _jsx(_components.strong, {
              children: "Relying party identifier"
            }), " to Sim's ", _jsx(_components.strong, {
              children: "SP Entity ID"
            }), ". Sim Cloud normally shows ", _jsx(_components.code, {
              children: "https://www.sim.ai"
            }), "; copy the value from your own deployment."]
          }), "\n", _jsxs(_components.li, {
            children: ["Add a ", _jsx(_components.strong, {
              children: "SAML Assertion Consumer Service"
            }), " endpoint with HTTP POST binding:", "\n", _jsx(_components.pre, {
              "data-language": "text",
              "data-code": "https://<your-sim-domain>/api/auth/sso/saml2/callback/acme-adfs",
              children: _jsx(_components.code, {
                children: "https://<your-sim-domain>/api/auth/sso/saml2/callback/acme-adfs\n"
              })
            }), "\n"]
          }), "\n", _jsxs(_components.li, {
            children: ["Under ", _jsx(_components.strong, {
              children: "Certificates"
            }), ", export the ", _jsx(_components.strong, {
              children: "Token-signing certificate"
            }), " using ", _jsx(_components.strong, {
              children: "View Certificate → Details → Copy to File → Base-64 encoded X.509 (.CER)"
            }), ". Paste the text, including its header and footer, into Sim."]
          }), "\n", _jsxs(_components.li, {
            children: ["Copy the ", _jsx(_components.strong, {
              children: "Federation Service identifier"
            }), " from ", _jsx(_components.strong, {
              children: "Service → Federation Service Properties"
            }), ", and the SSO endpoint, such as ", _jsx(_components.code, {
              children: "https://adfs.acme.com/adfs/ls"
            }), "."]
          }), "\n"]
        }), _jsxs(_components.table, {
          children: [_jsx(_components.thead, {
            children: _jsxs(_components.tr, {
              children: [_jsx(_components.th, {
                children: "Sim field"
              }), _jsx(_components.th, {
                children: "Value"
              })]
            })
          }), _jsxs(_components.tbody, {
            children: [_jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Provider type"
                })
              }), _jsx(_components.td, {
                children: "SAML"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Provider ID"
                })
              }), _jsx(_components.td, {
                children: _jsx(_components.code, {
                  children: "acme-adfs"
                })
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Issuer URL"
                })
              }), _jsxs(_components.td, {
                children: ["Federation Service identifier, such as ", _jsx(_components.code, {
                  children: "https://adfs.acme.com/adfs/services/trust"
                })]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Domain"
                })
              }), _jsx(_components.td, {
                children: _jsx(_components.code, {
                  children: "acme.com"
                })
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Entry point URL"
                })
              }), _jsx(_components.td, {
                children: _jsx(_components.code, {
                  children: "https://adfs.acme.com/adfs/ls"
                })
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Identity provider certificate"
                })
              }), _jsx(_components.td, {
                children: "Contents of the exported Base64 certificate"
              })]
            })]
          })]
        }), _jsx(Callout, {
          type: "warn",
          children: _jsxs(_components.p, {
            children: [_jsx(_components.strong, {
              children: "Issuer URL"
            }), " identifies AD FS; ", _jsx(_components.strong, {
              children: "SP Entity ID"
            }), " identifies Sim. Sim's form requires an HTTPS issuer. AD FS may use an ", _jsx(_components.code, {
              children: "http://"
            }), " Federation Service identifier: work with your AD FS administrator to resolve that mismatch before changing an existing federation's identifier."]
          })
        }), _jsxs(_components.p, {
          children: ["See ", _jsx(_components.a, {
            href: "https://learn.microsoft.com/en-us/windows-server/identity/ad-fs/operations/create-a-relying-party-trust",
            children: "Microsoft relying-party setup"
          }), "."]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "save-and-verify-sign-in",
      children: "Save and verify sign-in"
    }), "\n", _jsxs(_components.p, {
      children: ["Select ", _jsx(_components.strong, {
        children: "Save"
      }), " for a new provider. Sign out, select ", _jsx(_components.strong, {
        children: "Sign in with SSO"
      }), " on your deployment's login page, and enter an email in the verified domain. Sim selects the domain's provider, redirects to it, and returns the authenticated account to Sim."]
    }), "\n", _jsxs(_components.p, {
      children: ["If multiple providers serve the domain, ordinary sign-in uses the one marked ", _jsx(_components.strong, {
        children: "Primary"
      }), ". Other providers can be reached through their ", _jsx(_components.strong, {
        children: "Test sign-in link"
      }), "."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Start SAML testing from Sim's ", _jsx(_components.strong, {
          children: "Sign in with SSO"
        }), " flow. Sim rejects unsolicited SAML assertions, so a test started from an identity-provider app portal can fail even with a correct configuration."]
      })
    }), "\n", _jsxs(_components.p, {
      children: ["An OIDC dashboard can use the saved provider's ", _jsx(_components.strong, {
        children: "Initiate login URL"
      }), ". Sim starts that provider's sign-in without asking for an email when the domain is verified and the launch includes a matching issuer. An already signed-in account goes directly to Sim."]
    }), "\n", _jsx(_components.h2, {
      id: "membership-and-account-linking",
      children: "Membership and account linking"
    }), "\n", _jsxs(_components.p, {
      children: ["Under ", _jsx(_components.strong, {
        children: "First sign-in → On first SSO sign-in"
      }), ", choose:"]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Mode"
          }), _jsx(_components.th, {
            children: "Organization membership"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Automatic"
            })
          }), _jsxs(_components.td, {
            children: ["Adds a new account as a ", _jsx(_components.strong, {
              children: "Member"
            }), " without an organization invitation. Team seat counts grow with membership; fixed-seat plans require available capacity. IdP role claims do not select the organization role."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Invite only"
            })
          }), _jsx(_components.td, {
            children: "Authenticates the account without creating membership. Existing membership and workspace access remain available; grant new access separately."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Neither mode grants workspace access. After sign-in, members enter a workspace they can access or see a no-access state until an administrator grants access. For directory-managed workspace grants, push a group through ", _jsx(_components.a, {
        href: "/platform/enterprise/scim",
        children: "SCIM"
      }), " and map it to a workspace."]
    }), "\n", _jsx(_components.p, {
      children: "Pending invitations and existing external workspace access take precedence over automatic membership, preserving their intended roles and grants. External workspace members access a specific workspace without joining the organization or consuming its seats."
    }), "\n", _jsxs(_components.p, {
      children: ["When a new SSO identity asserts the email of an existing Sim account, Sim links it automatically. The provider's verified domain authorizes that linking for OIDC and SAML without requiring an ", _jsx(_components.code, {
        children: "email_verified"
      }), " claim. Sim matches the asserted email; it does not resolve aliases or different user principal names to an existing address. Send the same email when switching providers to preserve the account and its access."]
    }), "\n", _jsxs(_components.p, {
      children: ["An active, entitled SCIM connection can override ", _jsx(_components.strong, {
        children: "Automatic"
      }), " with ", _jsx(_components.strong, {
        children: "Disable just-in-time provisioning"
      }), ". Existing members, including invited members, can still sign in. See ", _jsx(_components.a, {
        href: "/platform/enterprise/scim#provisioning-and-sso-together",
        children: "Provisioning and SSO together"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "require-single-sign-on",
      children: "Require single sign-on"
    }), "\n", _jsxs(_components.p, {
      children: ["In ", _jsx(_components.strong, {
        children: "Sign-in"
      }), ", set ", _jsx(_components.strong, {
        children: "Allowed sign-in methods"
      }), " to ", _jsx(_components.strong, {
        children: "Single sign-on"
      }), ". This option becomes available when the organization has an identity provider on a verified domain."]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: ["The requirement applies when a session is created. Turning it on leaves current sessions active; members meet it at their next sign-in. Use ", _jsx(_components.strong, {
          children: "Settings → Organization → Security → Sign out all members"
        }), " to revoke current member sessions too."]
      }), "\n", _jsx(_components.li, {
        children: "Members who try password, email-code, or social sign-in see a message directing them to the identity provider."
      }), "\n", _jsxs(_components.li, {
        children: ["Organization owners retain the deployment's other enabled sign-in methods for recovery. An owner who has only used SSO can set a password through ", _jsx(_components.strong, {
          children: "Forgot password"
        }), " and turn off the requirement if the provider fails."]
      }), "\n", _jsx(_components.li, {
        children: "The requirement stops enforcing if no sign-in provider remains on a verified domain, or the organization loses SSO entitlement. It can be switched back to other methods at any time."
      }), "\n", _jsx(_components.li, {
        children: "Desktop handoff from an already authenticated browser remains available because it derives from an admitted session."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Turning the requirement off permits the deployment's other configured sign-in methods again. Enabling an SSO provider alone does not disable them."
    }), "\n", _jsx(_components.h3, {
      id: "offboard-a-member",
      children: "Offboard a member"
    }), "\n", _jsxs(_components.p, {
      children: ["Disabling an account in the identity provider stops future SSO authentication. SSO alone does not revoke current Sim sessions or other sign-in methods. Remove the member in Sim as part of offboarding, or use ", _jsx(_components.a, {
        href: "/platform/enterprise/scim#what-it-does",
        children: "SCIM deactivation"
      }), " to suspend access. SCIM suspension stops sign-in and personal API keys while preserving ownership; shared workspace keys continue working."]
    }), "\n", _jsx(_components.h2, {
      id: "edit-or-replace-a-provider",
      children: "Edit or replace a provider"
    }), "\n", _jsxs(_components.p, {
      children: ["Select a saved provider under ", _jsx(_components.strong, {
        children: "Sign-in"
      }), ", then select ", _jsx(_components.strong, {
        children: "Edit"
      }), ". Its ", _jsx(_components.strong, {
        children: "Provider ID"
      }), " stays fixed. Select ", _jsx(_components.strong, {
        children: "Update"
      }), " to save, or ", _jsx(_components.strong, {
        children: "Discard"
      }), " to abandon edits."]
    }), "\n", _jsxs(_components.p, {
      children: ["Saved OIDC secrets appear masked, with a suffix when available. ", _jsx(_components.strong, {
        children: "Replace"
      }), " enters a new secret; ", _jsx(_components.strong, {
        children: "Keep saved"
      }), " cancels replacement. SCIM settings in ", _jsx(_components.strong, {
        children: "Provisioning"
      }), " save immediately and have no page-level Save action."]
    }), "\n", _jsx(_components.p, {
      children: "Deleting a provider removes its sign-in path, while accounts and memberships remain. If another verified provider serves the same domain, it becomes primary when the deleted provider was primary. Otherwise accounts must use another allowed sign-in method until a provider serves the domain again."
    }), "\n", _jsx(_components.h3, {
      id: "switching-identity-providers",
      children: "Switching identity providers"
    }), "\n", _jsx(_components.p, {
      children: "Configure and test a new provider before switching a domain:"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Add it with the same verified domain. The current provider remains ", _jsx(_components.strong, {
          children: "Primary"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Open the new provider and copy ", _jsx(_components.strong, {
          children: "Test sign-in link"
        }), ". Test accounts use that provider; ordinary sign-in still uses the current primary."]
      }), "\n", _jsxs(_components.li, {
        children: ["Confirm the new provider asserts the same account emails, then select ", _jsx(_components.strong, {
          children: "Make primary"
        }), ". New sign-ins use it; existing sessions remain active."]
      }), "\n", _jsxs(_components.li, {
        children: ["Keep the old provider to switch back with ", _jsx(_components.strong, {
          children: "Make primary"
        }), ", or delete it after verification."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Different domains can also use different providers, such as Okta for ", _jsx(_components.code, {
        children: "eng.acme.com"
      }), " and Entra for ", _jsx(_components.code, {
        children: "acme.com"
      }), ". SCIM remains organization-wide alongside these providers."]
    }), "\n", _jsx(_components.h2, {
      id: "self-hosted-setup",
      children: "Self-hosted setup"
    }), "\n", _jsx(_components.p, {
      children: "For a deployment with billing disabled, enable SSO and its browser twin:"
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
          }), "\n", _jsx(_components.span, {
            className: "line"
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "# Organization membership on first SSO sign-in"
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "ORGANIZATIONS_ENABLED"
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
              children: "NEXT_PUBLIC_ORGANIZATIONS_ENABLED"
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
          }), "\n", _jsx(_components.span, {
            className: "line"
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "# Optional directory provisioning tab"
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SCIM_ENABLED"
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
              children: "NEXT_PUBLIC_SCIM_ENABLED"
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
      children: ["The enterprise master pair also enables these features. See ", _jsx(_components.a, {
        href: "/platform/enterprise/self-hosted",
        children: "Self-hosted enterprise"
      }), " for organization setup."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "SSO_TRUSTED_PROVIDER_IDS"
      }), " is an optional comma-separated list for non-SSO provider account linking. It does not authorize SSO linking; SSO trust comes from the provider's verified domain."]
    }), "\n", _jsxs(_components.p, {
      children: ["Restricted networks can use the server-only ", _jsx(_components.code, {
        children: "SSO_SKIP_DOMAIN_VERIFICATION=true"
      }), " setting. Add the domain and select ", _jsx(_components.strong, {
        children: "Verify"
      }), " before saving SSO. See ", _jsx(_components.a, {
        href: "/platform/enterprise/verified-domains#restricted-networks",
        children: "DNS requirements"
      }), " and ", _jsx(_components.a, {
        href: "/platform/enterprise/verified-domains#skip-dns-verification",
        children: "bypass trust consequences"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "script-based-registration",
      children: "Script-based registration"
    }), "\n", _jsxs(_components.p, {
      children: ["Deployment operators can register directly against the database from the repository root. Provide ", _jsx(_components.code, {
        children: "DATABASE_URL"
      }), " or ", _jsx(_components.code, {
        children: "POSTGRES_URL"
      }), ", an existing account's ", _jsx(_components.code, {
        children: "SSO_USER_EMAIL"
      }), ", and ", _jsx(_components.code, {
        children: "SSO_ORGANIZATION_ID"
      }), " to bind the provider to the organization. Without the organization ID, the provider is user-scoped and does not add organization membership at first sign-in."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Direct registration replaces the stored configuration for the same ", _jsx(_components.strong, {
          children: "Provider ID"
        }), " and records its organization domain as verified without the DNS challenge. Run it only with operator authority and the intended organization ID. This bypasses the ordinary Settings verification flow."]
      })
    }), "\n", _jsx(_components.p, {
      children: "OIDC example:"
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
              children: "DATABASE_URL"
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
              children: "..."
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SSO_ENABLED=true "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "NEXT_PUBLIC_APP_URL=https://sim.example.com "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SSO_PROVIDER_TYPE=oidc "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SSO_PROVIDER_ID=acme-okta "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SSO_ISSUER=https://dev-1234567.okta.com "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SSO_DOMAIN=acme.com "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SSO_USER_EMAIL=admin@acme.com "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SSO_ORGANIZATION_ID=org_123 "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SSO_OIDC_CLIENT_ID=your-client-id "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SSO_OIDC_CLIENT_SECRET=your-client-secret "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "bun "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "run"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " packages/db/scripts/register-sso-provider.ts"
            })]
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "SAML example:"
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
              children: "DATABASE_URL"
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
              children: "..."
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SSO_ENABLED=true "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "NEXT_PUBLIC_APP_URL=https://sim.example.com "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SSO_PROVIDER_TYPE=saml "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SSO_PROVIDER_ID=acme-adfs "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SSO_ISSUER=https://adfs.acme.com/adfs/services/trust "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SSO_SAML_AUDIENCE=https://sim.example.com "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SSO_DOMAIN=acme.com "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SSO_USER_EMAIL=admin@acme.com "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SSO_ORGANIZATION_ID=org_123 "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SSO_SAML_ENTRY_POINT=https://adfs.acme.com/adfs/ls "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SSO_SAML_CERT="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\"-----BEGIN CERTIFICATE-----"
            })]
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "..."
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "-----END CERTIFICATE-----\""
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
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "bun "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "run"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " packages/db/scripts/register-sso-provider.ts"
            })]
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "The script prints the callback URL to register in the identity provider. These commands configure the database; persist the SSO feature flags in the running application's environment separately."
    }), "\n", _jsx(_components.p, {
      children: "To remove one provider:"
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
              children: "DATABASE_URL"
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
              children: "..."
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SSO_USER_EMAIL=admin@acme.com "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SSO_PROVIDER_ID=acme-okta "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "\\"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "bun "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "run"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " packages/db/scripts/deregister-sso-provider.ts"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Omitting ", _jsx(_components.code, {
        children: "SSO_PROVIDER_ID"
      }), " removes ", _jsx(_components.strong, {
        children: "all providers owned by that account"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/verified-domains",
          children: "Verified domains"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/scim",
          children: "Directory provisioning"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/scim/okta",
          children: "Okta provisioning"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/scim/entra",
          children: "Microsoft Entra provisioning"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/session-policies",
          children: "Session policies"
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
