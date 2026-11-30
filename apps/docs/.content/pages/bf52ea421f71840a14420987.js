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
    ul: "ul",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsxs(_components.p, {
      children: ["Jama Connect Search retrieves items directly from your instance when you search. It uses ", _jsx(_components.strong, {
        children: "Member accounts"
      }), ", with each person's own API credentials and current Jama permissions. It does not crawl projects or maintain a content index."]
    }), "\n", _jsx(_components.h2, {
      id: "connect",
      children: "Connect"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["An admin adds ", _jsx(_components.strong, {
          children: "Jama Connect"
        }), " in ", _jsx(_components.strong, {
          children: "Settings → Sources"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["In ", _jsx(_components.strong, {
          children: "Integrations → Jama Connect"
        }), ", connect your own account with your instance URL, client ID, and client secret from your Jama profile."]
      }), "\n", _jsx(_components.li, {
        children: "Use the same email address in Jama and your verified Sim account. Your Jama user must be active and permitted to use the REST API."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Sim exchanges the saved client credentials for a short-lived access token. Searches and reads check the current Jama identity before retrieving content. Shared administrator credentials do not authorize other members' searches. A different instance or provider account requires a new connection."
    }), "\n", _jsx(_components.p, {
      children: "Self-hosted instance URLs may include a deployment context path. The instance must be reachable from Sim's server environment. If your organization uses dedicated outbound IPs, allowlist those addresses for HTTPS access."
    }), "\n", _jsx(_components.p, {
      children: "You can connect up to five accounts per provider. Reconnect an existing account to rotate its credentials."
    }), "\n", _jsx(_components.h2, {
      id: "search-and-read",
      children: "Search and read"
    }), "\n", _jsx(_components.p, {
      children: "Search with a short phrase or distinctive requirement text. A native query can specify a numeric project ID. Each call retrieves up to 50 items; continue with the returned cursor to request another page."
    }), "\n", _jsx(_components.p, {
      children: "Results include item keys, names, available text and scalar fields, and modification times. Reads retrieve the current item again. Date filters and newest/oldest sorting apply to the returned candidates, not the entire instance."
    }), "\n", _jsx(_components.p, {
      children: "Attachments, rich structured fields, and comment discussions are not included. Item text is bounded at 120,000 characters and reports truncation. Citations currently point to the exact REST item resource rather than a Jama application deep link; opening them may require API authentication."
    }), "\n", _jsx(_components.h2, {
      id: "requests",
      children: "Requests"
    }), "\n", _jsxs(_components.p, {
      children: ["Search uses ", _jsx(_components.code, {
        children: "GET /rest/v1/abstractitems"
      }), ", reads use ", _jsx(_components.code, {
        children: "GET /rest/v1/abstractitems/{id}"
      }), ", and identity checks use ", _jsx(_components.code, {
        children: "GET /rest/v1/users/current"
      }), ". Token exchange uses ", _jsx(_components.code, {
        children: "POST /rest/oauth/token"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "Requests share Sim's live Search timeout, response-size limit, and per-call request budget. These safeguards are not a fixed requests-per-minute limit. Jama access and rate-limit errors are reported without widening permissions or falling back to a shared account."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "https://help.jamasoftware.com/en/get-started/setting-up-your-work-environment/set-api-credentials.html",
          children: "Jama API credentials"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "https://rest.jamasoftware.com/",
          children: "Jama REST API"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "https://dev.jamasoftware.com/cookbook/#abstract-items",
          children: "Abstract item search"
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
