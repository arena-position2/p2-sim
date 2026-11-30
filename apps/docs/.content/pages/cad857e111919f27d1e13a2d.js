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
      children: ["A skill is reusable Markdown guidance, such as a scoring rubric, support procedure, or writing style guide. Sim workspace skills use the name, description, and instructions from the open ", _jsx(_components.a, {
        href: "https://agentskills.io/specification",
        children: "Agent Skills format"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "Skills supply guidance. Tools perform actions, and each action still requires its normal access and configuration."
    }), "\n", _jsx(_components.h2, {
      id: "use-a-skill-in-an-agent",
      children: "Use a skill in an Agent"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open an ", _jsx(_components.strong, {
          children: "Agent"
        }), " block with a model that supports tools and skills."]
      }), "\n", _jsxs(_components.li, {
        children: ["In ", _jsx(_components.strong, {
          children: "Skills"
        }), ", select ", _jsx(_components.strong, {
          children: "Add skill..."
        }), " and choose the skills it should have available."]
      }), "\n", _jsx(_components.li, {
        children: "Run a task that matches a selected skill, then inspect the Agent's tool calls."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Selected skills appear as cards that you can open or remove. Editing depends on your access to the skill."
    }), "\n", _jsxs(_components.p, {
      children: ["At runtime, the Agent's system prompt includes an ", _jsx(_components.code, {
        children: "<available_skills>"
      }), " section with the selected names and descriptions. Sim adds a ", _jsx(_components.code, {
        children: "load_skill"
      }), " tool with a ", _jsx(_components.code, {
        children: "skill_name"
      }), " input. When the model calls it, the full instructions return as a tool response. Selecting a skill makes it available; the model decides whether to load it."]
    }), "\n", _jsx(_components.p, {
      children: "This uses standard tool calling across compatible models. Deep-research and evaluation models do not expose the ordinary Agent Tools and Skills controls."
    }), "\n", _jsx(_components.h2, {
      id: "use-a-skill-in-chat",
      children: "Use a skill in Chat"
    }), "\n", _jsxs(_components.p, {
      children: ["Type ", _jsx(_components.code, {
        children: "/"
      }), " in the Chat message box to open the skills menu. Select a skill or keep typing to filter by name. The selected skill appears as a tag, such as ", _jsx(_components.code, {
        children: "/format-markdown"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "Tagging a skill includes its full instructions in the request. Sim can use them immediately, without deciding to load them through a tool first. Instructions guide the response; they do not guarantee compliance or grant additional access."
    }), "\n", _jsx(_components.h2, {
      id: "create-a-workspace-skill",
      children: "Create a workspace skill"
    }), "\n", _jsxs(_components.p, {
      children: ["You need ", _jsx(_components.strong, {
        children: "Write"
      }), " or ", _jsx(_components.strong, {
        children: "Admin"
      }), " workspace access to create a skill."]
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Integrations"
        }), " in the workspace sidebar and select ", _jsx(_components.strong, {
          children: "Skills"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Select ", _jsx(_components.strong, {
          children: "Add to Sim"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Enter ", _jsx(_components.strong, {
          children: "Name"
        }), ", ", _jsx(_components.strong, {
          children: "Description"
        }), ", and ", _jsx(_components.strong, {
          children: "Content"
        }), ", then save."]
      }), "\n"]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Field"
          }), _jsx(_components.th, {
            children: "Requirements"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Name"
            })
          }), _jsxs(_components.td, {
            children: ["A workspace-unique kebab-case identifier, such as ", _jsx(_components.code, {
              children: "lead-scoring-rubric"
            }), "; 1–64 lowercase letters, digits, and hyphens, with no leading, trailing, or consecutive hyphens."]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Description"
            })
          }), _jsx(_components.td, {
            children: "Explain what the skill does and when to use it; required, up to 1,024 characters."
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Content"
            })
          }), _jsx(_components.td, {
            children: "Full Markdown instructions; required, up to 50,000 characters."
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Search the Skills tab by name or description. Open a skill's detail page to edit it, share editor access, or delete it. Built-in skills are read-only templates; workspace skills have the editor controls described below. Integration pages can also suggest curated skills for their service, which you can add from that page."
    }), "\n", _jsx(_components.h3, {
      id: "write-instructions",
      children: "Write instructions"
    }), "\n", _jsx(_components.p, {
      children: "Keep the task and activation conditions specific. Include the steps, expected output, and edge cases that the agent needs. Keep task-specific input in the Agent block's messages."
    }), "\n", _jsx(_components.p, {
      children: "For example, this skill defines how to score an inbound lead:"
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
          children: [_jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "---"
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "name"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " lead-scoring-rubric"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "description"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ":"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " Score inbound sales leads using company fit and stated intent. Use when qualifying a lead or explaining its score."
            })]
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "---"
            })
          }), "\n", _jsx(_components.span, {
            className: "line"
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "#"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " Lead scoring rubric"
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
              children: "1."
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " Read the lead's company, role, use case, and stated timeline."
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "2."
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " Check the configured company-fit criteria. Identify missing evidence."
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "3."
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " Use available research tools only when more evidence is needed."
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "4."
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " Assign a score from 0 to 100 and a tier: high, medium, or low."
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "5."
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " Explain the factors behind the score. Do not invent missing facts."
            })]
          }), "\n", _jsx(_components.span, {
            className: "line"
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "Return the score, tier, reason, and any missing information."
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "Do not send outreach unless the task authorizes it."
            })
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "The tool and response-format configuration belongs on the Agent block. Mentioning a tool or asking for fields in a skill does not create that configuration."
    }), "\n", _jsx(_components.p, {
      children: "Keep skills focused. The Agent Skills specification recommends keeping the main instructions under 500 lines; this is guidance, while Sim's content limit is 50,000 characters. For large workspace instructions, split them into separate skills that can be selected independently."
    }), "\n", _jsx(_components.h3, {
      id: "import-instructions",
      children: "Import instructions"
    }), "\n", _jsxs(_components.p, {
      children: ["Select ", _jsx(_components.strong, {
        children: "Import"
      }), " on the create page to choose a ", _jsx(_components.code, {
        children: ".md"
      }), " file or a ", _jsx(_components.code, {
        children: ".zip"
      }), " containing ", _jsx(_components.code, {
        children: "SKILL.md"
      }), ". ZIP files have a 5 MiB size limit. If the archive contains several matching files, Sim selects the shallowest ", _jsx(_components.code, {
        children: "SKILL.md"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Use simple single-line ", _jsx(_components.code, {
        children: "name:"
      }), " and ", _jsx(_components.code, {
        children: "description:"
      }), " frontmatter values followed by the Markdown body. Sim imports those three fields. Bundled scripts, reference files, assets, and other frontmatter metadata are not imported. Adapt instructions that depend on those files before using the skill."]
    }), "\n", _jsxs(_components.p, {
      children: ["You can also paste a complete ", _jsx(_components.code, {
        children: "SKILL.md"
      }), " into ", _jsx(_components.strong, {
        children: "Content"
      }), ". When it contains a ", _jsx(_components.code, {
        children: "name"
      }), " frontmatter field, Sim fills Name and Description from the frontmatter and uses the Markdown body as Content. Review all fields before saving."]
    }), "\n", _jsx(_components.h2, {
      id: "editors-and-access",
      children: "Editors and access"
    }), "\n", _jsx(_components.p, {
      children: "Workspace members can see and use workspace skills without being added as editors, subject to organization restrictions. New members receive the same use access."
    }), "\n", _jsx(_components.p, {
      children: "Each workspace skill has an explicit editors list:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "The creator becomes an editor."
      }), "\n", _jsx(_components.li, {
        children: "Editors can edit, delete, and manage the editors list while they retain workspace access, including editors with the Read workspace role."
      }), "\n", _jsx(_components.li, {
        children: "Workspace Admins are editors automatically and cannot be removed from that derived access."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Open the skill detail and use ", _jsx(_components.strong, {
        children: "Share"
      }), " to add workspace members as editors. The ", _jsx(_components.strong, {
        children: "Skill Editors"
      }), " list shows who can change it."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "The editors list controls changes to a skill, not who can load its instructions. Treat skill content as shared team instructions, not as a secret. Organization restrictions can still block skill use during a workflow run."
      })
    }), "\n", _jsxs(_components.p, {
      children: ["On Enterprise-entitled workspaces, a workspace Admin can configure ", _jsx(_components.code, {
        children: "disableSkills"
      }), " in ", _jsx(_components.a, {
        href: "/platform/enterprise/access-control",
        children: "permission groups"
      }), ". The restriction applies separately from the skill's editors list."]
    }), "\n", _jsx(_components.h2, {
      id: "verify-activation",
      children: "Verify activation"
    }), "\n", _jsxs(_components.p, {
      children: ["Run a representative task and inspect whether the Agent called ", _jsx(_components.code, {
        children: "load_skill"
      }), ". If it did not load the intended skill, make the description's task and conditions clearer. Also check the selected model, skill selection, and organization access."]
    }), "\n", _jsx(_components.p, {
      children: "Test the resulting behavior as well as loading: instructions can be available while the model still produces an unsuitable answer."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/agents/choosing",
          children: "Choosing what to use"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/blocks/agent",
          children: "Agent block reference"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "https://agentskills.io/specification",
          children: "Agent Skills specification"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "https://github.com/anthropics/skills",
          children: "Community skill examples"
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
