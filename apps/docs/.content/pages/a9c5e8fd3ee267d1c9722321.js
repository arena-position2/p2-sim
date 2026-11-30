import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    li: "li",
    p: "p",
    pre: "pre",
    span: "span",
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
      children: "The installed CLI sends anonymous usage events by default when its build includes a reporting destination. The events record which commands execute, their outcomes, and duration. Disable reporting for this installation with:"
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
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " telemetry"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " disable"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " telemetry"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " status"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Telemetry commands always print text, regardless of ", _jsx(_components.code, {
        children: "--output"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "turning-it-off",
      children: "Turning it off"
    }), "\n", _jsxs(_components.p, {
      children: ["Reporting follows this precedence. ", _jsx(_components.code, {
        children: "sim telemetry status"
      }), " names the first reason that disables it:"]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Priority"
          }), _jsx(_components.th, {
            children: "Control"
          }), _jsx(_components.th, {
            children: "Scope"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "1"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "DO_NOT_TRACK=1"
            })
          }), _jsx(_components.td, {
            children: "Cross-tool environment opt-out"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "2"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SIM_TELEMETRY_DISABLED=1"
            })
          }), _jsx(_components.td, {
            children: "CLI environment opt-out"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "3"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "sim telemetry disable"
            })
          }), _jsx(_components.td, {
            children: "Saved preference in this installation's usage state"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "4"
          }), _jsx(_components.td, {
            children: "No destination configured in the build"
          }), _jsx(_components.td, {
            children: "No event can be sent"
          })]
        })]
      })]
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
              children: "export"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " DO_NOT_TRACK"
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
              children: "1"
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
              children: " SIM_TELEMETRY_DISABLED"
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
              children: "1"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " telemetry"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " disable"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Use whichever control matches your environment. ", _jsx(_components.code, {
        children: "sim telemetry enable"
      }), " changes the saved preference but cannot override an environment opt-out or add a missing build destination."]
    }), "\n", _jsx(_components.p, {
      children: "Disabling reporting also withholds the coding-agent name from Sim API requests. Requests still identify the CLI and its version/runtime through client headers; that request attribution is separate from the anonymous usage event."
    }), "\n", _jsx(_components.h2, {
      id: "what-is-sent",
      children: "What is sent"
    }), "\n", _jsx(_components.p, {
      children: "When enabled, reporting sends one event after an executed command finishes. Telemetry commands, help/version output, parse failures before execution, and the run that displays the first notice are excluded."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Field"
          }), _jsx(_components.th, {
            children: "Example"
          }), _jsx(_components.th, {
            children: "Contents"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Command"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "workflows list"
            })
          }), _jsx(_components.td, {
            children: "Registered command name, without argument values"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Flags"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "--output"
            }), ", ", _jsx(_components.code, {
              children: "--workspace"
            })]
          }), _jsx(_components.td, {
            children: "Names of supplied flags, without values"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Argument count"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "1"
            })
          }), _jsx(_components.td, {
            children: "Count of positional arguments"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Outcome"
          }), _jsxs(_components.td, {
            children: ["exit ", _jsx(_components.code, {
              children: "0"
            }), ", ", _jsx(_components.code, {
              children: "SimApiError"
            }), ", HTTP ", _jsx(_components.code, {
              children: "404"
            }), ", ", _jsx(_components.code, {
              children: "NOT_FOUND"
            })]
          }), _jsx(_components.td, {
            children: "Exit code, error class, HTTP status, and API error code when available; no message"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Duration"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "1432"
            }), " ms"]
          }), _jsx(_components.td, {
            children: "Time from process start to completion"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "CLI, Node, OS, CPU"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "2.1.2"
            }), ", ", _jsx(_components.code, {
              children: "22.14.0"
            }), ", ", _jsx(_components.code, {
              children: "darwin"
            }), ", ", _jsx(_components.code, {
              children: "arm64"
            })]
          }), _jsx(_components.td, {
            children: "Runtime/version information"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Terminal and CI"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "is_tty"
            }), ", ", _jsx(_components.code, {
              children: "is_ci"
            })]
          }), _jsx(_components.td, {
            children: "Whether stdout is a terminal and whether a CI environment was detected"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Coding agent"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "claude-code"
            }), " or ", _jsx(_components.code, {
              children: "none"
            })]
          }), _jsx(_components.td, {
            children: "Detected coding agent driving the shell"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Deployment kind"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "hosted"
            }), " or ", _jsx(_components.code, {
              children: "self_hosted"
            })]
          }), _jsx(_components.td, {
            children: "Deployment classification, without its address"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Device/session IDs"
          }), _jsx(_components.td, {
            children: "Random UUIDs"
          }), _jsx(_components.td, {
            children: "Installation identifier and a time-based command session"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "These are illustrative values, not a required CLI or Node version."
    }), "\n", _jsx(_components.h2, {
      id: "what-is-never-sent",
      children: "What is never sent"
    }), "\n", _jsx(_components.p, {
      children: "The usage payload excludes argument values, flag values, file paths, workflow/workspace IDs, error messages, environment-variable values, credentials, and the deployment address. It includes no Sim account identity and requests no analytics person profile."
    }), "\n", _jsx(_components.p, {
      children: "A separate short-lived process sends the event. It is not given your Sim API key, and the CLI does not wait for delivery before returning your prompt."
    }), "\n", _jsx(_components.h2, {
      id: "identity",
      children: "Identity"
    }), "\n", _jsxs(_components.p, {
      children: ["Usage state is stored in ", _jsx(_components.code, {
        children: "~/.sim/telemetry.json"
      }), ", or under ", _jsx(_components.code, {
        children: "SIM_CONFIG_DIR"
      }), ". The random device ID is not derived from hardware, account, or network information. Reported commands less than 30 minutes apart share a session ID and sequence number."]
    }), "\n", _jsxs(_components.p, {
      children: ["Deleting ", _jsx(_components.code, {
        children: "telemetry.json"
      }), " resets the device ID, notice state, and saved enabled/disabled preference. Reporting can return to its default. Environment opt-outs still apply."]
    }), "\n", _jsx(_components.h2, {
      id: "location",
      children: "Location"
    }), "\n", _jsx(_components.p, {
      children: "The event contains no location field. The receiving analytics service sees the request's IP address and can derive an approximate country/city from it. This network-derived information is separate from the client payload's device and session IDs."
    }), "\n", _jsx(_components.h2, {
      id: "the-first-run-notice",
      children: "The first-run notice"
    }), "\n", _jsx(_components.p, {
      children: "The first eligible interactive run prints a notice on stderr and does not report that run. The notice is shown once per saved device state. It is not shown in CI or when stderr is redirected; those conditions alone do not disable reporting."
    }), "\n", _jsx(_components.h2, {
      id: "self-hosted-deployments",
      children: "Self-hosted deployments"
    }), "\n", _jsx(_components.p, {
      children: "Reporting follows the CLI build, not the Sim deployment it calls. A configured build can report while targeting a self-hosted endpoint."
    }), "\n", _jsxs(_components.p, {
      children: ["Building from the repository without ", _jsx(_components.code, {
        children: "SIM_CLI_TELEMETRY_KEY"
      }), " supplies no reporting destination. Set that build-time variable to your own PostHog project token to configure a destination; ", _jsx(_components.code, {
        children: "SIM_CLI_TELEMETRY_HOST"
      }), " can select its host. Run ", _jsx(_components.code, {
        children: "sim telemetry status"
      }), " to inspect the effective state of your installed build."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/cli/telemetry",
          children: "Telemetry commands"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/cli/configuration",
          children: "Configuration"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/cli/output",
          children: "Output formats"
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
