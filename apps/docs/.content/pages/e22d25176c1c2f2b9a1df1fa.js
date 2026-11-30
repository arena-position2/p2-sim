import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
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
      children: "The installed CLI resolves an endpoint, credential, workspace, and output format independently. A saved default can be overridden for one command."
    }), "\n", _jsxs(_components.p, {
      children: ["Commands Sim runs inside Chat receive their identity, endpoint, and workspace from Chat. Local ", _jsx(_components.code, {
        children: "login"
      }), ", ", _jsx(_components.code, {
        children: "logout"
      }), ", ", _jsx(_components.code, {
        children: "whoami"
      }), ", ", _jsx(_components.code, {
        children: "profiles"
      }), ", ", _jsx(_components.code, {
        children: "configure"
      }), ", ", _jsx(_components.code, {
        children: "update"
      }), ", and ", _jsx(_components.code, {
        children: "telemetry"
      }), " commands are unavailable there; local profiles and config files do not apply."]
    }), "\n", _jsx(_components.h2, {
      id: "profiles",
      children: "Profiles"
    }), "\n", _jsxs(_components.p, {
      children: ["A profile stores defaults and normally uses its same-named stored login. A workspace profile can share another profile's authentication through ", _jsx(_components.code, {
        children: "auth_profile"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Select a profile with ", _jsx(_components.code, {
        children: "-P"
      }), ", ", _jsx(_components.code, {
        children: "--profile"
      }), ", or ", _jsx(_components.code, {
        children: "SIM_PROFILE"
      }), ". A flag wins over the environment; omission selects ", _jsx(_components.code, {
        children: "default"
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
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " workflows"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " list"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --profile"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " dev"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SIM_PROFILE"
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
              children: "dev"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " workflows"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " list"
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
              children: " profiles"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --output"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " table"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["In table output, ", _jsx(_components.code, {
        children: "*"
      }), " marks the selected profile. JSON output includes an ", _jsx(_components.code, {
        children: "active"
      }), " boolean. An explicitly named profile must exist; ", _jsx(_components.code, {
        children: "login"
      }), " and ", _jsx(_components.code, {
        children: "configure --set-*"
      }), " can create one."]
    }), "\n", _jsx(_components.h2, {
      id: "setting-defaults",
      children: "Setting defaults"
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.code, {
        children: "configure"
      }), " to save settings for the selected profile:"]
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
              children: " configure"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --set-endpoint"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " http://localhost:3000"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --profile"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " dev"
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
              children: " configure"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --set-workspace"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " 5c81f3a6-0e27-4b94-8d15-a7f60c39b2e8"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --profile"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " dev"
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
              children: " configure"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --set-output"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " table"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Option"
          }), _jsx(_components.th, {
            children: "Saved setting"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "--set-endpoint <url>"
            })
          }), _jsx(_components.td, {
            children: "Sim deployment"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "--set-workspace <id>"
            })
          }), _jsx(_components.td, {
            children: "Default workspace for workspace-scoped commands"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "--set-output <format>"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "table"
            }), ", ", _jsx(_components.code, {
              children: "json"
            }), ", ", _jsx(_components.code, {
              children: "yaml"
            }), ", or ", _jsx(_components.code, {
              children: "text"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "--unset <key...>"
            })
          }), _jsxs(_components.td, {
            children: ["Remove ", _jsx(_components.code, {
              children: "endpoint"
            }), ", ", _jsx(_components.code, {
              children: "workspace"
            }), ", or ", _jsx(_components.code, {
              children: "output"
            }), " settings"]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Without setter flags, ", _jsx(_components.code, {
        children: "sim configure"
      }), " prints the profile's stored settings as text. Credentials are set through ", _jsx(_components.a, {
        href: "/cli/authentication",
        children: "login"
      }), ", or supplied with ", _jsx(_components.code, {
        children: "SIM_API_KEY"
      }), " for CI."]
    }), "\n", _jsxs(_components.p, {
      children: ["The global ", _jsx(_components.code, {
        children: "--endpoint"
      }), ", ", _jsx(_components.code, {
        children: "--workspace"
      }), ", and ", _jsx(_components.code, {
        children: "--output"
      }), " flags affect one invocation. ", _jsx(_components.code, {
        children: "configure"
      }), " rejects them; use the corresponding ", _jsx(_components.code, {
        children: "--set-*"
      }), " flag to persist a setting."]
    }), "\n", _jsx(_components.h2, {
      id: "where-settings-come-from",
      children: "Where settings come from"
    }), "\n", _jsx(_components.p, {
      children: "The first applicable source wins for each setting:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Rank"
          }), _jsx(_components.th, {
            children: "Source"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "1"
          }), _jsxs(_components.td, {
            children: ["Command-line flag: ", _jsx(_components.code, {
              children: "--endpoint"
            }), ", ", _jsx(_components.code, {
              children: "--workspace"
            }), ", ", _jsx(_components.code, {
              children: "--output"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "2"
          }), _jsxs(_components.td, {
            children: ["Environment: ", _jsx(_components.code, {
              children: "SIM_ENDPOINT"
            }), ", ", _jsx(_components.code, {
              children: "SIM_API_KEY"
            }), ", ", _jsx(_components.code, {
              children: "SIM_WORKSPACE"
            }), ", ", _jsx(_components.code, {
              children: "SIM_OUTPUT"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "3"
          }), _jsxs(_components.td, {
            children: ["Selected profile in ", _jsx(_components.code, {
              children: "~/.sim/config"
            }), "; its stored login in ", _jsx(_components.code, {
              children: "~/.sim/credentials"
            }), ", or the login named by ", _jsx(_components.code, {
              children: "auth_profile"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "4"
          }), _jsxs(_components.td, {
            children: ["Defaults: endpoint ", _jsx(_components.code, {
              children: "https://www.sim.ai"
            }), ", output ", _jsx(_components.code, {
              children: "json"
            }), "; no default credential or workspace"]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "SIM_API_KEY"
      }), " overrides a stored OAuth login or API key. There is no command-line API-key option. Use ", _jsx(_components.code, {
        children: "sim whoami"
      }), " to see each resolved value and its source; ", _jsx(_components.code, {
        children: "--no-verify"
      }), " skips API requests."]
    }), "\n", _jsx(_components.h2, {
      id: "the-files",
      children: "The files"
    }), "\n", _jsxs(_components.p, {
      children: ["Non-secret settings live in ", _jsx(_components.code, {
        children: "~/.sim/config"
      }), " and can be kept in a dotfiles repository:"]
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
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "["
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "default"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "]"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "endpoint"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " https://www.sim.ai"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "workspace"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " 2f6d0b1c-8a34-4d92-b7e5-31c8a0f45d67"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "output"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " table"
            })]
          }), "\n", _jsx(_components.span, {
            className: "line"
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "["
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "profile dev"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "]"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "endpoint"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " http://localhost:3000"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "workspace"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " 5c81f3a6-0e27-4b94-8d15-a7f60c39b2e8"
            })]
          }), "\n", _jsx(_components.span, {
            className: "line"
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "["
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "profile acme"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "]"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "auth_profile"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " default"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "workspace"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " 7e2d9c14-6b83-4a55-8f01-c4d3e9a76b28"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["API keys and OAuth tokens live in ", _jsx(_components.code, {
        children: "~/.sim/credentials"
      }), ", written with ", _jsx(_components.code, {
        children: "0600"
      }), " permissions. Never commit that file:"]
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
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "["
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "default"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "]"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "api_key"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " sim_…"
            })]
          }), "\n", _jsx(_components.span, {
            className: "line"
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "["
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "dev"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "]"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "api_key"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " sim_…"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Named config sections use ", _jsx(_components.code, {
        children: "[profile dev]"
      }), "; credentials use ", _jsx(_components.code, {
        children: "[dev]"
      }), ". The default section is ", _jsx(_components.code, {
        children: "[default]"
      }), " in both files. See ", _jsx(_components.a, {
        href: "/cli/authentication#where-the-login-is-stored",
        children: "Stored logins"
      }), " for OAuth fields and refresh behavior."]
    }), "\n", _jsx(_components.h3, {
      id: "shared-authentication",
      children: "Shared authentication"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "auth_profile"
      }), " names one direct authentication profile. It shares that profile's endpoint and stored OAuth login or API key; workspace and output stay local. References cannot be chained. A shared profile cannot set its own endpoint or stored login."]
    }), "\n", _jsx(_components.p, {
      children: "Create a shared profile from a stored login:"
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
              children: " profile"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " add"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " acme"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --workspace"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " 7e2d9c14-6b83-4a55-8f01-c4d3e9a76b28"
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
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --profile"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " acme"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " tables"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " list"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "profile add"
      }), " refuses environment-only credentials and endpoint overrides because those values would not persist in a new shell. Save the endpoint and sign in before creating the profile."]
    }), "\n", _jsx(_components.p, {
      children: "An OAuth login is bound to its issuing deployment. Log out before changing or removing that authentication profile's endpoint. Change a shared endpoint on the authentication profile, not its workspace profiles."
    }), "\n", _jsx(_components.h2, {
      id: "choosing-a-workspace",
      children: "Choosing a workspace"
    }), "\n", _jsx(_components.p, {
      children: "Workspace-scoped commands need a target. Set it for one command, in the profile, or in the environment:"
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
              children: " tables"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " list"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --workspace"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " 9b4c7e02-1d58-4f36-a0c9-6e2b85df413a"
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
              children: " configure"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --set-workspace"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " 2f6d0b1c-8a34-4d92-b7e5-31c8a0f45d67"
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
              children: " SIM_WORKSPACE"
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
              children: "2f6d0b1c-8a34-4d92-b7e5-31c8a0f45d67"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["To select an accessible workspace interactively, omit ", _jsx(_components.code, {
        children: "--workspace"
      }), " from ", _jsx(_components.code, {
        children: "sim profile add <name>"
      }), ". The picker accepts at most 1,000 workspaces; above that, supply an ID. Non-interactive scripts must always supply it."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "sim billing status"
      }), ", ", _jsx(_components.code, {
        children: "sim billing logs"
      }), ", and ", _jsx(_components.code, {
        children: "sim audit-logs list"
      }), " accept ", _jsx(_components.code, {
        children: "--all-workspaces"
      }), " to omit the workspace filter. Do not combine it with an explicit ", _jsx(_components.code, {
        children: "--workspace"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "environment-variables",
      children: "Environment variables"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Variable"
          }), _jsx(_components.th, {
            children: "Effect"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SIM_PROFILE"
            })
          }), _jsx(_components.td, {
            children: "Select a profile"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SIM_ENDPOINT"
            })
          }), _jsx(_components.td, {
            children: "Select a deployment"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SIM_API_KEY"
            })
          }), _jsx(_components.td, {
            children: "Authenticate with an existing key; overrides stored authentication"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SIM_WORKSPACE"
            })
          }), _jsx(_components.td, {
            children: "Select a workspace"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SIM_OUTPUT"
            })
          }), _jsx(_components.td, {
            children: "Select an output format"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SIM_CONFIG_DIR"
            })
          }), _jsx(_components.td, {
            children: "Relocate config, credentials, usage state, and update cache; file-specific overrides still win"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SIM_CONFIG_FILE"
            })
          }), _jsx(_components.td, {
            children: "Relocate only the config file"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SIM_CREDENTIALS_FILE"
            })
          }), _jsx(_components.td, {
            children: "Relocate only the credentials file"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SIM_TIMEOUT_SECONDS"
            })
          }), _jsxs(_components.td, {
            children: ["Per-request timeout, default ", _jsx(_components.code, {
              children: "3600"
            }), " seconds; ", _jsx(_components.code, {
              children: "0"
            }), " removes the CLI timeout"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SIM_DEBUG"
            })
          }), _jsx(_components.td, {
            children: "Write request method, URL, status, and duration to stderr"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SIM_NO_UPDATE_CHECK"
            })
          }), _jsx(_components.td, {
            children: "Disable automatic update checks and notices"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "SIM_TELEMETRY_DISABLED"
            })
          }), _jsx(_components.td, {
            children: "Disable anonymous usage reporting"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "DO_NOT_TRACK"
            })
          }), _jsx(_components.td, {
            children: "Cross-tool usage-reporting opt-out; takes precedence over the CLI setting"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["For CI, supply ", _jsx(_components.code, {
        children: "SIM_API_KEY"
      }), " and ", _jsx(_components.code, {
        children: "SIM_WORKSPACE"
      }), "; a saved login or config file is not required. ", _jsx(_components.code, {
        children: "SIM_CONFIG_DIR"
      }), " can point at a writable runner directory."]
    }), "\n", _jsxs(_components.p, {
      children: ["The request timeout does not change server execution limits. Run/operation waits have a separate ", _jsx(_components.code, {
        children: "--wait-timeout"
      }), "; see ", _jsx(_components.a, {
        href: "/cli/scripting#exit-codes",
        children: "Scripting"
      }), ". Debug URLs can include request selectors, so review them before sharing diagnostics. See ", _jsx(_components.a, {
        href: "/cli/usage-data",
        children: "Usage data"
      }), " for the separate anonymous event fields."]
    }), "\n", _jsx(_components.h2, {
      id: "updates",
      children: "Updates"
    }), "\n", _jsx(_components.p, {
      children: "Eligible interactive invocations check for a newer stable release using a daily cache. A notice goes to stderr and the command continues. Installation happens only when you run:"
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
          children: _jsxs(_components.span, {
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
              children: " update"
            })]
          })
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Manual updates also work in CI and when automatic checks are disabled. They require a global installation and verify that the selected package manager owns the running copy. Supported managers are Bun, npm, pnpm, and Yarn Classic. Select one explicitly for a custom installation:"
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
          children: _jsxs(_components.span, {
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
              children: " update"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --package-manager"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " bun"
            })]
          })
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "Update project-local dependencies and temporary package-runner copies through their package manager. A manual update preserves the stable, staging, or dev release channel. The updater refuses older registry/mirror releases and installs the resolved exact version. Concurrent updates are refused; installation errors stop the command. Installer output goes to stderr."
    }), "\n", _jsx(_components.h3, {
      id: "automatic-notices",
      children: "Automatic notices"
    }), "\n", _jsxs(_components.p, {
      children: ["Checks are skipped in CI, when stderr is redirected, for prerelease versions, from a repository checkout, and for temporary/project-local installations including ", _jsx(_components.code, {
        children: "npm exec"
      }), " and ", _jsx(_components.code, {
        children: "npx"
      }), ". Set ", _jsx(_components.code, {
        children: "SIM_NO_UPDATE_CHECK=1"
      }), " to disable them."]
    }), "\n", _jsxs(_components.p, {
      children: ["The cache lives at ", _jsx(_components.code, {
        children: "~/.sim/update-check.json"
      }), ", or under ", _jsx(_components.code, {
        children: "SIM_CONFIG_DIR"
      }), ". ", _jsx(_components.code, {
        children: "SIM_CONFIG_FILE"
      }), " and ", _jsx(_components.code, {
        children: "SIM_CREDENTIALS_FILE"
      }), " do not move it. A failed cache write or concurrent invocations can cause additional checks."]
    }), "\n", _jsx(_components.p, {
      children: "Registry checks have a one-second deadline and fail quietly. Package-manager installation has a five-minute deadline and reports failures."
    }), "\n", _jsx(_components.h3, {
      id: "registry-and-proxy-behavior",
      children: "Registry and proxy behavior"
    }), "\n", _jsxs(_components.p, {
      children: ["Automatic checks use ", _jsx(_components.code, {
        children: "registry.npmjs.org"
      }), " unless ", _jsx(_components.code, {
        children: "npm_config_registry"
      }), " supplies another HTTP(S) registry. They send no Sim API key, workspace, or command. Configured query-string credentials are preserved; username/password URL userinfo is rejected. Empty registry values use the default, malformed non-empty values disable checking, and redirects are not followed."]
    }), "\n", _jsxs(_components.p, {
      children: ["Node's ", _jsx(_components.code, {
        children: "fetch"
      }), " reads ", _jsx(_components.code, {
        children: "HTTP(S)_PROXY"
      }), " when opted in with ", _jsx(_components.code, {
        children: "NODE_USE_ENV_PROXY=1"
      }), " on Node 22.21+ or 24.0+. The ", _jsx(_components.code, {
        children: "--use-env-proxy"
      }), " flag requires Node 22.21+ or 24.5+. See ", _jsx(_components.a, {
        href: "https://nodejs.org/api/cli.html#node_use_env_proxy1",
        children: "Node's proxy options"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "repairing-a-bad-setting",
      children: "Repairing a bad setting"
    }), "\n", _jsx(_components.p, {
      children: "An invalid output format stops profile resolution. Temporarily override it through the environment, then save a valid default:"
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
              children: "SIM_OUTPUT"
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
              children: "json"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " configure"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --set-output"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " json"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SIM_OUTPUT"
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
              children: "json"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " configure"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --profile"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " dev"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --set-output"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " json"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["If the invalid value comes from ", _jsx(_components.code, {
        children: "SIM_OUTPUT"
      }), ", correct or unset that variable too. A higher-priority environment value still overrides the repaired profile."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/cli/authentication",
          children: "Authentication"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/cli/output",
          children: "Output formats"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/cli/profiles",
          children: "Profiles commands"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/cli/troubleshooting",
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
