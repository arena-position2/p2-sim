import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import __docsImage0 from "@/public/static/docs-captures/files.webp";
import {Image} from '@/components/ui/image';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    blockquote: "blockquote",
    code: "code",
    h2: "h2",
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
      children: "Ask Sim to read an attachment, create a deliverable, or edit a workspace file. Name the output format and filename when you need a saved result. Supported generation and processing capabilities depend on your deployment."
    }), "\n", _jsx(Image, {
      variant: "overview",
      src: __docsImage0,
      alt: "Release notes open beside Chat, with Sim summarizing shipped work and next steps",
      width: 2400,
      height: 1000,
      background: "architecture"
    }), "\n", _jsx(_components.h2, {
      id: "uploading-files-to-the-workspace",
      children: "Attach and save files"
    }), "\n", _jsxs(_components.p, {
      children: ["Drag a supported file into the input, paste it, or select ", _jsx(_components.strong, {
        children: "Attach file"
      }), ". Chat supports images, PDFs, text and code files, JSON, XML, and other supported document formats."]
    }), "\n", _jsxs(_components.p, {
      children: ["Attachments are stored under ", _jsx(_components.code, {
        children: "uploads/"
      }), " and stay readable within the conversation. They do not automatically appear in workspace ", _jsx(_components.strong, {
        children: "Files"
      }), " or workflow file listings. Ask Sim to save a copy when you need a workspace file:"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Summarize this document and extract the action items.\" Attach the document."
      }), "\n", _jsx(_components.li, {
        children: "\"Create a table from this CSV.\" Attach the CSV."
      }), "\n", _jsx(_components.li, {
        children: "\"Add this PDF to the Product Docs knowledge base.\" Attach the PDF."
      }), "\n", _jsx(_components.li, {
        children: "\"Describe this design mockup and write code for the layout.\" Attach the image."
      }), "\n", _jsx(_components.li, {
        children: "\"Save this attachment to workspace Files as source-data.json.\""
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Sim can also download a file from an accessible URL: \"Download the JSON at [URL] and save it as source-data.json.\""
    }), "\n", _jsx(_components.p, {
      children: "A successful upload does not mean every format's contents have been parsed. For a file without a supported reader, Sim may need to process the original bytes with code. ZIP archives must be extracted before their contents can be read."
    }), "\n", _jsx(_components.p, {
      children: "Direct uploads are deliberate input and are not automatically scanned for secrets. For stored files, Chat can mask tracked secret values or withhold content it cannot safely check. Your viewer can still open a file that Chat cannot read or receive as a rendered preview. Creating or returning a sharing link through Chat can also be refused."
    }), "\n", _jsx(_components.h2, {
      id: "creating-documents",
      children: "Create a text file"
    }), "\n", _jsx(_components.p, {
      children: "Sim can write Markdown, plain text, code, CSV, and JSON files. Ask for the content and its destination:"
    }), "\n", _jsxs(_components.blockquote, {
      children: ["\n", _jsx(_components.p, {
        children: "Create test-accounts.csv with name, email, and plan tier columns. Save it to workspace Files."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Saved workspace files appear in ", _jsx(_components.strong, {
        children: "Files"
      }), " and can open in the resource panel. Text edits can appear as Sim writes; generated binary documents and media appear when their artifacts are ready."]
    }), "\n", _jsx(_components.h2, {
      id: "editing-existing-files",
      children: "Edit an existing file"
    }), "\n", _jsxs(_components.p, {
      children: ["Select the file through an ", _jsx(_components.code, {
        children: "@"
      }), "-mention or the ", _jsx(_components.strong, {
        children: "+"
      }), " menu. It opens beside the conversation so you can review the edits. Describe the change:"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Update the pricing section with these new tiers: [details].\""
      }), "\n", _jsx(_components.li, {
        children: "\"Refactor this Python script to use async/await.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Shorten this report's introduction and keep its findings intact.\""
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Name the existing file when you want Sim to update it rather than create another copy. Editing requires the relevant file access."
    }), "\n", _jsx(_components.h2, {
      id: "presentations",
      children: "Generate documents and presentations"
    }), "\n", _jsxs(_components.p, {
      children: ["Specify a binary format such as ", _jsx(_components.code, {
        children: ".pptx"
      }), ", ", _jsx(_components.code, {
        children: ".docx"
      }), ", ", _jsx(_components.code, {
        children: ".pdf"
      }), ", or ", _jsx(_components.code, {
        children: ".xlsx"
      }), " when you need it. Availability depends on the configured document and sandbox capabilities. A request for a document can otherwise be fulfilled as Markdown."]
    }), "\n", _jsx(_components.p, {
      children: "For presentations, include the audience, slide count, and contents:"
    }), "\n", _jsxs(_components.blockquote, {
      children: ["\n", _jsx(_components.p, {
        children: "Create an eight-slide Q3 review as q3-review.pptx for the product team, covering growth, retention, and roadmap."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Ask Sim to save the final file to the workspace. Open it to review the content and layout, then download it from the resource panel or ", _jsx(_components.strong, {
        children: "Files"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "images",
      children: "Generate or edit an image"
    }), "\n", _jsx(_components.p, {
      children: "Describe the subject, style, size or aspect ratio, and intended use:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Generate a feature announcement banner with a dark background and clean typography.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Create a social card with this blog title and author name: [details].\""
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["For a variation, attach an image or reference a workspace image: \"Generate a version of this banner with a blue color scheme instead of green.\" Saved generated images appear in workspace ", _jsx(_components.strong, {
        children: "Files"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "charts-and-visualizations",
      children: "Create charts and diagrams"
    }), "\n", _jsx(_components.p, {
      children: "Reference the data and name the chart you need:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Plot workflow run counts from the metrics table as a weekly bar chart.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Create a line chart of token usage over the past 30 days from this data: [data].\""
      }), "\n", _jsx(_components.li, {
        children: "\"Show the distribution of lead sources from the leads table as a pie chart.\""
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Sim can also create diagrams from a description, such as the webhook pipeline's data flow or a horizontal version of an existing diagram. Ask for a code-based diagram when exact labels and structure matter. Save the chart or visualization as a file, then inspect it in the resource panel."
    }), "\n", _jsx(_components.h2, {
      id: "calculations-data-processing",
      children: "Process data"
    }), "\n", _jsx(_components.p, {
      children: "Sim can run code for calculations and one-off transformations:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "\"Extract records from this JSON where status is 'failed'.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Calculate p95 latency from these timing values: [values].\""
      }), "\n", _jsx(_components.li, {
        children: "\"Convert these Unix timestamps to ISO 8601.\""
      }), "\n", _jsx(_components.li, {
        children: "\"Deduplicate this email list without case sensitivity.\""
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Results can be returned in the chat. Ask Sim to save a file when you need to reuse them. The Chat workbench holds temporary computation files while its session exists; those files become workspace files only when explicitly saved or exported. Code outputs written to the per-call ", _jsx(_components.code, {
        children: "SIM_OUTPUT_DIR"
      }), " are exported to workspace ", _jsx(_components.strong, {
        children: "Files"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "If a requested stored file, folder input, or table snapshot is withheld, the code does not run. Check the excluded-input report before trying again. Later calls without that input remain available."
    }), "\n", _jsx(_components.h2, {
      id: "file-viewer-modes",
      children: "View and reuse files"
    }), "\n", _jsx(_components.p, {
      children: "The viewer depends on the file type and your access:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "File"
          }), _jsx(_components.th, {
            children: "Viewing and editing"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Markdown"
          }), _jsx(_components.td, {
            children: "Read and edit in place"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Supported text with a rendered preview, such as HTML"
          }), _jsxs(_components.td, {
            children: ["Use ", _jsx(_components.strong, {
              children: "Edit Mode"
            }), ", ", _jsx(_components.strong, {
              children: "Split Mode"
            }), ", or ", _jsx(_components.strong, {
              children: "Preview Mode"
            }), " when editing is allowed"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Images, PDFs, and supported Office files"
          }), _jsx(_components.td, {
            children: "Open the format's preview"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Unsupported files or files too large for an editor"
          }), _jsx(_components.td, {
            children: "Download the file or ask Sim to process it"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Workspace files can be read with a File block or passed as workflow inputs. A chat attachment must first be saved to workspace ", _jsx(_components.strong, {
        children: "Files"
      }), " when the workflow needs a reusable workspace file."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/files",
          children: "Files"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/files/editor",
          children: "File editor"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/files/generating",
          children: "Generating files"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/files/using-in-workflows",
          children: "Using files in workflows"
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
