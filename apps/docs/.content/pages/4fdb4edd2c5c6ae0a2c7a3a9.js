import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {BlockPreview} from '@/components/workflow-preview';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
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
    children: [_jsxs(_components.p, {
      children: ["The ", _jsx(_components.strong, {
        children: "Schedule trigger"
      }), " starts runs on a configured timer. It is an entry point with no incoming connections or caller input."]
    }), "\n", _jsx(BlockPreview, {
      type: "schedule"
    }), "\n", _jsx(_components.h2, {
      id: "schedule",
      children: "Schedule"
    }), "\n", _jsxs(_components.p, {
      children: ["Choose ", _jsx(_components.strong, {
        children: "Run frequency"
      }), ", then fill in its fields:"]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Frequency"
          }), _jsx(_components.th, {
            children: "Configuration"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Every X Minutes"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Interval (minutes)"
            }), "; use a valid minute step such as ", _jsx(_components.code, {
              children: "1"
            }), ", ", _jsx(_components.code, {
              children: "5"
            }), ", ", _jsx(_components.code, {
              children: "15"
            }), ", or ", _jsx(_components.code, {
              children: "30"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Hourly"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Minute"
            }), ", from ", _jsx(_components.code, {
              children: "0"
            }), " to ", _jsx(_components.code, {
              children: "59"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Daily"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Time"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Weekly"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Day of week"
            }), " and ", _jsx(_components.strong, {
              children: "Time"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Monthly"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Day of month"
            }), " and ", _jsx(_components.strong, {
              children: "Time"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Custom (Cron)"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Cron expression"
            })
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Minute frequency uses a cron minute-field step, not a continuously elapsed timer. The minute step must fit within an hour; do not use values above ", _jsx(_components.code, {
        children: "60"
      }), ". Prefer Hourly, Daily, or a custom expression for longer cadences."]
    }), "\n", _jsxs(_components.p, {
      children: ["For Daily, Weekly, Monthly, and Cron, confirm ", _jsx(_components.strong, {
        children: "Timezone"
      }), ". New blocks preselect the browser's timezone; if no timezone is stored, execution falls back to UTC. Minute/hourly modes do not show a timezone selector."]
    }), "\n", _jsx(_components.p, {
      children: "Common five-field cron expressions:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Expression"
          }), _jsx(_components.th, {
            children: "Schedule in the configured timezone"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "0 9 * * 1-5"
            })
          }), _jsx(_components.td, {
            children: "Weekdays at 9 AM"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "*/15 * * * *"
            })
          }), _jsx(_components.td, {
            children: "Every quarter-hour"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "0 0 1 * *"
            })
          }), _jsx(_components.td, {
            children: "First day of each month at midnight"
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "activation",
      children: "Activation"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsx(_components.li, {
        children: "Configure the Schedule trigger and connect its downstream blocks."
      }), "\n", _jsx(_components.li, {
        children: "Deploy the workflow."
      }), "\n", _jsxs(_components.li, {
        children: ["Check its next run information and confirm executions in ", _jsx(_components.a, {
          href: "/logs-debugging",
          children: "Logs"
        }), "."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Each Schedule block receives a separate schedule record with its own expression and failure counter. A workflow can have several Schedule triggers."
    }), "\n", _jsx(_components.p, {
      children: "Deployment starts the configured schedules. Updating deployment uses the new schedule configuration; undeploying removes the schedule registrations. A queued job checks the registration before starting, while an already-executing run is separate from new starts."
    }), "\n", _jsxs(_components.p, {
      children: ["Self-hosted deployments need an external scheduler calling the authenticated schedule endpoint. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/background-jobs",
        children: "background jobs"
      }), " for setup and verification."]
    }), "\n", _jsx(_components.h2, {
      id: "automatic-disabling",
      children: "Automatic disabling"
    }), "\n", _jsx(_components.p, {
      children: "A schedule disables after 100 consecutive failures. A successful run resets the counter. The block shows a disabled badge; fix the cause, then use the badge to reactivate it."
    }), "\n", _jsxs(_components.p, {
      children: ["When execution admission is rate-limited with HTTP ", _jsx(_components.code, {
        children: "429"
      }), ", the schedule defers the attempt for five minutes without counting it as a workflow failure. Other failure classes, including repeated usage-limit refusals, can contribute to automatic disabling. Scheduled runs remain subject to the deployment's execution policy."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/how-it-runs",
          children: "How workflows run"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/deployment",
          children: "Deployment"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/background-jobs",
          children: "Self-hosted background jobs"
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
