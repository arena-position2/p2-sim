import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Tab, Tabs} from '@/components/ui/tabs';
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
    children: [_jsx(_components.p, {
      children: "Configure file storage before uploading durable files or adding app replicas. Sim supports local disk, AWS S3, Azure Blob Storage, and Google Cloud Storage (GCS)."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Backend"
          }), _jsx(_components.th, {
            children: "When to use"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Local disk"
            })
          }), _jsx(_components.td, {
            children: "Single-node Docker, local development, evaluation"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: _jsx(_components.a, {
                href: "https://aws.amazon.com/s3/",
                children: "AWS S3"
              })
            })
          }), _jsx(_components.td, {
            children: "Production, especially when running more than one app replica"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: _jsx(_components.a, {
                href: "https://learn.microsoft.com/azure/storage/blobs/",
                children: "Azure Blob"
              })
            })
          }), _jsx(_components.td, {
            children: "Production on Azure"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: _jsx(_components.a, {
                href: "https://cloud.google.com/storage",
                children: "Google Cloud Storage"
              })
            })
          }), _jsx(_components.td, {
            children: "Production on GCP"
          })]
        })]
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Local disk writes to ", _jsx(_components.code, {
          children: "/app/apps/sim/uploads"
        }), " inside the container. Neither ", _jsx(_components.code, {
          children: "docker-compose.prod.yml"
        }), " nor the Helm chart mounts a volume there, so every uploaded file is lost the moment the container is recreated — and files are ", _jsx(_components.strong, {
          children: "not"
        }), " shared across replicas. Mount your own volume at that path if you must stay on local disk; for any multi-replica or production deployment, use S3, Azure Blob, or Google Cloud Storage."]
      })
    }), "\n", _jsx(_components.h2, {
      id: "how-the-backend-is-selected",
      children: "How the backend is selected"
    }), "\n", _jsxs(_components.p, {
      children: ["Set ", _jsx(_components.code, {
        children: "STORAGE_PROVIDER"
      }), " to ", _jsx(_components.code, {
        children: "local"
      }), ", ", _jsx(_components.code, {
        children: "s3"
      }), ", ", _jsx(_components.code, {
        children: "azure"
      }), ", or ", _jsx(_components.code, {
        children: "gcs"
      }), " to select a backend explicitly. When it is unset, Sim infers the backend from the configured environment variables in this order:"]
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Azure Blob Storage"
        }), " — used if ", _jsx(_components.code, {
          children: "AZURE_STORAGE_CONTAINER_NAME"
        }), " is set ", _jsx(_components.strong, {
          children: "and"
        }), " either (", _jsx(_components.code, {
          children: "AZURE_ACCOUNT_NAME"
        }), " + ", _jsx(_components.code, {
          children: "AZURE_ACCOUNT_KEY"
        }), ") or ", _jsx(_components.code, {
          children: "AZURE_CONNECTION_STRING"
        }), " is set."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "AWS S3"
        }), " — used if ", _jsx(_components.code, {
          children: "S3_BUCKET_NAME"
        }), " ", _jsx(_components.strong, {
          children: "and"
        }), " ", _jsx(_components.code, {
          children: "AWS_REGION"
        }), " are set (and Azure is not configured)."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Google Cloud Storage"
        }), " — used if ", _jsx(_components.code, {
          children: "GCS_BUCKET_NAME"
        }), " is set (and neither Azure nor S3 is configured)."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Local disk"
        }), " — the fallback when no cloud backend is activated. Azure activates from its main container or credentials; S3 activates from any of its bucket names or ", _jsx(_components.code, {
          children: "S3_ENDPOINT"
        }), "; GCS activates from ", _jsx(_components.code, {
          children: "GCS_BUCKET_NAME"
        }), ". Dedicated Azure container names or GCS bucket names alone do not activate those providers."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["If ", _jsx(_components.code, {
        children: "STORAGE_PROVIDER"
      }), " is unset, Sim uses the first backend whose configuration is complete, in that order. An explicit ", _jsx(_components.code, {
        children: "STORAGE_PROVIDER"
      }), " takes precedence and must be valid and complete."]
    }), "\n", _jsxs(_components.p, {
      children: ["A partially configured backend is skipped, so a fully configured one later in the order still wins. A backend whose values are present but malformed is different: it stops startup immediately, and a later fully configured one does not take over. An activated but incomplete backend does not fall back to local disk: if no other backend is complete, startup fails with ", _jsx(_components.code, {
        children: "File storage is partially or incorrectly configured"
      }), ". ", _jsx(_components.code, {
        children: "AWS_ACCESS_KEY_ID"
      }), " and ", _jsx(_components.code, {
        children: "AWS_SECRET_ACCESS_KEY"
      }), " are checked as a pair — set both or neither."]
    }), "\n", _jsx(_components.h2, {
      id: "set-up-aws-s3",
      children: "Set up AWS S3"
    }), "\n", _jsxs(Steps, {
      children: [_jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "create-the-buckets",
          children: "Create the buckets"
        }), _jsxs(_components.p, {
          children: ["Sim separates files into purpose-specific buckets. ", _jsx(_components.strong, {
            children: "Sim never creates buckets"
          }), " — create each one yourself before configuring it. Most S3 bucket variables do ", _jsx(_components.strong, {
            children: "not"
          }), " fall back to ", _jsx(_components.code, {
            children: "S3_BUCKET_NAME"
          }), ": leave ", _jsx(_components.code, {
            children: "S3_KB_BUCKET_NAME"
          }), ", ", _jsx(_components.code, {
            children: "S3_CHAT_BUCKET_NAME"
          }), ", ", _jsx(_components.code, {
            children: "S3_COPILOT_BUCKET_NAME"
          }), ", or ", _jsx(_components.code, {
            children: "S3_PROFILE_PICTURES_BUCKET_NAME"
          }), " unset and it resolves to an empty bucket name, so that file type fails to store. Three behave differently — ", _jsx(_components.code, {
            children: "S3_OG_IMAGES_BUCKET_NAME"
          }), " and ", _jsx(_components.code, {
            children: "S3_WORKSPACE_LOGOS_BUCKET_NAME"
          }), " fall back to ", _jsx(_components.code, {
            children: "S3_BUCKET_NAME"
          }), ", and ", _jsx(_components.code, {
            children: "S3_EXECUTION_FILES_BUCKET_NAME"
          }), " falls back to a literal default name (see the reference table below)."]
        }), _jsx(_Fragment, {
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
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "# Set your region once"
                })
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "export"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " AWS_REGION"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "us-east-1"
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
                  children: "# The eight purpose-specific buckets. The CORS and IAM steps below reuse this list."
                })
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "export"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " SIM_BUCKETS"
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
                  children: "\"workspace-files knowledge-base execution-files chat-files"
                })]
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "                    copilot-files profile-pictures og-images workspace-logos\""
                })
              }), "\n", _jsx(_components.span, {
                className: "line"
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "# Create buckets (names must be globally unique — prefix with your org)"
                })
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "for"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " name "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "in"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " ${SIM_BUCKETS"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ":?"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "run"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " the"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " export"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " above"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " first}"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ";"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " do"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "  if"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " ["
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$AWS_REGION"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " ="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \"us-east-1\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " ];"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " then"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "    aws"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " s3api"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " create-bucket"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " --bucket"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \"myorg-sim-"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$name"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " --region"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$AWS_REGION"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\""
                })]
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "  else"
                })
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "    aws"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " s3api"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " create-bucket"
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
                  children: "      --bucket"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \"myorg-sim-"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$name"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\""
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
                  children: "      --region"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$AWS_REGION"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\""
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
                  children: "      --create-bucket-configuration"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " LocationConstraint="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$AWS_REGION"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\""
                })]
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "  fi"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "done"
                })
              })]
            })
          })
        }), _jsxs(_components.p, {
          children: ["The command omits ", _jsx(_components.code, {
            children: "LocationConstraint"
          }), " in ", _jsx(_components.code, {
            children: "us-east-1"
          }), ", which requires that exception. See ", _jsx(_components.a, {
            href: "https://docs.aws.amazon.com/AmazonS3/latest/API/API_CreateBucket.html",
            children: "AWS CreateBucket"
          }), "."]
        }), _jsxs(_components.p, {
          children: ["Keep all buckets ", _jsx(_components.strong, {
            children: "private"
          }), " (block public access). Uploads use short-lived signed URLs and downloads are proxied through the app. Buckets do not need public read access."]
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "configure-cors-on-every-bucket",
          children: "Configure CORS on every bucket"
        }), _jsxs(_components.p, {
          children: ["Uploads are sent ", _jsx(_components.strong, {
            children: "directly from the browser"
          }), " to S3 via presigned ", _jsx(_components.code, {
            children: "PUT"
          }), " requests, so each bucket needs a CORS policy that allows your Sim origin. A missing or mismatched policy can block browser uploads even when server credentials work."]
        }), _jsx(_Fragment, {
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
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "cat"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " >"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " /tmp/cors.json"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " <<"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "'EOF'"
                })]
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "{"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "  \"CORSRules\": ["
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "    {"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "      \"AllowedOrigins\": [\"https://sim.yourdomain.com\"],"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "      \"AllowedMethods\": [\"GET\", \"PUT\"],"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "      \"AllowedHeaders\": [\"*\"],"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "      \"MaxAgeSeconds\": 3600"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "    }"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "  ]"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "}"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "EOF"
                })
              }), "\n", _jsx(_components.span, {
                className: "line"
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "for"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " name "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "in"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " ${SIM_BUCKETS"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ":?"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "run"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " the"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " export"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " above"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " first}"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ";"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " do"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "  aws"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " s3api"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " put-bucket-cors"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " --bucket"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \"myorg-sim-"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$name"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " --cors-configuration"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " file:///tmp/cors.json"
                })]
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "done"
                })
              })]
            })
          })
        }), _jsxs(_components.p, {
          children: ["Set ", _jsx(_components.code, {
            children: "AllowedOrigins"
          }), " to your exact Sim origin (scheme + host, no trailing slash). Add every origin users reach Sim from, including an apex/", _jsx(_components.code, {
            children: "www"
          }), " pair if both are live."]
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "grant-access-with-an-iam-policy",
          children: "Grant access with an IAM policy"
        }), _jsx(_components.p, {
          children: "Create an IAM policy scoped to your buckets and attach it to the user (or role) Sim runs as:"
        }), _jsx(_Fragment, {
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
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "{"
                })
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "  \""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "Version"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "\""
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
                  children: " \"2012-10-17\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ","
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "  \""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "Statement"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ":"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " ["
                })]
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "    {"
                })
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "      \""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "Effect"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "\""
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
                  children: " \"Allow\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ","
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "      \""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "Action"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ":"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " ["
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "        \"s3:GetObject\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ","
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "        \"s3:PutObject\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ","
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "        \"s3:DeleteObject\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ","
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "        \"s3:ListBucket\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ","
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "        \"s3:AbortMultipartUpload\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ","
                })]
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "        \"s3:ListMultipartUploadParts\""
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "      ],"
                })
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "      \""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "Resource"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ":"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " ["
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "        \"arn:aws:s3:::myorg-sim-*\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ","
                })]
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "        \"arn:aws:s3:::myorg-sim-*/*\""
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "      ]"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "    }"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "  ]"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "}"
                })
              })]
            })
          })
        }), _jsx(_components.p, {
          children: "You then have two ways to supply credentials:"
        }), _jsxs(_components.ul, {
          children: ["\n", _jsxs(_components.li, {
            children: [_jsx(_components.strong, {
              children: "Static keys"
            }), " — create an IAM user with this policy and set ", _jsx(_components.code, {
              children: "AWS_ACCESS_KEY_ID"
            }), " / ", _jsx(_components.code, {
              children: "AWS_SECRET_ACCESS_KEY"
            }), "."]
          }), "\n", _jsxs(_components.li, {
            children: [_jsx(_components.strong, {
              children: "Instance/role credentials (recommended)"
            }), " — attach the policy to the EC2 instance role, ECS task role, or EKS IRSA role. Leave ", _jsx(_components.code, {
              children: "AWS_ACCESS_KEY_ID"
            }), " / ", _jsx(_components.code, {
              children: "AWS_SECRET_ACCESS_KEY"
            }), " unset and Sim falls back to the default AWS credential chain automatically."]
          }), "\n"]
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "configure-environment-variables",
          children: "Configure environment variables"
        }), _jsx(_components.p, {
          children: "Set the region, optionally the credentials, and the bucket names:"
        }), _jsx(_Fragment, {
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
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "# Region + credentials"
                })
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "AWS_REGION"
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
                  children: "us-east-1"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "AWS_ACCESS_KEY_ID"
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
                  children: "AKIA..."
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "          # omit when using an instance/IRSA role"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "AWS_SECRET_ACCESS_KEY"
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
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "          # omit when using an instance/IRSA role"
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
                  children: "# Buckets (per purpose)"
                })
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "S3_BUCKET_NAME"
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
                  children: "myorg-sim-workspace-files"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "S3_KB_BUCKET_NAME"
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
                  children: "myorg-sim-knowledge-base"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "S3_EXECUTION_FILES_BUCKET_NAME"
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
                  children: "myorg-sim-execution-files"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "S3_CHAT_BUCKET_NAME"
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
                  children: "myorg-sim-chat-files"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "S3_COPILOT_BUCKET_NAME"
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
                  children: "myorg-sim-copilot-files"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "S3_PROFILE_PICTURES_BUCKET_NAME"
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
                  children: "myorg-sim-profile-pictures"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "S3_OG_IMAGES_BUCKET_NAME"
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
                  children: "myorg-sim-og-images"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "S3_WORKSPACE_LOGOS_BUCKET_NAME"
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
                  children: "myorg-sim-workspace-logos"
                })]
              })]
            })
          })
        }), _jsxs(_components.p, {
          children: [_jsx(_components.code, {
            children: "AWS_REGION"
          }), " and ", _jsx(_components.code, {
            children: "S3_BUCKET_NAME"
          }), " are what switch Sim into S3 mode, but they do not cover the other file types — set every bucket above, because only the OpenGraph and workspace-logo buckets fall back to the general one."]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "s3-bucket-reference",
      children: "S3 bucket reference"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Stores"
          }), _jsx(_components.th, {
            children: "Required"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "AWS_REGION"
            })
          }), _jsx(_components.td, {
            children: "Region for all buckets"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Yes"
            }), " (enables S3)"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "AWS_ACCESS_KEY_ID"
            })
          }), _jsx(_components.td, {
            children: "Access key"
          }), _jsx(_components.td, {
            children: "No (uses credential chain if unset)"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "AWS_SECRET_ACCESS_KEY"
            })
          }), _jsx(_components.td, {
            children: "Secret key"
          }), _jsx(_components.td, {
            children: "No (uses credential chain if unset)"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "S3_BUCKET_NAME"
            })
          }), _jsx(_components.td, {
            children: "General workspace files"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Yes"
            }), " (enables S3)"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "S3_KB_BUCKET_NAME"
            })
          }), _jsx(_components.td, {
            children: "Knowledge base documents"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Yes"
            }), ", to use knowledge bases (no fallback)"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "S3_EXECUTION_FILES_BUCKET_NAME"
            })
          }), _jsxs(_components.td, {
            children: ["Workflow execution files. Falls back to the literal name ", _jsx(_components.code, {
              children: "sim-execution-files"
            }), ", which may not exist or belong to you — set this explicitly"]
          }), _jsx(_components.td, {
            children: "Set explicitly to your own bucket"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "S3_CHAT_BUCKET_NAME"
            })
          }), _jsx(_components.td, {
            children: "Deployed chat assets"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Yes"
            }), ", to use deployed chats (no fallback)"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "S3_COPILOT_BUCKET_NAME"
            })
          }), _jsx(_components.td, {
            children: "Chat attachments"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Yes"
            }), ", to attach files in Chat (no fallback)"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "S3_PROFILE_PICTURES_BUCKET_NAME"
            })
          }), _jsx(_components.td, {
            children: "User avatars"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Yes"
            }), ", for avatar uploads (no fallback)"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "S3_OG_IMAGES_BUCKET_NAME"
            })
          }), _jsx(_components.td, {
            children: "OpenGraph preview images"
          }), _jsxs(_components.td, {
            children: ["Optional (falls back to ", _jsx(_components.code, {
              children: "S3_BUCKET_NAME"
            }), ")"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "S3_WORKSPACE_LOGOS_BUCKET_NAME"
            })
          }), _jsx(_components.td, {
            children: "Workspace logos"
          }), _jsxs(_components.td, {
            children: ["Optional (falls back to ", _jsx(_components.code, {
              children: "S3_BUCKET_NAME"
            }), ")"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "S3_ENDPOINT"
            })
          }), _jsx(_components.td, {
            children: "Custom endpoint for S3-compatible storage (R2, MinIO, B2)"
          }), _jsx(_components.td, {
            children: "Optional (AWS S3 if unset)"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "S3_FORCE_PATH_STYLE"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "true"
            }), " for path-style addressing (MinIO/Ceph)"]
          }), _jsxs(_components.td, {
            children: ["Optional (defaults ", _jsx(_components.code, {
              children: "false"
            }), ")"]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "set-up-azure-blob-storage",
      children: "Set up Azure Blob Storage"
    }), "\n", _jsx(_components.p, {
      children: "Create one private container per purpose; Sim does not create them. Authenticate with either a connection string or an account name and key."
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
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "# Credentials — provide ONE of these forms"
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "AZURE_ACCOUNT_NAME"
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
              children: "mystorageaccount"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "AZURE_ACCOUNT_KEY"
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
            })]
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "# or"
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "AZURE_CONNECTION_STRING"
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
              children: "'DefaultEndpointsProtocol=https;AccountName=...;AccountKey=...;EndpointSuffix=core.windows.net'"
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
              children: "# Containers (per purpose)"
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "AZURE_STORAGE_CONTAINER_NAME"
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
              children: "workspace-files"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "AZURE_STORAGE_KB_CONTAINER_NAME"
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
              children: "knowledge-base"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "AZURE_STORAGE_EXECUTION_FILES_CONTAINER_NAME"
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
              children: "execution-files"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "AZURE_STORAGE_CHAT_CONTAINER_NAME"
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
              children: "chat-files"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "AZURE_STORAGE_COPILOT_CONTAINER_NAME"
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
              children: "copilot-files"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "AZURE_STORAGE_PROFILE_PICTURES_CONTAINER_NAME"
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
              children: "profile-pictures"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "AZURE_STORAGE_OG_IMAGES_CONTAINER_NAME"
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
              children: "og-images"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "AZURE_STORAGE_WORKSPACE_LOGOS_CONTAINER_NAME"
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
              children: "workspace-logos"
            })]
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Create all eight containers before applying the variables. For example, with account-name/key credentials:"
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
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "for"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " name "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "in"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " workspace-files"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " knowledge-base"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " execution-files"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " chat-files"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " copilot-files"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " profile-pictures"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " og-images"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " workspace-logos"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ";"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " do"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "  az"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " storage"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " container"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " create"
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
              children: "    --name"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$name"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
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
              children: "    --account-name"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$AZURE_ACCOUNT_NAME"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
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
              children: "    --account-key"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$AZURE_ACCOUNT_KEY"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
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
              children: "    --public-access"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " off"
            })]
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "done"
            })
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["For connection-string credentials, replace the account options with ", _jsx(_components.code, {
        children: "--connection-string \"$AZURE_CONNECTION_STRING\""
      }), "."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Container variable"
          }), _jsx(_components.th, {
            children: "Fallback when unset"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "AZURE_STORAGE_KB_CONTAINER_NAME"
            }), ", ", _jsx(_components.code, {
              children: "AZURE_STORAGE_CHAT_CONTAINER_NAME"
            }), ", ", _jsx(_components.code, {
              children: "AZURE_STORAGE_COPILOT_CONTAINER_NAME"
            }), ", ", _jsx(_components.code, {
              children: "AZURE_STORAGE_PROFILE_PICTURES_CONTAINER_NAME"
            })]
          }), _jsx(_components.td, {
            children: "None; that file type fails to store"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "AZURE_STORAGE_EXECUTION_FILES_CONTAINER_NAME"
            })
          }), _jsxs(_components.td, {
            children: ["Literal ", _jsx(_components.code, {
              children: "sim-execution-files"
            }), "; set your intended name explicitly"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "AZURE_STORAGE_OG_IMAGES_CONTAINER_NAME"
            }), ", ", _jsx(_components.code, {
              children: "AZURE_STORAGE_WORKSPACE_LOGOS_CONTAINER_NAME"
            })]
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "AZURE_STORAGE_CONTAINER_NAME"
            })
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Direct browser uploads require a Blob service CORS rule on the storage account. Allow your exact\nSim origin, ", _jsx(_components.code, {
        children: "GET"
      }), " and ", _jsx(_components.code, {
        children: "PUT"
      }), ", the ", _jsx(_components.code, {
        children: "Content-Type"
      }), " header, and the ", _jsx(_components.code, {
        children: "x-ms-*"
      }), " prefix used by signed blob\nand metadata headers. Small-file uploads also send ", _jsx(_components.code, {
        children: "If-None-Match"
      }), "; the signature itself is\ncreate-only, so a signed URL cannot overwrite an existing final object. Multipart completion verifies uploaded parts on the server:"]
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
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "az"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " storage"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " cors"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " add"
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
              children: "  --services"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " b"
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
              children: "  --methods"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " GET"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " PUT"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " OPTIONS"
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
              children: "  --origins"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " https://sim.yourdomain.com"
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
              children: "  --allowed-headers"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " content-type"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " if-none-match"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " 'x-ms-*'"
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
              children: "  --exposed-headers"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ETag"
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
              children: "  --max-age"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " 3600"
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
              children: "  --account-name"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " mystorageaccount"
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
              children: "  --account-key"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " '<account-key>'"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["If you authenticate with a connection string, replace the last two options with\n", _jsx(_components.code, {
        children: "--connection-string \"$AZURE_CONNECTION_STRING\""
      }), ". CORS is configured once for the account's Blob\nservice and applies to all of its containers."]
    }), "\n", _jsxs(_components.p, {
      children: ["A full Helm example lives at ", _jsx(_components.code, {
        children: "helm/sim/examples/values-azure.yaml"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "set-up-google-cloud-storage",
      children: "Set up Google Cloud Storage"
    }), "\n", _jsxs(Steps, {
      children: [_jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "create-the-buckets-1",
          children: "Create the buckets"
        }), _jsx(_components.p, {
          children: "GCS uses one bucket per purpose, mirroring the S3 layout:"
        }), _jsx(_Fragment, {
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
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "export"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " PROJECT_ID"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "your-project-id"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "export"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " LOCATION"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "us-central1"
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
                  children: "# The eight purpose-specific buckets. The CORS and IAM steps below reuse this list."
                })
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "export"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " SIM_BUCKETS"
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
                  children: "\"workspace-files knowledge-base execution-files chat-files"
                })]
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "                    copilot-files profile-pictures og-images workspace-logos\""
                })
              }), "\n", _jsx(_components.span, {
                className: "line"
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "# Create buckets (names must be globally unique — prefix with your org)"
                })
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "for"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " name "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "in"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " ${SIM_BUCKETS"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ":?"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "run"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " the"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " export"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " above"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " first}"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ";"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " do"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "  gcloud"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " storage"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " buckets"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " create"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \"gs://myorg-sim-"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$name"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\""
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
                  children: "    --project"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$PROJECT_ID"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\""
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
                  children: "    --location"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$LOCATION"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: " \\"
                })]
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "    --uniform-bucket-level-access"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "done"
                })
              })]
            })
          })
        }), _jsxs(_components.p, {
          children: ["Keep all buckets ", _jsx(_components.strong, {
            children: "private"
          }), " (no ", _jsx(_components.code, {
            children: "allUsers"
          }), " bindings). Uploads use short-lived V4 signed URLs and downloads are proxied through the app. Buckets do not need public read access."]
        }), _jsxs(_components.p, {
          children: ["Because uploads are sent ", _jsx(_components.strong, {
            children: "directly from the browser"
          }), " via signed ", _jsx(_components.code, {
            children: "PUT"
          }), " requests, each bucket needs a CORS policy that allows your Sim origin:"]
        }), _jsx(_Fragment, {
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
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "cat"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " >"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " /tmp/cors.json"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " <<"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "'EOF'"
                })]
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "["
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "  {"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "    \"origin\": [\"https://your-sim-domain.com\"],"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "    \"method\": [\"GET\", \"PUT\"],"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "    \"responseHeader\": ["
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "      \"Content-Type\","
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "      \"ETag\","
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "      \"x-goog-if-generation-match\","
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "      \"x-goog-meta-uploadid\","
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "      \"x-goog-meta-originalname\","
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "      \"x-goog-meta-uploadedat\","
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "      \"x-goog-meta-purpose\","
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "      \"x-goog-meta-userid\","
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "      \"x-goog-meta-workspaceid\","
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "      \"x-goog-meta-knowledgebaseid\","
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "      \"x-goog-meta-folderid\","
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "      \"x-goog-meta-workflowid\","
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "      \"x-goog-meta-executionid\""
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "    ],"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "    \"maxAgeSeconds\": 3600"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "  }"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "]"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "EOF"
                })
              }), "\n", _jsx(_components.span, {
                className: "line"
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "for"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " name "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "in"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " ${SIM_BUCKETS"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ":?"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "run"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " the"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " export"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " above"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " first}"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ";"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " do"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "  gcloud"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " storage"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " buckets"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " update"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \"gs://myorg-sim-"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$name"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " --cors-file=/tmp/cors.json"
                })]
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "done"
                })
              })]
            })
          })
        }), _jsxs(_components.p, {
          children: ["Keep the explicit metadata and ", _jsx(_components.code, {
            children: "x-goog-if-generation-match"
          }), " headers in this policy: Sim signs create-only uploads, which prevent a reused URL from replacing existing bytes. Multipart completion reads provider-authoritative part state on the server; the browser does not need ", _jsx(_components.code, {
            children: "ETag"
          }), " for completion. See ", _jsx(_components.a, {
            href: "https://docs.cloud.google.com/storage/docs/cross-origin",
            children: "GCS CORS configuration"
          }), "."]
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "grant-access",
          children: "Grant access"
        }), _jsx(_components.p, {
          children: "Create a service account (or reuse the one your workload runs as) and grant it object access on the buckets:"
        }), _jsx(_Fragment, {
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
                  children: " create"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " sim-storage"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " --project"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$PROJECT_ID"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\""
                })]
              }), "\n", _jsx(_components.span, {
                className: "line"
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "for"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " name "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "in"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " ${SIM_BUCKETS"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ":?"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "run"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " the"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " export"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " above"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " first}"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ";"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " do"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "  gcloud"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " storage"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " buckets"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " add-iam-policy-binding"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \"gs://myorg-sim-"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$name"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\""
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
                  children: "    --member"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \"serviceAccount:sim-storage@"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$PROJECT_ID"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: ".iam.gserviceaccount.com\""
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
                  children: "    --role"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " roles/storage.objectAdmin"
                })]
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "done"
                })
              })]
            })
          })
        }), _jsx(_components.p, {
          children: "You then have two ways to supply credentials:"
        }), _jsxs(_components.ul, {
          children: ["\n", _jsxs(_components.li, {
            children: ["\n", _jsxs(_components.p, {
              children: [_jsx(_components.strong, {
                children: "Application Default Credentials (recommended on GCP)"
              }), " — run Sim with the service account via GKE Workload Identity (or attach it to the GCE instance) and leave ", _jsx(_components.code, {
                children: "GCS_CREDENTIALS_JSON"
              }), " unset. Because there is no private key in this mode, generating signed URLs uses the IAM ", _jsx(_components.code, {
                children: "signBlob"
              }), " API — grant the service account ", _jsx(_components.code, {
                children: "roles/iam.serviceAccountTokenCreator"
              }), " ", _jsx(_components.strong, {
                children: "on itself"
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
                tabIndex: "0",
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
                      children: " service-accounts"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " add-iam-policy-binding"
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
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: "  \"sim-storage@"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#0E7490",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: "$PROJECT_ID"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: ".iam.gserviceaccount.com\""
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
                      children: "  --member"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: " \"serviceAccount:sim-storage@"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#0E7490",
                        "--shiki-dark": "var(--docs-blue)"
                      },
                      children: "$PROJECT_ID"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#B45309",
                        "--shiki-dark": "var(--docs-orange)"
                      },
                      children: ".iam.gserviceaccount.com\""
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
                      children: "  --role"
                    }), _jsx(_components.span, {
                      style: {
                        "--shiki-light": "#1A1A1A",
                        "--shiki-dark": "var(--docs-text)"
                      },
                      children: " roles/iam.serviceAccountTokenCreator"
                    })]
                  })]
                })
              })
            }), "\n"]
          }), "\n", _jsxs(_components.li, {
            children: ["\n", _jsxs(_components.p, {
              children: [_jsx(_components.strong, {
                children: "Inline key (for Docker Compose or non-GCP hosts)"
              }), " — create a JSON key for the service account and set ", _jsx(_components.code, {
                children: "GCS_CREDENTIALS_JSON"
              }), " to its contents. With a private key present, signed URLs are generated locally and no extra IAM role is needed."]
            }), "\n"]
          }), "\n"]
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "configure-environment-variables-1",
          children: "Configure environment variables"
        }), _jsx(_Fragment, {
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
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "# Credentials — omit both when using Workload Identity / ADC"
                })
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "GCS_PROJECT_ID"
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
                  children: "your-project-id"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "            # optional; inferred from credentials when unset"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "GCS_CREDENTIALS_JSON"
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
                  children: "'{\"type\":\"service_account\",\"client_email\":\"...\",\"private_key\":\"...\"}'"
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
                  children: "# Buckets (per purpose)"
                })
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "GCS_BUCKET_NAME"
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
                  children: "myorg-sim-workspace-files"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "GCS_KB_BUCKET_NAME"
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
                  children: "myorg-sim-knowledge-base"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "GCS_EXECUTION_FILES_BUCKET_NAME"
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
                  children: "myorg-sim-execution-files"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "GCS_CHAT_BUCKET_NAME"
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
                  children: "myorg-sim-chat-files"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "GCS_COPILOT_BUCKET_NAME"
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
                  children: "myorg-sim-copilot-files"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "GCS_PROFILE_PICTURES_BUCKET_NAME"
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
                  children: "myorg-sim-profile-pictures"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "GCS_OG_IMAGES_BUCKET_NAME"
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
                  children: "myorg-sim-og-images"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "GCS_WORKSPACE_LOGOS_BUCKET_NAME"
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
                  children: "myorg-sim-workspace-logos"
                })]
              })]
            })
          })
        }), _jsxs(_components.p, {
          children: [_jsx(_components.code, {
            children: "GCS_BUCKET_NAME"
          }), " is what switches Sim into GCS mode and is the only bucket strictly required: every purpose-specific bucket falls back to it when unset. GCS bucket names are globally unique, so Sim uses no literal defaults here — not even for execution files. Set the dedicated buckets to separate the file types; leave them unset and everything lands in the general bucket."]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "gcs-bucket-reference",
      children: "GCS bucket reference"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Stores"
          }), _jsx(_components.th, {
            children: "Required"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GCS_BUCKET_NAME"
            })
          }), _jsx(_components.td, {
            children: "General workspace files"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Yes"
            }), " (enables GCS)"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GCS_PROJECT_ID"
            })
          }), _jsx(_components.td, {
            children: "GCP project ID"
          }), _jsx(_components.td, {
            children: "No (inferred from credentials/ADC)"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GCS_CREDENTIALS_JSON"
            })
          }), _jsx(_components.td, {
            children: "Inline service-account JSON"
          }), _jsx(_components.td, {
            children: "No (uses Application Default Credentials if unset)"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GCS_KB_BUCKET_NAME"
            })
          }), _jsx(_components.td, {
            children: "Knowledge base documents"
          }), _jsxs(_components.td, {
            children: ["Recommended (falls back to ", _jsx(_components.code, {
              children: "GCS_BUCKET_NAME"
            }), ")"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GCS_EXECUTION_FILES_BUCKET_NAME"
            })
          }), _jsx(_components.td, {
            children: "Workflow execution files"
          }), _jsxs(_components.td, {
            children: ["Recommended (falls back to ", _jsx(_components.code, {
              children: "GCS_BUCKET_NAME"
            }), ")"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GCS_CHAT_BUCKET_NAME"
            })
          }), _jsx(_components.td, {
            children: "Deployed chat assets"
          }), _jsxs(_components.td, {
            children: ["Recommended (falls back to ", _jsx(_components.code, {
              children: "GCS_BUCKET_NAME"
            }), ")"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GCS_COPILOT_BUCKET_NAME"
            })
          }), _jsx(_components.td, {
            children: "Chat attachments"
          }), _jsxs(_components.td, {
            children: ["Recommended (falls back to ", _jsx(_components.code, {
              children: "GCS_BUCKET_NAME"
            }), ")"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GCS_PROFILE_PICTURES_BUCKET_NAME"
            })
          }), _jsx(_components.td, {
            children: "User avatars"
          }), _jsxs(_components.td, {
            children: ["Recommended (falls back to ", _jsx(_components.code, {
              children: "GCS_BUCKET_NAME"
            }), ")"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GCS_OG_IMAGES_BUCKET_NAME"
            })
          }), _jsx(_components.td, {
            children: "OpenGraph preview images"
          }), _jsxs(_components.td, {
            children: ["Recommended (falls back to ", _jsx(_components.code, {
              children: "GCS_BUCKET_NAME"
            }), ")"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "GCS_WORKSPACE_LOGOS_BUCKET_NAME"
            })
          }), _jsx(_components.td, {
            children: "Workspace logos"
          }), _jsxs(_components.td, {
            children: ["Recommended (falls back to ", _jsx(_components.code, {
              children: "GCS_BUCKET_NAME"
            }), ")"]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["A full Helm example (Workload Identity, GKE) lives at ", _jsx(_components.code, {
        children: "helm/sim/examples/values-gcp.yaml"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "set-up-s3-compatible-storage",
      children: "Set up S3-compatible storage"
    }), "\n", _jsxs(_components.p, {
      children: ["Sim works with any S3-compatible store by pointing the S3 client at a custom endpoint. Configure it exactly like AWS S3 (buckets, access key, secret), then add ", _jsx(_components.code, {
        children: "S3_ENDPOINT"
      }), " — and ", _jsx(_components.code, {
        children: "S3_FORCE_PATH_STYLE"
      }), " where the provider requires path-style addressing. The examples below cover ", _jsx(_components.a, {
        href: "https://developers.cloudflare.com/r2/",
        children: "Cloudflare R2"
      }), ", ", _jsx(_components.a, {
        href: "https://min.io/",
        children: "MinIO"
      }), ", and ", _jsx(_components.a, {
        href: "https://rustfs.com/",
        children: "RustFS"
      }), ". For other providers, including ", _jsx(_components.a, {
        href: "https://www.backblaze.com/cloud-storage",
        children: "Backblaze B2"
      }), ", verify signed uploads, multipart completion, and lifecycle behavior against that provider's current S3 support."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "S3_ENDPOINT"
      }), " is trusted operator configuration. Sim accepts HTTP and private hosts without its outbound-request guard; do not derive it from untrusted input."]
    }), "\n", _jsxs(Callout, {
      type: "warn",
      children: [_jsxs(_components.p, {
        children: [_jsx(_components.strong, {
          children: "The endpoint must be reachable from your users' browsers, and the bucket needs CORS."
        }), " Uploads use presigned ", _jsx(_components.code, {
          children: "PUT"
        }), " requests sent ", _jsx(_components.strong, {
          children: "directly from the browser"
        }), " to ", _jsx(_components.code, {
          children: "S3_ENDPOINT"
        }), " (downloads are proxied back through the app, so they only need server-side reachability). This means:"]
      }), _jsxs(_components.ul, {
        children: ["\n", _jsxs(_components.li, {
          children: ["A purely internal endpoint (e.g. ", _jsx(_components.code, {
            children: "https://minio.internal:9000"
          }), " that only the app pods can resolve) will let the server start cleanly but ", _jsx(_components.strong, {
            children: "uploads will fail in the browser"
          }), ". Use an endpoint your users can reach."]
        }), "\n", _jsxs(_components.li, {
          children: ["Configure a ", _jsx(_components.strong, {
            children: "CORS policy"
          }), " on the bucket that allows your Sim origin with ", _jsx(_components.code, {
            children: "PUT"
          }), " and ", _jsx(_components.code, {
            children: "GET"
          }), ", and ", _jsx(_components.code, {
            children: "AllowedHeaders: [\"*\"]"
          }), ". With a custom endpoint, the browser sends the upload's metadata as signed ", _jsx(_components.code, {
            children: "x-amz-meta-*"
          }), " headers alongside ", _jsx(_components.code, {
            children: "Content-Type"
          }), " and ", _jsx(_components.code, {
            children: "If-None-Match"
          }), ", because many S3-compatible stores ignore metadata passed in the URL. If you list headers individually, include all of them. On MinIO, check the server-wide origin settings and any reverse proxy as well as the bucket policy; do not assume CORS is already configured."]
        }), "\n", _jsxs(_components.li, {
          children: ["Sim adds the ", _jsx(_components.code, {
            children: "S3_ENDPOINT"
          }), " origin (and its bucket subdomains, unless ", _jsx(_components.code, {
            children: "S3_FORCE_PATH_STYLE"
          }), " is set) to its Content Security Policy, so the browser may upload there."]
        }), "\n"]
      })]
    }), "\n", _jsxs(Tabs, {
      items: ['Cloudflare R2', 'MinIO', 'RustFS'],
      children: [_jsxs(Tab, {
        value: "Cloudflare R2",
        children: [_jsxs(_components.p, {
          children: [_jsx(_components.a, {
            href: "https://developers.cloudflare.com/r2/api/s3/",
            children: "Cloudflare R2"
          }), " uses virtual-hosted style (the default) and the region ", _jsx(_components.code, {
            children: "auto"
          }), ":"]
        }), _jsx(_Fragment, {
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
                  children: "AWS_REGION"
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
                  children: "auto"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "S3_ENDPOINT"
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
                  children: "https://"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "<"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "account-id"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ">"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: ".r2.cloudflarestorage.com"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "AWS_ACCESS_KEY_ID"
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
                  children: "'<r2-access-key-id>'"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "AWS_SECRET_ACCESS_KEY"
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
                  children: "'<r2-secret-access-key>'"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "S3_BUCKET_NAME"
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
                  children: "myorg-sim-workspace-files"
                })]
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "# ...remaining S3_*_BUCKET_NAME vars, one R2 bucket each"
                })
              })]
            })
          })
        }), _jsxs(_components.p, {
          children: ["Leave ", _jsx(_components.code, {
            children: "S3_FORCE_PATH_STYLE"
          }), " unset — R2 supports the default virtual-hosted addressing."]
        })]
      }), _jsxs(Tab, {
        value: "MinIO",
        children: [_jsxs(_components.p, {
          children: ["For a ", _jsx(_components.a, {
            href: "https://min.io/docs/minio/linux/index.html",
            children: "MinIO"
          }), " endpoint without bucket subdomain routing, use path-style addressing and the region configured by its operator. ", _jsx(_components.a, {
            href: "https://docs.ceph.com/en/latest/radosgw/s3/commons/",
            children: "Ceph RGW"
          }), " supports both addressing styles when DNS is configured:"]
        }), _jsx(_Fragment, {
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
                  children: "AWS_REGION"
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
                  children: "us-east-1"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "S3_ENDPOINT"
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
                  children: "https://minio.example.com"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "   # must be reachable from users' browsers, not app-pods-only"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "S3_FORCE_PATH_STYLE"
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
                  children: "AWS_ACCESS_KEY_ID"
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
                  children: "'<minio-access-key>'"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "AWS_SECRET_ACCESS_KEY"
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
                  children: "'<minio-secret-key>'"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "S3_BUCKET_NAME"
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
                  children: "myorg-sim-workspace-files"
                })]
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "# ...remaining S3_*_BUCKET_NAME vars, one bucket each"
                })
              })]
            })
          })
        }), _jsxs(_components.p, {
          children: [_jsx(_components.code, {
            children: "http://"
          }), " works server-side, but since the browser uploads directly to this endpoint, prefer a TLS endpoint your users can reach (a mixed-content ", _jsx(_components.code, {
            children: "http://"
          }), " target will be blocked on an ", _jsx(_components.code, {
            children: "https://"
          }), " Sim origin)."]
        })]
      }), _jsxs(Tab, {
        value: "RustFS",
        children: [_jsxs(_components.p, {
          children: ["For ", _jsx(_components.a, {
            href: "https://rustfs.com/",
            children: "RustFS"
          }), ", configure the endpoint, access key/secret, and region for your installation. This example uses path-style addressing:"]
        }), _jsx(_Fragment, {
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
                  children: "AWS_REGION"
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
                  children: "us-east-1"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "S3_ENDPOINT"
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
                  children: "https://rustfs.example.com"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "   # must be reachable from users' browsers"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "S3_FORCE_PATH_STYLE"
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
                  children: "AWS_ACCESS_KEY_ID"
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
                  children: "'<rustfs-access-key>'"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "AWS_SECRET_ACCESS_KEY"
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
                  children: "'<rustfs-secret-key>'"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "S3_BUCKET_NAME"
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
                  children: "myorg-sim-workspace-files"
                })]
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "# ...remaining S3_*_BUCKET_NAME vars, one bucket each"
                })
              })]
            })
          })
        }), _jsx(_components.p, {
          children: "The same browser-reachability and CORS requirements apply."
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "apply-the-configuration",
      children: "Apply the configuration"
    }), "\n", _jsxs(Tabs, {
      items: ['Docker Compose', 'Kubernetes (Helm)'],
      children: [_jsxs(Tab, {
        value: "Docker Compose",
        children: [_jsxs(_components.p, {
          children: ["Add the storage variables to the ", _jsx(_components.code, {
            children: ".env"
          }), " file used by ", _jsx(_components.code, {
            children: "docker-compose.prod.yml"
          }), ", then restart:"]
        }), _jsx(_Fragment, {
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
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "docker"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " compose"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " -f"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " docker-compose.prod.yml"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " up"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " -d"
                })]
              })
            })
          })
        }), _jsx(_components.p, {
          children: "New uploads now use the selected backend. Preserve any existing local files until you have migrated them; changing the storage configuration does not copy their bytes."
        })]
      }), _jsxs(Tab, {
        value: "Kubernetes (Helm)",
        children: [_jsxs(_components.p, {
          children: ["Set the variables under ", _jsx(_components.code, {
            children: "app.env"
          }), " (non-secret, e.g. region and bucket names) and supply credentials through a secret. The chart ships a complete example at ", _jsx(_components.code, {
            children: "helm/sim/examples/values-aws.yaml"
          }), ":"]
        }), _jsx(_Fragment, {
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
                  children: "    AWS_REGION"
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
                  children: " \"us-east-1\""
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "    S3_BUCKET_NAME"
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
                  children: " \"myorg-sim-workspace-files\""
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "    S3_KB_BUCKET_NAME"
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
                  children: " \"myorg-sim-knowledge-base\""
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "    S3_EXECUTION_FILES_BUCKET_NAME"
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
                  children: " \"myorg-sim-execution-files\""
                })]
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: "    # ...remaining buckets"
                })
              })]
            })
          })
        }), _jsxs(_components.p, {
          children: ["On EKS, prefer ", _jsx(_components.strong, {
            children: "IRSA"
          }), ": attach the IAM policy to the service account's role and leave the access-key variables unset."]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "configure-incomplete-multipart-cleanup",
      children: "Configure incomplete multipart cleanup"
    }), "\n", _jsxs(_components.p, {
      children: ["Sim uploads directly to a create-only final object key and keeps upload-session state in PostgreSQL.\nThe ", _jsx(_components.code, {
        children: "/api/cron/cleanup-tasks"
      }), " endpoint claims expired sessions before deleting uploaded objects or aborting provider multipart state. ", _jsx(_components.strong, {
        children: "Neither shipped scheduler calls this endpoint."
      }), " Configure an authenticated operator-owned schedule as shown in ", _jsx(_components.a, {
        href: "/platform/self-hosting/background-jobs#schedule-upload-session-cleanup",
        children: "Background jobs"
      }), ". Provider lifecycle cleanup is a second layer for multipart state that outlives its database row:"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "On AWS S3 and Google Cloud Storage, abort incomplete multipart uploads after two days on every\npurpose-specific bucket."
      }), "\n", _jsx(_components.li, {
        children: "Azure automatically removes uncommitted blocks after seven days."
      }), "\n", _jsx(_components.li, {
        children: "For an S3-compatible provider, configure incomplete-multipart cleanup when its lifecycle\nimplementation supports it. Check the provider's documentation because support varies."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "The provider window should exceed the 24-hour upload-session lifetime so an in-progress completion\ncan still recover. Do not add an object-expiration rule for final upload keys."
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "Object expiration and incomplete-multipart cleanup are different lifecycle operations. Configure\nthe incomplete-multipart operation; expiring objects does not remove abandoned multipart parts."
      })
    }), "\n", _jsx(_components.h2, {
      id: "verify-storage",
      children: "Verify storage"
    }), "\n", _jsx(_components.p, {
      children: "After restarting with the new configuration:"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsx(_components.li, {
        children: "Open the app and upload a document to a knowledge base (or set a profile picture)."
      }), "\n", _jsx(_components.li, {
        children: "Confirm an object appears in the corresponding bucket/container."
      }), "\n", _jsxs(_components.li, {
        children: ["Reload the page — the file should still render (downloads stream back through the app at ", _jsx(_components.code, {
          children: "/api/files/serve"
        }), ")."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["If uploads fail, check the app logs for credential or permission errors (see ", _jsx(_components.a, {
        href: "/platform/self-hosting/troubleshooting",
        children: "Troubleshooting"
      }), ")."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/background-jobs",
          children: "Background jobs"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/troubleshooting",
          children: "Troubleshooting"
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
