import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {Step, Steps} from '@/components/ui/steps';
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
    children: [_jsx(_components.p, {
      children: "Connect Bitbucket Cloud with an access token when a workflow should act as an integration rather than as the person who connected it. An access token belongs to a workspace, project, or repository, not to a user, so it keeps working when people leave and its reach is limited to what it was created for."
    }), "\n", _jsx(_components.p, {
      children: "Bitbucket shows actions taken with the token (comments, merges, pipeline runs) under the token's name."
    }), "\n", _jsx(_components.h2, {
      id: "prerequisites",
      children: "Prerequisites"
    }), "\n", _jsx(_components.p, {
      children: "Admin access to the workspace, project, or repository the token is for. Workspace and project access tokens require a Bitbucket Cloud Premium plan; repository access tokens do not."
    }), "\n", _jsx(_components.h2, {
      id: "creating-the-access-token",
      children: "Create the access token"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open the repository, project, or workspace settings in Bitbucket Cloud and go to ", _jsx(_components.strong, {
            children: "Access tokens"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Create access token"
          }), " and give it a name (e.g. ", _jsx(_components.code, {
            children: "Sim workflows"
          }), ") — this is the name Bitbucket shows on everything the workflow does"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Select ", _jsx(_components.strong, {
            children: "Repositories: Read"
          }), " (", _jsx(_components.code, {
            children: "repository"
          }), "). Add ", _jsx(_components.strong, {
            children: "Pull requests"
          }), ", ", _jsx(_components.strong, {
            children: "Repositories: Write"
          }), ", or ", _jsx(_components.strong, {
            children: "Pipelines"
          }), " scopes for the actions the workflow takes"]
        })
      }), _jsx(Step, {
        children: _jsx(_components.p, {
          children: "Create the token and copy it right away — Bitbucket shows it only once"
        })
      })]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "A repository access token can only reach its repository, and a project access token only the repositories in its project. Treat the token like a password; Sim encrypts it at rest."
      })
    }), "\n", _jsx(Callout, {
      type: "info",
      children: _jsxs(_components.p, {
        children: ["Sim also accepts an Atlassian API token created for Bitbucket (", _jsx(_components.strong, {
          children: "Create API token with scopes"
        }), ", then ", _jsx(_components.strong, {
          children: "Bitbucket"
        }), ") with at least ", _jsx(_components.strong, {
          children: "Repositories: Read"
        }), " (", _jsx(_components.code, {
          children: "read:repository:bitbucket"
        }), "). That scope does not cover pull requests, so pull request operations also need ", _jsx(_components.strong, {
          children: "Pull requests: Read"
        }), " (", _jsx(_components.code, {
          children: "read:pullrequest:bitbucket"
        }), "), plus ", _jsx(_components.strong, {
          children: "Pull requests: Write"
        }), " (", _jsx(_components.code, {
          children: "write:pullrequest:bitbucket"
        }), ") to change them. An API token belongs to the person who created it and acts as them. Bitbucket app passwords no longer work: Atlassian stopped new app passwords on September 9, 2025 and set June 9, 2026 as the date existing ones stop working. See ", _jsx(_components.a, {
          href: "https://support.atlassian.com/bitbucket-cloud/docs/using-api-tokens/",
          children: "Using API tokens"
        }), "."]
      })
    }), "\n", _jsx(_components.h2, {
      id: "adding-the-access-token-to-sim",
      children: "Add the access token to Sim"
    }), "\n", _jsxs(Steps, {
      children: [_jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Open ", _jsx(_components.strong, {
            children: "Integrations"
          }), " from your workspace sidebar"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Search for \"Bitbucket\" and open it, then click ", _jsx(_components.strong, {
            children: "Add to Sim"
          }), " and choose ", _jsx(_components.strong, {
            children: "Add access token"
          })]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Paste the token and enter a repository it can read as ", _jsx(_components.code, {
            children: "workspace/repository"
          }), " (the ", _jsx(_components.code, {
            children: "my-workspace/my-repository"
          }), " in ", _jsx(_components.code, {
            children: "bitbucket.org/my-workspace/my-repository"
          }), "). For a repository access token, that is its own repository"]
        })
      }), _jsx(Step, {
        children: _jsxs(_components.p, {
          children: ["Click ", _jsx(_components.strong, {
            children: "Add access token"
          }), ". Sim verifies the token by reading that repository once, so the token needs the ", _jsx(_components.code, {
            children: "repository"
          }), " scope"]
        })
      })]
    }), "\n", _jsx(_components.h2, {
      id: "using-the-credential-in-workflows",
      children: "Use the credential in workflows"
    }), "\n", _jsxs(_components.p, {
      children: ["Add a Bitbucket block and select the saved access token in the account dropdown, then choose the workspace and repository. The block calls ", _jsx(_components.code, {
        children: "api.bitbucket.org"
      }), " with the token, exactly as it does with a connected account."]
    }), "\n", _jsx(_components.p, {
      children: "Two things need a signed-in account and do not work with an access token:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "List Workspaces"
        }), " lists the workspaces of the person who connected the account, so Sim refuses to run it with an access token. Use a connected account for it."]
      }), "\n", _jsx(_components.li, {
        children: "The workspace picker lists a person's workspaces, so it cannot load them for an access token. Switch the workspace field to manual entry and type the slug."
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "rotate-tokens-and-handle-permission-failures",
      children: "Rotate tokens and handle permission failures"
    }), "\n", _jsxs(_components.p, {
      children: ["If validation succeeds but an action fails, the token is likely missing that action's scope, or the repository is outside the token's project or repository. Access tokens cannot be edited after creation: create a replacement with the right scopes, update the credential in Sim, test the workflow, and then revoke the old token. See ", _jsx(_components.a, {
        href: "https://support.atlassian.com/bitbucket-cloud/docs/access-tokens/",
        children: "Bitbucket's access token documentation"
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
