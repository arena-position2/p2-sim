import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {CommandTable} from '@/components/ui/command-table';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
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
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsx(_components.p, {
      children: "A selector key identifies the field’s option source. Its context accepts only declared dependencies; missing OAuth access requires a person to authorize the connection."
    }), "\n", _jsxs(_components.p, {
      children: ["These commands accept the ", _jsx(_components.a, {
        href: "/cli/commands#global-options",
        children: "global options"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "list-selector-options",
      children: "List selector options"
    }), "\n", _jsx(_components.p, {
      children: "OAuth login or personal API key required."
    }), "\n", _jsx(_Fragment, {
      children: _jsx(_components.pre, {
        className: "shiki shiki-themes sim-light sim-dark",
        style: {
          "--shiki-light": "#1a1a1a",
          "--shiki-dark": "var(--docs-text)",
          "--shiki-light-bg": "#f3f3f3",
          "--shiki-dark-bg": "var(--docs-surface)"
        },
        children: _jsx(_components.code, {
          children: _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " selectors"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " list"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " [options]"
            })]
          })
        })
      })
    }), "\n", _jsx(_components.p, {
      children: _jsx(_components.strong, {
        children: "Options"
      })
    }), "\n", _jsx(CommandTable, {
      children: _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Option"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "--selector-key <value>"
              })
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsxs(_components.td, {
              children: ["Registered selector key from an import or sync preview, such as ", _jsx(_components.code, {
                children: "gmail.labels"
              }), ". Accepted values: ", _jsx(_components.code, {
                children: "airtable.bases"
              }), ", ", _jsx(_components.code, {
                children: "airtable.tables"
              }), ", ", _jsx(_components.code, {
                children: "asana.workspaces"
              }), ", ", _jsx(_components.code, {
                children: "attio.lists"
              }), ", ", _jsx(_components.code, {
                children: "attio.objects"
              }), ", ", _jsx(_components.code, {
                children: "bigquery.datasets"
              }), ", ", _jsx(_components.code, {
                children: "bigquery.tables"
              }), ", ", _jsx(_components.code, {
                children: "bitbucket.workspaces"
              }), ", ", _jsx(_components.code, {
                children: "bitbucket.repositories"
              }), ", ", _jsx(_components.code, {
                children: "calcom.eventTypes"
              }), ", ", _jsx(_components.code, {
                children: "calcom.schedules"
              }), ", ", _jsx(_components.code, {
                children: "clickup.workspaces"
              }), ", ", _jsx(_components.code, {
                children: "clickup.spaces"
              }), ", ", _jsx(_components.code, {
                children: "clickup.folders"
              }), ", ", _jsx(_components.code, {
                children: "clickup.lists"
              }), ", ", _jsx(_components.code, {
                children: "coda.docs"
              }), ", ", _jsx(_components.code, {
                children: "coda.pages"
              }), ", ", _jsx(_components.code, {
                children: "coda.tables"
              }), ", ", _jsx(_components.code, {
                children: "coda.columns"
              }), ", ", _jsx(_components.code, {
                children: "coda.rows"
              }), ", ", _jsx(_components.code, {
                children: "coda.formulas"
              }), ", ", _jsx(_components.code, {
                children: "coda.controls"
              }), ", ", _jsx(_components.code, {
                children: "coda.folders"
              }), ", ", _jsx(_components.code, {
                children: "coda.permissions"
              }), ", ", _jsx(_components.code, {
                children: "confluence.spaces"
              }), ", ", _jsx(_components.code, {
                children: "confluence.spacesById"
              }), ", ", _jsx(_components.code, {
                children: "confluence.pages"
              }), ", ", _jsx(_components.code, {
                children: "google.tasks.lists"
              }), ", ", _jsx(_components.code, {
                children: "gauge.organizations"
              }), ", ", _jsx(_components.code, {
                children: "gauge.categories"
              }), ", ", _jsx(_components.code, {
                children: "gauge.topics"
              }), ", ", _jsx(_components.code, {
                children: "gauge.prompts"
              }), ", ", _jsx(_components.code, {
                children: "gauge.tags"
              }), ", ", _jsx(_components.code, {
                children: "gauge.answers"
              }), ", ", _jsx(_components.code, {
                children: "fivetran.groups"
              }), ", ", _jsx(_components.code, {
                children: "fivetran.connections"
              }), ", ", _jsx(_components.code, {
                children: "gmail.labels"
              }), ", ", _jsx(_components.code, {
                children: "google.calendar"
              }), ", ", _jsx(_components.code, {
                children: "google.drive"
              }), ", ", _jsx(_components.code, {
                children: "google.sheets"
              }), ", ", _jsx(_components.code, {
                children: "harmonic.savedSearches"
              }), ", ", _jsx(_components.code, {
                children: "jama.projects"
              }), ", ", _jsx(_components.code, {
                children: "jama.itemTypes"
              }), ", ", _jsx(_components.code, {
                children: "flow.projects"
              }), ", ", _jsx(_components.code, {
                children: "flow.categories"
              }), ", ", _jsx(_components.code, {
                children: "flow.branches"
              }), ", ", _jsx(_components.code, {
                children: "helpscout.mailboxes"
              }), ", ", _jsx(_components.code, {
                children: "helpscout.assignees"
              }), ", ", _jsx(_components.code, {
                children: "hubspot.lists"
              }), ", ", _jsx(_components.code, {
                children: "hubspot.owners"
              }), ", ", _jsx(_components.code, {
                children: "hubspot.pipelines"
              }), ", ", _jsx(_components.code, {
                children: "hubspot.pipelineStages"
              }), ", ", _jsx(_components.code, {
                children: "hubspot.properties"
              }), ", ", _jsx(_components.code, {
                children: "jsm.requestTypes"
              }), ", ", _jsx(_components.code, {
                children: "jsm.serviceDesks"
              }), ", ", _jsx(_components.code, {
                children: "microsoft.planner.plans"
              }), ", ", _jsx(_components.code, {
                children: "notion.databases"
              }), ", ", _jsx(_components.code, {
                children: "notion.pages"
              }), ", ", _jsx(_components.code, {
                children: "netsuite.recordTypes"
              }), ", ", _jsx(_components.code, {
                children: "netsuite.asyncTasks"
              }), ", ", _jsx(_components.code, {
                children: "pipedrive.pipelines"
              }), ", ", _jsx(_components.code, {
                children: "sharepoint.lists"
              }), ", ", _jsx(_components.code, {
                children: "trello.boards"
              }), ", ", _jsx(_components.code, {
                children: "zoho_desk.organizations"
              }), ", ", _jsx(_components.code, {
                children: "zoho_desk.departments"
              }), ", ", _jsx(_components.code, {
                children: "zoho_desk.agents"
              }), ", ", _jsx(_components.code, {
                children: "zoom.meetings"
              }), ", ", _jsx(_components.code, {
                children: "slack.channels"
              }), ", ", _jsx(_components.code, {
                children: "snowflake.databases"
              }), ", ", _jsx(_components.code, {
                children: "snowflake.schemas"
              }), ", ", _jsx(_components.code, {
                children: "snowflake.tables"
              }), ", ", _jsx(_components.code, {
                children: "snowflake.warehouses"
              }), ", ", _jsx(_components.code, {
                children: "snowflake.roles"
              }), ", ", _jsx(_components.code, {
                children: "snowflake.fileFormats"
              }), ", ", _jsx(_components.code, {
                children: "snowflake.procedures"
              }), ", ", _jsx(_components.code, {
                children: "slack.users"
              }), ", ", _jsx(_components.code, {
                children: "outlook.folders"
              }), ", ", _jsx(_components.code, {
                children: "outlook.calendars"
              }), ", ", _jsx(_components.code, {
                children: "microsoft.teams"
              }), ", ", _jsx(_components.code, {
                children: "microsoft.chats"
              }), ", ", _jsx(_components.code, {
                children: "microsoft.channels"
              }), ", ", _jsx(_components.code, {
                children: "microsoft.planner"
              }), ", ", _jsx(_components.code, {
                children: "onedrive.files"
              }), ", ", _jsx(_components.code, {
                children: "onedrive.folders"
              }), ", ", _jsx(_components.code, {
                children: "sharepoint.sites"
              }), ", ", _jsx(_components.code, {
                children: "microsoft.excel"
              }), ", ", _jsx(_components.code, {
                children: "microsoft.excel.drives"
              }), ", ", _jsx(_components.code, {
                children: "microsoft.excel.sheets"
              }), ", ", _jsx(_components.code, {
                children: "microsoft.word"
              }), ", ", _jsx(_components.code, {
                children: "wealthbox.contacts"
              }), ", ", _jsx(_components.code, {
                children: "jira.issues"
              }), ", ", _jsx(_components.code, {
                children: "jira.projects"
              }), ", ", _jsx(_components.code, {
                children: "jira.projectKeys"
              }), ", ", _jsx(_components.code, {
                children: "linear.projects"
              }), ", ", _jsx(_components.code, {
                children: "linear.teams"
              }), ", ", _jsx(_components.code, {
                children: "monday.boards"
              }), ", ", _jsx(_components.code, {
                children: "monday.groups"
              }), ", ", _jsx(_components.code, {
                children: "webflow.sites"
              }), ", ", _jsx(_components.code, {
                children: "webflow.collections"
              }), ", ", _jsx(_components.code, {
                children: "webflow.items"
              }), ", ", _jsx(_components.code, {
                children: "planetscale.databases"
              }), ", ", _jsx(_components.code, {
                children: "powerbi.workspaces"
              }), ", ", _jsx(_components.code, {
                children: "powerbi.datasets"
              }), ", ", _jsx(_components.code, {
                children: "powerbi.reports"
              }), ", ", _jsx(_components.code, {
                children: "planetscale.branches"
              }), ", ", _jsx(_components.code, {
                children: "planetscale.backups"
              }), ", ", _jsx(_components.code, {
                children: "planetscale.deployRequests"
              }), ", ", _jsx(_components.code, {
                children: "planetscale.savedDatabases"
              }), ", ", _jsx(_components.code, {
                children: "planetscale.savedBranches"
              }), ", ", _jsx(_components.code, {
                children: "planetscale.savedBackups"
              }), ", ", _jsx(_components.code, {
                children: "planetscale.savedDeployRequests"
              }), ", ", _jsx(_components.code, {
                children: "cloudwatch.logGroups"
              }), ", ", _jsx(_components.code, {
                children: "cloudwatch.logStreams"
              }), ", ", _jsx(_components.code, {
                children: "cloudwatch.savedLogGroups"
              }), ", ", _jsx(_components.code, {
                children: "cloudwatch.savedLogStreams"
              }), ", ", _jsx(_components.code, {
                children: "imap.mailboxes"
              }), ", ", _jsx(_components.code, {
                children: "mcp.tools"
              }), ", ", _jsx(_components.code, {
                children: "managedAgent.agents"
              }), ", ", _jsx(_components.code, {
                children: "managedAgent.environments"
              }), ", ", _jsx(_components.code, {
                children: "managedAgent.vaults"
              }), ", ", _jsx(_components.code, {
                children: "managedAgent.memoryStores"
              }), ", ", _jsx(_components.code, {
                children: "knowledge.documents"
              }), ", ", _jsx(_components.code, {
                children: "sim.workflows"
              }), ", ", _jsx(_components.code, {
                children: "table.columns"
              }), ", ", _jsx(_components.code, {
                children: "table.outputColumns"
              }), ", ", _jsx(_components.code, {
                children: "workspace.secretNames"
              }), ", ", _jsx(_components.code, {
                children: "workspace.sandboxes"
              }), ", ", _jsx(_components.code, {
                children: "providers.ollamaEmbeddingModels"
              }), ", ", _jsx(_components.code, {
                children: "providers.openrouterEmbeddingModels"
              }), "."]
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "--context <json|@file>"
              })
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Only the dependencies declared by the selector, such as oauthCredential and channelId. Missing OAuth connections require human authorization. Defaults to {}. (JSON, or @path / @- to read a file or stdin)."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "--search <value>"
              })
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Provider option search text."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "--cursor <value>"
              })
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Continue from nextCursor returned by a previous result."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "--limit <n>"
              })
            }), _jsx(_components.td, {
              children: "No"
            }), _jsxs(_components.td, {
              children: ["Maximum items to return (0 for everything). Defaults to ", _jsx(_components.code, {
                children: "100"
              }), "."]
            })]
          })]
        })]
      })
    }), "\n", _jsxs(_components.p, {
      children: ["API request and response schemas: ", _jsx(_components.a, {
        href: "/api-reference/workspace-sync/listSelector",
        children: "listSelector"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "get-selector-option",
      children: "Get selector option"
    }), "\n", _jsx(_components.p, {
      children: "OAuth login or personal API key required."
    }), "\n", _jsx(_Fragment, {
      children: _jsx(_components.pre, {
        className: "shiki shiki-themes sim-light sim-dark",
        style: {
          "--shiki-light": "#1a1a1a",
          "--shiki-dark": "var(--docs-text)",
          "--shiki-light-bg": "#f3f3f3",
          "--shiki-dark-bg": "var(--docs-surface)"
        },
        children: _jsx(_components.code, {
          children: _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "sim"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " selectors"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " get"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " [options]"
            })]
          })
        })
      })
    }), "\n", _jsx(_components.p, {
      children: _jsx(_components.strong, {
        children: "Options"
      })
    }), "\n", _jsx(CommandTable, {
      children: _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Option"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "--selector-key <value>"
              })
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsxs(_components.td, {
              children: ["Registered selector key from an import or sync preview, such as ", _jsx(_components.code, {
                children: "gmail.labels"
              }), ". Accepted values: ", _jsx(_components.code, {
                children: "airtable.bases"
              }), ", ", _jsx(_components.code, {
                children: "airtable.tables"
              }), ", ", _jsx(_components.code, {
                children: "asana.workspaces"
              }), ", ", _jsx(_components.code, {
                children: "attio.lists"
              }), ", ", _jsx(_components.code, {
                children: "attio.objects"
              }), ", ", _jsx(_components.code, {
                children: "bigquery.datasets"
              }), ", ", _jsx(_components.code, {
                children: "bigquery.tables"
              }), ", ", _jsx(_components.code, {
                children: "bitbucket.workspaces"
              }), ", ", _jsx(_components.code, {
                children: "bitbucket.repositories"
              }), ", ", _jsx(_components.code, {
                children: "calcom.eventTypes"
              }), ", ", _jsx(_components.code, {
                children: "calcom.schedules"
              }), ", ", _jsx(_components.code, {
                children: "clickup.workspaces"
              }), ", ", _jsx(_components.code, {
                children: "clickup.spaces"
              }), ", ", _jsx(_components.code, {
                children: "clickup.folders"
              }), ", ", _jsx(_components.code, {
                children: "clickup.lists"
              }), ", ", _jsx(_components.code, {
                children: "coda.docs"
              }), ", ", _jsx(_components.code, {
                children: "coda.pages"
              }), ", ", _jsx(_components.code, {
                children: "coda.tables"
              }), ", ", _jsx(_components.code, {
                children: "coda.columns"
              }), ", ", _jsx(_components.code, {
                children: "coda.rows"
              }), ", ", _jsx(_components.code, {
                children: "coda.formulas"
              }), ", ", _jsx(_components.code, {
                children: "coda.controls"
              }), ", ", _jsx(_components.code, {
                children: "coda.folders"
              }), ", ", _jsx(_components.code, {
                children: "coda.permissions"
              }), ", ", _jsx(_components.code, {
                children: "confluence.spaces"
              }), ", ", _jsx(_components.code, {
                children: "confluence.spacesById"
              }), ", ", _jsx(_components.code, {
                children: "confluence.pages"
              }), ", ", _jsx(_components.code, {
                children: "google.tasks.lists"
              }), ", ", _jsx(_components.code, {
                children: "gauge.organizations"
              }), ", ", _jsx(_components.code, {
                children: "gauge.categories"
              }), ", ", _jsx(_components.code, {
                children: "gauge.topics"
              }), ", ", _jsx(_components.code, {
                children: "gauge.prompts"
              }), ", ", _jsx(_components.code, {
                children: "gauge.tags"
              }), ", ", _jsx(_components.code, {
                children: "gauge.answers"
              }), ", ", _jsx(_components.code, {
                children: "fivetran.groups"
              }), ", ", _jsx(_components.code, {
                children: "fivetran.connections"
              }), ", ", _jsx(_components.code, {
                children: "gmail.labels"
              }), ", ", _jsx(_components.code, {
                children: "google.calendar"
              }), ", ", _jsx(_components.code, {
                children: "google.drive"
              }), ", ", _jsx(_components.code, {
                children: "google.sheets"
              }), ", ", _jsx(_components.code, {
                children: "harmonic.savedSearches"
              }), ", ", _jsx(_components.code, {
                children: "jama.projects"
              }), ", ", _jsx(_components.code, {
                children: "jama.itemTypes"
              }), ", ", _jsx(_components.code, {
                children: "flow.projects"
              }), ", ", _jsx(_components.code, {
                children: "flow.categories"
              }), ", ", _jsx(_components.code, {
                children: "flow.branches"
              }), ", ", _jsx(_components.code, {
                children: "helpscout.mailboxes"
              }), ", ", _jsx(_components.code, {
                children: "helpscout.assignees"
              }), ", ", _jsx(_components.code, {
                children: "hubspot.lists"
              }), ", ", _jsx(_components.code, {
                children: "hubspot.owners"
              }), ", ", _jsx(_components.code, {
                children: "hubspot.pipelines"
              }), ", ", _jsx(_components.code, {
                children: "hubspot.pipelineStages"
              }), ", ", _jsx(_components.code, {
                children: "hubspot.properties"
              }), ", ", _jsx(_components.code, {
                children: "jsm.requestTypes"
              }), ", ", _jsx(_components.code, {
                children: "jsm.serviceDesks"
              }), ", ", _jsx(_components.code, {
                children: "microsoft.planner.plans"
              }), ", ", _jsx(_components.code, {
                children: "notion.databases"
              }), ", ", _jsx(_components.code, {
                children: "notion.pages"
              }), ", ", _jsx(_components.code, {
                children: "netsuite.recordTypes"
              }), ", ", _jsx(_components.code, {
                children: "netsuite.asyncTasks"
              }), ", ", _jsx(_components.code, {
                children: "pipedrive.pipelines"
              }), ", ", _jsx(_components.code, {
                children: "sharepoint.lists"
              }), ", ", _jsx(_components.code, {
                children: "trello.boards"
              }), ", ", _jsx(_components.code, {
                children: "zoho_desk.organizations"
              }), ", ", _jsx(_components.code, {
                children: "zoho_desk.departments"
              }), ", ", _jsx(_components.code, {
                children: "zoho_desk.agents"
              }), ", ", _jsx(_components.code, {
                children: "zoom.meetings"
              }), ", ", _jsx(_components.code, {
                children: "slack.channels"
              }), ", ", _jsx(_components.code, {
                children: "snowflake.databases"
              }), ", ", _jsx(_components.code, {
                children: "snowflake.schemas"
              }), ", ", _jsx(_components.code, {
                children: "snowflake.tables"
              }), ", ", _jsx(_components.code, {
                children: "snowflake.warehouses"
              }), ", ", _jsx(_components.code, {
                children: "snowflake.roles"
              }), ", ", _jsx(_components.code, {
                children: "snowflake.fileFormats"
              }), ", ", _jsx(_components.code, {
                children: "snowflake.procedures"
              }), ", ", _jsx(_components.code, {
                children: "slack.users"
              }), ", ", _jsx(_components.code, {
                children: "outlook.folders"
              }), ", ", _jsx(_components.code, {
                children: "outlook.calendars"
              }), ", ", _jsx(_components.code, {
                children: "microsoft.teams"
              }), ", ", _jsx(_components.code, {
                children: "microsoft.chats"
              }), ", ", _jsx(_components.code, {
                children: "microsoft.channels"
              }), ", ", _jsx(_components.code, {
                children: "microsoft.planner"
              }), ", ", _jsx(_components.code, {
                children: "onedrive.files"
              }), ", ", _jsx(_components.code, {
                children: "onedrive.folders"
              }), ", ", _jsx(_components.code, {
                children: "sharepoint.sites"
              }), ", ", _jsx(_components.code, {
                children: "microsoft.excel"
              }), ", ", _jsx(_components.code, {
                children: "microsoft.excel.drives"
              }), ", ", _jsx(_components.code, {
                children: "microsoft.excel.sheets"
              }), ", ", _jsx(_components.code, {
                children: "microsoft.word"
              }), ", ", _jsx(_components.code, {
                children: "wealthbox.contacts"
              }), ", ", _jsx(_components.code, {
                children: "jira.issues"
              }), ", ", _jsx(_components.code, {
                children: "jira.projects"
              }), ", ", _jsx(_components.code, {
                children: "jira.projectKeys"
              }), ", ", _jsx(_components.code, {
                children: "linear.projects"
              }), ", ", _jsx(_components.code, {
                children: "linear.teams"
              }), ", ", _jsx(_components.code, {
                children: "monday.boards"
              }), ", ", _jsx(_components.code, {
                children: "monday.groups"
              }), ", ", _jsx(_components.code, {
                children: "webflow.sites"
              }), ", ", _jsx(_components.code, {
                children: "webflow.collections"
              }), ", ", _jsx(_components.code, {
                children: "webflow.items"
              }), ", ", _jsx(_components.code, {
                children: "planetscale.databases"
              }), ", ", _jsx(_components.code, {
                children: "powerbi.workspaces"
              }), ", ", _jsx(_components.code, {
                children: "powerbi.datasets"
              }), ", ", _jsx(_components.code, {
                children: "powerbi.reports"
              }), ", ", _jsx(_components.code, {
                children: "planetscale.branches"
              }), ", ", _jsx(_components.code, {
                children: "planetscale.backups"
              }), ", ", _jsx(_components.code, {
                children: "planetscale.deployRequests"
              }), ", ", _jsx(_components.code, {
                children: "planetscale.savedDatabases"
              }), ", ", _jsx(_components.code, {
                children: "planetscale.savedBranches"
              }), ", ", _jsx(_components.code, {
                children: "planetscale.savedBackups"
              }), ", ", _jsx(_components.code, {
                children: "planetscale.savedDeployRequests"
              }), ", ", _jsx(_components.code, {
                children: "cloudwatch.logGroups"
              }), ", ", _jsx(_components.code, {
                children: "cloudwatch.logStreams"
              }), ", ", _jsx(_components.code, {
                children: "cloudwatch.savedLogGroups"
              }), ", ", _jsx(_components.code, {
                children: "cloudwatch.savedLogStreams"
              }), ", ", _jsx(_components.code, {
                children: "imap.mailboxes"
              }), ", ", _jsx(_components.code, {
                children: "mcp.tools"
              }), ", ", _jsx(_components.code, {
                children: "managedAgent.agents"
              }), ", ", _jsx(_components.code, {
                children: "managedAgent.environments"
              }), ", ", _jsx(_components.code, {
                children: "managedAgent.vaults"
              }), ", ", _jsx(_components.code, {
                children: "managedAgent.memoryStores"
              }), ", ", _jsx(_components.code, {
                children: "knowledge.documents"
              }), ", ", _jsx(_components.code, {
                children: "sim.workflows"
              }), ", ", _jsx(_components.code, {
                children: "table.columns"
              }), ", ", _jsx(_components.code, {
                children: "table.outputColumns"
              }), ", ", _jsx(_components.code, {
                children: "workspace.secretNames"
              }), ", ", _jsx(_components.code, {
                children: "workspace.sandboxes"
              }), ", ", _jsx(_components.code, {
                children: "providers.ollamaEmbeddingModels"
              }), ", ", _jsx(_components.code, {
                children: "providers.openrouterEmbeddingModels"
              }), "."]
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "--context <json|@file>"
              })
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Only the dependencies declared by the selector, such as oauthCredential and channelId. Missing OAuth connections require human authorization. Defaults to {}. (JSON, or @path / @- to read a file or stdin)."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "--id <value>"
              })
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Provider option ID to resolve with the same selector and declared context."
            })]
          })]
        })]
      })
    }), "\n", _jsxs(_components.p, {
      children: ["API request and response schemas: ", _jsx(_components.a, {
        href: "/api-reference/workspace-sync/getSelector",
        children: "getSelector"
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
