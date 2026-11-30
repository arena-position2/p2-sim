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
      children: ["Install the official Sim desktop app and connect it to your deployment. You do not need a custom build to change servers. The app is currently macOS-only; use the web app on other platforms. See ", _jsx(_components.a, {
        href: "/desktop",
        children: "Sim Desktop"
      }), " for general installation and use."]
    }), "\n", _jsx(_components.h2, {
      id: "requirements-for-the-server-url",
      children: "Server prerequisites"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "Use the origin your server serves, including scheme, hostname, and port. Paths are ignored."
      }), "\n", _jsxs(_components.li, {
        children: ["HTTPS is required except for ", _jsx(_components.code, {
          children: "localhost"
        }), ", ", _jsx(_components.code, {
          children: "127.0.0.1"
        }), ", and ", _jsx(_components.code, {
          children: "::1"
        }), ", which allow HTTP for local testing."]
      }), "\n", _jsx(_components.li, {
        children: "Do not include credentials in the URL."
      }), "\n", _jsx(_components.li, {
        children: "Use a certificate trusted by macOS."
      }), "\n", _jsxs(_components.li, {
        children: ["Allow your Sim server to reach ", _jsx(_components.code, {
          children: "api.github.com"
        }), " and ", _jsx(_components.code, {
          children: "github.com"
        }), " for official installer and update lookup."]
      }), "\n"]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Use the final served origin, not a redirecting alias. If ", _jsx(_components.code, {
          children: "sim.example.com"
        }), " redirects to ", _jsx(_components.code, {
          children: "www.sim.example.com"
        }), ", enter the ", _jsx(_components.code, {
          children: "www"
        }), " origin. The shell checks origins exactly; an alias can strand sign-in. Certificate errors are rejected without a “continue anyway” option. Install a private CA in the system trust store or use a publicly trusted certificate."]
      })
    }), "\n", _jsx(_components.h2, {
      id: "install-and-connect",
      children: "Install and connect"
    }), "\n", _jsxs(Steps, {
      children: [_jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "resolve-the-installer",
          children: "Resolve the installer"
        }), _jsx(_components.p, {
          children: "From your installation directory:"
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
                  children: "bunx"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " sim-setup"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " desktop"
                })]
              })
            })
          })
        }), _jsxs(_components.p, {
          children: ["The command reads Compose/Helm configuration, resolves the installer, and prints the download link and server URL. It offers to open the installer in your browser. Use ", _jsx(_components.code, {
            children: "--no-open"
          }), " to skip that prompt, or supply the public origin directly:"]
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
                  children: "bunx"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " sim-setup"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " desktop"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " --url"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " https://sim.example.com"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " --no-open"
                })]
              })
            })
          })
        }), _jsxs(_components.p, {
          children: [_jsx(_components.code, {
            children: "--url"
          }), " skips discovery. Without the CLI, open ", _jsx(_components.code, {
            children: "https://<your-sim-origin>/api/desktop/update/download"
          }), " in a browser."]
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "install-the-app",
          children: "Install the app"
        }), _jsxs(_components.p, {
          children: ["Open the ", _jsx(_components.code, {
            children: ".dmg"
          }), " and drag Sim to ", _jsx(_components.strong, {
            children: "Applications"
          }), ". Official installers are signed and notarized by Sim."]
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "connect-to-your-server",
          children: "Connect to your server"
        }), _jsxs(_components.p, {
          children: ["Launch Sim, choose ", _jsx(_components.strong, {
            children: "Sim → Server…"
          }), ", enter your deployment origin, and select ", _jsx(_components.strong, {
            children: "Connect"
          }), ". The app relaunches against that server and saves the setting across updates."]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "what-changes-when-you-switch-servers",
      children: "What changes when you switch servers"
    }), "\n", _jsx(_components.p, {
      children: "Each server has its own cookie and storage partition. Switching clears deployment-scoped state before the new server loads:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "State"
          }), _jsx(_components.th, {
            children: "Result"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Sign-in session"
          }), _jsx(_components.td, {
            children: "Sign in to the new deployment."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Saved route"
          }), _jsx(_components.td, {
            children: "Open the workspace picker rather than the old deployment's workspace."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Folder access"
          }), _jsx(_components.td, {
            children: "Grant directories again when needed."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Built-in browser sessions"
          }), _jsx(_components.td, {
            children: "Sign in to sites again."
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Window size, zoom, theme, notification preferences, tray, and launch-at-login settings remain. If deployment-scoped state cannot be cleared, the switch is refused; retry to complete it."
    }), "\n", _jsx(_components.h2, {
      id: "recovering-from-a-wrong-server-url",
      children: "Recover a wrong server URL"
    }), "\n", _jsxs(_components.p, {
      children: ["The ", _jsx(_components.strong, {
        children: "Can't connect"
      }), " page reports a DNS, timeout, or TLS failure. Select ", _jsx(_components.strong, {
        children: "Change server"
      }), " to open the picker with the current value prefilled. No filesystem change is needed to correct a typo."]
    }), "\n", _jsxs(_components.p, {
      children: ["A private or self-signed certificate must be trusted by macOS; otherwise the app shows ", _jsx(_components.strong, {
        children: "Connection isn't secure"
      }), ". A correct URL does not bypass certificate validation."]
    }), "\n", _jsx(_components.h2, {
      id: "your-deployment-already-serves-the-installer",
      children: "Installer and update endpoints"
    }), "\n", _jsx(_components.p, {
      children: "Your deployment exposes two public endpoints:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Endpoint"
          }), _jsx(_components.th, {
            children: "Response"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/desktop/update/download"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "302"
            }), " to the newest official installer for the deployment channel."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "/api/desktop/update/latest-mac.yml"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "200"
            }), " with a ", _jsx(_components.code, {
              children: "text/yaml"
            }), " update manifest."]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Both resolve official GitHub release assets and cache lookups for five minutes. They return ", _jsx(_components.code, {
        children: "404"
      }), " when the channel has no release and ", _jsx(_components.code, {
        children: "502"
      }), " when GitHub lookup fails or candidates lack valid desktop artifacts."]
    }), "\n", _jsxs(_components.p, {
      children: ["The server serves release selection and the manifest; clients download installers from GitHub. These endpoints cannot distribute your custom artifacts. Set ", _jsx(_components.code, {
        children: "GITHUB_TOKEN"
      }), " on the Sim server if its shared egress IP reaches GitHub's unauthenticated 60-requests/hour limit; authenticated user-token requests typically allow 5,000/hour. See ", _jsx(_components.a, {
        href: "https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api",
        children: "GitHub rate limits"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "which-channel-your-deployment-serves",
      children: "Deployment channel"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "APPCONFIG_ENVIRONMENT"
      }), " selects the channel:"]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Value"
          }), _jsx(_components.th, {
            children: "Channel"
          }), _jsx(_components.th, {
            children: "Repository"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "dev"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "dev"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "simstudioai/sim-desktop-releases"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "staging"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "staging"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "simstudioai/sim-desktop-releases"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Anything else, including unset"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "latest"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "simstudioai/sim"
            })
          })]
        })]
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["A self-hosted deployment with ", _jsx(_components.code, {
          children: "APPCONFIG_ENVIRONMENT=dev"
        }), " or ", _jsx(_components.code, {
          children: "staging"
        }), " serves prerelease installers. Leave it unset when you intend to offer the stable desktop app."]
      })
    }), "\n", _jsx(_components.h3, {
      id: "what-an-installed-app-does-when-the-feed-fails",
      children: "Unavailable update feed"
    }), "\n", _jsxs(_components.p, {
      children: ["A feed ", _jsx(_components.code, {
        children: "404"
      }), " with the no-release header means no update is available. For ", _jsx(_components.code, {
        children: "502"
      }), ", timeout, or connection failure:"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "A stable build eligible for self-update falls back to Sim's packaged GitHub feed."
      }), "\n", _jsxs(_components.li, {
        children: ["A ", _jsx(_components.code, {
          children: "dev"
        }), " or ", _jsx(_components.code, {
          children: "staging"
        }), " build skips the check because the stable fallback cannot update its bundle identity."]
      }), "\n", _jsx(_components.li, {
        children: "Other builds receive no update offer until the deployment feed answers again."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Self-update requires a Developer ID build installed in ", _jsx(_components.strong, {
        children: "Applications"
      }), ". Other packaged builds can offer manual downloads when the feed works. Release selection therefore follows your deployment only while its feed answers; an eligible stable app can use the fallback during an outage."]
    }), "\n", _jsx(_components.h2, {
      id: "cli-discovery-and-probe-failures",
      children: "CLI discovery and probe failures"
    }), "\n", _jsxs(_components.p, {
      children: ["The installer probe is required: failure exits ", _jsx(_components.code, {
        children: "1"
      }), ". Update-feed failure is a warning and still exits ", _jsx(_components.code, {
        children: "0"
      }), " if the installer resolved, so read both results before relying on updates."]
    }), "\n", _jsxs(_components.p, {
      children: ["If detected configurations name different ", _jsx(_components.code, {
        children: "NEXT_PUBLIC_APP_URL"
      }), " origins, the command lists them and requires ", _jsx(_components.code, {
        children: "--url"
      }), "; there is no interactive selection. If none names an origin, it defaults to ", _jsx(_components.code, {
        children: "http://localhost:3000"
      }), ". ", _jsx(_components.code, {
        children: "--url"
      }), " also avoids the Docker/Helm discovery calls."]
    }), "\n", _jsx(_components.h2, {
      id: "building-your-own-shell",
      children: "Build a custom shell"
    }), "\n", _jsx(_components.p, {
      children: "Use a custom build for a different bundle identity or signing identity, such as distribution through MDM with your organization's Developer ID. Start from a source checkout with dependencies installed. Packaging requires macOS with Xcode 26 or later for the Icon Composer asset."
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
              children: "cd"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " apps/desktop"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "SIM_DESKTOP_DEFAULT_ORIGIN"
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
              children: "https://sim.example.com"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " bun"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " run"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " package:mac"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["The default origin applies to fresh installs; the server picker remains available. The macOS target builds a universal binary. Output files are ", _jsx(_components.code, {
        children: "apps/desktop/release/Sim-<version>-universal.dmg"
      }), " and ", _jsx(_components.code, {
        children: ".zip"
      }), ". Pass ", _jsx(_components.code, {
        children: "-c.appId=com.example.sim"
      }), " to choose a bundle identifier."]
    }), "\n", _jsxs(_components.p, {
      children: ["The baked default determines the app's channel identity, userData directory, and single-instance lock. Loopback, ", _jsx(_components.code, {
        children: "dev.sim.ai"
      }), ", and ", _jsx(_components.code, {
        children: "staging.sim.ai"
      }), " defaults produce separate Local, Dev, and Staging app identities; other origins use the production Sim identity. A Local build can still be pointed at another HTTPS server, but changing servers does not turn it into a production build or change its update eligibility."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "package:share"
      }), " instead writes ", _jsx(_components.code, {
        children: "apps/desktop/release/<channel-slug>/<channel-slug>-<version>-<arch>.<ext>"
      }), " and disables trusted timestamps. Use ", _jsx(_components.code, {
        children: "package:mac"
      }), " for notarized distribution."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsxs(_components.p, {
        children: ["Your custom build needs your own signing and notarization. Set ", _jsx(_components.code, {
          children: "CSC_LINK"
        }), " and ", _jsx(_components.code, {
          children: "CSC_KEY_PASSWORD"
        }), " for Developer ID signing. Set ", _jsx(_components.code, {
          children: "APPLE_API_KEY"
        }), " to the absolute path of the App Store Connect ", _jsx(_components.code, {
          children: ".p8"
        }), " file, plus ", _jsx(_components.code, {
          children: "APPLE_API_KEY_ID"
        }), ", ", _jsx(_components.code, {
          children: "APPLE_API_ISSUER"
        }), ", and ", _jsx(_components.code, {
          children: "APPLE_TEAM_ID"
        }), ". A leading ", _jsx(_components.code, {
          children: "~"
        }), " is not expanded. ", _jsx(_components.code, {
          children: "package:share"
        }), " passes ", _jsx(_components.code, {
          children: "-c.mac.timestamp=none"
        }), "; Apple notarization requires a secure timestamp, so that output cannot be notarized even with credentials configured."]
      })
    }), "\n", _jsx(_components.h3, {
      id: "overriding-the-server-at-runtime",
      children: "Runtime override"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "SIM_DESKTOP_ORIGIN"
      }), " overrides the saved server for one launch. It uses the same validation as the picker; an invalid value is logged and ignored. The override does not replace the saved server setting."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/verify",
          children: "Verify your install"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/networking",
          children: "Networking"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/desktop",
          children: "Sim Desktop"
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
