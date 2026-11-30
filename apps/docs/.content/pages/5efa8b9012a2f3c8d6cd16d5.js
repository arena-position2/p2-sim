import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    li: "li",
    ol: "ol",
    p: "p",
    strong: "strong",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsxs(_components.p, {
      children: [_jsx(_components.a, {
        href: "https://chromewebstore.google.com/detail/sim/oanlcahddodnjpdoopcpjlcageejjpmg",
        children: "Install Sim for Chrome"
      }), ", then pin ", _jsx(_components.strong, {
        children: "Sim"
      }), " in Chrome’s ", _jsx(_components.strong, {
        children: "Extensions"
      }), " menu."]
    }), "\n", _jsx(_components.h2, {
      id: "ask-about-a-page",
      children: "Ask about a page"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open a page and click ", _jsx(_components.strong, {
          children: "Sim"
        }), " in the toolbar. Sign in if prompted."]
      }), "\n", _jsxs(_components.li, {
        children: ["Review the attached page by clicking its chip. Use ", _jsx(_components.strong, {
          children: "×"
        }), " to remove it."]
      }), "\n", _jsx(_components.li, {
        children: "Type your question and send it."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["To ask about a passage, select it, right-click, and choose ", _jsx(_components.strong, {
        children: "Ask Sim about selection"
      }), ". To add another page, open it and use ", _jsx(_components.strong, {
        children: "+ → Current page"
      }), ". Each attached page stays as it was when captured."]
    }), "\n", _jsxs(_components.p, {
      children: ["Choose ", _jsx(_components.strong, {
        children: "+ → Page access → Allow across websites"
      }), " and approve Chrome’s prompt once to use pages across websites. Your draft stays unsent during setup. To change access later, choose ", _jsx(_components.strong, {
        children: "Page access → Manage in browser"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Turn on ", _jsx(_components.strong, {
        children: "+ → Reference current page on send"
      }), " to include the active page whenever you send. Sim remembers your choice. Manually attached pages or selections take priority."]
    }), "\n", _jsx(_components.p, {
      children: "Chrome settings, other extensions, and pages without readable text can’t be attached."
    }), "\n", _jsx(_components.h2, {
      id: "dictate-or-attach-a-screenshot",
      children: "Dictate or attach a screenshot"
    }), "\n", _jsxs(_components.p, {
      children: ["Click the microphone beside Send to dictate. Allow microphone access if Chrome asks, then click again to stop. Edit the draft and send when ready. If access is blocked, choose ", _jsx(_components.strong, {
        children: "Open settings"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "Drag a screenshot file onto Chat, or use the file picker. It uploads as an attachment you can remove before sending. Dragging an image URL from a website doesn’t attach the image itself."
    }), "\n", _jsx(_components.h2, {
      id: "keyboard-shortcut",
      children: "Keyboard shortcut"
    }), "\n", _jsxs(_components.p, {
      children: ["Press ", _jsx(_components.strong, {
        children: "Command + Shift + S"
      }), " on macOS or ", _jsx(_components.strong, {
        children: "Alt + Shift + S"
      }), " on Windows and Linux. Sim attaches your selection, or the current page when ", _jsx(_components.strong, {
        children: "Reference current page"
      }), " is off. With it on, the page is included when you send. An unreadable selection stays unsent."]
    }), "\n", _jsxs(_components.p, {
      children: ["Change the binding in Chrome’s ", _jsx(_components.strong, {
        children: "Extensions → Keyboard shortcuts"
      }), ". If Chrome keeps focus on the page, click the message field or use its pane-navigation shortcut (", _jsx(_components.strong, {
        children: "Command + Option + Up"
      }), " on Mac)."]
    }), "\n", _jsx(_components.h2, {
      id: "open-team-links",
      children: "Open team links"
    }), "\n", _jsxs(_components.p, {
      children: ["Type a shortcut such as ", _jsx(_components.code, {
        children: "go/handbook"
      }), " or ", _jsx(_components.code, {
        children: "sim/handbook"
      }), " in Chrome’s address bar. Both work once you're signed in to Sim and Links is on for your organization."]
    }), "\n", _jsxs(_components.p, {
      children: ["For suggestions, type ", _jsx(_components.code, {
        children: "sim"
      }), ", press ", _jsx(_components.strong, {
        children: "Space"
      }), ", and enter part of a link name. If Chrome searches instead of opening a shortcut, open the Sim extension and sign in."]
    }), "\n", _jsxs(_components.p, {
      children: ["See ", _jsx(_components.a, {
        href: "/search/sim-links#open-links-from-the-address-bar",
        children: "Links"
      }), " for supported inputs, Glean conflicts, and team rollout. Administrators can ", _jsx(_components.a, {
        href: "https://support.google.com/chrome/a/answer/6306504",
        children: "allow the extension for a Chrome organizational unit"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "privacy",
      children: "Privacy"
    }), "\n", _jsxs(_components.p, {
      children: ["Sim reads page text when you attach it or send with ", _jsx(_components.strong, {
        children: "Reference current page"
      }), " on. Approval alone doesn’t start background capture. Attached text appears in the Sim composer before you send; submitted content follows your conversation’s retention settings."]
    }), "\n", _jsx(_components.p, {
      children: "Voice input sends microphone audio to Sim’s transcription provider while recording. It does not record tab audio or start when you open the panel. The transcript stays in your draft until you send."
    }), "\n", _jsxs(_components.p, {
      children: ["See ", _jsx(_components.a, {
        href: "https://www.sim.ai/privacy#browser-extension",
        children: "Sim’s browser extension privacy disclosure"
      }), "."]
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
