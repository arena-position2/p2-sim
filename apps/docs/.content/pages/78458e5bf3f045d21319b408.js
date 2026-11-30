import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import __docsImage0 from "@/public/static/docs-captures/files-formatting.webp";
import __docsImage1 from "@/public/static/docs-captures/files-table.webp";
import __docsImage2 from "@/public/static/docs-captures/files-code.webp";
import {Image} from '@/components/ui/image';
function _createMdxContent(props) {
  const _components = {
    a: "a",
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
    children: [_jsxs(_components.p, {
      children: ["Open a Markdown document beside ", _jsx(_components.a, {
        href: "/chat/files",
        children: "Chat"
      }), " or from ", _jsx(_components.strong, {
        children: "Files"
      }), " to read or edit it. Ask Sim to create a document, or select ", _jsx(_components.strong, {
        children: "New file"
      }), " in Files. Rich editing requires edit access and supported document size and syntax; files remain stored as Markdown."]
    }), "\n", _jsx(_components.h2, {
      id: "formatting-text",
      children: "Formatting text"
    }), "\n", _jsxs(_components.p, {
      children: ["Select text to open the formatting toolbar for bold, italic, strikethrough, inline code, and links. You can also type Markdown, such as ", _jsx(_components.code, {
        children: "**bold**"
      }), " and ", _jsx(_components.code, {
        children: "*italic*"
      }), ". A link's hover card lets you open, copy, edit, or remove it."]
    }), "\n", _jsx(Image, {
      src: __docsImage0,
      alt: "Selected text in the Markdown editor with the text style, bold, italic, link, and more formatting controls",
      width: 900,
      height: 340,
      variant: "detail",
      background: "architecture"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Action"
          }), _jsx(_components.th, {
            children: "Shortcut or Markdown"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Bold"
          }), _jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Cmd/Ctrl + B"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Italic"
          }), _jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Cmd/Ctrl + I"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Link selected text"
          }), _jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Cmd/Ctrl + K"
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Heading"
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "# "
            }), " through ", _jsx(_components.code, {
              children: "###### "
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Blockquote"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "> "
            })
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Divider"
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "---"
            })
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Bullet, numbered, and nested lists are supported. Task lists have checkboxes you can tick in the document when editing is allowed."
    }), "\n", _jsx(_components.h2, {
      id: "slash-menu-and-shortcuts",
      children: "Insert blocks"
    }), "\n", _jsxs(_components.p, {
      children: ["Type ", _jsx(_components.code, {
        children: "/"
      }), " at the start of a block or after whitespace to open the insertion menu. Choose a heading, list, table, code block, image, or another available block. The menu does not open inside tables, code blocks, inline code, or links."]
    }), "\n", _jsx(_components.h2, {
      id: "tables",
      children: "Tables"
    }), "\n", _jsx(_components.p, {
      children: "Insert a table from the slash menu. Select a cell to open the table toolbar, then add or remove rows and columns, or delete the table. The header row stays in place; you can edit its text. Column resizing and merged cells are not supported."
    }), "\n", _jsx(Image, {
      src: __docsImage1,
      alt: "A Markdown owner table with controls for adding a row, managing columns, and deleting the table",
      width: 1200,
      height: 460,
      variant: "detail",
      background: "architecture"
    }), "\n", _jsx(_components.h2, {
      id: "code-blocks",
      children: "Code blocks"
    }), "\n", _jsx(_components.p, {
      children: "Fenced code blocks have syntax highlighting, a language picker, line wrapping, and a copy button. Hover over the block or focus a control to reveal its toolbar."
    }), "\n", _jsx(Image, {
      src: __docsImage2,
      alt: "A highlighted JSON code block with language, line wrap, and copy controls",
      width: 1200,
      height: 400,
      variant: "detail",
      background: "architecture"
    }), "\n", _jsxs(_components.p, {
      children: ["Choose ", _jsx(_components.code, {
        children: "mermaid"
      }), " to render a diagram. Select ", _jsx(_components.strong, {
        children: "Show source"
      }), " when you need to edit its definition."]
    }), "\n", _jsx(_components.h2, {
      id: "images",
      children: "Images"
    }), "\n", _jsx(_components.p, {
      children: "Paste or drag an image into the document, or insert one from the slash menu. Drag a corner to resize it. Uploaded images are stored as files and referenced from the Markdown document."
    }), "\n", _jsx(_components.h2, {
      id: "markdown-fidelity",
      children: "Markdown fidelity"
    }), "\n", _jsxs(_components.p, {
      children: ["Rich editing can normalize Markdown syntax, such as changing ", _jsx(_components.code, {
        children: "_italic_"
      }), " to ", _jsx(_components.code, {
        children: "*italic*"
      }), " or a setext heading to a ", _jsx(_components.code, {
        children: "#"
      }), " heading. It does not promise byte-for-byte preservation of the entire document."]
    }), "\n", _jsx(_components.p, {
      children: "YAML frontmatter is kept separately and restored when the document is saved. Footnotes, HTML comments, and raw HTML constructs retain their source text. Preserving that source does not mean every HTML construct renders as a visual editing control."
    }), "\n", _jsxs(_components.p, {
      children: ["If a document cannot safely round-trip through rich editing, it opens with a read-only rich preview and an ", _jsx(_components.strong, {
        children: "Edit source"
      }), " action for members with edit access. Examples include hard line breaks inside headings, non-canonical HTML entities such as ", _jsx(_components.code, {
        children: "&copy;"
      }), ", and some reference or image constructs."]
    }), "\n", _jsxs(_components.p, {
      children: ["Rich editing supports up to 262,144 characters. ", _jsx(_components.strong, {
        children: "Edit source"
      }), " can open text files up to 50 MiB, but saving sends the entire content in a JSON request capped at 10 MiB, including encoding and escaping. Download or process files elsewhere when these limits prevent editing."]
    }), "\n", _jsx(_components.p, {
      children: "A file may also be temporarily read-only while Sim is writing it or the collaborative editor is connecting."
    }), "\n", _jsx(_components.h2, {
      id: "download-a-document",
      children: "Download a document"
    }), "\n", _jsxs(_components.p, {
      children: ["Select ", _jsx(_components.strong, {
        children: "Download"
      }), " in the viewer. For an open Markdown document, the download can use the visible snapshot without saving it or advancing the collaborative file. Downloading a snapshot is separate from saving changes to the workspace."]
    }), "\n", _jsxs(_components.p, {
      children: ["When a Markdown export includes eligible stored images, Sim downloads a ZIP containing the document and an ", _jsx(_components.code, {
        children: "assets/"
      }), " folder, with image references rewritten to those assets. An export without bundled assets is a Markdown file. Missing or oversized assets can retain their original links, so check the exported document before sharing it elsewhere."]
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
          href: "/files/using-in-workflows",
          children: "Using files in workflows"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/files/generating",
          children: "Generating files"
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
