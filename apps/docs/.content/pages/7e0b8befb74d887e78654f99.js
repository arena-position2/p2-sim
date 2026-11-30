import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {Callout} from '@/components/ui/callout';
import {Tab, Tabs} from '@/components/ui/tabs';
import {BlockPreview, WorkflowPreview, FUNCTION_RESHAPE_WORKFLOW, FUNCTION_VALIDATE_WORKFLOW} from '@/components/workflow-preview';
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
      children: ["The ", _jsx(_components.strong, {
        children: "Function block"
      }), " runs your own JavaScript, Python, or Shell code as one step of a workflow. Use it to reshape a value, run a calculation, call a CLI, or add logic no other block covers."]
    }), "\n", _jsx(BlockPreview, {
      type: "function"
    }), "\n", _jsx(_components.h2, {
      id: "reshape-an-api-response",
      children: "Reshape an API response"
    }), "\n", _jsx(WorkflowPreview, {
      workflow: FUNCTION_RESHAPE_WORKFLOW
    }), "\n", _jsxs(_components.p, {
      children: ["Fetch a response with an ", _jsx(_components.code, {
        children: "items"
      }), " array of user records, then return only active IDs:"]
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
          children: [_jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "const"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " data "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " <"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "api.data"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ">"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ";"
            })]
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "return data.items.filter((item) => item.active).map((item) => item.id);"
            })
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Later blocks read ", _jsx(_components.code, {
        children: "<extract.result>"
      }), " for a Function named ", _jsx(_components.strong, {
        children: "Extract"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "language-and-runtime",
      children: "Language and runtime"
    }), "\n", _jsxs(_components.p, {
      children: ["JavaScript without imports runs in the local isolated VM unless a special file-path reference requires a remote mount. JavaScript with ", _jsx(_components.code, {
        children: "import"
      }), " or ", _jsx(_components.code, {
        children: "require"
      }), ", Python, and Shell run in the configured remote provider. Local VM workers run within the Sim app container on self-hosted deployments."]
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Feature"
          }), _jsx(_components.th, {
            children: "JavaScript"
          }), _jsx(_components.th, {
            children: "Python"
          }), _jsx(_components.th, {
            children: "Shell"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Execution"
            })
          }), _jsx(_components.td, {
            children: "Local without imports or file-path mounts; remote otherwise"
          }), _jsx(_components.td, {
            children: "Always remote"
          }), _jsx(_components.td, {
            children: "Always remote"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Return a value"
            })
          }), _jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "return { … }"
            })
          }), _jsxs(_components.td, {
            children: ["Assign ", _jsx(_components.code, {
              children: "__sim_result__ = { … }"
            })]
          }), _jsxs(_components.td, {
            children: ["Print ", _jsx(_components.code, {
              children: "__SIM_RESULT__={…}"
            })]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "HTTP requests"
            })
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "fetch()"
            }), " built in"]
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "requests"
            }), " or ", _jsx(_components.code, {
              children: "httpx"
            })]
          }), _jsxs(_components.td, {
            children: [_jsx(_components.code, {
              children: "curl"
            }), " or an installed CLI"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.strong, {
              children: "Best for"
            })
          }), _jsx(_components.td, {
            children: "quick transforms and JSON"
          }), _jsx(_components.td, {
            children: "scripts, data science, charts, complex math"
          }), _jsx(_components.td, {
            children: "CLI workflows and system utilities"
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Python and Shell require a remote sandbox. They are enabled by default on sim.ai;\non a self-hosted instance, build and configure the provider's dedicated\n", _jsx(_components.a, {
        href: "/platform/enterprise/self-hosted",
        children: "Function base"
      }), " first. Python can return plots as images; you can also write image files under ", _jsx(_components.code, {
        children: "/tmp/sim/outputs"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["If no remote provider is configured, JavaScript without ", _jsx(_components.code, {
        children: "import"
      }), " or ", _jsx(_components.code, {
        children: "require"
      }), "\ncontinues to run in Sim's local isolated VM. Missing E2B or Daytona configuration\ndoes not disable that path. Remote-only code fails with an explicit configuration\nerror; Sim does not reinterpret Python or Shell as JavaScript."]
    }), "\n", _jsx(_components.p, {
      children: "The dedicated Function base has the same runtime and universal package contract\non E2B and Daytona. It includes this data-science stack; use a workspace sandbox\nwhen another dependency must be present:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Data and graphs:"
        }), " ", _jsx(_components.code, {
          children: "pandas"
        }), ", ", _jsx(_components.code, {
          children: "numpy"
        }), ", ", _jsx(_components.code, {
          children: "scipy"
        }), ", ", _jsx(_components.code, {
          children: "xarray"
        }), ", ", _jsx(_components.code, {
          children: "numba"
        }), ", ", _jsx(_components.code, {
          children: "networkx"
        })]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "ML and NLP:"
        }), " ", _jsx(_components.code, {
          children: "scikit-learn"
        }), ", ", _jsx(_components.code, {
          children: "gensim"
        }), ", ", _jsx(_components.code, {
          children: "nltk"
        }), ", ", _jsx(_components.code, {
          children: "spacy"
        }), ", ", _jsx(_components.code, {
          children: "textblob"
        })]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Plots and images:"
        }), " ", _jsx(_components.code, {
          children: "matplotlib"
        }), ", ", _jsx(_components.code, {
          children: "seaborn"
        }), ", ", _jsx(_components.code, {
          children: "plotly"
        }), ", ", _jsx(_components.code, {
          children: "bokeh"
        }), ", ", _jsx(_components.code, {
          children: "kaleido"
        }), ", ", _jsx(_components.code, {
          children: "pillow"
        }), ", ", _jsx(_components.code, {
          children: "opencv-python"
        }), ", ", _jsx(_components.code, {
          children: "scikit-image"
        }), ", ", _jsx(_components.code, {
          children: "imageio"
        }), ", ", _jsx(_components.code, {
          children: "tifffile"
        })]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Audio:"
        }), " ", _jsx(_components.code, {
          children: "librosa"
        }), ", ", _jsx(_components.code, {
          children: "soundfile"
        })]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Web, parsing, and files:"
        }), " ", _jsx(_components.code, {
          children: "requests"
        }), ", ", _jsx(_components.code, {
          children: "beautifulsoup4"
        }), ", ", _jsx(_components.code, {
          children: "lxml"
        }), ", ", _jsx(_components.code, {
          children: "openpyxl"
        }), ", ", _jsx(_components.code, {
          children: "xlrd"
        }), ", ", _jsx(_components.code, {
          children: "python-docx"
        }), ", ", _jsx(_components.code, {
          children: "xmltodict"
        }), ", ", _jsx(_components.code, {
          children: "PyYAML"
        }), ", ", _jsx(_components.code, {
          children: "tomlkit"
        }), ", ", _jsx(_components.code, {
          children: "simplejson"
        }), ", ", _jsx(_components.code, {
          children: "orjson"
        }), ", ", _jsx(_components.code, {
          children: "SQLAlchemy"
        })]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Math:"
        }), " ", _jsx(_components.code, {
          children: "sympy"
        })]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Application helpers:"
        }), " ", _jsx(_components.code, {
          children: "rich"
        }), ", ", _jsx(_components.code, {
          children: "typer"
        }), ", ", _jsx(_components.code, {
          children: "click"
        }), ", ", _jsx(_components.code, {
          children: "tqdm"
        }), ", ", _jsx(_components.code, {
          children: "Jinja2"
        }), ", ", _jsx(_components.code, {
          children: "pydantic"
        }), ", ", _jsx(_components.code, {
          children: "python-dateutil"
        }), ", ", _jsx(_components.code, {
          children: "pytz"
        }), ", ", _jsx(_components.code, {
          children: "psutil"
        }), ", ", _jsx(_components.code, {
          children: "filetype"
        }), ", ", _jsx(_components.code, {
          children: "python-slugify"
        }), ", ", _jsx(_components.code, {
          children: "parsedatetime"
        }), ", ", _jsx(_components.code, {
          children: "pytimeparse"
        })]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Generic CLIs:"
        }), " ", _jsx(_components.code, {
          children: "jq"
        }), ", ", _jsx(_components.code, {
          children: "yq"
        }), ", ", _jsx(_components.code, {
          children: "csvkit"
        }), ", ", _jsx(_components.code, {
          children: "zx"
        }), ", ", _jsx(_components.code, {
          children: "xmlstarlet"
        }), ", ", _jsx(_components.code, {
          children: "httpie"
        }), ", ", _jsx(_components.code, {
          children: "ripgrep"
        }), ", ", _jsx(_components.code, {
          children: "fd"
        }), ", ", _jsx(_components.code, {
          children: "bat"
        }), ", ", _jsx(_components.code, {
          children: "sqlite3"
        }), ", ", _jsx(_components.code, {
          children: "tar"
        }), ", ", _jsx(_components.code, {
          children: "gzip"
        }), ", ", _jsx(_components.code, {
          children: "bzip2"
        }), ", ZIP/XZ/7z, media/image tools, and standard network utilities"]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Vendor and service clients such as AWS CLI and GitHub CLI are not part of the\nuniversal base. Add them through the managed catalog. Database clients such as\nPostgreSQL, MySQL, and Redis can be added as system packages when available from\nthe configured Debian repositories."
    }), "\n", _jsx(_components.h2, {
      id: "configuration",
      children: "Configuration"
    }), "\n", _jsx(_components.h3, {
      id: "code",
      children: "Code"
    }), "\n", _jsxs(_components.p, {
      children: ["JavaScript is the default. The language field is part of the saved workflow and is\nnever removed when Sandbox configuration changes. Python remains available as a\nlanguage choice; Shell and custom Sandbox controls appear when a remote Function\nsandbox provider is enabled. Reference an earlier output directly, with no quotes\naround the tag, and read an environment variable with ", _jsx(_components.code, {
        children: "{{VAR}}"
      }), ":"]
    }), "\n", _jsxs(Tabs, {
      items: ['JavaScript', 'Python', 'Shell'],
      children: [_jsx(Tab, {
        value: "JavaScript",
        children: _jsx(_Fragment, {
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
              children: [_jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "const"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " data "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " <"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "api.data"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ">"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ";"
                })]
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "return data.items.filter((i) => i.active).map((i) => i.id);"
                })
              })]
            })
          })
        })
      }), _jsx(Tab, {
        value: "Python",
        children: _jsx(_Fragment, {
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
              children: [_jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "data "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " <"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "api"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "."
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "data"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ">"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "__sim_result__ "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " ["
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "item"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "["
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\"id\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "]"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " for"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " item "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "in"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " data"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "["
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\"items\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "]"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " if"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " item"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "["
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\"active\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "]]"
                })]
              })]
            })
          })
        })
      }), _jsx(Tab, {
        value: "Shell",
        children: _jsx(_Fragment, {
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
              children: [_jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "set"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " -euo"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " pipefail"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "active_ids"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "=$("
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "printf"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " '%s'"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " <"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "api.dat"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "a"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ">"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " |"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " jq"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " -c"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " '[.items[] | select(.active) | .id]'"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ")"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "printf"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " '__SIM_RESULT__=%s\\n'"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#0E7490",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "$active_ids"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\""
                })]
              })]
            })
          })
        })
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["JavaScript returns a value with ", _jsx(_components.code, {
        children: "return"
      }), ". Python runs as a normal module: assign the value for downstream blocks to ", _jsx(_components.code, {
        children: "__sim_result__"
      }), ". A full script with functions, imports, and an ", _jsx(_components.code, {
        children: "if __name__ == '__main__':"
      }), " guard works as written; legacy snippets with a top-level ", _jsx(_components.code, {
        children: "return"
      }), " remain supported. ", _jsx(_components.code, {
        children: "print()"
      }), " is logging and goes to ", _jsx(_components.code, {
        children: "stdout"
      }), " rather than becoming the result."]
    }), "\n", _jsxs(_components.p, {
      children: ["Shell returns structured data by printing a line beginning with ", _jsx(_components.code, {
        children: "__SIM_RESULT__="
      }), ". A valid JSON payload becomes an object, array, number, boolean, or string; a non-JSON payload becomes a string. The marker line is removed from ", _jsx(_components.code, {
        children: "stdout"
      }), ". Other command output remains available in ", _jsx(_components.code, {
        children: "stdout"
      }), "."]
    }), "\n", _jsx(_components.h3, {
      id: "secret-placeholders-in-code",
      children: "Secret placeholders in code"
    }), "\n", _jsx(_components.p, {
      children: "When an environment variable is the complete JavaScript or Python expression, prefer the unquoted form:"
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
        children: _jsx(_components.code, {
          children: _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "const"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " apiKey "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " {{"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "API_KEY"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "}};"
            })]
          })
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Existing quoted and embedded forms are also supported, including ", _jsx(_components.code, {
        children: "\"{{API_KEY}}\""
      }), ", ", _jsx(_components.code, {
        children: "\"Bearer {{API_KEY}}\""
      }), ", and placeholders in template literals. Function and Custom Tool code use the same compiler at the execution boundary. It binds the secret separately from the source instead of pasting plaintext into your code, so quotes, backslashes, newlines, and string values such as ", _jsx(_components.code, {
        children: "\"123\""
      }), " and ", _jsx(_components.code, {
        children: "\"true\""
      }), " retain their exact contents and do not become JavaScript or Python literals of another type."]
    }), "\n", _jsx(_components.h3, {
      id: "placeholders-are-always-strings",
      children: "Placeholders are always strings"
    }), "\n", _jsxs(_components.p, {
      children: ["A placeholder is bound as a value, never parsed as source. That is what keeps a secret from running as code — but it also means ", _jsx(_components.code, {
        children: "{{KEY}}"
      }), " always evaluates to a ", _jsx(_components.strong, {
        children: "string"
      }), ", whatever the value looks like. Convert it when your code needs another type:"]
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
          children: [_jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "const"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " retries "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " Number"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "({{"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "MAX_RETRIES"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "}});"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "const"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " enabled "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " {{"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "FEATURE_ON"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "}}"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " ==="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " 'true'"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ";"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "const"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " patterns "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " JSON"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "."
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "parse"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "({{"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "PATTERN_LIST"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "}});"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["In Python, use ", _jsx(_components.code, {
        children: "int()"
      }), ", ", _jsx(_components.code, {
        children: "== \"true\""
      }), ", and ", _jsx(_components.code, {
        children: "json.loads()"
      }), " the same way."]
    }), "\n", _jsx(_components.p, {
      children: "Two cases are easy to miss:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Booleans."
        }), " A bare ", _jsx(_components.code, {
          children: "if ({{FEATURE_ON}})"
        }), " tests string truthiness, so the string ", _jsx(_components.code, {
          children: "\"false\""
        }), " is truthy. Compare against ", _jsx(_components.code, {
          children: "'true'"
        }), " instead."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Lists and objects."
        }), " Store the value as JSON so you can parse it back. ", _jsx(_components.code, {
          children: "[\"^[A-Z]{2}-\\\\d{4}$\", \"^\\\\d{7,15}$\"]"
        }), " becomes an array; a JavaScript array of regex literals does not. It arrives as one long string, and iterating it walks character by character."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.a, {
        href: "/workflows/blocks/condition",
        children: "Condition"
      }), " blocks differ in one way: a number, boolean, or ", _jsx(_components.code, {
        children: "null"
      }), " value compares as a literal there, so ", _jsx(_components.code, {
        children: "{{MAX_RETRIES}} === 3"
      }), " is true. Every other value is a string, exactly as it is here."]
    }), "\n", _jsx(_components.p, {
      children: "JavaScript regex literals can contain a placeholder:"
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
        children: _jsx(_components.code, {
          children: _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "const"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " matcher "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " /"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "^"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#BE123C",
                "--shiki-dark": "var(--docs-red)"
              },
              children: "{{PATH_PATTERN}}"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "$"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "/"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "i"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ";"
            })]
          })
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "The value is interpreted as raw regex pattern text and the literal's flags are preserved. If you need the value matched literally rather than as a pattern, escape regex metacharacters before constructing the expression."
    }), "\n", _jsxs(_components.p, {
      children: ["In Shell, use the same ", _jsx(_components.code, {
        children: "{{KEY}}"
      }), " syntax and write ", _jsx(_components.code, {
        children: "\"{{KEY}}\""
      }), " when the value should remain one scalar argument. Bare placeholders remain supported for existing workflows and retain Bash's native unquoted behavior, including word splitting and regex-pattern semantics. Placeholders also work inside quoted heredocs without enabling unrelated shell expansion:"]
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
          children: [_jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "cat"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " >"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " /tmp/request.txt"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " <<"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "'REQUEST'"
            })]
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "Authorization: Bearer {{API_KEY}}"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "Home remains literal: $HOME"
            })
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "REQUEST"
            })
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Sim supplies the rendered heredoc privately while preserving the quoted delimiter's literal ", _jsx(_components.code, {
        children: "$VAR"
      }), ", backtick, and command-substitution behavior."]
    }), "\n", _jsx(_components.h2, {
      id: "outputs",
      children: "Outputs"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Output"
          }), _jsx(_components.th, {
            children: "What it is"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<function.result>"
            })
          }), _jsx(_components.td, {
            children: "The value your code returns (object, array, string, number, …)"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<function.stdout>"
            })
          }), _jsxs(_components.td, {
            children: ["Captured ", _jsx(_components.code, {
              children: "console.log()"
            }), ", ", _jsx(_components.code, {
              children: "print()"
            }), ", or Shell output, subject to the diagnostic limits below"]
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: _jsx(_components.code, {
              children: "<function.files>"
            })
          }), _jsxs(_components.td, {
            children: ["Files your code wrote to ", _jsx(_components.code, {
              children: "/tmp/sim/outputs"
            }), ", ready to attach or upload"]
          })]
        })]
      })]
    }), "\n", _jsxs(_components.p, {
      children: ["Local JavaScript stdout is truncated after 200,000 characters by default, with a ", _jsx(_components.code, {
        children: "[stdout truncated]"
      }), " marker. Operators can change that default with ", _jsx(_components.code, {
        children: "IVM_MAX_STDOUT_CHARS"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["Remote execution has a separate 10 MiB combined process-output budget for stdout, stderr, result text, and structured error text. Exceeding it fails the block. Export large remote results as files under ", _jsx(_components.code, {
        children: "/tmp/sim/outputs"
      }), "; the separate 20-file and 50 MiB export limits still apply."]
    }), "\n", _jsx(_components.h2, {
      id: "files",
      children: "Files"
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Reading."
      }), " Use an indexed file reference ending in ", _jsx(_components.code, {
        children: ".path"
      }), " to mount the file under ", _jsx(_components.code, {
        children: "/tmp/sim/inputs"
      }), ":"]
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
          children: [_jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "import"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " pandas "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "as"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " pd"
            })]
          }), "\n", _jsx(_components.span, {
            className: "line"
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "frame "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " pd"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "."
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "read_csv"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "(<"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "gmail"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "."
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "attachments"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "["
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "0"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "]."
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "path"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ">)"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "frame"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "."
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "describe"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "()."
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "to_csv"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "("
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "'/tmp/sim/outputs/summary.csv'"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ")"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: ".path"
      }), " is a special Function reference, not a field stored on the file object. It resolves to the file's location on the sandbox filesystem, so any language\ncan open it — pandas, ffmpeg, a CLI. It is the counterpart to ", _jsx(_components.code, {
        children: ".base64"
      }), ", which\ninlines the contents instead and works only in JavaScript. Both appear in the\nreference dropdown next to ", _jsx(_components.code, {
        children: ".name"
      }), " and ", _jsx(_components.code, {
        children: ".size"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.strong, {
        children: "Writing."
      }), " Anything your code writes to ", _jsx(_components.code, {
        children: "/tmp/sim/outputs"
      }), " comes back as\n", _jsx(_components.code, {
        children: "<function.files>"
      }), ", a list of file objects any file-accepting block takes directly —\nattach them to an email, upload them to storage, or save them to the workspace with\nthe File block. There is nothing to turn on."]
    }), "\n", _jsxs(_components.p, {
      children: ["The separate Function tool supports explicit ", _jsx(_components.code, {
        children: "outputSandboxPath"
      }), " exports. That tool option exports only the named paths and disables automatic directory harvesting for the call; it is not a field on the Function block."]
    }), "\n", _jsxs(_components.p, {
      children: ["Referencing ", _jsx(_components.code, {
        children: ".path"
      }), " runs the block in the remote sandbox, since the local\nJavaScript VM has no filesystem — expect the slower start of a remote run even for\nplain JavaScript. Referencing the file itself (", _jsx(_components.code, {
        children: "<gmail.attachments[0]>"
      }), ", ", _jsx(_components.code, {
        children: ".name"
      }), ",\n", _jsx(_components.code, {
        children: ".url"
      }), ") does not, and stays local. Up to 20 files come back per run, 50 MiB total,\nnested no more than 11 directories deep; a run that exceeds any of these fails\nrather than returning part of what your code wrote."]
    }), "\n", _jsx(Callout, {
      type: "warn",
      children: _jsx(_components.p, {
        children: "Returned files live with the execution rather than in your workspace, and a text\nfile containing a resolved secret value is refused rather than returned — there is\nnowhere on an execution file to record that it carries one. Keep secrets out of execution-file exports. For an explicitly authorized persistent destination, use a compatible workspace File action; the separate Function tool also has workspace output controls."
      })
    }), "\n", _jsx(_components.h2, {
      id: "sandboxes",
      children: "Sandboxes"
    }), "\n", _jsx(_components.p, {
      children: "A sandbox is a named environment your workspace maintains: a language, a list of\npip or npm dependencies, optional Debian/APT system packages, and optional managed\nCLI tools. Select one on a Function block and its code can import the dependencies\nand run the commands it declares. Leave the selection empty to use the dedicated\nFunction base."
    }), "\n", _jsxs(_components.p, {
      children: ["Create and edit sandboxes in ", _jsx(_components.strong, {
        children: "Settings → Sandboxes"
      }), ". Only workspace admins can\ncreate or edit them. On sim.ai they need an active Max or Enterprise plan;\nself-hosted deployments turn them on with ", _jsx(_components.code, {
        children: "SANDBOXES_ENABLED"
      }), " (see\n", _jsx(_components.a, {
        href: "/platform/enterprise/self-hosted",
        children: "self-hosted enterprise"
      }), "). The section is\nusable only when the deployment also has a remote provider and immutable Function\nbase configured. The Function block hides its custom Sandbox selector when that\nruntime is unavailable."]
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Name"
        }), " the sandbox — ", _jsx(_components.code, {
          children: "bigquery-etl"
        }), ", ", _jsx(_components.code, {
          children: "scraping"
        }), ", whatever the job is."]
      }), "\n", _jsxs(_components.li, {
        children: ["Pick the ", _jsx(_components.strong, {
          children: "language"
        }), ". This selects pip or npm for the dependency list. Python\nand JavaScript blocks list matching sandboxes; Shell can use either kind."]
      }), "\n", _jsxs(_components.li, {
        children: ["Paste your ", _jsx(_components.strong, {
          children: "dependencies"
        }), ", one per line. Version pins are optional."]
      }), "\n", _jsxs(_components.li, {
        children: ["Add ", _jsx(_components.strong, {
          children: "system packages"
        }), " by Debian/APT package coordinate, one per line. Use this\nfor ordinary command-line utilities such as ", _jsx(_components.code, {
          children: "jq"
        }), " and ", _jsx(_components.code, {
          children: "ffmpeg"
        }), "."]
      }), "\n", _jsxs(_components.li, {
        children: ["Select any ", _jsx(_components.strong, {
          children: "managed CLI tools"
        }), " that require a specialized, verified installer.\nThe searchable catalog is grouped by cloud, Kubernetes, infrastructure,\ndeployment, data and storage, and security tools. Every entry uses a pinned,\nintegrity-checked vendor artifact."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Dependencies:"
    }), "\n", _jsx(_components.pre, {
      "data-language": "text",
      "data-code": "google-cloud-bigquery==3.25.0\npyairtable>=3.0\npandas",
      children: _jsx(_components.code, {
        children: "google-cloud-bigquery==3.25.0\npyairtable>=3.0\npandas\n"
      })
    }), "\n", _jsx(_components.p, {
      children: "System packages:"
    }), "\n", _jsx(_components.pre, {
      "data-language": "text",
      "data-code": "shellcheck\npandoc\ngraphviz",
      children: _jsx(_components.code, {
        children: "shellcheck\npandoc\ngraphviz\n"
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Then open the block's advanced options and choose the sandbox under ", _jsx(_components.strong, {
        children: "Sandbox"
      }), "."]
    }), "\n", _jsx(_components.p, {
      children: "The default and custom behavior is intentionally explicit:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "JavaScript without imports or file-path mounts"
        }), " stays in the local isolated runtime and ignores the sandbox selection."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsxs(_components.strong, {
          children: ["JavaScript with ", _jsx(_components.code, {
            children: "import"
          }), " or ", _jsx(_components.code, {
            children: "require"
          })]
        }), " runs remotely. With no selection it\nuses the Function base; with a sandbox it gets that sandbox's npm packages and\nsystem packages and managed CLI tools."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.strong, {
          children: "Python and Shell"
        }), " always run remotely. With no selection they get only the\nFunction base; with a sandbox they get its dependencies, system packages, and\nmanaged CLI tools."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "When a Function block next loads its sandbox options, a successful lookup that\nconfirms its selected sandbox was deleted clears that selection. Fetch or auth\nfailures leave the workflow unchanged."
    }), "\n", _jsx(_components.p, {
      children: "Two sandboxes with the same language, dependency list, system packages, and managed\nCLI tools share one build, so duplicating a set costs nothing. Editing any part of\nthat install specification starts a new build. Runs already in flight keep using\nthe old one. Deleting a sandbox frees its build once nothing else uses it."
    }), "\n", _jsx(_components.h3, {
      id: "build-status",
      children: "Build status"
    }), "\n", _jsxs(_components.p, {
      children: ["On sim.ai, each sandbox specification is prebuilt into a reusable image, so runs\npay no install cost. The status row in Settings shows ", _jsx(_components.strong, {
        children: "Queued"
      }), ", ", _jsx(_components.strong, {
        children: "Building"
      }), ",\n", _jsx(_components.strong, {
        children: "Ready"
      }), ", or ", _jsx(_components.strong, {
        children: "Failed"
      }), ". A failed build reports what went wrong — a package that\ndoes not exist, a version that has no match, a resolver conflict — with the\ninstaller log behind a disclosure."]
    }), "\n", _jsxs(_components.p, {
      children: ["Running a block before its sandbox is ", _jsx(_components.strong, {
        children: "Ready"
      }), " stops the run and shows you the\nstatus. A failed build is retried periodically on its own. To retry immediately,\nopen the three-dot menu at the end of the failed status row and choose ", _jsx(_components.strong, {
        children: "Retry\nbuild"
      }), ". Save or discard unsaved sandbox edits first so the retry always uses the\nvisible spec."]
    }), "\n", _jsx(_components.p, {
      children: "On a self-hosted deployment using Daytona, dependencies, system packages, and\nmanaged CLI tools install inside the sandbox at the start of every run instead,\nadding startup time per execution. Prebuilt images require E2B."
    }), "\n", _jsx(_components.h3, {
      id: "system-packages-managed-clis-and-one-off-installs",
      children: "System packages, managed CLIs, and one-off installs"
    }), "\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.strong, {
        children: "System packages"
      }), " for CLIs available from the sandbox's Debian/APT\nrepositories. Entries may include an architecture or exact version, such as\n", _jsx(_components.code, {
        children: "package:architecture=version"
      }), ". They are validated, deduplicated, and installed\nwhen the sandbox is built or prepared."]
    }), "\n", _jsxs(_components.p, {
      children: ["The ", _jsx(_components.strong, {
        children: "Managed CLI tools"
      }), " selector covers CLIs that need more than a normal APT\ninstallation, such as a pinned vendor archive, PATH setup, or command verification.\nService and vendor CLIs are intentionally not part of the universal Function base.\nFor example, after adding ", _jsx(_components.strong, {
        children: "Google Cloud CLI"
      }), " to a sandbox, a Shell Function can\nrun ", _jsx(_components.code, {
        children: "bq"
      }), " directly:"]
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
          children: [_jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "set"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -euo"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " pipefail"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "bq"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " query"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --use_legacy_sql=false"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --format=json"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " 'SELECT CURRENT_DATE() AS today'"
            })]
          })]
        })
      })
    }), "\n", _jsx(_components.p, {
      children: "For a command needed only once, install it at the start of the Shell script. The\nremote sandbox is ephemeral, so the install applies only to that Function call\nand adds to its execution time:"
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
          children: [_jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "set"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -euo"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " pipefail"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "python"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -m"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " pip"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " install"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " --quiet"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " humanize"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "python"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#0E7490",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: " -c"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#B45309",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: " \"import humanize; print(humanize.intcomma(1234567))\""
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: ["Use a custom sandbox instead when reproducibility or startup time matters. Put\nordinary Debian utilities in ", _jsx(_components.strong, {
        children: "System packages"
      }), "; use the managed selector only\nfor one of its specialized installers. Arbitrary install commands are not saved\nin a sandbox specification."]
    }), "\n", _jsx(_components.h3, {
      id: "dependency-restrictions",
      children: "Dependency restrictions"
    }), "\n", _jsxs(_components.p, {
      children: ["Dependency fields accept package names and version specifiers only. URLs, ", _jsx(_components.code, {
        children: "git+"
      }), "\nreferences, ", _jsx(_components.code, {
        children: "-e"
      }), ", local paths, ", _jsx(_components.code, {
        children: "--index-url"
      }), ", and npm aliases are rejected, with\nthe offending line number reported."]
    }), "\n", _jsxs(_components.p, {
      children: ["System packages use Debian coordinates in the form\n", _jsx(_components.code, {
        children: "package[:architecture][=version]"
      }), ". Flags, URLs, paths, whitespace, globs, and\nshell syntax are rejected. A sandbox may declare up to 50 dependencies, 50 system\npackages, and 10 managed CLI tools."]
    }), "\n", _jsx(_components.h2, {
      id: "secret-access-for-agent-tools",
      children: "Secret access for Agent tools"
    }), "\n", _jsxs(_components.p, {
      children: ["When a Function block is used as an Agent tool, ", _jsx(_components.strong, {
        children: "All secrets"
      }), " lets its code read\nall secrets available in that run's resolved environment, using either\n", _jsx(_components.code, {
        children: "{{MY_SECRET}}"
      }), " or ", _jsx(_components.code, {
        children: "environmentVariables['MY_SECRET']"
      }), ". The execution's identity,\nworkspace access, and secret grants determine which secrets are available.\nPrefer ", _jsx(_components.code, {
        children: "{{MY_SECRET}}"
      }), " when the value may appear in execution logs. For protected secrets, a successful\ndouble-brace substitution activates\n", _jsx(_components.a, {
        href: "/platform/credentials#execution-log-protection",
        children: "execution-trace masking"
      }), ". A recognized direct\n", _jsx(_components.code, {
        children: "environmentVariables['MY_SECRET']"
      }), " read activates it too, but only when Sim can\nrecognize the read in the code beforehand — a name built at runtime, or a file that\nreassigns ", _jsx(_components.code, {
        children: "environmentVariables"
      }), " itself, is not recognized. See\n", _jsx(_components.a, {
        href: "/platform/credentials#execution-log-protection",
        children: "the recognition limits"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["To narrow that, set ", _jsx(_components.strong, {
        children: "Secret access"
      }), " to ", _jsx(_components.strong, {
        children: "Selected secrets"
      }), " in the block's\ntool configuration and pick the names the code may read. Selecting a name does\nnot grant access to an otherwise unavailable secret. Two things change:"]
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Only those secrets are injected. ", _jsx(_components.code, {
          children: "{{OTHER_SECRET}}"
        }), " no longer resolves either."]
      }), "\n", _jsxs(_components.li, {
        children: ["The selected ", _jsx(_components.strong, {
          children: "names"
        }), " are added to the tool's description, so the model knows\nwhat it can reference. Values are bound server-side only when the Function runs;\nthey are not included in the model request. If a Function result contains an\nexact secret value, the Agent model receives ", _jsx(_components.code, {
          children: "{{NAME}}"
        }), " in its place. The raw\nruntime result and local side effects are not rewritten."]
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Secrets marked ", _jsx(_components.strong, {
        children: "Unredacted"
      }), " follow their configured visibility policy. See the credentials reference before changing it."]
    }), "\n", _jsxs(_components.p, {
      children: ["Leaving the default (", _jsx(_components.strong, {
        children: "All secrets"
      }), ") resolves the available list at run time, so\na newly added secret is included when the execution has access to it."]
    }), "\n", _jsx(_components.h2, {
      id: "examples",
      children: "Examples"
    }), "\n", _jsx(_components.h3, {
      id: "normalize-input-before-writing",
      children: "Normalize input before writing"
    }), "\n", _jsx(WorkflowPreview, {
      workflow: FUNCTION_VALIDATE_WORKFLOW
    }), "\n", _jsx(_components.p, {
      children: "The Function trims the name and email, lowercases the email, and returns the object that the API block sends as its body. Add validation before the write when the destination requires a particular format."
    }), "\n", _jsx(_components.h3, {
      id: "calculate-a-loyalty-score",
      children: "Calculate a loyalty score"
    }), "\n", _jsxs(_components.p, {
      children: ["The Start input ", _jsx(_components.code, {
        children: "customer"
      }), " is an object containing ", _jsx(_components.code, {
        children: "name"
      }), ", ", _jsx(_components.code, {
        children: "purchaseHistory"
      }), " (records with ", _jsx(_components.code, {
        children: "amount"
      }), "), ", _jsx(_components.code, {
        children: "accountAge"
      }), " in days, and ", _jsx(_components.code, {
        children: "supportTickets"
      }), " with ", _jsx(_components.code, {
        children: "total"
      }), " and ", _jsx(_components.code, {
        children: "resolved"
      }), "."]
    }), "\n", _jsxs(Tabs, {
      items: ['JavaScript', 'Python'],
      children: [_jsx(Tab, {
        value: "JavaScript",
        children: _jsx(_Fragment, {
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
              children: [_jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "const"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " {"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " purchaseHistory"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ","
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " accountAge"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ","
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " supportTickets "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "}"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " ="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " <"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "start.customer"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ">"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ";"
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
                  children: "const totalSpent = purchaseHistory.reduce((sum, p) => sum + p.amount, 0);"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "const purchaseFrequency = accountAge > 0 ? purchaseHistory.length / (accountAge / 365) : 0;"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "const ticketRatio = supportTickets.total > 0 ? supportTickets.resolved / supportTickets.total : 0;"
                })
              }), "\n", _jsx(_components.span, {
                className: "line"
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "const spendScore = Math.min((totalSpent / 1000) * 30, 30);"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "const frequencyScore = Math.min(purchaseFrequency * 20, 40);"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "const supportScore = ticketRatio * 30;"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "const loyaltyScore = Math.round(spendScore + frequencyScore + supportScore);"
                })
              }), "\n", _jsx(_components.span, {
                className: "line"
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "return "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "{"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "  customer: "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "<"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "start.customer.name"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ">"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ","
                })]
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "  loyaltyScore,"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "  loyaltyTier: loyaltyScore >= 80 ? 'Platinum' : loyaltyScore >= 60 ? 'Gold' : 'Silver',"
                })
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "};"
                })
              })]
            })
          })
        })
      }), _jsx(Tab, {
        value: "Python",
        children: _jsx(_Fragment, {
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
              children: [_jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "def"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " calculate_loyalty"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "("
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "data"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "):"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "    purchase_history "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " data"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "["
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\"purchaseHistory\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "]"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "    account_age "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " data"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "["
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\"accountAge\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "]"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "    support_tickets "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " data"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "["
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\"supportTickets\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "]"
                })]
              }), "\n", _jsx(_components.span, {
                className: "line"
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "    total_spent "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " sum"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "("
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "p"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "["
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\"amount\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "]"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " for"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " p "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "in"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " purchase_history"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ")"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "    purchase_frequency "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " len"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "("
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "purchase_history"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ")"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " /"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " ("
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "account_age "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "/"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: " 365"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ")"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " if"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " account_age "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ">"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: " 0"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " else"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: " 0"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "    ticket_ratio "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " support_tickets"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "["
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\"resolved\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "]"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " /"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " support_tickets"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "["
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\"total\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "]"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " if"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " support_tickets"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "["
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\"total\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "]"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " >"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: " 0"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " else"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: " 0"
                })]
              }), "\n", _jsx(_components.span, {
                className: "line"
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "    spend_score "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " min"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "("
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "total_spent "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "/"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: " 1000"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " *"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: " 30"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ","
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: " 30"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ")"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "    frequency_score "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " min"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "("
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "purchase_frequency "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "*"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: " 20"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ","
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: " 40"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ")"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "    support_score "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " ticket_ratio "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "*"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: " 30"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "    loyalty_score "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " round"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "("
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "spend_score "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "+"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " frequency_score "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "+"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " support_score"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ")"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "    tier "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \"Platinum\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " if"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " loyalty_score "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ">="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: " 80"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " else"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \"Gold\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " if"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " loyalty_score "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ">="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#15803D",
                    "--shiki-dark": "var(--docs-green)"
                  },
                  children: " 60"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: " else"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \"Silver\""
                })]
              }), "\n", _jsx(_components.span, {
                className: "line"
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "    return"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " {"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "        \"customer\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ":"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " data"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "["
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "\"name\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "],"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "        \"loyaltyScore\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ":"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " loyalty_score"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ","
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: "        \"loyaltyTier\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ":"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " tier"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ","
                })]
              }), "\n", _jsx(_components.span, {
                className: "line",
                children: _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "    }"
                })
              }), "\n", _jsx(_components.span, {
                className: "line"
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#2F55FF",
                    "--shiki-dark": "var(--docs-blue)"
                  },
                  children: "if"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: " __name__ "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "=="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#B45309",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " \"__main__\""
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ":"
                })]
              }), "\n", _jsxs(_components.span, {
                className: "line",
                children: [_jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "    __sim_result__ "
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "="
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#854D0E",
                    "--shiki-dark": "var(--docs-orange)"
                  },
                  children: " calculate_loyalty"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "(<"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "start"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "."
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#1A1A1A",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: "customer"
                }), _jsx(_components.span, {
                  style: {
                    "--shiki-light": "#383838",
                    "--shiki-dark": "var(--docs-text)"
                  },
                  children: ">)"
                })]
              })]
            })
          })
        })
      })]
    }), "\n", _jsx(_components.h2, {
      id: "large-inputs",
      children: "Large inputs"
    }), "\n", _jsx(_components.p, {
      children: "Sim hands a Function block its code, parameters, and resolved references in one request, so very large values are kept by reference rather than inlined."
    }), "\n", _jsxs(_components.p, {
      children: ["Prefer a narrow reference over a whole large value: use ", _jsx(_components.code, {
        children: "<api.data.id>"
      }), " instead of ", _jsx(_components.code, {
        children: "<api.data>"
      }), ". If a JavaScript function without imports does reference a whole large value, Sim rewrites it to a lazy server-side read automatically."]
    }), "\n", _jsxs(_components.p, {
      children: ["Files are metadata-first: reading ", _jsx(_components.code, {
        children: "<file.name>"
      }), " or ", _jsx(_components.code, {
        children: "<file.url>"
      }), " does not load the file's contents. Read content on demand with the ", _jsx(_components.code, {
        children: "sim.files"
      }), " helpers (JavaScript without imports only):"]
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
          children: [_jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#2F55FF",
                "--shiki-dark": "var(--docs-blue)"
              },
              children: "const"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " file "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "="
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " <"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#854D0E",
                "--shiki-dark": "var(--docs-orange)"
              },
              children: "readfile.file"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ">"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ";"
            })]
          }), "\n", _jsx(_components.span, {
            className: "line",
            children: _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "const text = await sim.files.readText(file);"
            })
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "const chunk = await sim.files.readTextChunk(file, "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "{"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " offset: "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "0"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ","
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " length: "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "1024"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " *"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " 1024"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " }"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ");"
            })]
          }), "\n", _jsxs(_components.span, {
            className: "line",
            children: [_jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "const bytes = await sim.files.readBase64Chunk(file, "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: "{"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " offset: "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "0"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ","
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " length: "
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: "1024"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " *"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#15803D",
                "--shiki-dark": "var(--docs-green)"
              },
              children: " 1024"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#383838",
                "--shiki-dark": "var(--docs-text)"
              },
              children: " }"
            }), _jsx(_components.span, {
              style: {
                "--shiki-light": "#1A1A1A",
                "--shiki-dark": "var(--docs-text)"
              },
              children: ");"
            })]
          })]
        })
      })
    }), "\n", _jsxs(_components.p, {
      children: [_jsx(_components.code, {
        children: "sim.files.readText"
      }), ", ", _jsx(_components.code, {
        children: "readBase64"
      }), ", and the ", _jsx(_components.code, {
        children: "…Chunk"
      }), " variants stream from execution storage under memory caps. ", _jsx(_components.code, {
        children: "sim.values.read(ref)"
      }), " and ", _jsx(_components.code, {
        children: "sim.values.readArray(ref)"
      }), " read large value and array references. Chunk ", _jsx(_components.code, {
        children: "offset"
      }), " and ", _jsx(_components.code, {
        children: "length"
      }), " are byte-based, so for exact Unicode parsing prefer smaller structured references. For large generated data in a remote Function block, write files under ", _jsx(_components.code, {
        children: "/tmp/sim/outputs"
      }), " and pass them to a compatible File or Table action. The separate Function tool exposes ", _jsx(_components.code, {
        children: "outputPath"
      }), ", ", _jsx(_components.code, {
        children: "outputSandboxPath"
      }), ", and ", _jsx(_components.code, {
        children: "outputTable"
      }), " for explicit persistence; those are not builder fields."]
    }), "\n", _jsxs(_components.p, {
      children: ["The lazy ", _jsx(_components.code, {
        children: "sim.files"
      }), " and ", _jsx(_components.code, {
        children: "sim.values"
      }), " helpers are available only in JavaScript functions without imports. JavaScript with imports, Python, and Shell do not support them yet."]
    }), "\n", _jsx(_components.h2, {
      id: "errors-and-timeout",
      children: "Errors and timeout"
    }), "\n", _jsxs(_components.p, {
      children: ["An uncaught error follows the connected error port or fails the run. Catch an error only when your code can return a meaningful recovery result. ", _jsx(_components.code, {
        children: "console.log()"
      }), ", ", _jsx(_components.code, {
        children: "print()"
      }), ", and ordinary Shell output appear in ", _jsx(_components.code, {
        children: "stdout"
      }), " and the run logs."]
    }), "\n", _jsxs(_components.p, {
      children: ["Function uses the workflow's remaining execution time when a deadline exists. Without a workflow deadline, it still has a fallback timeout of 300,000 ms (5 minutes) by default, configurable through ", _jsx(_components.code, {
        children: "EXECUTION_TIMEOUT_FREE"
      }), ". An explicit internal timeout can replace that fallback or shorten the workflow budget; it cannot extend the workflow deadline. There is no separate timeout field in the current block editor. Exceeding the budget terminates execution and reports a block error."]
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/files/passing-files",
          children: "Passing files"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/self-hosting/sandboxes",
          children: "Sandbox setup"
        })
      }), "\n", _jsx(_components.li, {
        children: _jsx(_components.a, {
          href: "/platform/credentials#execution-log-protection",
          children: "Credentials and execution-log protection"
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
