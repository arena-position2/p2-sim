import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    h3: "h3",
    li: "li",
    p: "p",
    ul: "ul",
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: [_jsxs(_components.p, {
      children: ["Ask Sim to create a workspace table, inspect its data, or change rows. Reference the table by name or with an ", _jsx(_components.code, {
        children: "@"
      }), "-mention. Tables can open in Chat's resource panel for review."]
    }), "\n", _jsx(_components.p, {
      children: "Table reads, writes, creation, and exports follow your workspace access and organization policy. Storage and row limits depend on the plan and deployment configuration."
    }), "\n", _jsx(_components.h2, {
      id: "creating-tables",
      children: "Create or import a table"
    }), "\n", _jsx(_components.p, {
      children: "Describe the columns and types, or attach a CSV for Sim to import:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Create a leads table with name, email, company, status, and created date columns.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Create a table matching this CSV.\" Attach the file."
      }), "\n", _jsx(_components.li, {
        children: "\"Create an errors table with message and workflow text columns, a timestamp date column, and a resolved boolean.\""
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Inspect the schema and imported rows before using the table in an agent. Specify unique or required columns when the data needs those constraints."
    }), "\n", _jsx(_components.h2, {
      id: "querying-data",
      children: "Query data"
    }), "\n", _jsx(_components.p, {
      children: "Name the table, fields, filters, and time range:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"How many leads have status 'qualified'?\""
      }), "\n", _jsx(_components.li, {
        children: "\"Show leads from the past seven days with score above 0.8.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Find duplicate emails in the contacts table.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Calculate conversion from 'contacted' to 'meeting booked' in this month's pipeline data.\""
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Sim can query the matching rows and compute summaries. It can also read multiple tables and combine their results: describe the relationship, such as matching ", _jsx(_components.code, {
        children: "company_id"
      }), " between contacts and companies. This does not create a persistent join between the tables."]
    }), "\n", _jsx(_components.p, {
      children: "Chat can mask tracked secret values or omit rows and selected cells it cannot safely check. Matching-row totals and pagination cursors still describe the database query; a shorter response does not prove that every match was shown. Summaries based on returned rows can be incomplete."
    }), "\n", _jsx(_components.p, {
      children: "Large reads may need pagination or an export. Name the subset you need instead of requesting every row when a filter can answer the question."
    }), "\n", _jsx(_components.h2, {
      id: "adding-and-updating-rows",
      children: "Add or update rows"
    }), "\n", _jsx(_components.p, {
      children: "Provide values by column name. For bulk changes, state the condition:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: ["\"Add a leads row with company=Acme Corp, email=", _jsx(_components.a, {
          href: "mailto:jane@acme.com",
          children: "jane@acme.com"
        }), ", and status=pending.\""]
      }), "\n", _jsx(_components.li, {
        children: "\"Mark queue rows as processed where createdAt is before today.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Set price to 49 for rows where tier is 'pro'.\""
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "createdAt"
      }), " is the built-in creation timestamp. Use the actual custom column name when you mean a separate date field."]
    }), "\n", _jsx(_components.p, {
      children: "Review the affected records and ask Sim to verify the updated values. Table writes can also trigger configured workflow automation."
    }), "\n", _jsx(_components.p, {
      children: "A write can be saved even when its returned row is withheld from Chat. Inspect the table before repeating a change whose result could not be shown."
    }), "\n", _jsx(_components.h3, {
      id: "delete-rows",
      children: "Delete rows"
    }), "\n", _jsx(_components.p, {
      children: "Deleting rows removes their stored data. Identify the table and condition before asking for a destructive action:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Delete all rows in the test_events table.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Delete contacts with status 'test' from the contacts table.\""
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Removing rows does not undo external actions previously performed by workflows using them."
    }), "\n", _jsx(_components.h2, {
      id: "exporting",
      children: "Export data"
    }), "\n", _jsx(_components.p, {
      children: "Export the whole table or a filtered subset as CSV:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Export the leads table as leads.csv in workspace Files.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Export pipeline rows where status is 'closed' and save them as closed-deals.csv.\""
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Wait for the export to complete, then inspect its row count and download the file. A CSV created from rows returned to Chat can omit rows unavailable to Chat. Use the table's own export control when you need an authorized export of the stored data. A saved workspace CSV can be referenced by other workflows."
    }), "\n", _jsx(_components.h2, {
      id: "using-tables-in-workflows",
      children: "Use a table in a workflow"
    }), "\n", _jsx(_components.p, {
      children: "Ask Sim to configure a Table block or tool with the intended table and operation, or select the table in the workflow builder. The table must be available to the workflow's execution context; naming it in Chat does not replace the block's configuration."
    }), "\n", _jsxs(_components.p, {
      children: ["For per-row enrichment, ask Sim to connect a deployed workflow to table columns so its outputs populate each row. See ", _jsx(_components.a, {
        href: "/tables/workflow-columns",
        children: "workflow columns"
      }), " for dependencies and execution behavior."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/tables",
          children: "Tables"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/tables/using-in-workflows",
          children: "Using tables in workflows"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/integrations/table",
          children: "Table integration"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/chat/files",
          children: "Files and documents in Chat"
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
