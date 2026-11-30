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
      children: "Connectors sync documents from external services into a knowledge base. New content is indexed, changed content is reprocessed, and content removed from the selected source scope leaves search after reconciliation."
    }), "\n", _jsxs(_components.p, {
      children: ["This guide covers indexed knowledge bases. ", _jsx(_components.a, {
        href: "/search",
        children: "Organization Search"
      }), " has its own live-provider catalog and queries supported providers on demand; adding a knowledge-base connector does not enable it there."]
    }), "\n", _jsx(_components.h2, {
      id: "choose-a-connection-method",
      children: "Choose a connection method"
    }), "\n", _jsxs(_components.p, {
      children: ["Creating a connection requires workspace write access. For supported providers, ", _jsx(_components.strong, {
        children: "Connection method"
      }), " controls who can search imported documents:"]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Method"
          }), _jsx(_components.th, {
            children: "Access"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Workspace"
            })
          }), _jsx(_components.td, {
            children: "Everyone with access to the workspace can search the synced documents. The connection does not mirror each person's source permissions."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Member accounts"
            })
          }), _jsx(_components.td, {
            children: "Members sync through their connected accounts; source access determines which documents they can read."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Admin or service account"
            }), " / ", _jsx(_components.strong, {
              children: "Service account"
            })]
          }), _jsx(_components.td, {
            children: "An administrative credential syncs content and supported source permissions."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["The available methods depend on the provider and deployment configuration. A workspace Admin must configure permission-aware methods or switch a connection out of Workspace mode. The ", _jsx(_components.a, {
        href: "/search",
        children: "Search source guides"
      }), " explain provider-specific permission setup."]
    }), "\n", _jsxs(_components.p, {
      children: ["For GitLab in Workspace mode, a PAT with ", _jsx(_components.code, {
        children: "read_api"
      }), " and access to the selected project is enough. The administrator-token and non-admin CSV permission paths apply to its permission-aware method; see ", _jsx(_components.a, {
        href: "/search/gitlab",
        children: "GitLab"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "create-a-connection",
      children: "Create a connection"
    }), "\n", _jsxs(_components.p, {
      children: ["Open a knowledge base, choose ", _jsx(_components.strong, {
        children: "New connector"
      }), ", and select the service."]
    }), "\n", _jsxs(Steps, {
      children: [_jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "authenticate",
          children: "Authenticate"
        }), _jsxs(_components.p, {
          children: ["For OAuth, select an accessible credential or choose ", _jsx(_components.strong, {
            children: "Connect <service> account"
          }), ". The account picker can offer ", _jsx(_components.strong, {
            children: "Connect another <service> account"
          }), " when accounts already exist. OAuth tokens refresh automatically while the grant remains valid."]
        }), _jsx(_components.p, {
          children: "API-key and personal-access-token connections use the credential shown in their setup field. These examples identify the credential and any required companion fields:"
        }), _jsxs(_components.table, {
          children: [_jsx(_components.thead, {
            children: _jsxs(_components.tr, {
              children: [_jsx(_components.th, {
                children: "Connector"
              }), _jsx(_components.th, {
                children: "Credential or prerequisite"
              })]
            })
          }), _jsxs(_components.tbody, {
            children: [_jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Obsidian"
              }), _jsxs(_components.td, {
                children: ["Install the ", _jsx(_components.a, {
                  href: "https://github.com/coddingtonbear/obsidian-local-rest-api",
                  children: "Local REST API"
                }), " plugin and copy its API key from the plugin settings."]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Coda"
              }), _jsxs(_components.td, {
                children: ["Generate an ", _jsx(_components.a, {
                  href: "https://help.coda.io/hc/en-us/articles/39763414725389-Manage-your-Coda-account-settings",
                  children: "API token"
                }), " under ", _jsx(_components.strong, {
                  children: "Account settings → API settings"
                }), "; save it as a Coda service account credential."]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Fireflies"
              }), _jsxs(_components.td, {
                children: ["Copy the API key from ", _jsx(_components.strong, {
                  children: "Settings → Developer settings"
                }), " (", _jsx(_components.a, {
                  href: "https://guide.fireflies.ai/articles/3737786777-learn-about-fireflies-api",
                  children: "setup guide"
                }), ")."]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Typeform"
              }), _jsxs(_components.td, {
                children: ["Generate a ", _jsx(_components.a, {
                  href: "https://help.typeform.com/hc/en-us/articles/13599952215572-Typeform-API-personal-access-token",
                  children: "personal access token"
                }), " under ", _jsx(_components.strong, {
                  children: "Your settings → Personal tokens"
                }), "."]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Azure DevOps"
              }), _jsx(_components.td, {
                children: "PAT with Project and Team Read, Wiki Read, Work Items Read, and Code Read."
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "GitLab"
              }), _jsxs(_components.td, {
                children: ["PAT with ", _jsx(_components.code, {
                  children: "read_api"
                }), " and access to the selected project; permission-aware methods have additional requirements."]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "YouTube"
              }), _jsx(_components.td, {
                children: "YouTube Data API key from Google Cloud Console."
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Amazon S3"
              }), _jsxs(_components.td, {
                children: ["Secret Access Key; enter Access Key ID, region, and bucket as configuration fields. ", _jsx(_components.strong, {
                  children: "Authentication → Saved AWS credential"
                }), " uses a workspace AWS credential instead (access keys, an assumed IAM role, or a keyless role trusted through Sim OIDC); it signs only for Amazon S3 in a commercial or GovCloud AWS region (not China or isolated regions), so it has no Access Key ID or custom endpoint. Either way, the identity needs ", _jsx(_components.code, {
                  children: "s3:ListBucket"
                }), " on the bucket and ", _jsx(_components.code, {
                  children: "s3:GetObject"
                }), " on the synced objects."]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Sentry"
              }), _jsxs(_components.td, {
                children: ["Auth token with ", _jsx(_components.code, {
                  children: "project:read"
                }), " and ", _jsx(_components.code, {
                  children: "event:read"
                }), "."]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "PagerDuty"
              }), _jsxs(_components.td, {
                children: ["Create a ", _jsx(_components.a, {
                  href: "https://support.pagerduty.com/main/docs/api-access-keys",
                  children: "REST API key"
                }), " under ", _jsx(_components.strong, {
                  children: "Integrations → Developer Tools → API Access Keys"
                }), "."]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "SFTP"
              }), _jsx(_components.td, {
                children: "Password or unencrypted private key, plus a required SHA-256 host-key fingerprint; enter host, port, username, and root path as configuration fields."
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Mintlify"
              }), _jsxs(_components.td, {
                children: ["Access Token only when the documentation site needs a bearer token. Public sites can sync from ", _jsx(_components.code, {
                  children: "llms.txt"
                }), " without one."]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Databricks"
              }), _jsxs(_components.td, {
                children: ["Create a ", _jsx(_components.a, {
                  href: "https://docs.databricks.com/aws/en/dev-tools/auth/pat",
                  children: "personal access token"
                }), " under ", _jsx(_components.strong, {
                  children: "Settings → Developer → Access tokens → Manage"
                }), "; enter the workspace host separately."]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Workday Help"
              }), _jsxs(_components.td, {
                children: ["Register an API client for integrations and enter ", _jsx(_components.code, {
                  children: "clientSecret:refreshToken"
                }), "; configure client ID, tenant host, and tenant name separately."]
              })]
            })]
          })]
        }), _jsxs(_components.p, {
          children: ["Enter a key directly or type ", _jsx(_components.code, {
            children: "{{"
          }), " to select an accessible secret. A reference must be the whole value, such as ", _jsx(_components.code, {
            children: "{{SOURCE_API_KEY}}"
          }), ". Sim resolves it at setup and stores an encrypted token snapshot. Updating the secret later does not update that connection."]
        }), _jsx(_components.p, {
          children: "If an OAuth grant is revoked, reconnect the account. API keys and PATs do not refresh automatically; a rotated directly entered key needs a replacement connection using the new key. For credentials managed as connected accounts or service accounts, update the credential through its supported account flow. Review the removal options for the old connection before replacing it."
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "configure-the-source",
          children: "Configure the source"
        }), _jsx(_components.p, {
          children: "Fill in the service's source fields. Examples:"
        }), _jsxs(_components.ul, {
          children: ["\n", _jsxs(_components.li, {
            children: [_jsx(_components.strong, {
              children: "Notion:"
            }), " choose a workspace, database, or page tree."]
          }), "\n", _jsxs(_components.li, {
            children: [_jsx(_components.strong, {
              children: "GitHub:"
            }), " specify a repository, branch, and optional file-extension filter."]
          }), "\n", _jsxs(_components.li, {
            children: [_jsx(_components.strong, {
              children: "GitLab:"
            }), " select one project by path or ID and an instance host, or leave the host blank for GitLab.com in Workspace mode. Choose repository files, wiki pages, issues, or merge requests. Submodules need separate connections."]
          }), "\n", _jsxs(_components.li, {
            children: [_jsx(_components.strong, {
              children: "Confluence:"
            }), " enter the Atlassian site and select spaces, or ", _jsx(_components.strong, {
              children: "All"
            }), " for spaces accessible at each sync. Filter by content type or label if needed. See ", _jsx(_components.a, {
              href: "#confluence-attachments",
              children: "Confluence attachments"
            }), " for files and images."]
          }), "\n", _jsxs(_components.li, {
            children: [_jsx(_components.strong, {
              children: "Azure DevOps:"
            }), " choose wiki pages, work items, repository files, or all. Optional fields include work-item type/state, a WIQL query, and repository/branch/path filters."]
          }), "\n", _jsxs(_components.li, {
            children: [_jsx(_components.strong, {
              children: "Amazon S3:"
            }), " choose a bucket, optional key prefix, and file-extension allowlist. A custom endpoint supports S3-compatible stores such as Cloudflare R2 or MinIO."]
          }), "\n", _jsxs(_components.li, {
            children: [_jsx(_components.strong, {
              children: "YouTube:"
            }), " choose a channel by ", _jsx(_components.code, {
              children: "@handle"
            }), " or ID, or a playlist. Optional filters include published-after date and ", _jsx(_components.strong, {
              children: "Exclude Shorts"
            }), ", which skips videos shorter than 60 seconds."]
          }), "\n", _jsxs(_components.li, {
            children: [_jsx(_components.strong, {
              children: "Sentry:"
            }), " set a query such as ", _jsx(_components.code, {
              children: "is:unresolved"
            }), ", environment, or time window. A custom host supports self-hosted Sentry."]
          }), "\n", _jsxs(_components.li, {
            children: [_jsx(_components.strong, {
              children: "Obsidian:"
            }), " enter the vault URL and, optionally, a folder path. The plugin's local default is ", _jsx(_components.code, {
              children: "https://127.0.0.1:27124"
            }), "."]
          }), "\n", _jsxs(_components.li, {
            children: [_jsx(_components.strong, {
              children: "Fireflies:"
            }), " optionally filter by host email or cap the transcript count."]
          }), "\n"]
        }), _jsx(Callout, {
          type: "info",
          children: _jsxs(_components.p, {
            children: ["Sim Cloud cannot connect to localhost or private-network vault URLs. An Obsidian connection needs an allowed public HTTPS endpoint. On self-hosted deployments, the vault must be reachable from the Sim server and allowed by its ", _jsx(_components.a, {
              href: "/platform/self-hosting/security#the-ssrf-boundary",
              children: "outbound-network policy"
            }), "."]
          })
        }), _jsx(_components.p, {
          children: "Sim validates source configuration when saving. A missing repository, inaccessible source, or invalid configuration can fail setup; permission-aware member syncing can also discover per-account failures during a later sync."
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "choose-the-sync-frequency",
          children: "Choose the sync frequency"
        }), _jsxs(_components.table, {
          children: [_jsx(_components.thead, {
            children: _jsxs(_components.tr, {
              children: [_jsx(_components.th, {
                children: _jsx(_components.strong, {
                  children: "Sync Frequency"
                })
              }), _jsx(_components.th, {
                children: "Interval"
              })]
            })
          }), _jsxs(_components.tbody, {
            children: [_jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Live"
                })
              }), _jsx(_components.td, {
                children: "Every 5 minutes."
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Every hour"
                })
              }), _jsx(_components.td, {
                children: "Every 60 minutes."
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Every 6 hours"
                })
              }), _jsx(_components.td, {
                children: "Every 360 minutes."
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Daily"
                })
              }), _jsx(_components.td, {
                children: "Every 1,440 minutes; the default."
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Weekly"
                })
              }), _jsx(_components.td, {
                children: "Every 10,080 minutes."
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: _jsx(_components.strong, {
                  children: "Manual only"
                })
              }), _jsxs(_components.td, {
                children: ["No scheduled content sync; use ", _jsx(_components.strong, {
                  children: "Sync now"
                }), "."]
              })]
            })]
          })]
        }), _jsx(_components.p, {
          children: "Sub-hourly syncing requires usable Max or Enterprise access on hosted workspaces with billing enabled. Self-hosted or billing-disabled workspaces do not have that plan gate."
        }), _jsx(_components.p, {
          children: "Permission-aware methods can check permissions hourly even when the content schedule is longer. With Manual only, documents can become unavailable after 24 hours without a successful permission check. Read the schedule hint shown for the selected connection method."
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "select-metadata-tags",
          children: "Select metadata tags"
        }), _jsxs(_components.p, {
          children: ["If the connector exposes ", _jsx(_components.strong, {
            children: "Metadata tags"
          }), ", uncheck fields you do not need. Setup enables them by default. For example, Notion can populate Labels and Last Modified; GitHub can populate Repository and File Path."]
        }), _jsxs(_components.p, {
          children: ["Tags share the base's ", _jsx(_components.a, {
            href: "/knowledgebase/tags",
            children: "17-slot capacity"
          }), ". Compatible existing definitions can be reused; new ones consume slots. When capacity is exhausted, some metadata can be omitted, or setup can fail if none of the selected tags can be mapped. Uncheck optional fields or review existing definitions before retrying."]
        }), _jsx(_components.p, {
          children: "Choose tags before connecting: the Settings tab does not offer a metadata-tag editor, and changing source configuration does not automatically free existing definitions' slots."
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "connect-and-verify",
          children: "Connect and verify"
        }), _jsxs(_components.p, {
          children: ["Choose ", _jsx(_components.strong, {
            children: "Connect & Sync"
          }), " to save the connection and queue its first sync. Documents appear as they are fetched and processed; they become searchable only after indexing completes and the caller has access."]
        }), _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.strong, {
            children: "Connected Sources"
          }), " to check the connection's status and sync history. If the initial sync could not be queued, follow its error and start ", _jsx(_components.strong, {
            children: "Sync now"
          }), " after correcting the cause."]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "manage-a-connection",
      children: "Manage a connection"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Connected Sources"
      }), " shows the connected service, status, document count, and available last/next sync details. Open ", _jsx(_components.strong, {
        children: "Connection actions"
      }), " for:"]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Action"
          }), _jsx(_components.th, {
            children: "Effect"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Sync now"
            })
          }), _jsx(_components.td, {
            children: "Queue a manual sync. Unavailable while queued or syncing; resume paused or disabled connections first."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Settings"
            })
          }), _jsx(_components.td, {
            children: "Edit source configuration or sync frequency and open the Documents tab."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Pause syncing"
            }), " / ", _jsx(_components.strong, {
              children: "Resume syncing"
            })]
          }), _jsx(_components.td, {
            children: "Stop or resume scheduled syncing. A paused connection must be resumed before a manual sync."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Sync history"
            }), " / ", _jsx(_components.strong, {
              children: "Hide history"
            })]
          }), _jsx(_components.td, {
            children: "Show or hide recent sync runs."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Remove connection"
            })
          }), _jsx(_components.td, {
            children: "Stop syncing and remove the connection, subject to its document-removal options."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["After a healthy sync completes with no failed documents, a ", _jsx(_components.strong, {
        children: "one-minute cooldown"
      }), " applies before another manual sync. Error recovery and failed runs bypass that cooldown."]
    }), "\n", _jsxs(_components.p, {
      children: ["Before removing a connection, review its document consequence. In Workspace mode, ", _jsx(_components.strong, {
        children: "Also delete synced documents"
      }), " is optional; otherwise the documents remain as plain documents. Permission-aware connections require deletion of their synced documents when removed. Logical removal can finish before physical storage cleanup completes."]
    }), "\n", _jsx(_components.h3, {
      id: "sync-history",
      children: "Sync history"
    }), "\n", _jsxs(_components.p, {
      children: ["History shows the latest ", _jsx(_components.strong, {
        children: "10 runs"
      }), ", with time, state, document-change counts, and error or notice details. Counts identify documents added, updated, deleted, failed, or skipped; ", _jsx(_components.strong, {
        children: "No changes"
      }), " means no content changes were recorded."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "In progress…"
      }), " means work is running. ", _jsx(_components.strong, {
        children: "Continuing"
      }), " can mean a large listing is resuming across runs rather than failing. ", _jsx(_components.strong, {
        children: "Partial"
      }), ", ", _jsx(_components.strong, {
        children: "Failed"
      }), ", or ", _jsx(_components.strong, {
        children: "Interrupted"
      }), " entries need their accompanying notice or error inspected. Member-account connections also report member sync progress and accounts that need reconnecting."]
    }), "\n", _jsx(_components.h2, {
      id: "exclude-documents",
      children: "Exclude documents"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Settings"
        }), " for the connection and select ", _jsx(_components.strong, {
          children: "Documents"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Use the document-status picker to inspect ", _jsx(_components.strong, {
          children: "Included"
        }), ", ", _jsx(_components.strong, {
          children: "Excluded"
        }), ", ", _jsx(_components.strong, {
          children: "Failed"
        }), ", or ", _jsx(_components.strong, {
          children: "Skipped"
        }), " documents."]
      }), "\n", _jsxs(_components.li, {
        children: ["Select ", _jsx(_components.strong, {
          children: "Exclude"
        }), " on a document to remove it from search and skip it on later syncs, even if the source changes."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["To reverse this, select ", _jsx(_components.strong, {
        children: "Excluded"
      }), " and choose ", _jsx(_components.strong, {
        children: "Restore"
      }), ". Retained completed content can become available again; the next sync refreshes it from the source. For failed or skipped documents, read the reason and fix the source or configuration. Retry failed documents when offered, or sync again after correcting skipped source content."]
    }), "\n", _jsx(_components.h2, {
      id: "sync-behavior-and-recovery",
      children: "Sync behavior and recovery"
    }), "\n", _jsx(_components.p, {
      children: "A sync lists the selected source scope and compares it with stored content. New documents are processed; changed documents are re-chunked and re-embedded. Unchanged content usually avoids re-indexing, although the source may still be listed or read to verify changes and permissions."
    }), "\n", _jsx(_components.p, {
      children: "A base can have multiple connections. Each owns its documents, and a Knowledge block can search their combined content within the caller's access. Their metadata definitions share the same tag slots."
    }), "\n", _jsx(_components.h3, {
      id: "content-removed-from-the-source-scope",
      children: "Content removed from the source scope"
    }), "\n", _jsx(_components.p, {
      children: "Content deleted or removed from the selected source view leaves search after a successful reconciliation. Examples include:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "Archived Confluence pages or Webflow CMS items."
      }), "\n", _jsx(_components.li, {
        children: "Asana tasks whose projects are all archived; a task still reachable through an active project remains included."
      }), "\n", _jsx(_components.li, {
        children: "Retired ServiceNow articles when no explicit workflow-state selection overrides the default."
      }), "\n", _jsx(_components.li, {
        children: "Files in Google Drive trash or Outlook messages in Deleted Items."
      }), "\n", _jsxs(_components.li, {
        children: ["Canceled incident.io incidents under the default filter; ", _jsx(_components.strong, {
          children: "All (including canceled)"
        }), " or an explicit selection can include them."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "An incomplete source listing keeps unlisted documents instead of treating them all as deleted. Incremental listings also do not prove that an unlisted item was removed. Restoring content at the source makes it eligible for a later sync; its document ID is not guaranteed to change."
    }), "\n", _jsx(_components.h3, {
      id: "statuses",
      children: "Statuses"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Status"
          }), _jsx(_components.th, {
            children: "Meaning"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Active"
            })
          }), _jsx(_components.td, {
            children: "Available for its schedule or manual sync."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Pending"
            })
          }), _jsx(_components.td, {
            children: "A sync is queued."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Syncing"
            })
          }), _jsx(_components.td, {
            children: "A sync is in progress."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Paused"
            })
          }), _jsx(_components.td, {
            children: "Syncing is suspended; resume before starting another run."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Error"
            })
          }), _jsx(_components.td, {
            children: "A sync failed. Read the error; scheduled retries use backoff."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Disabled"
            })
          }), _jsx(_components.td, {
            children: "Syncing requires intervention, including after 10 consecutive full-sync failures."
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "A single-document failure can leave the rest of the sync running. Transient failures can be retried; unsupported or invalid content needs a source/configuration change. Read the Documents filters and history to distinguish failed indexing from a failed source listing."
    }), "\n", _jsxs(_components.p, {
      children: ["Full-sync failures increase the retry delay. After ", _jsx(_components.strong, {
        children: "10 consecutive failures"
      }), ", the connection is disabled. Correct the source or credential issue, reconnect an invalid OAuth grant when needed, and choose ", _jsx(_components.strong, {
        children: "Resume syncing"
      }), ". Resume alone does not repair a revoked credential."]
    }), "\n", _jsx(_components.h2, {
      id: "confluence-attachments",
      children: "Confluence attachments"
    }), "\n", _jsxs(_components.p, {
      children: ["Matching pages and blog posts include PDF, Word (", _jsx(_components.code, {
        children: ".docx"
      }), " and Word 97–2003 ", _jsx(_components.code, {
        children: ".doc"
      }), "), Excel (", _jsx(_components.code, {
        children: ".xlsx"
      }), "), and PowerPoint (", _jsx(_components.code, {
        children: ".pptx"
      }), ") attachments as separate documents. Attachment indexing requires ", _jsx(_components.code, {
        children: "read:attachment:confluence"
      }), "; include it in a service account's scoped token. See ", _jsx(_components.a, {
        href: "/search/confluence#using-a-service-account",
        children: "Confluence setup"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Attachments are checked even when the parent page is unchanged. Files over ", _jsx(_components.strong, {
        children: "100 MiB"
      }), " appear as skipped. Convert Word 6/95 files to ", _jsx(_components.code, {
        children: ".docx"
      }), ", ", _jsx(_components.code, {
        children: ".xls"
      }), " to ", _jsx(_components.code, {
        children: ".xlsx"
      }), ", and ", _jsx(_components.code, {
        children: ".ppt"
      }), " to ", _jsx(_components.code, {
        children: ".pptx"
      }), ". Existing connections pick up supported attachments on later syncs."]
    }), "\n", _jsx(_components.h3, {
      id: "image-attachments",
      children: "Image attachments"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Image Attachments → Read with AI"
      }), " converts PNG, JPEG, WebP, and GIF attachments into searchable text. GIF extraction uses the first frame. Tables become rows with headers, scans become extracted text, and diagrams or screenshots include visible text and a description. Decorative images remain documents with zero chunks."]
    }), "\n", _jsxs(_components.p, {
      children: ["Images smaller than ", _jsx(_components.strong, {
        children: "2 KiB"
      }), ", SVG, HEIC, and AVIF files are not indexed through this image path. It needs a Gemini key: an available workspace key first, otherwise the deployment's key. Without a key, images are deferred until one is configured."]
    }), "\n", _jsxs(_components.p, {
      children: ["New knowledge-base Confluence connections enable image reading by default. Connections created before image support keep it off until you choose ", _jsx(_components.strong, {
        children: "Read with AI"
      }), "; their next sync then indexes images."]
    }), "\n", _jsxs(_components.p, {
      children: ["The default admission limit is ", _jsx(_components.strong, {
        children: "500 new or changed images per sync"
      }), ". Remaining images wait for another sync. With ", _jsx(_components.strong, {
        children: "Member accounts"
      }), ", each run that continues a sync can read up to 500. Self-hosted operators can configure ", _jsx(_components.code, {
        children: "KB_IMAGE_EXTRACTIONS_PER_SYNC"
      }), ". Unchanged images reuse their extraction, including during a full resync; transient or malformed responses can cause additional model requests."]
    }), "\n", _jsxs(_components.p, {
      children: ["Image extraction follows ", _jsx(_components.a, {
        href: "/platform/costs",
        children: "model billing"
      }), ": BYOK usage is billed by the provider, while platform-key usage follows the deployment's Sim billing policy. Choose ", _jsx(_components.strong, {
        children: "Don't index"
      }), " to stop image indexing; the next sync removes indexed images. Switching back processes them again and incurs the applicable model usage."]
    }), "\n", _jsx(_components.h2, {
      id: "available-connectors",
      children: "Available connectors"
    }), "\n", _jsx(_components.p, {
      children: "The source picker lists the available services. Built-in connectors include:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Category"
          }), _jsx(_components.th, {
            children: "Connectors"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Productivity"
          }), _jsx(_components.td, {
            children: "Coda, Notion, Confluence, Asana, Linear, Plane, Jira, Jira Service Management, Monday, Trello, ClickUp, Google Calendar, Google Sheets, Google Forms, Microsoft Excel, Typeform"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Cloud storage"
          }), _jsx(_components.td, {
            children: "Google Drive, Dropbox, OneDrive, SharePoint, Box, Amazon S3, SFTP"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Documents"
          }), _jsx(_components.td, {
            children: "Google Docs, Google Slides, Mintlify, WordPress, Webflow, DocuSign"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Development"
          }), _jsx(_components.td, {
            children: "GitHub, GitLab, Bitbucket, Azure DevOps, Sentry"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Communication"
          }), _jsx(_components.td, {
            children: "Slack, Discord, Microsoft Teams, Google Chat, Reddit, X, YouTube"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Email"
          }), _jsx(_components.td, {
            children: "Gmail, Outlook"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "CRM"
          }), _jsx(_components.td, {
            children: "HubSpot, Salesforce"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Support"
          }), _jsx(_components.td, {
            children: "Help Scout, Intercom, ServiceNow, Zendesk, Zoho Desk"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Incident management"
          }), _jsx(_components.td, {
            children: "incident.io, Rootly, PagerDuty"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Data"
          }), _jsx(_components.td, {
            children: "Airtable, Databricks"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Note-taking"
          }), _jsx(_components.td, {
            children: "Obsidian"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Meetings"
          }), _jsx(_components.td, {
            children: "Zoom, Google Meet, Gong, Grain, Granola, Fathom, Fireflies, Circleback, Otter"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Recruiting"
          }), _jsx(_components.td, {
            children: "Greenhouse, Ashby"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "HR"
          }), _jsx(_components.td, {
            children: "Workday Help"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Compliance"
          }), _jsx(_components.td, {
            children: "Google Vault"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/knowledgebase/tags",
          children: "Tags and filtering"
        }), " — definitions, slot capacity, and operators."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/knowledgebase/debugging-retrieval",
          children: "Debugging retrieval"
        }), " — verify indexed content and access."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/knowledgebase/using-in-workflows",
          children: "Using a knowledge base in a workflow"
        }), " — retrieve synced passages."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/search",
          children: "Organization Search"
        }), " — live providers and permission-aware source setup."]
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
