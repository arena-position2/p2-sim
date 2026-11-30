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
    children: [_jsx(_components.p, {
      children: "Ask Sim to create a knowledge base, add source documents, or search existing content. Use a knowledge base for documents retrieved by meaning, such as support policies or product guides. Access and permitted operations follow workspace and organization policy."
    }), "\n", _jsx(_components.h2, {
      id: "creating-knowledge-bases",
      children: "Create a knowledge base"
    }), "\n", _jsx(_components.p, {
      children: "Name the base and describe the content it should hold:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Create a Product Docs knowledge base for our product documentation.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Create a knowledge base from our sales playbook and configure the outbound workflow to search it.\""
      }), "\n"]
    }), "\n", _jsx(_components.h2, {
      id: "adding-documents",
      children: "Add and process documents"
    }), "\n", _jsx(_components.p, {
      children: "Attach a supported file, paste text, or provide an accessible URL:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Add this PDF to Product Docs.\" Attach the PDF."
      }), "\n", _jsx(_components.li, {
        children: "\"Add this text to Support KB as a new document: [content].\""
      }), "\n", _jsx(_components.li, {
        children: "\"Fetch [URL] and add its content to competitive intelligence.\""
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "PDFs, Markdown, plain text, and content fetched from web pages can be ingested. Sim can help process and index the documents. Content is searchable only after processing completes successfully and the document is enabled."
    }), "\n", _jsx(_components.p, {
      children: "Ask Sim to check the documents added by the request and report processing failures. A saved document or an accepted upload does not itself prove the content is indexed. If processing fails, inspect the error and retry after fixing the cause."
    }), "\n", _jsx(_components.p, {
      children: "Chat attachments stay with their conversation. Adding one to a knowledge base is a separate request; it does not automatically save a reusable workspace file."
    }), "\n", _jsx(_components.h2, {
      id: "querying-knowledge-bases",
      children: "Search the content"
    }), "\n", _jsx(_components.p, {
      children: "Specify the knowledge base and question:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"What does Product Docs say about refunds?\""
      }), "\n", _jsx(_components.li, {
        children: "\"Search Support KB for SSO setup errors.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Compare Pro and Enterprise features using the product docs.\""
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Sim retrieves matching content to answer the question. Check that the returned evidence comes from the intended documents; a partial search or no matches does not establish that the base contains no relevant information."
    }), "\n", _jsx(_components.p, {
      children: "Chat can mask tracked secret values or omit documents, passages, and tag values it cannot safely check, even when indexing and access checks pass. Document-list counts can still describe the underlying collection. Check the knowledge base directly when expected content is unavailable to Chat."
    }), "\n", _jsx(_components.h2, {
      id: "connectors",
      children: "Keep sources updated"
    }), "\n", _jsx(_components.p, {
      children: "Connectors sync documents from external services on a configured schedule. Ask Sim to create or update the connection, or run a sync, using an available credential and the source you want:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Sync the support page tree from Notion into Support KB.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Connect the onboarding folder in Google Drive to the customer success knowledge base.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Sync this GitHub repository's documentation into Product Docs.\""
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Supported sources also include cloud storage such as Dropbox and OneDrive, wikis and issue trackers such as Confluence and Jira, and CRM records such as HubSpot and Salesforce. See the ", _jsx(_components.a, {
        href: "/knowledgebase/connectors",
        children: "connector guide"
      }), " for the current source list, setup requirements, and sync frequency options."]
    }), "\n", _jsx(_components.p, {
      children: "New and changed content becomes searchable after syncing and processing. Source removals are reconciled during sync; they are not guaranteed to disappear on every run. Check connector status and errors if the knowledge base appears out of date. Search remains subject to the caller's access permissions."
    }), "\n", _jsx(_components.h2, {
      id: "using-knowledge-bases-in-workflows",
      children: "Use a knowledge base in a workflow"
    }), "\n", _jsx(_components.p, {
      children: "Ask Sim to configure one of these retrieval paths:"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Add ", _jsx(_components.strong, {
          children: "Knowledge Search"
        }), " to an Agent block's tools and select the knowledge base."]
      }), "\n", _jsx(_components.li, {
        children: "Add a Knowledge block before the Agent, select the base, and reference the search results in the Agent's prompt."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "The base must be accessible and its documents successfully indexed. Selecting a base does not grant access to documents withheld by policy."
    }), "\n", _jsxs(_components.p, {
      children: ["A workflow can also add documents through ", _jsx(_components.strong, {
        children: "Knowledge Create Document"
      }), " or ", _jsx(_components.strong, {
        children: "Knowledge Upsert Document"
      }), ". Configure the intended base and content, then verify that processing completes before relying on retrieval."]
    }), "\n", _jsx(_components.h2, {
      id: "managing-knowledge-bases",
      children: "Manage documents and bases"
    }), "\n", _jsx(_components.p, {
      children: "Ask Sim to inspect the inventory or remove specific content:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"List knowledge bases in this workspace.\""
      }), "\n", _jsx(_components.li, {
        children: "\"How many documents are in Support KB?\""
      }), "\n", _jsx(_components.li, {
        children: "\"Remove the outdated pricing document from Product Docs.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Delete the old-competitive-intel knowledge base.\""
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Document deletion cannot be reversed by restoring the knowledge base. For connector-managed content, correct the source and sync it again rather than editing its indexed chunks."
    }), "\n", _jsx(_components.h2, {
      id: "private-knowledge-graphs",
      children: "Private knowledge graphs"
    }), "\n", _jsxs(_components.p, {
      children: ["On deployments that enable this restricted capability, eligible platform administrators with ", _jsx(_components.strong, {
        children: "Super admin mode"
      }), " enabled can open ", _jsx(_components.strong, {
        children: "Knowledge graphs"
      }), " in organization settings. These private Chat memory graphs are separate from the workspace knowledge bases described above."]
    }), "\n", _jsxs(_components.p, {
      children: ["Select ", _jsx(_components.strong, {
        children: "New graph"
      }), ", enter a name, and choose ", _jsx(_components.strong, {
        children: "Create and activate"
      }), ", or choose ", _jsx(_components.strong, {
        children: "Make active"
      }), " beside an existing graph. Graph names can have 1–100 characters and cannot be ", _jsx(_components.code, {
        children: "Default"
      }), " in any capitalization. The ", _jsx(_components.strong, {
        children: "Default"
      }), " graph preserves the original memory."]
    }), "\n", _jsx(_components.p, {
      children: "Each graph is private to you in that organization. The active graph is selected for new chats in the organization and its workspaces; existing chats keep their original graph. Selecting or creating a graph keeps the other graphs and does not grant access to workspace knowledge-base documents."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/knowledgebase",
          children: "Knowledge bases"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/knowledgebase/connectors",
          children: "Connectors"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/knowledgebase/using-in-workflows",
          children: "Using knowledge bases in workflows"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/knowledgebase/debugging-retrieval",
          children: "Debugging retrieval"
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
