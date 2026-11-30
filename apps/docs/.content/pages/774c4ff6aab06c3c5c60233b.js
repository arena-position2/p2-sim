import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    li: "li",
    p: "p",
    strong: "strong",
    ul: "ul",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsxs(_components.p, {
      children: ["Linear Search finds issues and their comments using your own account. It uses ", _jsx(_components.strong, {
        children: "Member accounts"
      }), " and needs Linear's ", _jsx(_components.code, {
        children: "read"
      }), " permission."]
    }), "\n", _jsx(_components.h2, {
      id: "connect-and-search",
      children: "Connect and search"
    }), "\n", _jsxs(_components.p, {
      children: ["An admin adds ", _jsx(_components.strong, {
        children: "Linear"
      }), " in ", _jsx(_components.strong, {
        children: "Settings → Sources"
      }), ", then each member connects Linear in ", _jsx(_components.strong, {
        children: "Integrations"
      }), ". Search an issue key such as ", _jsx(_components.code, {
        children: "ENG-42"
      }), ", a distinctive phrase, or a short issue description. Read the result and follow its Linear link."]
    }), "\n", _jsxs(_components.p, {
      children: ["Linear combines full-text and vector retrieval. Sim includes comments and archived issues, so a discussion can match without the terms appearing in the title. GitHub qualifiers such as ", _jsx(_components.code, {
        children: "repo:"
      }), " and ", _jsx(_components.code, {
        children: "is:pr"
      }), " do not apply."]
    }), "\n", _jsx(_components.h2, {
      id: "projects-dates-and-pagination",
      children: "Projects, dates, and pagination"
    }), "\n", _jsx(_components.p, {
      children: "Ask Sim to narrow a native query to a project UUID, rather than a project name or team ID. Date filters use issue modification time. Relevance is the default; newest/oldest sorting also uses modification time. Date-only queries list issues in the requested range. Continue a returned cursor with the same query and account."
    }), "\n", _jsx(_components.h2, {
      id: "issue-discussions-and-limits",
      children: "Issue discussions and limits"
    }), "\n", _jsx(_components.p, {
      children: "Reads include description, state, assignee, project, and up to 150 comments, capped at 120,000 discussion characters. Authors, timestamps, direct links, and reply relationships are preserved. More comments or failed pagination produce an incomplete-discussion notice."
    }), "\n", _jsxs(_components.p, {
      children: ["Standalone project documents and updates are not searchable through this adapter. For weak results, shorten the phrase, try an issue key, or change project scope. Linear's ", _jsx(_components.code, {
        children: "searchIssues"
      }), " operation currently has a 30-request-per-minute quota, alongside other API limits. Quota and access failures are reported explicitly."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "https://github.com/linear/linear/blob/master/packages/sdk/src/schema.graphql",
          children: "Linear GraphQL schema"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "https://linear.app/developers/filtering",
          children: "Filtering"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "https://linear.app/developers/pagination",
          children: "Pagination"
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
