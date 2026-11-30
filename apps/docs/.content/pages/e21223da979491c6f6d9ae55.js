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
    p: "p",
    strong: "strong",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsx(_components.p, {
      children: "Google service accounts can access shared resources directly or impersonate a Google Workspace user through domain-wide delegation. This guide covers the JSON key, required APIs, delegation scopes, and credential setup in Sim."
    }), "\n", _jsx(_components.p, {
      children: "For example, you could build a workflow that iterates through a list of employees, impersonates each one to read their Google Docs, and uploads the contents to a shared knowledge base — all without requiring any of those users to sign in."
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
    }), "\n", _jsx(_components.p, {
      children: "A credential can serve multiple supported Google services when their APIs and scopes are configured. To rotate its key, create a replacement JSON key, update the credential in Sim, verify access, then delete the old key in Google Cloud."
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
