import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import __docsImage0 from "@/public/static/getting-started/first-run.webp";
import __docsImage1 from "@/public/static/docs-captures/browser-settings.webp";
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
      children: "Sim Desktop opens your Sim workspace in a macOS app. It adds a built-in browser, terminal sessions, local file tools, and native notifications. Available builds and deployments can also provide native Mac app control. Your account, workspaces, and workflows are shared with the web app."
    }), "\n", _jsx(Image, {
      variant: "overview",
      background: "san-francisco",
      src: __docsImage0,
      alt: "Sim Desktop with Chat showing a workflow result beside the open workflow",
      width: 2400,
      height: 1200
    }), "\n", _jsx(_components.h2, {
      id: "download-and-requirements",
      children: "Download and requirements"
    }), "\n", _jsx(_components.p, {
      children: _jsx(_components.strong, {
        children: _jsx(_components.a, {
          href: "https://www.sim.ai/api/desktop/update/download",
          children: "Download Sim Desktop for macOS"
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["The official build is signed and notarized. One universal installer supports Apple Silicon and Intel Macs running ", _jsx(_components.strong, {
        children: "macOS 12 Monterey or later"
      }), ". Use the web app on other platforms."]
    }), "\n", _jsxs(_components.p, {
      children: ["The download link redirects to the latest available desktop installer for that deployment. Results can be cached for five minutes. To install a specific version, download ", _jsx(_components.code, {
        children: "Sim-<version>-universal.dmg"
      }), " from ", _jsx(_components.a, {
        href: "https://github.com/simstudioai/sim/releases",
        children: "GitHub releases"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "You need outbound access to your Sim deployment and GitHub's release downloads. For a self-hosted deployment:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Use your own download endpoint, such as ", _jsx(_components.code, {
          children: "https://sim.example.com/api/desktop/update/download"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Allow the Sim server to reach both ", _jsx(_components.code, {
          children: "api.github.com"
        }), " and ", _jsx(_components.code, {
          children: "github.com"
        }), " for release lookup and manifests. Blocking either can make the download endpoint return ", _jsx(_components.code, {
          children: "502"
        }), "."]
      }), "\n", _jsx(_components.li, {
        children: "Use a certificate trusted by macOS. The app rejects certificate errors without an override; install a private CA in the system trust store if required."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["See ", _jsx(_components.a, {
        href: "/platform/self-hosting/desktop",
        children: "Desktop app on your deployment"
      }), " for server URLs, update channels, and network troubleshooting."]
    }), "\n", _jsx(_components.h2, {
      id: "install-and-sign-in",
      children: "Install and sign in"
    }), "\n", _jsxs(Steps, {
      children: [_jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "install-in-applications",
          children: "Install in Applications"
        }), _jsxs(_components.p, {
          children: ["Open the disk image and drag Sim to ", _jsx(_components.strong, {
            children: "Applications"
          }), ". Launch it from there."]
        }), _jsx(Callout, {
          type: "warn",
          children: _jsx(_components.p, {
            children: "Automatic self-update requires a Developer ID build installed in Applications. Builds elsewhere use the manual installer update path."
          })
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "choose-your-server",
          children: "Choose your server"
        }), _jsxs(_components.p, {
          children: ["Fresh official installs open sim.ai. If you self-host, choose ", _jsx(_components.strong, {
            children: "Sim → Server…"
          }), " in the menu bar and enter your deployment's origin before signing in."]
        })]
      }), _jsxs(Step, {
        children: [_jsx(_components.h3, {
          id: "sign-in",
          children: "Sign in"
        }), _jsx(_components.p, {
          children: "Sign in with your existing Sim account. Google, Microsoft, and SSO sign-ins finish in your default browser, which hands the session back to the app."
        }), _jsx(_components.p, {
          children: "The app has its own session. Signing out of the app does not sign you out of Sim in your browser, or the reverse."
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "browser-terminal-and-local-files",
      children: "Browser, terminal, and local files"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Capability"
          }), _jsx(_components.th, {
            children: "Behavior"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Browser"
            })
          }), _jsx(_components.td, {
            children: "Open websites in tabs with their own sessions and saved passwords. Chat can use the sites you sign into here."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Terminal"
            })
          }), _jsx(_components.td, {
            children: "Open local shell sessions beside Chat. Chat can run commands in those sessions; tmux and shell integration are supported."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Local file tools"
            })
          }), _jsx(_components.td, {
            children: "Read and search folders you approve, import files, and use authorized files in browser uploads."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Notifications"
            })
          }), _jsx(_components.td, {
            children: "Receive a notification when Chat finishes responding. Clicking it opens that chat. Errors and turns with queued follow-up messages do not produce completion notifications."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Control Center"
            })
          }), _jsx(_components.td, {
            children: "Open recent chats from Sim's menu-bar icon."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Launch at login"
            })
          }), _jsx(_components.td, {
            children: "Optionally open Sim when you sign in to your Mac. The app restores its previous location when launched."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Browser and Terminal are enabled by default. Turn them off with ", _jsx(_components.strong, {
        children: "Let Chat browse the web"
      }), " or ", _jsx(_components.strong, {
        children: "Let Chat run commands"
      }), " in their Settings sections."]
    }), "\n", _jsx(_components.h3, {
      id: "local-file-access",
      children: "Local file access"
    }), "\n", _jsxs(_components.p, {
      children: ["By default, local file tools ask for folder access when they need an unapproved path. A selected-folder grant is scoped to that folder, read-only through the filesystem tool interface, and revocable. Use ", _jsx(_components.strong, {
        children: "File → Folder Access…"
      }), " to manage selected folders."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Settings → Account → Desktop → Full file access"
      }), " is off by default. Enabling it lets local file tools access files without individual folder approvals."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "Granting a folder does not automatically upload its contents. Later reads send returned content to your Sim deployment and model. Chat can also import authorized local files or stage a granted file for upload to a website through the browser."
      })
    }), "\n", _jsx(_components.h3, {
      id: "native-mac-app-control",
      children: "Native Mac-app control"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Computer Use"
      }), " appears under ", _jsx(_components.strong, {
        children: "Settings → Account → Desktop"
      }), " when the installed app provides it. It requires ", _jsx(_components.strong, {
        children: "macOS 14 or later"
      }), " and is off by default on each Mac. Organization admins can withhold it with the ", _jsx(_components.strong, {
        children: "Computer Use"
      }), " permission-group restriction. Browser, Terminal, and local file permissions are separate controls."]
    }), "\n", _jsx(_components.p, {
      children: "To enable it when available:"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Turn ", _jsx(_components.strong, {
          children: "Use apps on this Mac"
        }), " to ", _jsx(_components.strong, {
          children: "On"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Select ", _jsx(_components.strong, {
          children: "Allow"
        }), " next to ", _jsx(_components.strong, {
          children: "Accessibility"
        }), " (app interaction) and ", _jsx(_components.strong, {
          children: "Screen Recording"
        }), " (screenshots), grant them in System Settings, then return to Sim."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Sim can then use any app except terminals and scripting apps (Script Editor, Automator, Shortcuts), password managers, and macOS System Settings (and Sim itself); shell work goes through ", _jsx(_components.strong, {
        children: "Terminal"
      }), " access instead. To approve each app the first time Sim uses it, turn on ", _jsx(_components.strong, {
        children: "Ask before using a new app"
      }), "; Sim then offers ", _jsx(_components.strong, {
        children: "Allow for This Task"
      }), ", ", _jsx(_components.strong, {
        children: "Always Allow"
      }), ", or ", _jsx(_components.strong, {
        children: "Cancel"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "Sim can read app windows and interact through clicks, text, keyboard shortcuts, scrolling, and supported accessibility controls. Screenshots and returned app content can be sent to your Sim deployment and model. Some actions require bringing the app to the foreground; app compatibility and macOS permissions can still limit what succeeds."
    }), "\n", _jsxs(_components.p, {
      children: ["Stop the chat response, or press ", _jsx(_components.strong, {
        children: "Cmd + Shift + Escape"
      }), " when that shortcut is available, to cancel active and queued computer actions. ", _jsx(_components.strong, {
        children: "Settings → Desktop → Computer Use"
      }), " shows the action in progress. Stopping cannot undo input already delivered to an app. Verify the app's current state before repeating an interrupted action."]
    }), "\n", _jsxs(_components.p, {
      children: ["With ", _jsx(_components.strong, {
        children: "Ask before using a new app"
      }), " on, use ", _jsx(_components.strong, {
        children: "Revoke"
      }), " under ", _jsx(_components.strong, {
        children: "Approved apps"
      }), " to remove a saved approval. Signing out or changing deployments clears the device opt-in and app approvals. Computer Use never operates Sim, macOS System Settings, password managers, terminals, or scripting apps."]
    }), "\n", _jsx(_components.h3, {
      id: "terminal-access",
      children: "Terminal access"
    }), "\n", _jsxs(_components.p, {
      children: ["Terminal commands run with your macOS account's permissions. They can modify files outside selected-folder grants; those grants do not confine the shell. Disable ", _jsx(_components.strong, {
        children: "Settings → Account → Terminal → Let Chat run commands"
      }), " to remove this capability."]
    }), "\n", _jsx(_components.p, {
      children: "Command confirmation depends on Chat's tool-permission settings and whether the run is interactive. With approvals enabled, command runs can wait for approval unless the tool is auto-allowed. Noninteractive runs do not wait for a per-command decision."
    }), "\n", _jsx(_components.h2, {
      id: "settings",
      children: "Settings"
    }), "\n", _jsxs(_components.p, {
      children: ["Desktop settings appear under ", _jsx(_components.strong, {
        children: "Settings → Account"
      }), " when the app exposes the corresponding capability. They apply to this Mac."]
    }), "\n", _jsx(_components.h3, {
      id: "desktop",
      children: "Desktop"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Setting"
          }), _jsx(_components.th, {
            children: "Behavior"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Launch Sim at login"
            })
          }), _jsx(_components.td, {
            children: "Start Sim when you sign in to macOS. Off by default."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Prevent sleep while a chat is running"
            })
          }), _jsx(_components.td, {
            children: "Keep the Mac awake during Chat activity. On by default."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Show Sim in Control Center"
            })
          }), _jsx(_components.td, {
            children: "Show Sim's menu-bar icon and recent chats."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Automatically download updates"
            })
          }), _jsx(_components.td, {
            children: "Download available updates in the background."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Full file access"
            })
          }), _jsx(_components.td, {
            children: "Allow local file tools to access files without individual folder approvals. Off by default."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Enable desktop notifications"
            })
          }), _jsx(_components.td, {
            children: "Enable completion notifications."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Play notification sounds"
            })
          }), _jsx(_components.td, {
            children: "Play a sound with notifications."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Notify only when Sim isn't focused"
            })
          }), _jsx(_components.td, {
            children: "Suppress completion notifications while you are working in Sim."
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "This section also shows the installed version and a downloaded version waiting for restart."
    }), "\n", _jsx(_components.h3, {
      id: "browser",
      children: "Browser"
    }), "\n", _jsx(Image, {
      src: __docsImage1,
      alt: "Browser settings with web access, search suggestions, theme, and zoom controls",
      width: 1640,
      height: 560,
      variant: "overview",
      background: "san-francisco"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Setting or action"
          }), _jsx(_components.th, {
            children: "Behavior"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Let Chat browse the web"
            })
          }), _jsx(_components.td, {
            children: "Enable or disable the built-in browser."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Search suggestions"
            })
          }), _jsx(_components.td, {
            children: "Send address-bar typing to Google for live completions."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.strong, {
              children: "Theme"
            }), ", ", _jsx(_components.strong, {
              children: "Default zoom"
            })]
          }), _jsx(_components.td, {
            children: "Set the browser's appearance and page zoom."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Download location"
            })
          }), _jsx(_components.td, {
            children: "Choose where browser downloads are saved."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Passwords"
            })
          }), _jsx(_components.td, {
            children: "Manage saved browser passwords."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Browsing data"
            })
          }), _jsx(_components.td, {
            children: "Clear cookies, site data, and cached images and files."
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "terminal",
      children: "Terminal"
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.strong, {
        children: "Let Chat run commands"
      }), " to enable or disable Terminal. ", _jsx(_components.strong, {
        children: "Theme"
      }), " and ", _jsx(_components.strong, {
        children: "Default zoom"
      }), " control its appearance."]
    }), "\n", _jsxs(_components.p, {
      children: ["The ", _jsx(_components.strong, {
        children: "Sim"
      }), " menu also contains ", _jsx(_components.strong, {
        children: "Settings…"
      }), ", ", _jsx(_components.strong, {
        children: "Server…"
      }), ", ", _jsx(_components.strong, {
        children: "Check for Updates…"
      }), ", and ", _jsx(_components.strong, {
        children: "Sign Out"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "keyboard-shortcuts",
      children: "Keyboard shortcuts"
    }), "\n", _jsxs(_components.p, {
      children: ["The ", _jsx(_components.a, {
        href: "/keyboard-shortcuts",
        children: "workflow and table shortcuts"
      }), " also work in Desktop. Focus determines whether a shortcut acts on Sim, the browser, or Terminal."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Shortcut"
          }), _jsx(_components.th, {
            children: "Action"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Cmd"
            }), " + ", _jsx(_components.code, {
              children: "K"
            })]
          }), _jsx(_components.td, {
            children: "Open search"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Cmd"
            }), " + ", _jsx(_components.code, {
              children: "B"
            })]
          }), _jsx(_components.td, {
            children: "Toggle the sidebar"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Cmd"
            }), " + ", _jsx(_components.code, {
              children: "N"
            })]
          }), _jsx(_components.td, {
            children: "New chat"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Cmd"
            }), " + ", _jsx(_components.code, {
              children: "Shift"
            }), " + ", _jsx(_components.code, {
              children: "N"
            })]
          }), _jsx(_components.td, {
            children: "New window"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Cmd"
            }), " + ", _jsx(_components.code, {
              children: ","
            })]
          }), _jsx(_components.td, {
            children: "Settings"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Cmd"
            }), " + ", _jsx(_components.code, {
              children: "["
            }), " / ", _jsx(_components.code, {
              children: "]"
            })]
          }), _jsx(_components.td, {
            children: "Back / forward in Sim or the focused browser"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Cmd"
            }), " + ", _jsx(_components.code, {
              children: "R"
            })]
          }), _jsx(_components.td, {
            children: "Reload Sim or the focused browser; clear the focused terminal's screen"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Cmd"
            }), " + ", _jsx(_components.code, {
              children: "0"
            }), " / ", _jsx(_components.code, {
              children: "+"
            }), " / ", _jsx(_components.code, {
              children: "-"
            })]
          }), _jsx(_components.td, {
            children: "Reset / increase / decrease zoom in the focused surface"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "When Browser or Terminal is focused:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Shortcut"
          }), _jsx(_components.th, {
            children: "Action"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Cmd"
            }), " + ", _jsx(_components.code, {
              children: "T"
            })]
          }), _jsx(_components.td, {
            children: "New tab"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Cmd"
            }), " + ", _jsx(_components.code, {
              children: "W"
            })]
          }), _jsx(_components.td, {
            children: "Close the focused tab"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Cmd"
            }), " + ", _jsx(_components.code, {
              children: "Shift"
            }), " + ", _jsx(_components.code, {
              children: "T"
            })]
          }), _jsx(_components.td, {
            children: "Reopen the last closed tab"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Ctrl"
            }), " + ", _jsx(_components.code, {
              children: "Tab"
            }), " / ", _jsx(_components.code, {
              children: "Ctrl"
            }), " + ", _jsx(_components.code, {
              children: "Shift"
            }), " + ", _jsx(_components.code, {
              children: "Tab"
            })]
          }), _jsx(_components.td, {
            children: "Next / previous tab"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Cmd"
            }), " + ", _jsx(_components.code, {
              children: "1"
            }), "–", _jsx(_components.code, {
              children: "8"
            })]
          }), _jsx(_components.td, {
            children: "Jump to that tab"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Cmd"
            }), " + ", _jsx(_components.code, {
              children: "9"
            })]
          }), _jsx(_components.td, {
            children: "Jump to the last tab"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Cmd"
            }), " + ", _jsx(_components.code, {
              children: "L"
            })]
          }), _jsx(_components.td, {
            children: "Focus the browser address bar"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "Cmd"
            }), " + ", _jsx(_components.code, {
              children: "F"
            })]
          }), _jsx(_components.td, {
            children: "Find on the browser page"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["The last two shortcuts apply to Browser. With Sim focused, ", _jsx(_components.code, {
        children: "Cmd"
      }), " + ", _jsx(_components.code, {
        children: "L"
      }), " opens Logs."]
    }), "\n", _jsx(_components.h2, {
      id: "updates",
      children: "Updates"
    }), "\n", _jsx(_components.p, {
      children: "The app checks the deployment it is connected to for updates. It does not force a restart during your session."
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Installation"
          }), _jsx(_components.th, {
            children: "Update behavior"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: ["Developer ID build in ", _jsx(_components.strong, {
              children: "Applications"
            })]
          }), _jsxs(_components.td, {
            children: ["The app can replace itself. With ", _jsx(_components.strong, {
              children: "Automatically download updates"
            }), " on, it downloads in the background and offers to restart. Choose ", _jsx(_components.strong, {
              children: "Later"
            }), " to apply the downloaded update when you next quit. With the setting off, ", _jsx(_components.strong, {
              children: "Sim → Check for Updates…"
            }), " offers a version and waits for ", _jsx(_components.strong, {
              children: "Download"
            }), "."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsxs(_components.td, {
            children: ["Build outside ", _jsx(_components.strong, {
              children: "Applications"
            }), ", or without Developer ID signing"]
          }), _jsx(_components.td, {
            children: "The app offers an installer for you to download and install manually."
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["If the deployment's update feed is unavailable, an eligible stable build falls back to Sim's public GitHub releases. Prerelease builds skip the check instead. See ", _jsx(_components.a, {
        href: "/platform/self-hosting/desktop#what-an-installed-app-does-when-the-feed-fails",
        children: "Desktop app on your deployment"
      }), " for feed failures and release selection."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/desktop",
          children: "Desktop app on your deployment"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/chat",
          children: "Chat"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/keyboard-shortcuts",
          children: "Keyboard shortcuts"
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
