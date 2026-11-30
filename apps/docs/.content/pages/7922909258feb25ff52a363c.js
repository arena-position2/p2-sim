import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import __docsImage0 from "@/public/static/docs-captures/files-markdown.webp";
import {Image} from '@/components/ui/image';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    h2: "h2",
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
    children: [_jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Files"
      }), " stores your workspace's documents and media. Ask Sim to create, summarize, or edit a file, and open it beside the conversation to review the result. See ", _jsx(_components.a, {
        href: "/chat/files",
        children: "Files in Chat"
      }), " for attachments and supported formats."]
    }), "\n", _jsx(Image, {
      variant: "overview",
      src: __docsImage0,
      alt: "Sim reviewing a release brief in Chat, with its Markdown checklist, owner table, and JSON code block open beside the conversation",
      width: 2400,
      height: 1200,
      background: "architecture"
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.a, {
        href: "/tables",
        children: "Tables"
      }), " for structured rows and fields, and a ", _jsx(_components.a, {
        href: "/knowledgebase",
        children: "knowledge base"
      }), " when an agent needs to search across documents. Adding a file to Files does not automatically add it to a knowledge base."]
    }), "\n", _jsx(_components.h2, {
      id: "upload-or-create-a-file",
      children: "Upload or create a file"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Files"
        }), " in the workspace sidebar."]
      }), "\n", _jsxs(_components.li, {
        children: ["Select ", _jsx(_components.strong, {
          children: "Upload"
        }), ", or drag files into the list. Open a folder first to upload into it."]
      }), "\n", _jsxs(_components.li, {
        children: ["Select ", _jsx(_components.strong, {
          children: "New file"
        }), " to create a Markdown document, or ", _jsx(_components.strong, {
          children: "New folder"
        }), " to organize files."]
      }), "\n", _jsx(_components.li, {
        children: "Open a file to view it. Members with edit access can edit supported text files."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Workspace uploads support files up to 5 GiB each, subject to available workspace storage. This storage limit does not mean every viewer, workflow block, or external service can process a file that size. See ", _jsx(_components.a, {
        href: "/files/passing-files#file-limits",
        children: "file limits"
      }), " before using a large file in a workflow."]
    }), "\n", _jsx(_components.h2, {
      id: "preview-edit-and-download",
      children: "Preview, edit, and download"
    }), "\n", _jsx(_components.p, {
      children: "The viewer depends on the file's format, size, and your access:"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Format"
          }), _jsx(_components.th, {
            children: "Available view"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Markdown"
          }), _jsx(_components.td, {
            children: "Rich editing, with source editing when rich editing cannot preserve the document"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Text and code"
          }), _jsx(_components.td, {
            children: "Text editor"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "CSV, HTML, SVG, Mermaid, and chart files"
          }), _jsx(_components.td, {
            children: "Format-specific previews; supported text files can also be edited"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "PDF, DOCX, PPTX, and XLSX"
          }), _jsx(_components.td, {
            children: "Document, slide, or spreadsheet preview"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Common images, audio, and video"
          }), _jsx(_components.td, {
            children: "Image view or browser playback"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Unsupported formats"
          }), _jsx(_components.td, {
            children: "Download the file to open it elsewhere"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["HEIC and HEIF previews use server conversion. TIFF files are download-only. Browser media support and viewer size limits still apply. See ", _jsx(_components.a, {
        href: "/files/editor",
        children: "Editor"
      }), " for Markdown formatting, source editing, and export behavior."]
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.strong, {
        children: "Download"
      }), " in the file menu or viewer. Downloading multiple files or a folder produces a ZIP archive, subject to the ", _jsx(_components.a, {
        href: "/api-reference/files/bulkDownloadFiles",
        children: "archive download limits"
      }), ". A generated document's download can contain rendered bytes whose size and type differ from its stored generation source."]
    }), "\n", _jsx(_components.h2, {
      id: "organize-files",
      children: "Organize files"
    }), "\n", _jsxs(_components.p, {
      children: ["Use folders to group related files. The list can be searched, filtered, and sorted by properties such as type, size, owner, and last update. Open a file's menu to ", _jsx(_components.strong, {
        children: "Rename"
      }), ", ", _jsx(_components.strong, {
        children: "Move to"
      }), ", or ", _jsx(_components.strong, {
        children: "Pin"
      }), " it."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Delete"
      }), " removes the file from active Files and makes it eligible for the workspace's deletion lifecycle. Recovery and later cleanup depend on the effective ", _jsx(_components.a, {
        href: "/platform/enterprise/data-retention",
        children: "data retention policy"
      }), "; deletion does not promise immediate removal of every stored byte."]
    }), "\n", _jsx(_components.h2, {
      id: "access-and-sharing",
      children: "Access and sharing"
    }), "\n", _jsx(_components.p, {
      children: "Workspace files are private to members and callers with the required workspace access. Read access allows viewing and downloading; write access is required to upload, create, edit, rename, move, or delete files. Enterprise permission groups can restrict Files and sharing."
    }), "\n", _jsx(_components.p, {
      children: "To share a file outside the workspace:"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open its menu and select ", _jsx(_components.strong, {
          children: "Share"
        }), "."]
      }), "\n", _jsx(_components.li, {
        children: "Choose an available access mode."
      }), "\n", _jsxs(_components.li, {
        children: ["Select ", _jsx(_components.strong, {
          children: "Share"
        }), ", then ", _jsx(_components.strong, {
          children: "Copy link"
        }), "."]
      }), "\n"]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Access mode"
          }), _jsx(_components.th, {
            children: "Who can view and download"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Public"
            })
          }), _jsx(_components.td, {
            children: "Anyone with the link"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Password"
            })
          }), _jsx(_components.td, {
            children: "Anyone with the link and password"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Email"
            })
          }), _jsx(_components.td, {
            children: "Allowed emails or domains after verification with a one-time code"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "SSO"
            })
          }), _jsx(_components.td, {
            children: "Allowed emails signed in through SSO, when this mode is available"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["An administrator can disable public sharing or particular access modes. Sharing requires write access and a user identity; a workspace API key cannot enable a file share. To revoke a link, reopen ", _jsx(_components.strong, {
        children: "Share"
      }), " and select ", _jsx(_components.strong, {
        children: "Unshare"
      }), ". ", _jsx(_components.strong, {
        children: "Copy Link"
      }), " in the file menu copies the workspace URL; it does not enable public sharing."]
    }), "\n", _jsx(_components.h2, {
      id: "reuse-files-in-agents",
      children: "Reuse files in agents"
    }), "\n", _jsxs(_components.p, {
      children: ["A workflow can read a workspace file when its execution identity has access. See ", _jsx(_components.a, {
        href: "/files/using-in-workflows",
        children: "Using files in workflows"
      }), " for a read → summarize → save example."]
    }), "\n", _jsxs(_components.p, {
      children: ["A file produced during a workflow run can remain an execution artifact without appearing in Files. ", _jsx(_components.a, {
        href: "/files/generating",
        children: "Save it to Files"
      }), " when later runs need it. Execution files follow the run's lifecycle and are not retained indefinitely."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.a, {
        href: "/chat/files",
        children: "Chat attachments"
      }), " stay private to the conversation until explicitly saved to workspace Files. Saving an attachment makes it a workspace resource; it does not create a public share link."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/files/editor",
          children: "Editor"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/files/using-in-workflows",
          children: "Using files in workflows"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/files/generating",
          children: "Generating files"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/files/passing-files",
          children: "Passing files"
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
