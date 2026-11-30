import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import __docsImage0 from "@/public/static/getting-started/first-run.webp";
import {Image} from '@/components/ui/image';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    h3: "h3",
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
      children: "Ask Sim to build a workflow or change an existing one. Open the workflow in Chat's resource panel to inspect the result in the workflow builder. Creation, editing, execution, and deployment require the relevant workspace access."
    }), "\n", _jsx(Image, {
      variant: "overview",
      src: __docsImage0,
      alt: "Sim showing a successful summary in Chat beside the two-block workflow",
      width: 2400,
      height: 1200,
      background: "ridges"
    }), "\n", _jsx(_components.h2, {
      id: "creating-workflows",
      children: "Create a workflow"
    }), "\n", _jsx(_components.p, {
      children: "Describe the trigger, inputs, processing steps, integrations, and expected output. For example:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Build a workflow that takes a URL, reads the page, summarizes it with Claude, and sends the summary to a Slack channel.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Create a webhook workflow that extracts invoice data from a PDF and writes it to the billing table.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Create a lead enrichment workflow that takes an email from a form submission, looks up the company, and writes the enriched record to the leads table.\""
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Sim can create the blocks and connections and help configure the required accounts. Inspect the workflow and resolve any missing credentials or inputs before running it."
    }), "\n", _jsx(_components.h2, {
      id: "editing-workflows",
      children: "Edit the draft"
    }), "\n", _jsxs(_components.p, {
      children: ["Select the workflow through an ", _jsx(_components.code, {
        children: "@"
      }), "-mention or the ", _jsx(_components.strong, {
        children: "+"
      }), " menu. It opens beside the conversation so you can inspect the draft. Name the change:"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Add a branch for confidence scores below 0.7.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Use the same model as the research workflow on the summarizer block.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Add a Slack notification containing the final output.\""
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Sim reads the existing structure before applying changes. Editing a deployed workflow changes its draft; the active deployment remains a snapshot until you successfully redeploy or activate another version."
    }), "\n", _jsx(_components.h3, {
      id: "workflow-variables",
      children: "Workflow variables"
    }), "\n", _jsx(_components.p, {
      children: "Workflow variables hold values available across that workflow's blocks at runtime:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: ["\"Set API_ENDPOINT on the sync workflow to '", _jsx(_components.a, {
          href: "https://api.example.com/v2",
          children: "https://api.example.com/v2"
        }), "'.\""]
      }), "\n", _jsx(_components.li, {
        children: "\"Set MAX_RETRIES on the pipeline workflow to 5.\""
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Reference them with ", _jsx(_components.code, {
        children: "<variable.VARIABLE_NAME>"
      }), ". These are workflow values, distinct from personal or workspace secrets referenced with ", _jsx(_components.code, {
        children: "{{ENV_VAR}}"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "running-workflows",
      children: "Run a workflow"
    }), "\n", _jsx(_components.p, {
      children: "Specify whether you want to test the draft or run the deployed version, and provide the Start block's inputs:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Run the deployed data sync workflow.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Test the invoice processor draft with this PDF.\" Attach the file."
      }), "\n", _jsx(_components.li, {
        children: "\"Test the lead scoring draft with name=Acme and score=0.4.\""
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "A live run in the workflow builder shows block-by-block progress. Background runs can be checked through their execution logs. Ask Sim for the outcome and the execution to inspect when a run finishes."
    }), "\n", _jsx(_components.p, {
      children: "Test runs can send messages, call APIs, and change data through connected services. Use inputs and accounts appropriate for those effects, and review any required tool approval before the run."
    }), "\n", _jsx(_components.h2, {
      id: "reading-logs",
      children: "Read logs"
    }), "\n", _jsx(_components.p, {
      children: "Ask about executions you can access:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Show the last 10 runs of the pipeline workflow.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Why did the invoice workflow fail yesterday?\""
      }), "\n", _jsx(_components.li, {
        children: "\"What did the extractor block return in the most recent run?\""
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Logs include block execution state, outputs, errors, and timing. Name the workflow and run or time range so Sim can inspect the intended execution."
    }), "\n", _jsx(_components.h3, {
      id: "debugging",
      children: "Debug a failure"
    }), "\n", _jsx(_components.p, {
      children: "Ask Sim to investigate and, when appropriate, fix the draft:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Debug the last failed run of the content pipeline and test the fix.\""
      }), "\n", _jsx(_components.li, {
        children: "\"The summarizer block returns empty output. Check its inputs and the last run's logs.\""
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Inspect the proposed change and the verification result. A successful draft test does not update the deployed workflow."
    }), "\n", _jsx(_components.h2, {
      id: "deploying",
      children: "Deploy a workflow"
    }), "\n", _jsx(_components.p, {
      children: "Choose the interface callers need:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Interface"
          }), _jsx(_components.th, {
            children: "Result"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "API"
          }), _jsxs(_components.td, {
            children: ["An execution endpoint at ", _jsx(_components.code, {
              children: "/api/v2/workflows/{id}/execute"
            }), " on your deployment's configured host"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Chat"
          }), _jsx(_components.td, {
            children: "A conversational interface with a shareable URL and configured access settings"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "MCP tool"
          }), _jsx(_components.td, {
            children: "The workflow added as a tool on a workflow MCP server"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "For example: \"Deploy the invoice workflow as an API and generate an API key.\""
    }), "\n", _jsx(_components.p, {
      children: "Review the returned deployment status and URL. A pending or failed deployment attempt does not prove the requested version is serving. API keys are shown once in a secure copy control; copy a new key when it is created."
    }), "\n", _jsxs(_components.p, {
      children: ["Sim can also help configure reusable ", _jsx(_components.a, {
        href: "/platform/enterprise/custom-blocks",
        children: "custom blocks"
      }), " where available. These appear in the workflow builder rather than creating another external endpoint."]
    }), "\n", _jsx(_components.h3, {
      id: "restore-or-roll-back-a-version",
      children: "Restore or roll back a version"
    }), "\n", _jsx(_components.p, {
      children: "Be explicit about the state you want to change:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Restore last Tuesday's version of the billing workflow into the draft.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Roll the billing workflow's live deployment back to version 3.\""
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Restoring the draft does not change what callers run. Rolling back the active deployment changes the serving version and leaves the draft separate."
    }), "\n", _jsx(_components.h2, {
      id: "organizing-workflows",
      children: "Organize workflows"
    }), "\n", _jsx(_components.p, {
      children: "Ask Sim to create folders, move workflows or folders, and rename workflows:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Create a folder called 'Data Pipelines' and move the sync workflow into it.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Move the billing folder inside the finance folder.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Rename 'test_v2' to 'lead-scorer' and move it to the research folder.\""
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "deleting-workflows",
      children: "Delete workflows"
    }), "\n", _jsx(_components.p, {
      children: "Deleting a workflow removes it from the active workspace and disables its deployments. Its API, chat, and MCP entry points stop working. Identify the exact workflows or folder contents before deleting them:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Delete the old_api_prototype workflow.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Delete all workflows in the deprecated folder.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Delete the old-experiments folder and its contents.\""
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/variables",
          children: "Workflow variables"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/deployment/api",
          children: "API deployment"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/deployment/chat",
          children: "Chat deployment"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/workflows/deployment/mcp",
          children: "MCP deployment"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/logs-debugging",
          children: "Logs and debugging"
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
