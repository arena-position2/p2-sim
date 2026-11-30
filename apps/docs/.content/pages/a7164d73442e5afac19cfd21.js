import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    h3: "h3",
    p: "p",
    strong: "strong",
    table: "table",
    tbody: "tbody",
    td: "td",
    th: "th",
    thead: "thead",
    tr: "tr",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsxs(_components.p, {
      children: ["Organization owners and admins open ", _jsx(_components.strong, {
        children: "Settings → Organization → Security"
      }), " to manage session policies and view outbound IP addresses. On Sim Cloud, this page requires an Enterprise organization."]
    }), "\n", _jsx(_components.h2, {
      id: "session-policies",
      children: "Session policies"
    }), "\n", _jsxs(_components.p, {
      children: ["Set session lifetime and idle limits, or use ", _jsx(_components.strong, {
        children: "Sign out all members"
      }), " to revoke member sessions except your current session. This action does not revoke API keys."]
    }), "\n", _jsxs(_components.p, {
      children: ["See ", _jsx(_components.a, {
        href: "/platform/enterprise/session-policies",
        children: "Session policies"
      }), " for setup, defaults, limits, and enforcement."]
    }), "\n", _jsx(_components.h2, {
      id: "outbound-ip-addresses",
      children: "Outbound IP addresses"
    }), "\n", _jsxs(_components.p, {
      children: ["Copy your organization's configured addresses in ", _jsx(_components.code, {
        children: "/32"
      }), " format and allowlist ", _jsx(_components.strong, {
        children: "every listed address"
      }), " on the destination firewall. Contact Sim support or your deployment administrator to configure dedicated IPs and confirm coverage for the connections you use."]
    }), "\n", _jsx(_components.h3, {
      id: "connection-coverage",
      children: "Connection coverage"
    }), "\n", _jsx(_components.p, {
      children: "Dedicated routing supports public IPv4 destinations over HTTPS on port 443. Its coverage depends on the connection:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Connection"
          }), _jsx(_components.th, {
            children: "Routing behavior"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Supported Search connector API requests, HTTP request blocks, MCP and A2A connections, and HTTP requests through Sim's local Function runtime"
          }), _jsx(_components.td, {
            children: "Use the organization's dedicated routing assignment; background jobs use the same assignment"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Native database connections, AWS SDK integrations, remote sandbox traffic, and browser requests"
          }), _jsx(_components.td, {
            children: "Keep their existing network paths"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Google Drive, Fireflies, Google Workspace user and group discovery, and Atlassian OAuth site discovery"
          }), _jsx(_components.td, {
            children: "Currently keep their existing network paths"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Other provider SDKs and OAuth authorization or token refresh calls"
          }), _jsx(_components.td, {
            children: "Require separate coverage confirmation"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Dedicated IPs do not change permissions in connected services. If dedicated routing is unavailable, affected requests fail instead of using shared IPs. Organizations without dedicated routing keep their existing behavior."
    }), "\n", _jsx(_components.h2, {
      id: "self-hosted-availability",
      children: "Self-hosted availability"
    }), "\n", _jsxs(_components.p, {
      children: ["The outbound IP section is available to organization administrators on self-hosted deployments. Session controls appear when session policies are enabled. See ", _jsx(_components.a, {
        href: "/platform/enterprise/self-hosted",
        children: "Self-hosted enterprise"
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
