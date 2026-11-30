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
      children: ["A Microsoft app credential signs in as a Microsoft Entra app registration instead of a person (the OAuth 2.0 client credentials flow). One credential works for the ", _jsx(_components.strong, {
        children: "Azure AD"
      }), " (Microsoft Entra ID), ", _jsx(_components.strong, {
        children: "SharePoint"
      }), ", ", _jsx(_components.strong, {
        children: "Microsoft Intune"
      }), ", ", _jsx(_components.strong, {
        children: "Power BI"
      }), ", ", _jsx(_components.strong, {
        children: "Azure Data Explorer"
      }), ", ", _jsx(_components.strong, {
        children: "Microsoft Dataverse"
      }), ", and ", _jsx(_components.strong, {
        children: "Dynamics 365"
      }), " blocks. Connecting a Microsoft account through OAuth keeps working exactly as before; the app credential is an additional option in the same account picker."]
    }), "\n", _jsx(Callout, {
      type: "info",
      children: _jsxs(_components.p, {
        children: ["Outlook, OneDrive, Excel, Word, Planner, and Teams act on behalf of a signed-in person and don't accept an app credential. The Azure AD ", _jsx(_components.strong, {
          children: "Reset password"
        }), " operation also needs a signed-in admin, because Microsoft Graph doesn't support application permissions for it."]
      })
    }), "\n", _jsx(_components.h2, {
      id: "choose-how-the-app-signs-in",
      children: "Choose how the app signs in"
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
              children: "Federated credential (keyless, via Sim OIDC)"
            })
          }), _jsx(_components.td, {
            children: "Nothing secret: the tenant ID, client ID, and this credential's subject"
          }), _jsx(_components.td, {
            children: "Recommended. No secret to rotate, expire, or leak."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Client secret"
            })
          }), _jsx(_components.td, {
            children: "The tenant ID, client ID, and client secret"
          }), _jsx(_components.td, {
            children: "Quick setup. Secrets expire, so plan to rotate them."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Certificate"
            })
          }), _jsx(_components.td, {
            children: "The tenant ID, client ID, the certificate, and its private key"
          }), _jsx(_components.td, {
            children: "When your organization requires certificate credentials. Sim signs each token request with the key."
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Every option resolves on Sim's servers at run time, and tokens never appear in block outputs, logs, or anything a model sees. Azure AD, SharePoint, and Intune blocks get a Microsoft Graph token; Power BI blocks get a Power BI REST API token; Azure Data Explorer blocks get a token for the cluster each block names; Dataverse and Dynamics 365 blocks get a token for the credential's own environment."
    }), "\n", _jsx(_components.h2, {
      id: "register-the-app-and-grant-permissions",
      children: "Register the app and grant permissions"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In the ", _jsx(_components.a, {
            href: "https://entra.microsoft.com",
            children: "Microsoft Entra admin center"
          }), ", go to ", _jsx(_components.strong, {
            children: "App registrations"
          }), " → ", _jsx(_components.strong, {
            children: "New registration"
          }), ". A single-tenant app is fine. Copy the ", _jsx(_components.strong, {
            children: "Application (client) ID"
          }), " and ", _jsx(_components.strong, {
            children: "Directory (tenant) ID"
          }), " from its Overview page."]
        })
      }), _jsxs(Step, {
        children: [_jsxs(_components.p, {
          children: ["Under ", _jsx(_components.strong, {
            children: "API permissions"
          }), " → ", _jsx(_components.strong, {
            children: "Add a permission"
          }), " → ", _jsx(_components.strong, {
            children: "Microsoft Graph"
          }), " → ", _jsx(_components.strong, {
            children: "Application permissions"
          }), ", add what your workflows need, then select ", _jsx(_components.strong, {
            children: "Grant admin consent"
          }), ". Application permissions always need admin consent. For example:"]
        }), _jsxs(_components.ul, {
          children: ["\n", _jsxs(_components.li, {
            children: ["Azure AD: ", _jsx(_components.code, {
              children: "User.Read.All"
            }), " or ", _jsx(_components.code, {
              children: "User.ReadWrite.All"
            }), ", ", _jsx(_components.code, {
              children: "Group.ReadWrite.All"
            }), ", ", _jsx(_components.code, {
              children: "GroupMember.ReadWrite.All"
            }), ", ", _jsx(_components.code, {
              children: "AuditLog.Read.All"
            }), " for sign-in and audit logs, ", _jsx(_components.code, {
              children: "Policy.Read.All"
            }), " for conditional access, ", _jsx(_components.code, {
              children: "UserAuthenticationMethod.Read.All"
            }), " for authentication methods, ", _jsx(_components.code, {
              children: "User.RevokeSessions.All"
            }), " to revoke sessions. Setting a password needs ", _jsx(_components.code, {
              children: "User-PasswordProfile.ReadWrite.All"
            }), " ", _jsx(_components.strong, {
              children: "and"
            }), " the app assigned at least the User Administrator role."]
          }), "\n", _jsxs(_components.li, {
            children: ["SharePoint: ", _jsx(_components.code, {
              children: "Sites.Read.All"
            }), " or ", _jsx(_components.code, {
              children: "Sites.ReadWrite.All"
            }), ". Creating and editing pages needs ", _jsx(_components.code, {
              children: "Sites.ReadWrite.All"
            }), ". ", _jsx(_components.code, {
              children: "Sites.Selected"
            }), " limits the app to sites you grant it, but searching for sites doesn't work with it, so enter site IDs directly."]
          }), "\n", _jsxs(_components.li, {
            children: ["Intune: ", _jsx(_components.code, {
              children: "DeviceManagementManagedDevices.Read.All"
            }), " for devices and detected apps, ", _jsx(_components.code, {
              children: "DeviceManagementConfiguration.Read.All"
            }), " for compliance policies, their device statuses, and device configurations, and ", _jsx(_components.code, {
              children: "DeviceManagementManagedDevices.PrivilegedOperations.All"
            }), " to sync, restart, remotely lock, or retire a device. The tenant needs an active Intune license."]
          }), "\n"]
        })]
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Power BI doesn't use API permissions either; Microsoft recommends adding none for a Power BI service principal. A Power BI admin turns on ", _jsx(_components.strong, {
            children: "Service principals can use Fabric APIs"
          }), " (formerly ", _jsx(_components.strong, {
            children: "Allow service principals to use Power BI APIs"
          }), ") under ", _jsx(_components.strong, {
            children: "Admin portal"
          }), " → ", _jsx(_components.strong, {
            children: "Tenant settings"
          }), " → ", _jsx(_components.strong, {
            children: "Developer settings"
          }), ", for the organization or a security group that contains the app. Then add the app to each workspace the workflows use as a ", _jsx(_components.strong, {
            children: "Member"
          }), " or ", _jsx(_components.strong, {
            children: "Admin"
          }), " (", _jsx(_components.strong, {
            children: "Manage access"
          }), " on the workspace). A service principal has no ", _jsx(_components.strong, {
            children: "My workspace"
          }), ", and DAX queries don't run as one against semantic models with row-level security or SSO; ", _jsx(_components.strong, {
            children: "Execute DAX query"
          }), " also needs the ", _jsx(_components.strong, {
            children: "Dataset Execute Queries REST API"
          }), " tenant setting."]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Azure Data Explorer doesn't use API permissions. Grant the app a database role on the cluster instead, for example ", _jsx(_components.code, {
            children: ".add database <DATABASE> viewers ('aadapp=<clientId>;<tenantId>')"
          }), "."]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Dataverse and Dynamics 365 don't use API permissions. Instead, in the ", _jsx(_components.a, {
            href: "https://admin.powerplatform.microsoft.com",
            children: "Power Platform admin center"
          }), ", open the environment → ", _jsx(_components.strong, {
            children: "Settings"
          }), " → ", _jsx(_components.strong, {
            children: "Users + permissions"
          }), " → ", _jsx(_components.strong, {
            children: "Application users"
          }), " → ", _jsx(_components.strong, {
            children: "New app user"
          }), ", add this app, pick a business unit, and assign a security role. Then enter the environment URL (like ", _jsx(_components.code, {
            children: "https://contoso.crm.dynamics.com"
          }), ") on the credential."]
        })
      })]
    }), "\n", _jsx(_components.h2, {
      id: "national-clouds",
      children: "National clouds"
    }), "\n", _jsxs(_components.p, {
      children: ["Choose the ", _jsx(_components.strong, {
        children: "Cloud"
      }), " the app is registered in: ", _jsx(_components.strong, {
        children: "Global"
      }), " (which includes Microsoft 365 GCC), ", _jsx(_components.strong, {
        children: "US Government (GCC High)"
      }), ", ", _jsx(_components.strong, {
        children: "US Government (DoD)"
      }), ", or ", _jsx(_components.strong, {
        children: "China (operated by 21Vianet)"
      }), ". Each is a separate Microsoft Entra deployment, and tokens from one cloud don't work in another. Sim signs in at that cloud's endpoint (", _jsx(_components.code, {
        children: "login.microsoftonline.com"
      }), ", ", _jsx(_components.code, {
        children: "login.microsoftonline.us"
      }), ", or ", _jsx(_components.code, {
        children: "login.partner.microsoftonline.cn"
      }), ") and checks the app against that cloud's Microsoft Graph when you save."]
    }), "\n", _jsxs(_components.p, {
      children: ["Only ", _jsx(_components.strong, {
        children: "Azure Data Explorer"
      }), " runs outside the global cloud: a cluster in ", _jsx(_components.code, {
        children: "kusto.usgovcloudapi.net"
      }), " takes a US Government credential, and one in ", _jsx(_components.code, {
        children: "kusto.chinacloudapi.cn"
      }), " a China credential. The Azure AD, SharePoint, Intune, Power BI, Dataverse, and Dynamics 365 blocks call global-cloud endpoints, so they refuse a national-cloud credential, and a Dataverse environment URL can be saved only on a global credential."]
    }), "\n", _jsx(_components.h2, {
      id: "keyless-federated-credential",
      children: "Set up a keyless federated credential"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In Sim, add a ", _jsx(_components.strong, {
            children: "Microsoft app credential"
          }), ", choose ", _jsx(_components.strong, {
            children: "Federated credential (keyless, via Sim OIDC)"
          }), ", and enter the tenant ID and client ID. The dialog shows an ", _jsx(_components.strong, {
            children: "Issuer"
          }), ", ", _jsx(_components.strong, {
            children: "Audience"
          }), ", and ", _jsx(_components.strong, {
            children: "Subject"
          }), "."]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In the app registration, go to ", _jsx(_components.strong, {
            children: "Certificates & secrets"
          }), " → ", _jsx(_components.strong, {
            children: "Federated credentials"
          }), " → ", _jsx(_components.strong, {
            children: "Add credential"
          }), " → ", _jsx(_components.strong, {
            children: "Other issuer"
          }), ". Paste the ", _jsx(_components.strong, {
            children: "Issuer"
          }), " and the ", _jsx(_components.strong, {
            children: "Subject identifier"
          }), " exactly as shown, leave ", _jsx(_components.strong, {
            children: "Audience"
          }), " at ", _jsx(_components.code, {
            children: "api://AzureADTokenExchange"
          }), " (or edit it to your custom audience, below), and give it a name. Matching is case-sensitive."]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Save in Sim. Sim requests a token as the app and reads the app's own service principal from Microsoft Graph, which needs no extra permission. It also checks that the app refuses a subject no credential holds, so only this credential can use the app. A new federated credential can take a few minutes to take effect; if saving fails with a matching error right after you add it, wait and try again."
        })
      })]
    }), "\n", _jsx(_components.h3, {
      id: "custom-audience",
      children: "Use your own audience"
    }), "\n", _jsxs(_components.p, {
      children: ["By default, Sim's token carries the audience ", _jsx(_components.code, {
        children: "api://AzureADTokenExchange"
      }), ", the value Microsoft recommends. To make the federated credential accept only tokens issued for your app, enter your own value in the dialog's ", _jsx(_components.strong, {
        children: "Audience"
      }), " field (up to 255 letters, digits, and ", _jsx(_components.code, {
        children: ". _ ~ : / ? # @ & + = % -"
      }), ", such as ", _jsx(_components.code, {
        children: "api://contoso-sim"
      }), "), and set the federated credential's ", _jsx(_components.strong, {
        children: "Audience"
      }), " to the same value. Entra takes exactly one audience per federated credential and matches it case-sensitively. Sim uses that audience for every token it requests for the credential, including the checks it runs when you save. Another cloud's default audience (such as ", _jsx(_components.code, {
        children: "sts.amazonaws.com"
      }), ") is refused."]
    }), "\n", _jsx(_components.p, {
      children: "To change the audience later, edit the federated credential first, then reconnect in Sim with the new value. Clearing the field on reconnect returns to the default."
    }), "\n", _jsx(_components.p, {
      children: "An app can have up to 20 federated credentials. Each Sim credential has its own subject, and reconnecting keeps the subject by default so the federated credential keeps working. Keyless credentials are available for workspace credentials, not organization credentials."
    }), "\n", _jsx(_components.h3, {
      id: "keyless-api-cli",
      children: "From the API or CLI"
    }), "\n", _jsxs(_components.p, {
      children: ["Run ", _jsx(_components.code, {
        children: "sim credentials keyless-subject microsoft-app-service-account"
      }), ", trust the printed subject as above, then add ", _jsx(_components.code, {
        children: "tenantId"
      }), " and ", _jsx(_components.code, {
        children: "clientId"
      }), " (optionally ", _jsx(_components.code, {
        children: "environmentUrl"
      }), ", ", _jsx(_components.code, {
        children: "cloud"
      }), " as ", _jsx(_components.code, {
        children: "usgov"
      }), ", ", _jsx(_components.code, {
        children: "usgov_dod"
      }), ", or ", _jsx(_components.code, {
        children: "china"
      }), ", and ", _jsx(_components.code, {
        children: "audience"
      }), " for a ", _jsx(_components.a, {
        href: "#custom-audience",
        children: "custom audience"
      }), ") to its ", _jsx(_components.code, {
        children: "keylessConfig"
      }), " and pass it to ", _jsx(_components.code, {
        children: "sim credentials create microsoft-app-service-account"
      }), ". See ", _jsx(_components.a, {
        href: "/cli/credentials",
        children: "the CLI credentials reference"
      }), " for the full two-step example; the proof expires after 24 hours and works only for the user who requested it. Sim holds an unsaved subject for you for 30 days, so a trust configuration that takes longer to apply still works: reopening the connect dialog offers the same subject, and ", _jsx(_components.code, {
        children: "--subject <subject>"
      }), " renews its proof from the CLI."]
    }), "\n", _jsx(_components.h2, {
      id: "use-a-client-secret-or-certificate",
      children: "Use a client secret or certificate"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Client secret:"
        }), " under ", _jsx(_components.strong, {
          children: "Certificates & secrets"
        }), " → ", _jsx(_components.strong, {
          children: "Client secrets"
        }), " → ", _jsx(_components.strong, {
          children: "New client secret"
        }), ", copy the secret's ", _jsx(_components.strong, {
          children: "Value"
        }), " (not the Secret ID)."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Certificate:"
        }), " upload the certificate's public part (", _jsx(_components.code, {
          children: ".cer"
        }), ", ", _jsx(_components.code, {
          children: ".pem"
        }), ", or ", _jsx(_components.code, {
          children: ".crt"
        }), ") under ", _jsx(_components.strong, {
          children: "Certificates & secrets"
        }), " → ", _jsx(_components.strong, {
          children: "Certificates"
        }), ", then paste the certificate and its unencrypted PEM RSA private key (2048 to 4096 bits) into Sim. Sim checks the key belongs to the certificate before saving, and signs a PS256 assertion with the certificate's SHA-256 thumbprint."]
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "self-hosted-deployments",
      children: "Self-hosted deployments"
    }), "\n", _jsxs(_components.p, {
      children: ["Keyless credentials need ", _jsx(_components.code, {
        children: "WORKLOAD_IDENTITY_SIGNING_KEY"
      }), " set and an ", _jsx(_components.code, {
        children: "https"
      }), " issuer Microsoft Entra can reach over the public internet. See ", _jsx(_components.a, {
        href: "/integrations/aws-credentials#self-hosted-deployments",
        children: "AWS credentials"
      }), " for the same settings and for rotating the signing key. App credentials sign in at the Microsoft Entra endpoint of the credential's cloud, so the server needs outbound access to it; Dataverse environments are public-cloud only."]
    }), "\n", _jsx(_components.h2, {
      id: "troubleshooting",
      children: "Troubleshooting"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "\"No federated credential on this app matches…\":"
        }), " the federated credential's issuer, subject, or audience differs from the dialog (check case and trailing slashes; the error names the audience Sim presented), it's on a different app than the client ID, or it was added moments ago."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "\"Microsoft Entra rejected the client secret\":"
        }), " you pasted the Secret ID, or the secret was deleted. ", _jsx(_components.strong, {
          children: "\"This client secret has expired\":"
        }), " create a new one and reconnect."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "\"…could not verify the signed assertion\":"
        }), " the certificate in Sim isn't the one uploaded to the app registration."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "\"…the Dataverse environment did not accept it\":"
        }), " add the app as an application user of the environment with a security role."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "A block fails with 403 \"Insufficient privileges\":"
        }), " the app is missing an application permission for that operation, or admin consent wasn't granted after adding it."]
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
