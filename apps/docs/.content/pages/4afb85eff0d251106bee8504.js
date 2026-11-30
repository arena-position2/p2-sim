import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Tab, Tabs} from '@/components/ui/tabs';
import {Callout} from '@/components/ui/callout';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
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
      children: "Provision a Kubernetes cluster, durable database storage, object storage, networking, and secrets before installing Sim. The Helm chart installs application workloads on that infrastructure; it does not provision cloud resources."
    }), "\n", _jsxs(_components.p, {
      children: ["There is no official Terraform module or CloudFormation template. Call the chart from your infrastructure as code (IaC), for example with Terraform's ", _jsx(_components.code, {
        children: "helm_release"
      }), " or a Helm pipeline task."]
    }), "\n", _jsx(_components.h2, {
      id: "the-boundary",
      children: "The boundary"
    }), "\n", _jsx(_components.p, {
      children: "The chart bundles PostgreSQL and Redis for evaluation. For production, decide how each stateful dependency is backed up, restored, and made available."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Component"
          }), _jsx(_components.th, {
            children: "Chart default"
          }), _jsx(_components.th, {
            children: "Production"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "App, realtime, migrations"
          }), _jsx(_components.td, {
            children: "Deployed"
          }), _jsx(_components.td, {
            children: "Deployed by the chart"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Scheduled jobs (CronJobs)"
          }), _jsx(_components.td, {
            children: "Deployed"
          }), _jsx(_components.td, {
            children: "Deployed by the chart"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "PostgreSQL"
          }), _jsx(_components.td, {
            children: "Deployed in-cluster"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Replace"
            }), " with managed Postgres — set ", _jsx(_components.code, {
              children: "externalDatabase.*"
            }), " and ", _jsx(_components.code, {
              children: "postgresql.enabled: false"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Redis"
          }), _jsx(_components.td, {
            children: "Deployed in-cluster"
          }), _jsx(_components.td, {
            children: "Replace with a managed cache, or keep the bundled one — it holds no committed data"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Object storage"
          }), _jsx(_components.td, {
            children: "None — local disk"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Required."
            }), " S3, Azure Blob, or GCS. Local disk is lost when a container is recreated and is not shared across replicas"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Ingress"
          }), _jsx(_components.td, {
            children: "Off"
          }), _jsx(_components.td, {
            children: "You install the controller; the chart renders the Ingress"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "TLS certificates"
          }), _jsx(_components.td, {
            children: "Off"
          }), _jsx(_components.td, {
            children: "You provision them"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Remote sandbox"
          }), _jsx(_components.td, {
            children: "Off"
          }), _jsxs(_components.td, {
            children: ["Required for Python, Shell, and imported JavaScript — a provider ", _jsx(_components.strong, {
              children: "and"
            }), " an immutable Function image. See ", _jsx(_components.a, {
              href: "/platform/self-hosting/sandboxes",
              children: "Sandboxes"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Pi execution"
          }), _jsx(_components.td, {
            children: "Off"
          }), _jsxs(_components.td, {
            children: ["A separate image from the Function one, set with ", _jsx(_components.code, {
              children: "E2B_PI_TEMPLATE_ID"
            }), " (a template name, an alias, or an immutable ", _jsx(_components.code, {
              children: "<template>:<build-id>"
            }), " ref) or ", _jsx(_components.code, {
              children: "DAYTONA_PI_SNAPSHOT_ID"
            }), ". Unlike the Function base these are not format-validated, but execution still fails closed when unset"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "PII redaction, Ollama, telemetry collector"
          }), _jsx(_components.td, {
            children: "Off"
          }), _jsx(_components.td, {
            children: "Optional, off unless you enable them"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["The bundled Postgres uses a 10 Gi ", _jsx(_components.code, {
        children: "ReadWriteOnce"
      }), " volume and is intended for evaluation. Moving to managed Postgres is the single most important production change."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["The AWS and GCP example values set ", _jsx(_components.code, {
          children: "networkPolicy.enabled: true"
        }), ", and the chart's default egress allows the bundled pods, DNS, and TCP 443 (minus the cloud metadata CIDRs). Moving Postgres or Redis outside the cluster without opening a path leaves them unreachable — add the rules to ", _jsx(_components.code, {
          children: "networkPolicy.egress"
        }), ", or set ", _jsx(_components.code, {
          children: "networkPolicy.allowExternalEgress: true"
        }), ", in the same change that points the app at the managed instance."]
      })
    }), "\n", _jsx(_components.h2, {
      id: "per-cloud-requirements",
      children: "Per-cloud requirements"
    }), "\n", _jsxs(Tabs, {
      items: ['AWS (EKS)', 'Azure (AKS)', 'GCP (GKE)'],
      children: [_jsxs(Tab, {
        value: "AWS (EKS)",
        children: [_jsxs(_components.p, {
          children: ["Use ", _jsx(_components.code, {
            children: "helm/sim/examples/values-aws.yaml"
          }), " as a starting point. It configures EBS GP3 storage, ALB ingress with AWS Certificate Manager, IRSA-style ServiceAccount annotations, and GPU tolerations for Ollama. Ollama itself ships disabled, and its node selectors are present but commented out."]
        }), _jsx(_components.p, {
          children: _jsx(_components.strong, {
            children: "You provision"
          })
        }), _jsxs(_components.table, {
          children: [_jsx(_components.thead, {
            children: _jsxs(_components.tr, {
              children: [_jsx(_components.th, {
                children: "Resource"
              }), _jsx(_components.th, {
                children: "Notes"
              })]
            })
          }), _jsxs(_components.tbody, {
            children: [_jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "EKS cluster"
              }), _jsxs(_components.td, {
                children: ["A supported cloud-provider Kubernetes release compatible with the chart's ", _jsx(_components.code, {
                  children: ">=1.25"
                }), " minimum"]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "EBS CSI driver add-on"
              }), _jsxs(_components.td, {
                children: ["For a standard EKS cluster using the EBS CSI provisioner, install ", _jsx(_components.code, {
                  children: "aws-ebs-csi-driver"
                }), " with the cluster name and region. Match the StorageClass provisioner to the cluster's storage mode"]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "gp3 StorageClass"
              }), _jsxs(_components.td, {
                children: ["The example selects ", _jsx(_components.code, {
                  children: "gp3"
                }), ". Confirm that StorageClass exists and uses the provisioner installed in your cluster; create it or select an existing class before installing"]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "AWS Load Balancer Controller"
              }), _jsx(_components.td, {
                children: "Required for ALB ingress"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "ACM certificate"
              }), _jsxs(_components.td, {
                children: ["ALB discovers it from the ingress hosts, or pin it with ", _jsx(_components.code, {
                  children: "alb.ingress.kubernetes.io/certificate-arn"
                })]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "RDS PostgreSQL"
              }), _jsxs(_components.td, {
                children: ["With the ", _jsx(_components.code, {
                  children: "vector"
                }), " extension available. Reachable from the cluster subnets"]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "S3 buckets"
              }), _jsxs(_components.td, {
                children: ["One per file purpose — see ", _jsx(_components.a, {
                  href: "/platform/self-hosting/object-storage",
                  children: "Object storage"
                })]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "ElastiCache"
              }), _jsx(_components.td, {
                children: "Recommended for production; Sim requires Redis, and the bundled one is a supported alternative"
              })]
            })]
          })]
        }), _jsx(Callout, {
          type: "warn",
          children: _jsx(_components.p, {
            children: "ALB does not consume a Kubernetes TLS Secret directly. Supply an ACM certificate or a supported certificate-discovery configuration. A cert-manager-created Secret alone is not sufficient."
          })
        }), _jsxs(_components.p, {
          children: [_jsx(_components.strong, {
            children: "Identity."
          }), " Bind an IAM role to the ServiceAccount with IRSA rather than issuing static keys. The role needs S3 access to the buckets you configured; grant nothing else unless you have enabled a feature that needs it."]
        }), _jsxs(_components.p, {
          children: [_jsx(_components.strong, {
            children: "Timeouts."
          }), " ALB's default idle timeout will cut long-running executions and websockets. See ", _jsx(_components.a, {
            href: "/platform/self-hosting/networking",
            children: "Networking"
          }), " before you go live."]
        })]
      }), _jsxs(Tab, {
        value: "Azure (AKS)",
        children: [_jsxs(_components.p, {
          children: ["The Azure example provides ", _jsx(_components.code, {
            children: "managed-csi"
          }), " / ", _jsx(_components.code, {
            children: "managed-csi-premium"
          }), " storage, node targeting, and GPU tolerations. Its ingress-nginx configuration is legacy: that community controller ", _jsx(_components.a, {
            href: "https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/",
            children: "retired in March 2026"
          }), ". For a new deployment, configure a maintained ingress controller supported by your AKS environment; ", _jsx(_components.a, {
            href: "/platform/self-hosting/networking",
            children: "Networking"
          }), " describes the required behavior."]
        }), _jsx(_components.p, {
          children: _jsx(_components.strong, {
            children: "You provision"
          })
        }), _jsxs(_components.table, {
          children: [_jsx(_components.thead, {
            children: _jsxs(_components.tr, {
              children: [_jsx(_components.th, {
                children: "Resource"
              }), _jsx(_components.th, {
                children: "Notes"
              })]
            })
          }), _jsxs(_components.tbody, {
            children: [_jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "AKS cluster"
              }), _jsxs(_components.td, {
                children: ["A supported cloud-provider Kubernetes release compatible with the chart's ", _jsx(_components.code, {
                  children: ">=1.25"
                }), " minimum"]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Ingress controller"
              }), _jsx(_components.td, {
                children: "A maintained controller supported by your cluster; adapt the legacy example's annotations"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "TLS certificate mechanism"
              }), _jsx(_components.td, {
                children: "Match your selected ingress controller. For one that consumes TLS Secrets, cert-manager with a ClusterIssuer can issue the Secret"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Azure Database for PostgreSQL"
              }), _jsxs(_components.td, {
                children: ["With ", _jsx(_components.code, {
                  children: "pgvector"
                }), " enabled"]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Azure Blob Storage containers"
              }), _jsx(_components.td, {
                children: "One per file purpose"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Managed Redis"
              }), _jsxs(_components.td, {
                children: ["Recommended for production (Sim requires Redis; the bundled one is a supported alternative); select a configuration compatible with Sim's single-endpoint clients. Existing Azure Cache for Redis deployments need ", _jsx(_components.a, {
                  href: "https://learn.microsoft.com/en-us/azure/azure-cache-for-redis/retirement-faq",
                  children: "retirement/migration planning"
                })]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "GPU node pool"
              }), _jsxs(_components.td, {
                children: ["Only for Ollama. Taint it ", _jsx(_components.code, {
                  children: "sku=gpu:NoSchedule"
                }), " to match the example tolerations"]
              })]
            })]
          })]
        }), _jsxs(_components.p, {
          children: [_jsx(_components.strong, {
            children: "Identity."
          }), " Azure Blob authenticates with a storage account key or connection string — Sim has no Azure workload-identity path for Blob. Keep the key out of ", _jsx(_components.code, {
            children: "app.env"
          }), " by supplying ", _jsx(_components.code, {
            children: "AZURE_ACCOUNT_KEY"
          }), " or ", _jsx(_components.code, {
            children: "AZURE_CONNECTION_STRING"
          }), " through ", _jsx(_components.code, {
            children: "app.secrets.existingSecret"
          }), " or External Secrets."]
        })]
      }), _jsxs(Tab, {
        value: "GCP (GKE)",
        children: [_jsxs(_components.p, {
          children: ["Use ", _jsx(_components.code, {
            children: "helm/sim/examples/values-gcp.yaml"
          }), " as a starting point. It configures Persistent Disk storage, Google Cloud Load Balancer with managed certificates, Workload Identity annotations, and GPU tolerations for Ollama. Ollama itself ships disabled, and the T4 node selectors are present but commented out."]
        }), _jsx(_components.p, {
          children: _jsx(_components.strong, {
            children: "You provision"
          })
        }), _jsxs(_components.table, {
          children: [_jsx(_components.thead, {
            children: _jsxs(_components.tr, {
              children: [_jsx(_components.th, {
                children: "Resource"
              }), _jsx(_components.th, {
                children: "Notes"
              })]
            })
          }), _jsxs(_components.tbody, {
            children: [_jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "GKE cluster"
              }), _jsxs(_components.td, {
                children: ["A supported cloud-provider Kubernetes release compatible with the chart's ", _jsx(_components.code, {
                  children: ">=1.25"
                }), " minimum"]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Workload Identity"
              }), _jsx(_components.td, {
                children: "Must be enabled for the IAM-bound ServiceAccount"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Global static IP"
              }), _jsxs(_components.td, {
                children: ["Reserved before install. The example annotates ", _jsx(_components.code, {
                  children: "kubernetes.io/ingress.global-static-ip-name: simstudio-ip"
                }), "; nothing in the chart creates it"]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "ManagedCertificate"
              }), _jsxs(_components.td, {
                children: ["Created before the first deploy — nothing in the chart creates it. The example values reference ", _jsx(_components.code, {
                  children: "simstudio-ssl-cert"
                }), "; match whatever name your ingress annotation uses"]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Cloud SQL for PostgreSQL"
              }), _jsxs(_components.td, {
                children: ["With ", _jsx(_components.code, {
                  children: "pgvector"
                })]
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "GCS buckets"
              }), _jsx(_components.td, {
                children: "One per file purpose. Every purpose-specific bucket falls back to the general one"
              })]
            }), _jsxs(_components.tr, {
              children: [_jsx(_components.td, {
                children: "Memorystore"
              }), _jsx(_components.td, {
                children: "Recommended for production; Sim requires Redis, and the bundled one is a supported alternative"
              })]
            })]
          })]
        }), _jsx(Callout, {
          type: "warn",
          children: _jsxs(_components.p, {
            children: ["When using only a ManagedCertificate, keep ", _jsx(_components.code, {
              children: "ingress.tls.enabled: false"
            }), " so the chart does not reference a missing Secret. GCE Ingress also supports provisioned TLS Secrets and can retain self-managed certificates while a managed certificate becomes active. If you enable chart TLS, create the referenced Secret. See ", _jsx(_components.a, {
              href: "https://docs.cloud.google.com/kubernetes-engine/docs/how-to/secure-traffic-management",
              children: "Google's certificate setup and migration guide"
            }), "."]
          })
        }), _jsxs(_components.p, {
          children: [_jsx(_components.strong, {
            children: "Identity."
          }), " Workload Identity binds the ServiceAccount to a Google service account. Grant it object access to your buckets — and, because there is no private key in that mode, ", _jsx(_components.code, {
            children: "roles/iam.serviceAccountTokenCreator"
          }), " ", _jsx(_components.strong, {
            children: "on itself"
          }), ", or signed upload and download URLs cannot be generated. Setting ", _jsx(_components.code, {
            children: "GCS_CREDENTIALS_JSON"
          }), " instead signs locally and needs no extra role. See ", _jsx(_components.a, {
            href: "/platform/self-hosting/object-storage",
            children: "Object storage"
          }), "."]
        }), _jsxs(_components.p, {
          children: [_jsx(_components.strong, {
            children: "Timeouts."
          }), " GCLB's default backend timeout closes websockets every 30 seconds. See ", _jsx(_components.a, {
            href: "/platform/self-hosting/networking",
            children: "Networking"
          }), " for the ", _jsx(_components.code, {
            children: "BackendConfig"
          }), " fix."]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "secrets",
      children: "Secrets"
    }), "\n", _jsx(_components.p, {
      children: "The chart offers three strategies. Pick one before you write any IaC, because it decides what your pipeline has to create."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Strategy"
          }), _jsx(_components.th, {
            children: "What your IaC creates"
          }), _jsx(_components.th, {
            children: "When"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: ["Inline (", _jsx(_components.code, {
              children: "app.env"
            }), ", or ", _jsx(_components.code, {
              children: "--set"
            }), ")"]
          }), _jsx(_components.td, {
            children: "Nothing"
          }), _jsxs(_components.td, {
            children: ["Evaluation. Values land in your values file, your shell history, and ", _jsx(_components.code, {
              children: "helm get values"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "app.secrets.existingSecret.enabled"
            }), " + ", _jsx(_components.code, {
              children: ".name"
            })]
          }), _jsxs(_components.td, {
            children: ["A Kubernetes Secret carrying ", _jsx(_components.strong, {
              children: "every"
            }), " key the app needs, under the standard key names — it is consumed wholesale via ", _jsx(_components.code, {
              children: "envFrom"
            }), ", so key remapping is not supported"]
          }), _jsx(_components.td, {
            children: "You already manage secrets out of band"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "External Secrets Operator"
          }), _jsxs(_components.td, {
            children: ["The operator itself, a ", _jsx(_components.code, {
              children: "ClusterSecretStore"
            }), " or ", _jsx(_components.code, {
              children: "SecretStore"
            }), " named in ", _jsx(_components.code, {
              children: "externalSecrets.secretStoreRef.name"
            }), ", entries in your cloud's secret manager, and ", _jsx(_components.code, {
              children: "externalSecrets.remoteRefs.app.<KEY>"
            }), " mappings"]
          }), _jsx(_components.td, {
            children: "Most production deployments"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Non-inline modes handle missing keys differently:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsxs(_components.strong, {
          children: [_jsx(_components.code, {
            children: "existingSecret"
          }), " fails quietly."]
        }), " The chart renders no Secret of its own, so a key absent from yours and from ", _jsx(_components.code, {
          children: "app.env"
        }), " is simply empty at runtime. A key you also set in ", _jsx(_components.code, {
          children: "app.env"
        }), " is inlined onto the pod spec, where it shadows the Secret — so the Secret is not always the source of truth."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "External Secrets fails loudly."
        }), " The chart refuses to render when a key is set in ", _jsx(_components.code, {
          children: "app.env"
        }), " but not mapped, on the grounds that a silently empty secret is worse than a failed install."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["See ", _jsx(_components.a, {
        href: "/platform/self-hosting/security",
        children: "Security"
      }), " for the full secret inventory, which keys are unrecoverable if lost, and what to back up."]
    }), "\n", _jsx(_components.h2, {
      id: "sizing",
      children: "Sizing"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Component"
          }), _jsx(_components.th, {
            children: "Requests"
          }), _jsx(_components.th, {
            children: "Limits"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "app"
          }), _jsx(_components.td, {
            children: "4 Gi / 1000m"
          }), _jsx(_components.td, {
            children: "8 Gi / 2000m"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "realtime"
          }), _jsx(_components.td, {
            children: "512 Mi / 250m"
          }), _jsx(_components.td, {
            children: "1 Gi / 500m"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "PostgreSQL (bundled)"
          }), _jsx(_components.td, {
            children: "1 Gi / 500m"
          }), _jsx(_components.td, {
            children: "2 Gi (no CPU limit)"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["These are chart defaults, not capacity benchmarks. Measure memory, CPU, execution concurrency, and database connections with representative workloads. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/scaling",
        children: "Scaling"
      }), " for pool budgets and sizing estimates. A node must fit an app pod plus system overhead."]
    }), "\n", _jsx(_components.h2, {
      id: "calling-the-chart-from-terraform",
      children: "Calling the chart from Terraform"
    }), "\n", _jsxs(_components.p, {
      children: ["If you already run Terraform, the chart is the resource to wrap — not something to reimplement. Point ", _jsx(_components.code, {
        children: "repository"
      }), " at the OCI registry and pin ", _jsx(_components.code, {
        children: "version"
      }), "; there is no need to vendor the repo."]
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
              children: "resource"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " \"helm_release\" \"sim\" "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "{"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "  name             "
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
              children: " \"sim\""
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "  namespace        "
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
              children: " \"sim\""
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "  create_namespace "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " true"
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
              children: "  # Always pin `version`. Without it Terraform resolves the newest published"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "  # chart at apply time, which is how an unplanned apply moves Sim to a new"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "  # release with new migrations."
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "  repository "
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
              children: " \"oci://ghcr.io/simstudioai/charts\""
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "  chart      "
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
              children: " \"sim\""
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "  version    "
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
              children: " \"1.11.8\""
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
              children: "  # Or the classic repository, if your tooling does not speak OCI:"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "  #   repository = \"https://charts.sim.ai\""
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
              children: "  # Your own values file. The examples under helm/sim/examples/ carry"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "  # placeholder secrets and are starting points, not deployable as-is."
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "  values "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ["
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "file"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "("
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "${"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "path"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "."
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "module"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "}"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "/values-aws.yaml\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ")]"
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
              children: "  # helm provider v3 syntax. On v2 each of these is a set_sensitive { } block."
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "  set_sensitive "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "="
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
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "    {"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " name "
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
              children: " \"app.env.BETTER_AUTH_SECRET\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ", value "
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
              children: " var.better_auth_secret "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "},"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "    {"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " name "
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
              children: " \"app.env.ENCRYPTION_KEY\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ", value "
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
              children: " var.encryption_key "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "},"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "    {"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " name "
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
              children: " \"app.env.API_ENCRYPTION_KEY\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ", value "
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
              children: " var.api_encryption_key "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "},"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "    {"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " name "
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
              children: " \"app.env.INTERNAL_API_SECRET\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ", value "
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
              children: " var.internal_api_secret "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "},"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "    {"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " name "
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
              children: " \"app.env.CRON_SECRET\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ", value "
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
              children: " var.cron_secret "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "},"
            })]
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "    # Only when the bundled Postgres is in use. With managed Postgres, set"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "    # externalDatabase.* and postgresql.enabled=false instead."
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "    {"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " name "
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
              children: " \"postgresql.auth.password\""
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ", value "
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
              children: " var.postgres_password "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "},"
            })]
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
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["The example values files leave every secret empty, and the chart refuses to install while a required secret is empty or still holds a placeholder such as ", _jsx(_components.code, {
          children: "your-..."
        }), " or ", _jsx(_components.code, {
          children: "CHANGE-ME-..."
        }), ". Examples from chart versions before ", _jsx(_components.code, {
          children: "1.11.20"
        }), " shipped literal placeholders that passed this check, so if you installed from one of them, rotate any secret you did not override."]
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Pin ", _jsx(_components.code, {
        children: "version"
      }), " above. Empty image tags use the selected chart's ", _jsx(_components.code, {
        children: "appVersion"
      }), ", so a pinned chart also selects that default app version. Explicit image tags or digests override it; pin them separately when you need that control, and keep app, realtime, and migrations aligned. Chart ", _jsx(_components.code, {
        children: "1.11.8"
      }), " was published with app version ", _jsx(_components.code, {
        children: "v0.9.17"
      }), "; local checkout metadata can differ. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/upgrades",
        children: "Upgrades"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/kubernetes",
          children: "Install with Kubernetes"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/security#pre-launch-checklist",
          children: "Pre-launch checklist"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/verify",
          children: "Verify your install"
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
