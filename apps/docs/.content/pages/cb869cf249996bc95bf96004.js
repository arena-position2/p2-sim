import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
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
      children: ["Google Drive Search finds files your account can access, including Google Docs, Sheets, and Slides. ", _jsx(_components.strong, {
        children: "Member accounts"
      }), " uses your grant; ", _jsx(_components.strong, {
        children: "Service account"
      }), " adds user, folder, and file-type restrictions. Both modes require your personal Drive connection."]
    }), "\n", _jsx(_components.h2, {
      id: "connect-and-search",
      children: "Connect and search"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["An admin adds ", _jsx(_components.strong, {
          children: "Google Drive"
        }), " in ", _jsx(_components.strong, {
          children: "Settings → Sources"
        }), " and chooses ", _jsx(_components.strong, {
          children: "Member accounts"
        }), ", or configures the service source below."]
      }), "\n", _jsxs(_components.li, {
        children: ["Each teammate selects ", _jsx(_components.strong, {
          children: "Integrations → Google Drive → ⋯ → Connect"
        }), " and authorizes their account."]
      }), "\n", _jsx(_components.li, {
        children: "Search a known file, read the result, and follow its source link."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Member mode has no organization folder, file-type, or user selection. Native Drive queries can narrow a search. For example, ", _jsx(_components.code, {
        children: "name contains 'Roadmap' and 'person@example.com' in owners"
      }), " finds candidate files by name and owner."]
    }), "\n", _jsx(_components.h2, {
      id: "readable-content-and-limits",
      children: "Readable content and limits"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "File type"
          }), _jsx(_components.th, {
            children: "Read behavior"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Google Docs and Slides"
          }), _jsx(_components.td, {
            children: "Text export"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Google Sheets"
          }), _jsx(_components.td, {
            children: "Formatted values from up to 20 sheets, 1,000 rows, and 52 columns per sheet"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Supported text and JSON"
          }), _jsx(_components.td, {
            children: "Direct content read"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Text-bearing PDF and DOCX"
          }), _jsx(_components.td, {
            children: "Download and complete text extraction within the limits below"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Other binary formats"
          }), _jsx(_components.td, {
            children: "Metadata and a source link"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "PDF/DOCX reads require the member's download permission. Downloads are capped at 4 MiB and extracted text at 1 MiB. PDFs are limited to 100 pages. DOCX archives are limited to 10 MiB total expanded data and 4 MiB per entry. Password-protected, malformed, mismatched, or oversized files fail explicitly. Image-only scans need OCR; live Search does not perform it."
    }), "\n", _jsx(_components.p, {
      children: "A file read also retrieves comments and replies through the reader's connection. It preserves authors, creation/update times, quoted file context, resolved state, resolve/reopen actions, and comment IDs. Deleted comments and replies are omitted."
    }), "\n", _jsx(_components.p, {
      children: "Discussion reads cover up to three pages of 20 comments and their reply lists, capped at 120,000 characters and the provider response-size limit. Failures or reached limits add an incomplete-coverage notice without discarding readable file content. Follow returned document offsets for more windows; open Drive for remaining history."
    }), "\n", _jsx(_components.p, {
      children: "Comments enrich a file read rather than forming a global search index. First find the file by name, owner, folder, or content. A phrase appearing only in comments cannot reliably discover every matching file."
    }), "\n", _jsx(_components.h2, {
      id: "set-up-a-central-service-account",
      children: "Set up a central service account"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["\n", _jsxs(_components.p, {
          children: ["Enable ", _jsx(_components.strong, {
            children: "Google Drive API"
          }), " and ", _jsx(_components.strong, {
            children: "Admin SDK API"
          }), " in Google Cloud. Enable ", _jsx(_components.strong, {
            children: "Google Sheets API"
          }), " in the member OAuth project for Sheet reads. Create a service account and download its JSON key."]
        }), "\n"]
      }), "\n", _jsxs(_components.li, {
        children: ["\n", _jsx(_components.p, {
          children: "Authorize domain-wide delegation in Workspace Admin for the key's numeric client ID. The shared service-credential configuration declares:"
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
              children: [_jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "https://www.googleapis.com/auth/drive.readonly"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "https://www.googleapis.com/auth/admin.directory.user.readonly"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "https://www.googleapis.com/auth/admin.directory.group.readonly"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  children: "https://www.googleapis.com/auth/admin.directory.domain.readonly"
                })
              })]
            })
          })
        }), "\n"]
      }), "\n", _jsxs(_components.li, {
        children: ["\n", _jsxs(_components.p, {
          children: ["In ", _jsx(_components.strong, {
            children: "Settings → Sources → Google Drive"
          }), ", choose ", _jsx(_components.strong, {
            children: "Service account → Add connection"
          }), " and add or select the credential."]
        }), "\n"]
      }), "\n", _jsxs(_components.li, {
        children: ["\n", _jsxs(_components.p, {
          children: ["Set ", _jsx(_components.strong, {
            children: "Delegated administrator"
          }), " to an active Workspace administrator with Directory access. Optionally choose ", _jsx(_components.strong, {
            children: "Users"
          }), ", folders, and a file type. Save and select this service source."]
        }), "\n"]
      }), "\n", _jsxs(_components.li, {
        children: ["\n", _jsxs(_components.p, {
          children: ["Each reader still connects Drive personally in ", _jsx(_components.strong, {
            children: "Integrations"
          }), "."]
        }), "\n"]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "The live verifier checks active Directory users and delegated Drive metadata. It does not run group/domain permission indexing; keep the scopes declared by the shared credential configuration when using that credential."
    }), "\n", _jsx(_components.p, {
      children: "The folder picker uses the source credential; the paired folder-ID field is also available. Selected folders and accessible descendants define the boundary. Empty folders remove that restriction, not provider access checks."
    }), "\n", _jsx(_components.h2, {
      id: "service-source-access",
      children: "Service-source access"
    }), "\n", _jsx(_components.p, {
      children: "Sim searches with your OAuth grant and verifies each candidate against current source visibility, folder ancestry, shared-drive identity, and file type. Your account must also read the file. Reads repeat the source checks."
    }), "\n", _jsxs(_components.p, {
      children: ["With an explicit ", _jsx(_components.strong, {
        children: "Users"
      }), " list, source verification tries up to six selected users through delegation. Without a list, it checks the connected member's active identity in the same Workspace customer and delegates to that user. For an external reader who cannot be delegated, it can use the verified source administrator and report incomplete coverage. It does not enumerate every employee's private Drive."]
    }), "\n", _jsx(_components.p, {
      children: "Personal files outside the configured boundary are excluded. Folder traversal, paging, and verification budgets are bounded. Google search freshness, export limits, and sharing settings still apply; link sharing alone does not authorize a result."
    }), "\n", _jsx(_components.h2, {
      id: "one-service-account-for-drive-gmail-and-calendar",
      children: "One service account for Drive, Gmail, and Calendar"
    }), "\n", _jsx(_components.p, {
      children: "One JSON key can serve all three sources. Enable Drive, Gmail, Calendar, and Admin SDK APIs; enable Sheets API in the member OAuth project for Sheet reads. Authorize the union of the shared credential's configured delegation scopes:"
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
          children: [_jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "https://www.googleapis.com/auth/drive.readonly"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "https://www.googleapis.com/auth/gmail.readonly"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "https://www.googleapis.com/auth/calendar.events.readonly"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "https://www.googleapis.com/auth/calendar.readonly"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "https://www.googleapis.com/auth/admin.directory.user.readonly"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "https://www.googleapis.com/auth/admin.directory.group.readonly"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "https://www.googleapis.com/auth/admin.directory.domain.readonly"
            })
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Use comma-separated values in Workspace Admin. Each source needs its own configuration, and each member connects each Google service separately. Delegation does not replace personal grants."
    }), "\n", _jsx(_components.h2, {
      id: "meet-transcripts-and-notes",
      children: "Meet transcripts and notes"
    }), "\n", _jsx(_components.p, {
      children: "Meet stores generated transcripts and smart notes as Google Docs in the organizer's Drive. Search them when shared with you, including documents retained beyond Meet's conference API window. For example:"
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
          children: _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "fullText contains 'rollback' and mimeType = 'application/vnd.google-apps.document'"
            })
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Drive dates mean file modification time. Use ", _jsx(_components.a, {
        href: "/search/google-meet",
        children: "Google Meet"
      }), " for recent transcripts with meeting dates and ", _jsx(_components.a, {
        href: "/search/google-calendar",
        children: "Google Calendar"
      }), " for scheduled events. Transcription or note-taking must have been enabled during the meeting; Search cannot reconstruct missing artifacts."]
    }), "\n", _jsx(_components.h2, {
      id: "troubleshooting",
      children: "Troubleshooting"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Problem"
          }), _jsx(_components.th, {
            children: "Check"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Delegation rejected"
          }), _jsx(_components.td, {
            children: "Check numeric client ID, key, approved scopes, and pending Workspace approval."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Directory identity unavailable"
          }), _jsx(_components.td, {
            children: "Check administrator access and active primary users in the same customer."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Readable file excluded"
          }), _jsx(_components.td, {
            children: "Check folders, Users, file type, and delegated source access."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Incomplete coverage"
          }), _jsx(_components.td, {
            children: "Narrow folders or query; missing files are not proof of absence."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "PDF/DOCX text unavailable"
          }), _jsx(_components.td, {
            children: "Check download permission, size, password protection, format, and extractable text. For scans, provide a searchable copy or open the original."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Sheet read fails"
          }), _jsx(_components.td, {
            children: "Check Sheets API enablement in the project used by the member OAuth grant."
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "self-hosted-member-oauth",
      children: "Self-hosted member OAuth"
    }), "\n", _jsxs(_components.p, {
      children: ["Follow ", _jsx(_components.a, {
        href: "/platform/self-hosting/integrations-oauth#google",
        children: "Google OAuth setup"
      }), " for the shared client, consent, full Drive member scopes, ", _jsx(_components.code, {
        children: "GOOGLE_CLIENT_ID"
      }), ", and ", _jsx(_components.code, {
        children: "GOOGLE_CLIENT_SECRET"
      }), ". Enable ", _jsx(_components.strong, {
        children: "Google Drive API"
      }), " and ", _jsx(_components.strong, {
        children: "Google Sheets API"
      }), " for these reads. Match ", _jsx(_components.code, {
        children: "NEXT_PUBLIC_APP_URL"
      }), " to the callback origin and register:"]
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
          children: _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              children: "https://<your-sim-domain>/api/auth/oauth2/callback/google-drive"
            })
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["The personal grant includes ", _jsx(_components.code, {
        children: "drive"
      }), " and ", _jsx(_components.code, {
        children: "drive.file"
      }), " for workflow actions and is separate from service delegation. It remains required in service mode. One client can register each enabled Google callback. After changing client/scopes, update saved organization provider configuration and reconnect affected members."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/search/gmail",
          children: "Gmail"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/search/google-calendar",
          children: "Google Calendar"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "https://developers.google.com/workspace/sheets/api/quickstart/nodejs#enable_the_api",
          children: "Google Sheets API setup"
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
