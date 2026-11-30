import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import __docsImage0 from "@/public/static/credentials/gcp-create-service-account.png";
import __docsImage1 from "@/public/static/credentials/gcp-create-private-key.png";
import __docsImage2 from "@/public/static/credentials/gcp-add-client-id.png";
import {Callout} from '@/components/ui/callout';
import {Step, Steps} from '@/components/ui/steps';
import {Image} from '@/components/ui/image';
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
    ul: "ul",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsx(_components.p, {
      children: "Google service accounts can access shared resources directly or impersonate a Google Workspace user through domain-wide delegation. This guide covers the JSON key, required APIs, delegation scopes, and credential setup in Sim."
    }), "\n", _jsx(_components.p, {
      children: "For example, you could build a workflow that iterates through a list of employees, impersonates each one to read their Google Docs, and uploads the contents to a shared knowledge base — all without requiring any of those users to sign in."
    }), "\n", _jsxs(_components.p, {
      children: ["For Google Cloud APIs such as BigQuery and Vertex AI, and for Gmail, Drive, Docs, Sheets, and Calendar through domain-wide delegation, you can skip the JSON key entirely: see ", _jsx(_components.a, {
        href: "#keyless-google-cloud-access",
        children: "Keyless Google Cloud access"
      }), " and ", _jsx(_components.a, {
        href: "#keyless-domain-wide-delegation",
        children: "Keyless domain-wide delegation"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "prerequisites",
      children: "Prerequisites"
    }), "\n", _jsx(_components.p, {
      children: "Create the service account and enable its APIs in Google Cloud. Configure the Google Workspace Admin Console only when using domain-wide delegation."
    }), "\n", _jsx(_components.h3, {
      id: "1-create-a-service-account-in-google-cloud",
      children: "1. Create a service account in Google Cloud"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Go to the ", _jsx(_components.a, {
            href: "https://console.cloud.google.com/",
            children: "Google Cloud Console"
          }), " and select your project (or create one)"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Navigate to ", _jsx(_components.strong, {
            children: "IAM & Admin"
          }), " → ", _jsx(_components.strong, {
            children: "Service Accounts"
          })]
        })
      }), _jsxs(Step, {
        children: [_jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Create Service Account"
          }), ", give it a name and description, then click ", _jsx(_components.strong, {
            children: "Create and Continue"
          })]
        }), _jsx("div", {
          className: "flex justify-center",
          children: _jsx(Image, {
            src: __docsImage0,
            alt: "Google Cloud Console — Create service account form",
            width: 1024,
            height: 735,
            className: "my-4"
          })
        })]
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Skip the optional role and user access steps and click ", _jsx(_components.strong, {
            children: "Done"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click on the newly created service account, go to the ", _jsx(_components.strong, {
            children: "Keys"
          }), " tab, and click ", _jsx(_components.strong, {
            children: "Add Key"
          }), " → ", _jsx(_components.strong, {
            children: "Create new key"
          })]
        })
      }), _jsxs(Step, {
        children: [_jsxs(_components.p, {
          children: ["Select ", _jsx(_components.strong, {
            children: "JSON"
          }), " as the key type and click ", _jsx(_components.strong, {
            children: "Create"
          }), ". A JSON key file will download — keep this safe"]
        }), _jsx("div", {
          className: "flex justify-center",
          children: _jsx(Image, {
            src: __docsImage1,
            alt: "Google Cloud Console — Create private key dialog with JSON selected",
            width: 1024,
            height: 502,
            className: "my-4"
          })
        })]
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "The JSON key file contains your service account's private key. Treat it like a password — do not commit it to source control or share it publicly."
      })
    }), "\n", _jsx(_components.h3, {
      id: "2-enable-the-required-apis",
      children: "2. Enable the required APIs"
    }), "\n", _jsxs(_components.p, {
      children: ["In the Google Cloud Console, go to ", _jsx(_components.strong, {
        children: "APIs & Services"
      }), " → ", _jsx(_components.strong, {
        children: "Library"
      }), " and enable the APIs for the services your workflows will use. See the ", _jsx(_components.a, {
        href: "#scopes-reference",
        children: "scopes reference"
      }), " below for the full list of APIs by service."]
    }), "\n", _jsx(_components.h3, {
      id: "3-set-up-domain-wide-delegation",
      children: "3. Set up domain-wide delegation"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In the Google Cloud Console, go to ", _jsx(_components.strong, {
            children: "IAM & Admin"
          }), " → ", _jsx(_components.strong, {
            children: "Service Accounts"
          }), ", click on your service account, and copy the ", _jsx(_components.strong, {
            children: "Client ID"
          }), " (the numeric ID, not the email)"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open the ", _jsx(_components.a, {
            href: "https://admin.google.com/",
            children: "Google Workspace Admin Console"
          }), " and navigate to ", _jsx(_components.strong, {
            children: "Security"
          }), " → ", _jsx(_components.strong, {
            children: "Access and data control"
          }), " → ", _jsx(_components.strong, {
            children: "API controls"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Manage Domain Wide Delegation"
          }), ", then click ", _jsx(_components.strong, {
            children: "Add new"
          })]
        })
      }), _jsxs(Step, {
        children: [_jsxs(_components.p, {
          children: ["Paste the ", _jsx(_components.strong, {
            children: "Client ID"
          }), " from your service account, then add the OAuth scopes for the services your workflows need. Copy the full scope URLs from the ", _jsx(_components.a, {
            href: "#scopes-reference",
            children: "scopes reference"
          }), " below — only authorize scopes for services you plan to use."]
        }), _jsx("div", {
          className: "flex justify-center",
          children: _jsx(Image, {
            src: __docsImage2,
            alt: "Google Workspace Admin Console — Add a new client ID with OAuth scopes",
            width: 948,
            height: 846,
            className: "my-4"
          })
        })]
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Authorize"
          })]
        })
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Domain-wide delegation requires a Google Workspace ", _jsx(_components.strong, {
        children: "super administrator"
      }), ". Send that administrator the Client ID and required scopes. Changes can take up to 24 hours to propagate."]
    }), "\n", _jsx(_components.h3, {
      id: "scopes-reference",
      children: "Scopes reference"
    }), "\n", _jsx(_components.p, {
      children: "The table below lists the Google Workspace and BigQuery services covered by this guide, the API to enable in Google Cloud Console, and the delegation scopes to authorize. Copy the scope string for each service you need and paste it into the Google Workspace Admin Console."
    }), "\n", _jsxs("table", {
      children: [_jsx("thead", {
        children: _jsxs("tr", {
          children: [_jsx("th", {
            className: "whitespace-nowrap",
            children: "Service"
          }), _jsx("th", {
            className: "whitespace-nowrap",
            children: "API to Enable"
          }), _jsx("th", {
            children: "Delegation Scopes"
          })]
        })
      }), _jsxs("tbody", {
        children: [_jsxs("tr", {
          children: [_jsx("td", {
            children: "Gmail"
          }), _jsx("td", {
            children: "Gmail API"
          }), _jsxs("td", {
            children: [_jsx("code", {
              children: 'https://www.googleapis.com/auth/gmail.send'
            }), _jsx("br", {}), _jsx("code", {
              children: 'https://www.googleapis.com/auth/gmail.modify'
            }), _jsx("br", {}), _jsx("code", {
              children: 'https://www.googleapis.com/auth/gmail.labels'
            })]
          })]
        }), _jsxs("tr", {
          children: [_jsx("td", {
            children: "Google Sheets"
          }), _jsx("td", {
            children: "Google Sheets API, Google Drive API"
          }), _jsxs("td", {
            children: [_jsx("code", {
              children: 'https://www.googleapis.com/auth/drive'
            }), _jsx("br", {}), _jsx("code", {
              children: 'https://www.googleapis.com/auth/drive.file'
            })]
          })]
        }), _jsxs("tr", {
          children: [_jsx("td", {
            children: "Google Drive"
          }), _jsx("td", {
            children: "Google Drive API"
          }), _jsxs("td", {
            children: [_jsx("code", {
              children: 'https://www.googleapis.com/auth/drive'
            }), _jsx("br", {}), _jsx("code", {
              children: 'https://www.googleapis.com/auth/drive.file'
            })]
          })]
        }), _jsxs("tr", {
          children: [_jsx("td", {
            children: "Google Docs"
          }), _jsx("td", {
            children: "Google Docs API, Google Drive API"
          }), _jsxs("td", {
            children: [_jsx("code", {
              children: 'https://www.googleapis.com/auth/drive'
            }), _jsx("br", {}), _jsx("code", {
              children: 'https://www.googleapis.com/auth/drive.file'
            })]
          })]
        }), _jsxs("tr", {
          children: [_jsx("td", {
            children: "Google Slides"
          }), _jsx("td", {
            children: "Google Slides API, Google Drive API"
          }), _jsxs("td", {
            children: [_jsx("code", {
              children: 'https://www.googleapis.com/auth/drive'
            }), _jsx("br", {}), _jsx("code", {
              children: 'https://www.googleapis.com/auth/drive.file'
            })]
          })]
        }), _jsxs("tr", {
          children: [_jsx("td", {
            children: "Google Forms"
          }), _jsx("td", {
            children: "Google Forms API, Google Drive API"
          }), _jsxs("td", {
            children: [_jsx("code", {
              children: 'https://www.googleapis.com/auth/drive'
            }), _jsx("br", {}), _jsx("code", {
              children: 'https://www.googleapis.com/auth/forms.body'
            }), _jsx("br", {}), _jsx("code", {
              children: 'https://www.googleapis.com/auth/forms.responses.readonly'
            })]
          })]
        }), _jsxs("tr", {
          children: [_jsx("td", {
            children: "Google Calendar"
          }), _jsx("td", {
            children: "Google Calendar API"
          }), _jsx("td", {
            children: _jsx("code", {
              children: 'https://www.googleapis.com/auth/calendar'
            })
          })]
        }), _jsxs("tr", {
          children: [_jsx("td", {
            children: "Google Contacts"
          }), _jsx("td", {
            children: "People API"
          }), _jsx("td", {
            children: _jsx("code", {
              children: 'https://www.googleapis.com/auth/contacts'
            })
          })]
        }), _jsxs("tr", {
          children: [_jsx("td", {
            children: "BigQuery"
          }), _jsx("td", {
            children: "BigQuery API"
          }), _jsx("td", {
            children: _jsx("code", {
              children: 'https://www.googleapis.com/auth/bigquery'
            })
          })]
        }), _jsxs("tr", {
          children: [_jsx("td", {
            children: "Google Tasks"
          }), _jsx("td", {
            children: "Tasks API"
          }), _jsx("td", {
            children: _jsx("code", {
              children: 'https://www.googleapis.com/auth/tasks'
            })
          })]
        }), _jsxs("tr", {
          children: [_jsx("td", {
            children: "Google Vault"
          }), _jsx("td", {
            children: "Vault API, Cloud Storage API"
          }), _jsxs("td", {
            children: [_jsx("code", {
              children: 'https://www.googleapis.com/auth/ediscovery'
            }), _jsx("br", {}), _jsx("code", {
              children: 'https://www.googleapis.com/auth/devstorage.read_only'
            })]
          })]
        }), _jsxs("tr", {
          children: [_jsx("td", {
            children: "Google Groups"
          }), _jsx("td", {
            children: "Admin SDK API"
          }), _jsxs("td", {
            children: [_jsx("code", {
              children: 'https://www.googleapis.com/auth/admin.directory.group'
            }), _jsx("br", {}), _jsx("code", {
              children: 'https://www.googleapis.com/auth/admin.directory.group.member'
            })]
          })]
        }), _jsxs("tr", {
          children: [_jsx("td", {
            children: "Google Meet"
          }), _jsx("td", {
            children: "Google Meet API"
          }), _jsxs("td", {
            children: [_jsx("code", {
              children: 'https://www.googleapis.com/auth/meetings.space.created'
            }), _jsx("br", {}), _jsx("code", {
              children: 'https://www.googleapis.com/auth/meetings.space.readonly'
            })]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["The Google Groups entry covers Directory API actions. ", _jsx(_components.strong, {
        children: "Get Settings"
      }), " and ", _jsx(_components.strong, {
        children: "Update Settings"
      }), " require the Groups Settings API and its ", _jsx(_components.code, {
        children: "https://www.googleapis.com/auth/apps.groups.settings"
      }), " scope, which Sim's current Google Groups scope list does not request. See the ", _jsx(_components.a, {
        href: "/integrations/google_groups",
        children: "Google Groups reference"
      }), " for this compatibility limit."]
    }), "\n", _jsx(_components.p, {
      children: "You only need to enable APIs and authorize scopes for the services you plan to use. When authorizing multiple services, combine their scope strings with commas into a single entry in the Admin Console."
    }), "\n", _jsx(_components.h2, {
      id: "adding-the-service-account-to-sim",
      children: "Add the service account to Sim"
    }), "\n", _jsx(_components.p, {
      children: "Once Google Cloud and Workspace are configured, add the service account as a credential in Sim."
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.strong, {
            children: "Integrations"
          }), " from your workspace sidebar"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Search for \"Google Drive\" and open it, or use another Google integration that supports service-account credentials. Click ", _jsx(_components.strong, {
            children: "Add to Sim"
          }), " and choose ", _jsx(_components.strong, {
            children: "Add service account"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Paste the full contents into ", _jsx(_components.strong, {
            children: "JSON key"
          }), ", or use ", _jsx(_components.strong, {
            children: "Or upload a file"
          }), " to select the JSON key file."]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Give the credential a display name (the service account email is used by default)"
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Add service account"
          })]
        })
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["The JSON key file is validated for the required fields (", _jsx(_components.code, {
        children: "type"
      }), ", ", _jsx(_components.code, {
        children: "client_email"
      }), ", ", _jsx(_components.code, {
        children: "private_key"
      }), ", ", _jsx(_components.code, {
        children: "project_id"
      }), ") and encrypted before being stored."]
    }), "\n", _jsx(_components.h2, {
      id: "using-delegated-access-in-workflows",
      children: "Use delegated access in workflows"
    }), "\n", _jsxs(_components.p, {
      children: ["When you use a Google block (Gmail, Sheets, Drive, etc.) in a workflow and select a service account credential, an ", _jsx(_components.strong, {
        children: "Impersonated Account"
      }), " field appears below the credential selector."]
    }), "\n", _jsxs(_components.p, {
      children: ["Enter the email address of the Google Workspace user you want the service account to act as. For example, if you enter ", _jsx(_components.code, {
        children: "alice@yourcompany.com"
      }), ", the workflow will send emails from Alice's account, read her spreadsheets, or access her calendar — depending on the scopes you authorized."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "The impersonated email must belong to a user in the Google Workspace domain where you configured domain-wide delegation. Impersonating external email addresses will fail."
      })
    }), "\n", _jsx(_components.h2, {
      id: "shared-access-and-key-rotation",
      children: "Shared access and key rotation"
    }), "\n", _jsxs(_components.p, {
      children: ["Leave ", _jsx(_components.strong, {
        children: "Impersonated Account"
      }), " blank to authenticate as the service account itself. Share supported resources, such as a Sheet, with its service-account email. This does not grant access to a user’s Gmail. A Google Cloud IAM role alone does not grant access to Google Workspace files or mailbox data."]
    }), "\n", _jsxs(_components.p, {
      children: ["Domain-wide delegation requires a Google Workspace super administrator. It authorizes impersonation within that Workspace domain, subject to the authorized scopes and the impersonated user’s access. Consumer Gmail accounts and users outside that domain cannot be impersonated. Access also depends on the license required by the target service. See ", _jsx(_components.a, {
        href: "https://developers.google.com/identity/protocols/oauth2/service-account",
        children: "Google’s service-account authorization guide"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Google Ads"
      }), " never uses domain-wide delegation: add the service account's email as a user in the Google Ads account (", _jsx(_components.strong, {
        children: "Admin > Access and security"
      }), "); it signs in as itself. Enable the Google Ads API in the project that owns the service account; that project's Google Ads API access level applies. See ", _jsx(_components.a, {
        href: "/integrations/google_ads",
        children: "Google Ads"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "A credential can serve multiple supported Google services when their APIs and scopes are configured. To rotate its key, create a replacement JSON key, update the credential in Sim, verify access, then delete the old key in Google Cloud."
    }), "\n", _jsx(_components.h2, {
      id: "keyless-google-cloud-access",
      children: "Keyless Google Cloud access"
    }), "\n", _jsxs(_components.p, {
      children: ["A Google service account credential can also be ", _jsx(_components.strong, {
        children: "keyless"
      }), ": Sim stores no key. Instead, your Google Cloud project trusts Sim through ", _jsx(_components.a, {
        href: "https://cloud.google.com/iam/docs/workload-identity-federation-with-other-providers",
        children: "Workload Identity Federation"
      }), ". On each run, Sim signs a short-lived token for this credential's own subject, exchanges it at Google's Security Token Service for a federated token, and uses that to impersonate your service account. The service account's IAM roles decide what workflows can do, exactly as with a JSON key."]
    }), "\n", _jsx(Callout, {
      type: "info",
      children: _jsxs(_components.p, {
        children: ["Keyless credentials work with Google Cloud APIs that the service account calls as itself: ", _jsx(_components.strong, {
          children: "BigQuery"
        }), ", and ", _jsx(_components.strong, {
          children: "Vertex AI"
        }), " in every block that runs a Vertex model (pick the credential in its ", _jsx(_components.strong, {
          children: "Google Cloud Account"
        }), " field). With ", _jsx(_components.a, {
          href: "#keyless-domain-wide-delegation",
          children: "keyless domain-wide delegation"
        }), " they also work with ", _jsx(_components.strong, {
          children: "Gmail"
        }), ", ", _jsx(_components.strong, {
          children: "Google Drive"
        }), ", ", _jsx(_components.strong, {
          children: "Google Docs"
        }), ", ", _jsx(_components.strong, {
          children: "Google Sheets"
        }), ", and ", _jsx(_components.strong, {
          children: "Google Calendar"
        }), ", acting as one Workspace user. Other Google Workspace blocks need a JSON key."]
      })
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In the ", _jsx(_components.a, {
            href: "https://console.cloud.google.com/",
            children: "Google Cloud Console"
          }), ", enable the IAM, Resource Manager, Service Account Credentials, and Security Token Service APIs in the project that will hold the workload identity pool, and note its ", _jsx(_components.strong, {
            children: "project number"
          }), " (on the project's Dashboard; it's numeric, not the project ID)."]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Create or pick a service account, and grant it the roles your workflows need (for example, BigQuery Data Viewer and BigQuery Job User, or Vertex AI User). No key is needed."
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In Sim, open the ", _jsx(_components.strong, {
            children: "Google BigQuery"
          }), " integration, choose ", _jsx(_components.strong, {
            children: "Add service account"
          }), ", and set ", _jsx(_components.strong, {
            children: "Authentication"
          }), " to ", _jsx(_components.strong, {
            children: "Workload Identity Federation (keyless, via Sim OIDC)"
          }), ". Enter the project number, a pool ID and provider ID (4 to 32 lowercase letters, digits, or hyphens, not starting with ", _jsx(_components.code, {
            children: "gcp-"
          }), "), and the service account email (", _jsx(_components.code, {
            children: "name@project-id.iam.gserviceaccount.com"
          }), "; user-managed service account only, so default accounts such as ", _jsx(_components.code, {
            children: "…@developer.gserviceaccount.com"
          }), " are refused)."]
        })
      }), _jsxs(Step, {
        children: [_jsxs(_components.p, {
          children: ["The dialog shows the ", _jsx(_components.strong, {
            children: "Issuer"
          }), ", ", _jsx(_components.strong, {
            children: "Audience"
          }), ", and ", _jsx(_components.strong, {
            children: "Subject"
          }), ", and three ", _jsx(_components.code, {
            children: "gcloud"
          }), " commands with your values filled in. Run them in that project. They run against the project number you entered and create the pool, an OIDC provider for Sim's issuer with the attribute mapping ", _jsx(_components.code, {
            children: "google.subject=assertion.sub"
          }), " and an attribute condition that accepts only this credential's subject, and grant that subject ", _jsx(_components.code, {
            children: "roles/iam.workloadIdentityUser"
          }), " on the service account. If the pool already exists, skip the first command:"]
        }), _jsx(_Fragment, {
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
                  children: "gcloud"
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
                  children: " workload-identity-pools"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " create"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " POOL_ID"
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
                  children: "    --project="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\"PROJECT_NUMBER\""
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
                  children: "    --location="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\"global\""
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
                  children: "    --display-name="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\"Sim\""
                })]
              }), "\n", _jsx(_components.span, {
                className: "line"
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "gcloud"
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
                  children: " workload-identity-pools"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " providers"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " create-oidc"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " PROVIDER_ID"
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
                  children: "    --project="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\"PROJECT_NUMBER\""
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
                  children: "    --location="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\"global\""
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
                  children: "    --workload-identity-pool="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\"POOL_ID\""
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
                  children: "    --issuer-uri="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\"ISSUER\""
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
                  children: "    --attribute-mapping="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\"google.subject=assertion.sub\""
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
                  children: "    --attribute-condition="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\"assertion.sub=='SUBJECT'\""
                })]
              }), "\n", _jsx(_components.span, {
                className: "line"
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "gcloud"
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
                  children: " service-accounts"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " add-iam-policy-binding"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " SERVICE_ACCOUNT_EMAIL"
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
                  children: "    --project="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\"PROJECT_NUMBER\""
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
                  children: "    --role="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\"roles/iam.workloadIdentityUser\""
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
                  children: "    --member="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\"principal://iam.googleapis.com/projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/POOL_ID/subject/SUBJECT\""
                })]
              })]
            })
          })
        }), _jsxs(_components.p, {
          children: ["By default the provider sets no allowed audiences, so it accepts its own resource name, which Sim's token carries as its ", _jsx(_components.code, {
            children: "aud"
          }), "."]
        })]
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Save in Sim. Sim exchanges a token at STS and impersonates the service account; a token from that step proves the setup works. It also checks that a subject no credential holds can't impersonate the service account, so only this credential can use it. New IAM bindings can take a few minutes to apply; if saving fails right after you run the commands, wait and try again."
        })
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Keep the attribute condition and bind the role to the exact ", _jsx(_components.code, {
          children: "principal://…/subject/SUBJECT"
        }), " member. Without the condition, the provider accepts a token for any Sim subject, and a role granted to a ", _jsx(_components.code, {
          children: "principalSet"
        }), " for the whole pool would let other Sim credentials act with it. Sim refuses to save a service account that another subject can impersonate, but it can't see roles you grant the pool directly on other resources."]
      })
    }), "\n", _jsx(_components.h3, {
      id: "keyless-custom-audience",
      children: "Custom audience"
    }), "\n", _jsxs(_components.p, {
      children: ["To pin the provider to a value of your own instead of its resource name, enter it under ", _jsx(_components.strong, {
        children: "Audience"
      }), " (up to 255 letters, digits, and ", _jsx(_components.code, {
        children: ". _ ~ : / ? # @ & + = % -"
      }), "). Sim's token then carries that value as its ", _jsx(_components.code, {
        children: "aud"
      }), ", and the setup commands add it to the provider's ", _jsx(_components.a, {
        href: "https://cloud.google.com/iam/docs/reference/rest/v1/projects.locations.workloadIdentityPools.providers#oidc",
        children: "allowed audiences"
      }), ", which then accept only the listed values:"]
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
              children: "gcloud"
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
              children: " workload-identity-pools"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " providers"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " create-oidc"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " PROVIDER_ID"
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
              children: "    ..."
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
              children: "    --allowed-audiences="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\"AUDIENCE\""
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["For an existing provider, run ", _jsx(_components.code, {
        children: "gcloud iam workload-identity-pools providers update-oidc PROVIDER_ID --project=\"PROJECT_NUMBER\" --location=\"global\" --workload-identity-pool=\"POOL_ID\" --allowed-audiences=\"AUDIENCE\""
      }), " before reconnecting the credential with the new audience. Sim still exchanges the token at STS for the provider itself. To go back to the default, clear ", _jsx(_components.strong, {
        children: "Audience"
      }), " and remove the allowed audiences from the provider (or add its resource name, ", _jsx(_components.code, {
        children: "https://iam.googleapis.com/projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/POOL_ID/providers/PROVIDER_ID"
      }), "). Another cloud's default audience, such as ", _jsx(_components.code, {
        children: "sts.amazonaws.com"
      }), ", is refused."]
    }), "\n", _jsx(_components.p, {
      children: "Each keyless credential has its own subject; reconnecting keeps it by default so your provider and binding keep working. Use one provider per credential (a pool can hold many). Keyless credentials are available for workspace credentials, not organization credentials. Sim uses impersonation rather than direct federated access because some Google Cloud APIs don't accept federated tokens, and impersonation keeps the same identity a JSON key would use."
    }), "\n", _jsxs(_components.p, {
      children: ["Self-hosted deployments need ", _jsx(_components.code, {
        children: "WORKLOAD_IDENTITY_SIGNING_KEY"
      }), " set and an ", _jsx(_components.code, {
        children: "https"
      }), " issuer Google can reach over the public internet. See ", _jsx(_components.a, {
        href: "/integrations/aws-credentials#self-hosted-deployments",
        children: "AWS credentials"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "keyless-api-cli",
      children: "From the API or CLI"
    }), "\n", _jsxs(_components.p, {
      children: ["Run ", _jsx(_components.code, {
        children: "sim credentials keyless-subject google-service-account"
      }), ", trust the printed subject as above, then add ", _jsx(_components.code, {
        children: "projectNumber"
      }), ", ", _jsx(_components.code, {
        children: "poolId"
      }), ", ", _jsx(_components.code, {
        children: "providerId"
      }), ", and ", _jsx(_components.code, {
        children: "serviceAccountEmail"
      }), " (and optionally ", _jsx(_components.code, {
        children: "audience"
      }), ") to its ", _jsx(_components.code, {
        children: "keylessConfig"
      }), " and pass it to ", _jsx(_components.code, {
        children: "sim credentials create google-service-account"
      }), ". See ", _jsx(_components.a, {
        href: "/cli/credentials",
        children: "the CLI credentials reference"
      }), " for the full two-step example; the proof expires after 24 hours and works only for the user who requested it. Sim holds an unsaved subject for you for 30 days, so a trust configuration that takes longer to apply still works: reopening the connect dialog offers the same subject, and ", _jsx(_components.code, {
        children: "--subject <subject>"
      }), " renews its proof from the CLI. For domain-wide delegation, also add ", _jsx(_components.code, {
        children: "\"delegation\": {\"user\": \"alice@yourcompany.com\", \"services\": [\"gmail\", \"google-drive\"]}"
      }), ", listing any of ", _jsx(_components.code, {
        children: "gmail"
      }), ", ", _jsx(_components.code, {
        children: "google-drive"
      }), ", ", _jsx(_components.code, {
        children: "google-docs"
      }), ", ", _jsx(_components.code, {
        children: "google-sheets"
      }), ", and ", _jsx(_components.code, {
        children: "google-calendar"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "keyless-domain-wide-delegation",
      children: "Keyless domain-wide delegation"
    }), "\n", _jsxs(_components.p, {
      children: ["A keyless credential can also act as one Google Workspace user in Gmail, Google Drive, Google Docs, Google Sheets, and Google Calendar, without a JSON key. Google's ", _jsx(_components.a, {
        href: "https://knowledge.workspace.google.com/admin/apps/domain-wide-delegation-best-practices",
        children: "domain-wide delegation guidance"
      }), " recommends this: on each run, Sim exchanges its token at STS as above, then asks the IAM Service Account Credentials API to ", _jsx(_components.a, {
        href: "https://cloud.google.com/iam/docs/reference/credentials/rest/v1/projects.serviceAccounts/signJwt",
        children: "sign"
      }), " the same delegation assertion a JSON key would sign, with your user as its subject, and exchanges it at Google's OAuth token endpoint."]
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Set up the keyless credential as above, from the Gmail, Google Drive, Google Docs, Google Sheets, or Google Calendar integration. Under ", _jsx(_components.strong, {
            children: "Domain-wide delegation"
          }), ", choose the services the credential may use, and enter the ", _jsx(_components.strong, {
            children: "Workspace user"
          }), " it acts as."]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Grant the subject ", _jsx(_components.code, {
            children: "roles/iam.serviceAccountTokenCreator"
          }), " on the service account instead of ", _jsx(_components.code, {
            children: "roles/iam.workloadIdentityUser"
          }), "; the setup commands do this when delegation is on. Signing needs the ", _jsx(_components.code, {
            children: "iam.serviceAccounts.signJwt"
          }), " permission, which Service Account Token Creator includes and Workload Identity User does not. Token Creator also grants permissions Sim doesn't use, such as ", _jsx(_components.code, {
            children: "iam.serviceAccounts.signBlob"
          }), "; for least privilege, grant a ", _jsx(_components.a, {
            href: "https://cloud.google.com/iam/docs/creating-custom-roles",
            children: "custom role"
          }), " with just ", _jsx(_components.code, {
            children: "iam.serviceAccounts.signJwt"
          }), " and ", _jsx(_components.code, {
            children: "iam.serviceAccounts.getAccessToken"
          }), " (the second keeps BigQuery and Vertex AI working with the same credential)."]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["In the Google Cloud console, enable each service's API (see the ", _jsx(_components.a, {
            href: "#scopes-reference",
            children: "scopes reference"
          }), ") in the project that owns the service account, and copy the service account's numeric ", _jsx(_components.strong, {
            children: "Unique ID"
          }), " (its OAuth 2 client ID)."]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Have a Google Workspace super administrator authorize that client ID in the Admin console under ", _jsx(_components.strong, {
            children: "Security"
          }), " → ", _jsx(_components.strong, {
            children: "Access and data control"
          }), " → ", _jsx(_components.strong, {
            children: "API controls"
          }), " → ", _jsx(_components.strong, {
            children: "Manage Domain Wide Delegation"
          }), ", for the scopes the dialog lists under ", _jsx(_components.strong, {
            children: "Scopes to authorize"
          }), "."]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Save in Sim. For each service, Sim signs in as the Workspace user and makes one read (the Gmail profile, Drive's account details, or the first calendar in the calendar list), so a missing role or authorization, or a disabled Gmail, Drive, or Calendar API, shows up now rather than in a run. Google Docs and Google Sheets use Drive's scopes and are checked through the Drive API only: enable the Google Docs API and Google Sheets API yourself, since a disabled one shows up only in a run."
        })
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["A keyless credential acts only as the Workspace user you entered. A workflow that sets a different ", _jsx(_components.strong, {
          children: "Impersonated Account"
        }), " is refused; create one credential per user. To add a service or change the user, reconnect the credential and authorize any new scopes first; reconnecting opens on the credential's current user and services."]
      })
    }), "\n", _jsx(_components.h3, {
      id: "troubleshooting-keyless-access",
      children: "Troubleshooting keyless access"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "\"Google Cloud refused Sim's token for this workload identity provider\":"
        }), " the project number, pool ID, or provider ID doesn't match; the provider is disabled or uses a different issuer; its allowed audiences don't accept the credential's audience (with the default, it needs none set, or its own resource name among them; with a custom audience, that value must be listed); or its attribute condition doesn't allow this credential's subject."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "\"Google Cloud could not fetch the signing keys from Sim's issuer\":"
        }), " the issuer isn't reachable over public HTTPS (self-hosted deployments)."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "\"The service account … does not let this credential impersonate it\":"
        }), " run the ", _jsx(_components.code, {
          children: "add-iam-policy-binding"
        }), " command with the exact member shown, and enable the IAM Service Account Credentials API."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "\"This service account also trusts other Sim credentials\":"
        }), " remove any ", _jsx(_components.code, {
          children: "principalSet"
        }), " binding for the pool from the service account and keep the attribute condition."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "\"… does not let this credential sign for it, which domain-wide delegation needs\":"
        }), " grant ", _jsx(_components.code, {
          children: "roles/iam.serviceAccountTokenCreator"
        }), " on the service account to the exact ", _jsx(_components.code, {
          children: "principal://…/subject/SUBJECT"
        }), " member, and enable the IAM Service Account Credentials API."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "\"Google Workspace has not authorized this service account's domain-wide delegation\":"
        }), " authorize the service account's client ID for every scope the dialog lists in the Admin console. New authorizations can take a while to apply."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "\"Your Google Workspace admin policies block one or more of these scopes\":"
        }), " a Workspace administrator must allow the service account's client ID under ", _jsx(_components.strong, {
          children: "API controls"
        }), ", third-party app access."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "\"Google reports the service account … is disabled\" (or \"was deleted\"):"
        }), " enable the service account in Google Cloud under ", _jsx(_components.strong, {
          children: "IAM & Admin > Service Accounts"
        }), ", or restore a deleted one within 30 days."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "\"Google refused to sign in as …\":"
        }), " the address isn't an active user in your Workspace domain."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "\"… but the Gmail API refused the request\" (or Drive, Calendar):"
        }), " enable that API in the project that owns the service account, and check the user has the service."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "A block fails with \"This credential cannot be used here\":"
        }), " the block needs scopes the credential's delegation doesn't authorize (or it isn't BigQuery or Vertex AI), or it sets an ", _jsx(_components.strong, {
          children: "Impersonated Account"
        }), " other than the credential's Workspace user. Reconnect the credential with that block's service, or use a JSON key."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["A keyless credential is used only for the scopes listed under ", _jsx(_components.strong, {
        children: "Scopes to authorize"
      }), ", and Sim refuses anything else before contacting Google. Like Google, Sim authorizes by scope, not by block: Drive, Docs, and Sheets share those scopes, so a credential delegated for any of them also serves the other two and their file pickers, which ask for read-only Drive access that the authorized ", _jsx(_components.code, {
        children: "drive"
      }), " scope covers. Read-only Gmail access, which the Gmail label picker and knowledge base connector ask for, is served with the authorized ", _jsx(_components.code, {
        children: "gmail.modify"
      }), " scope, and the Google Calendar knowledge base connector's read-only events access with the authorized ", _jsx(_components.code, {
        children: "calendar"
      }), " scope. Knowledge base connectors that need other scopes, such as the admin directory scopes, need a JSON key."]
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
