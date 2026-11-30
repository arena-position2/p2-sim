import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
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
      children: "Publish a workflow as a custom block so teammates can provide its inputs and use selected outputs without access to its source workflow. The block always runs the source's latest deployment. Use it for a shared knowledge lookup, an authenticated internal API, an enrichment step, or a prompt and guardrail maintained in one place."
    }), "\n", _jsxs(_components.p, {
      children: ["Publishing and managing a block requires admin access to its source workspace. Billing-enabled deployments require an Enterprise organization. On billing-disabled deployments, enable the custom-block feature through enterprise configuration or ", _jsx(_components.code, {
        children: "CUSTOM_BLOCKS_ENABLED=true"
      }), " and ", _jsx(_components.code, {
        children: "NEXT_PUBLIC_CUSTOM_BLOCKS_ENABLED=true"
      }), ". An organization is still required; see ", _jsx(_components.a, {
        href: "/platform/enterprise/self-hosted",
        children: "self-hosted enterprise setup"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "publish-a-block",
      children: "Publish a block"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsx(_components.li, {
        children: "Deploy the source workflow."
      }), "\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Settings → Workspace → Custom blocks"
        }), " and click ", _jsx(_components.strong, {
          children: "Create block"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Select its ", _jsx(_components.strong, {
          children: "Workspace"
        }), " and ", _jsx(_components.strong, {
          children: "Workflow"
        }), ". The picker lists organization workspaces and deployed workflows. You must be an admin of the selected source workspace."]
      }), "\n", _jsx(_components.li, {
        children: "Set the block's presentation and interface using the fields below."
      }), "\n", _jsxs(_components.li, {
        children: ["Review its trace policy, then click ", _jsx(_components.strong, {
          children: "Save"
        }), "."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Only one custom block can be published per source workflow. The source is fixed after publication; publishing another workflow requires a separate block."
    }), "\n", _jsx(_components.h3, {
      id: "name-and-icon",
      children: "Name and icon"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Field"
          }), _jsx(_components.th, {
            children: "Behavior"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Icon"
            })
          }), _jsx(_components.td, {
            children: "Optional square PNG, JPEG, SVG, or WebP, up to 5 MiB. Falls back to the organization logo, then a default glyph."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Name"
            })
          }), _jsx(_components.td, {
            children: "Toolbar display name, up to 60 characters."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Description"
            })
          }), _jsx(_components.td, {
            children: "Summary of what consumers can do, up to 280 characters."
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "inputs",
      children: "Inputs"
    }), "\n", _jsxs(_components.p, {
      children: ["Every input on the deployed workflow's ", _jsx(_components.strong, {
        children: "Start"
      }), " block becomes a custom-block field, with its name, type, and description. You cannot select only some Start inputs."]
    }), "\n", _jsxs(_components.p, {
      children: ["For each input, set an optional placeholder of up to 200 characters and use ", _jsx(_components.strong, {
        children: "Required"
      }), " when consumers must supply it. You can store overrides for up to 50 inputs. Inputs are read from the latest deployment: adding or renaming a Start input and redeploying updates the custom block automatically; overrides for deleted inputs are ignored."]
    }), "\n", _jsx(_components.h3, {
      id: "outputs",
      children: "Outputs"
    }), "\n", _jsxs(_components.p, {
      children: ["Choose the values consumers can reference, grouped by their source block and output path. Expose at least one and at most 50 outputs. Each needs a unique name of up to 60 characters; ", _jsx(_components.code, {
        children: "success"
      }), ", ", _jsx(_components.code, {
        children: "error"
      }), ", and ", _jsx(_components.code, {
        children: "cost"
      }), " are reserved."]
    }), "\n", _jsx(_components.p, {
      children: "Review exposed output paths when you change the source workflow. Redeployment updates execution but does not author a new output interface for you."
    }), "\n", _jsx(_components.h3, {
      id: "trace-policy",
      children: "Trace policy"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Trace runs in consumer logs"
      }), " is off by default. The source workflow still has its own execution log; its internal trace is omitted from the consumer's log. Consumers with independent source-workspace access can still read logs there."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "Enabling consumer tracing exposes source block names, inputs, outputs, and prompts to anyone authorized to read the consuming workflow's logs, including people without source-workspace access. Review the data the source can handle before enabling it."
      })
    }), "\n", _jsx(_components.p, {
      children: "Changing the trace policy applies to future runs; it does not rewrite earlier logs. Failures return a reference ID so the publisher can find the source run while nested error details remain redacted for consumers."
    }), "\n", _jsx(_components.h2, {
      id: "use-a-custom-block",
      children: "Use a custom block"
    }), "\n", _jsxs(_components.p, {
      children: ["Open the workflow builder's toolbar and find ", _jsx(_components.strong, {
        children: "Custom Blocks"
      }), ". Drag a published block into the workflow, fill its inputs, and reference its named outputs downstream. Availability is subject to ", _jsx(_components.a, {
        href: "/platform/enterprise/access-control",
        children: "permission groups"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "The source workflow's owner supplies personal variables and delegated calls. Its workspace supplies workspace variables and carries billing. Consumer inputs cross that boundary; consumers do not acquire the owner's credentials or source-workspace access. Review inputs and exposed outputs as the block's public interface."
    }), "\n", _jsx(_components.p, {
      children: "Run a representative consumer workflow after publishing. Verify the required inputs, selected outputs, trace visibility, and source run in Logs."
    }), "\n", _jsx(_components.h2, {
      id: "update-disable-or-delete-a-block",
      children: "Update, disable, or delete a block"
    }), "\n", _jsxs(_components.p, {
      children: ["Open the block under ", _jsx(_components.strong, {
        children: "Settings → Workspace → Custom blocks"
      }), ". Blocks from other source workspaces are visible for organization reuse; managing them requires admin access to their source workspace."]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "Edit the name, description, icon, input overrides, outputs, or trace policy. Editing the publication does not change the source workflow."
      }), "\n", _jsx(_components.li, {
        children: "To change execution, edit and redeploy the source. Every consumer then uses that deployment; there is no version pin or separate republish step."
      }), "\n", _jsxs(_components.li, {
        children: ["Setting the publication's ", _jsx(_components.code, {
          children: "enabled"
        }), " field to ", _jsx(_components.code, {
          children: "false"
        }), " through the API hides it from new selections and makes existing placements unavailable at execution. Set it to ", _jsx(_components.code, {
          children: "true"
        }), " to restore availability. This is separate from disabling a placed canvas block."]
      }), "\n", _jsx(_components.li, {
        children: "Deleting permanently removes the publication. Existing placements remain in consumer workflows and fail because their custom block is missing."
      }), "\n"]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "Replace custom-block placements in affected drafts and deployments before deleting. The usage warning includes both. Deletion does not rewrite consumer graphs or delete the source workflow."
      })
    }), "\n", _jsx(_components.p, {
      children: "Undeploying the source makes the block unavailable until the source is deployed again. Deleting the source workflow also removes its publication and leaves consumer placements broken. To switch to another source, publish that workflow as a new block and replace old placements before removing the old publication."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/deployment",
          children: "Workflow deployment"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/enterprise/access-control",
          children: "Permission groups"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/logs-debugging/logging",
          children: "Execution logs"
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
