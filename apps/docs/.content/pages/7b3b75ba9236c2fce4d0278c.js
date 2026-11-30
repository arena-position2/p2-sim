import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    li: "li",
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
      children: "Session policies control how long organization members stay signed in. Organization owners and admins can configure them on Enterprise plans, or on self-hosted deployments where session policies are enabled."
    }), "\n", _jsx(_components.p, {
      children: "The limits apply to member sign-in sessions across devices, including SSO sessions. Your identity provider can enforce additional session rules."
    }), "\n", _jsx(_components.h2, {
      id: "set-session-limits",
      children: "Set session limits"
    }), "\n", _jsxs(_components.p, {
      children: ["Open ", _jsx(_components.strong, {
        children: "Settings → Organization → Security → Session policies"
      }), ". Enter whole numbers in hours, then select ", _jsx(_components.strong, {
        children: "Save"
      }), ". ", _jsx(_components.strong, {
        children: "Discard"
      }), " restores the saved values."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Setting"
          }), _jsx(_components.th, {
            children: "Behavior"
          }), _jsx(_components.th, {
            children: "Accepted values"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Max session lifetime (hours)"
            })
          }), _jsxs(_components.td, {
            children: ["Caps a session's age from sign-in, regardless of activity. A value of ", _jsx(_components.code, {
              children: "168"
            }), " requires sign-in again at least weekly."]
          }), _jsx(_components.td, {
            children: "1–8760 hours"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Idle timeout (hours)"
            })
          }), _jsx(_components.td, {
            children: "Expires a session after inactivity. Activity refreshes the session within any maximum lifetime."
          }), _jsx(_components.td, {
            children: "48–8760 hours"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Both fields are optional. Leaving a field empty removes that organization limit. With neither limit set, sessions use the default 30-day sliding expiry and extend automatically while a member stays active."
    }), "\n", _jsx(_components.p, {
      children: "The idle minimum is 48 hours because session activity refreshes are recorded at most once every 24 hours. A shorter limit could expire a session while its member is actively using Sim."
    }), "\n", _jsx(_components.h2, {
      id: "how-enforcement-works",
      children: "How enforcement works"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "New sign-ins receive an expiry constrained by the current policy."
      }), "\n", _jsx(_components.li, {
        children: "Saving a tighter policy shortens existing member sessions. Changes reach other application instances within about a minute."
      }), "\n", _jsx(_components.li, {
        children: "Saving a looser policy does not immediately extend stored session expiries. Later session refreshes and new sign-ins use the current limits."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "When a session expires, the member must sign in again on their next request. Workflow changes that have already synced remain saved; don't rely on session recovery to preserve an edit that has not synced."
    }), "\n", _jsx(_components.h2, {
      id: "sign-out-all-members",
      children: "Sign out all members"
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.strong, {
        children: "Sign out all members"
      }), " after a security incident or when you need members to authenticate again. Confirm the action to revoke the organization's member sessions, except ", _jsx(_components.strong, {
        children: "your current session"
      }), ". Your sessions on other devices are also revoked."]
    }), "\n", _jsx(_components.p, {
      children: "Members must sign in again on their next request, typically within a minute. Revocation affects sign-in sessions only: API keys, deployed workflows, webhooks, and schedules keep working. Manage those credentials and resources separately when offboarding a member or responding to an incident."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/sso",
          children: "Single sign-on"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/scim",
          children: "Directory provisioning"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/self-hosted",
          children: "Self-hosted enterprise"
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
