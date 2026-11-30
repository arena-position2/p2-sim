/*MANUAL-CONTENT-START:intro*/
/*MANUAL-CONTENT-END*/
import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import {ReferenceDetails} from "@/components/ui/reference-details";
function _createMdxContent(props) {
  const _components = {
    a: "a",
    code: "code",
    h2: "h2",
    h3: "h3",
    h4: "h4",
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
    ...props.components
  };
  return _jsxs(_Fragment, {
    children: ["\n", _jsxs(_components.p, {
      children: ["Use ", _jsx(_components.a, {
        href: "https://telegram.org",
        children: "Telegram"
      }), "'s Bot API to send messages, photos, videos, audio, animations, documents, locations, contacts, or polls. Message actions also edit, forward, copy, pin, delete, and react; chat actions retrieve chat or member details and show status indicators."]
    }), "\n", _jsx(_components.h2, {
      id: "start-workflows-from-telegram-messages",
      children: "Start workflows from Telegram messages"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Send ", _jsx(_components.code, {
          children: "/newbot"
        }), " to ", _jsx(_components.a, {
          href: "https://t.me/BotFather",
          children: "BotFather"
        }), " in Telegram and copy the bot token."]
      }), "\n", _jsxs(_components.li, {
        children: ["Add a Telegram trigger to your workflow and enter ", _jsx(_components.strong, {
          children: "Bot Token"
        }), "."]
      }), "\n", _jsx(_components.li, {
        children: "Deploy the workflow. Sim registers the generated webhook URL with Telegram."
      }), "\n", _jsx(_components.li, {
        children: "Send a message to the bot and inspect the workflow run. The trigger returns message and sender data, including the source chat ID."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["Telegram registers one webhook per bot. Registering it elsewhere redirects delivery, so use a separate bot when workflows need independent webhook destinations. See the ", _jsx(_components.a, {
        href: "https://core.telegram.org/bots/tutorial",
        children: "Telegram bot tutorial"
      }), "."]
    }), "\n", _jsxs(_components.p, {
      children: ["The ", _jsx(_components.a, {
        href: "https://www.youtube.com/embed/9oKcJtQ0_IM",
        children: "webhook setup video"
      }), " also demonstrates starting a run from an incoming message."]
    }), "\n", _jsx(_components.h2, {
      id: "send-messages-to-a-telegram-group",
      children: "Send messages to a Telegram group"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsx(_components.li, {
        children: "Add the bot to the group and grant the permissions needed by the action."
      }), "\n", _jsxs(_components.li, {
        children: ["Obtain the group's numeric chat ID from a bot message update, such as the trigger's ", _jsx(_components.code, {
          children: "message.raw.chat.id"
        }), ". Group IDs can be negative."]
      }), "\n", _jsxs(_components.li, {
        children: ["Add a Telegram action block, select ", _jsx(_components.strong, {
          children: "Send Message"
        }), ", choose a ", _jsx(_components.strong, {
          children: "Telegram Credential"
        }), " (a saved bot token), and set ", _jsx(_components.strong, {
          children: "Chat ID"
        }), " and ", _jsx(_components.strong, {
          children: "Message"
        }), "."]
      }), "\n", _jsx(_components.li, {
        children: "Run the workflow and verify the message in the group."
      }), "\n"]
    }), "\n", _jsxs(_components.p, {
      children: ["The ", _jsx(_components.a, {
        href: "https://www.youtube.com/embed/AG55LpUreGI",
        children: "group messaging video"
      }), " demonstrates the block configuration. Bot privacy settings affect which group messages Telegram delivers; receiving a command addressed to the bot can help verify the trigger before changing those settings."]
    }), "\n", "\n", _jsx(_components.h2, {
      id: "usage-instructions",
      children: "Use the block"
    }), "\n", _jsx(_components.p, {
      children: "Send, edit, forward, copy, pin, or delete messages; send media, locations, contacts, and polls; set reactions and chat actions; and inspect chats and members. Bot messages and events can start workflows."
    }), "\n", _jsx(_components.h2, {
      id: "actions",
      children: "Actions"
    }), "\n", _jsx(_components.h3, {
      id: "telegram-send-message",
      children: "Telegram Send Message"
    }), "\n", _jsx(_components.p, {
      children: "Send a text message through the Telegram Bot API. Markdown is converted to Telegram HTML before sending; the response includes the sent message and recipient chat."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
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
                children: "chatId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Telegram chat ID (numeric, can be negative for groups)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "text"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Message text to send"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "message"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Success or error message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "data"
              })
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Telegram message data"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message_id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Unique Telegram message identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "from"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Sender information"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Sender user ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "is_bot"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the sender is a bot"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "first_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sender first name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "username"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sender username, when available"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "chat"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Recipient chat information"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Recipient chat ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "first_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Chat first name, for private chats"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "username"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Chat username, when available"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "type"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Chat type: private, group, supergroup, or channel"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "date"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Unix timestamp when message was sent"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "text"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Text content of the sent message"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "telegram-delete-message",
      children: "Telegram Delete Message"
    }), "\n", _jsx(_components.p, {
      children: "Delete messages in Telegram channels or chats through the Telegram Bot API. Requires the message ID of the message to delete."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-1",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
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
                children: "chatId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Telegram chat ID (numeric, can be negative for groups)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "messageId"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Telegram message ID (numeric identifier of the message to delete)"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-1",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "message"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Success or error message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "data"
              })
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Delete operation result"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "ok"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "API response success status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "deleted"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the message was successfully deleted"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "telegram-send-photo",
      children: "Telegram Send Photo"
    }), "\n", _jsx(_components.p, {
      children: "Send photos to Telegram channels or users through the Telegram Bot API."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-2",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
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
                children: "chatId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Telegram chat ID (numeric, can be negative for groups)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "photo"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Photo to send. Pass a file_id or HTTP URL"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "caption"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Photo caption (optional)"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-2",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "message"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Success or error message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "data"
              })
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Telegram message data including optional photo(s)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message_id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Unique Telegram message identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "from"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Sender information"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Sender user ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "is_bot"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the sender is a bot"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "first_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sender first name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "username"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sender username, when available"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "chat"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Recipient chat information"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Recipient chat ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "first_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Chat first name, for private chats"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "username"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Chat username, when available"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "type"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Chat type: private, group, supergroup, or channel"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "date"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Unix timestamp when message was sent"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "text"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Text content of the sent message (if applicable)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "photo"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "List of photos included in the message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique file ID of the photo"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_unique_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique identifier for this file across different bots"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_size"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Size of the photo file in bytes"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "width"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Photo width in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "height"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Photo height in pixels"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "telegram-send-video",
      children: "Telegram Send Video"
    }), "\n", _jsx(_components.p, {
      children: "Send videos to Telegram channels or users through the Telegram Bot API."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-3",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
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
                children: "chatId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Telegram chat ID (numeric, can be negative for groups)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "video"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Video to send. Pass a file_id or HTTP URL"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "caption"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Video caption (optional)"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-3",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "message"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Success or error message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "data"
              })
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Telegram message data including optional media"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message_id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Unique Telegram message identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "from"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Information about the sender"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Sender ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "is_bot"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the chat is a bot or not"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "first_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sender's first name (if available)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "username"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sender's username (if available)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "chat"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Information about the chat where message was sent"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Chat ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "first_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Chat first name (if private chat)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "username"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Chat username (for private or channels)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "type"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Type of chat (private, group, supergroup, or channel)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "date"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Unix timestamp when the message was sent"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "text"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Text content of the sent message (if applicable)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "video"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Video sent in the message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Video file ID, reusable to resend the file"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_unique_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique video file identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "width"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Video width in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "height"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Video height in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "duration"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Duration of the video in seconds"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "thumbnail"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Video thumbnail details"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Thumbnail file ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_unique_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique thumbnail file identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_size"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail file size in bytes"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "width"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail width in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "height"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail height in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Original video file name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "mime_type"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Video MIME type"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_size"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Video file size in bytes"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "format"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Legacy key: Telegram returns no format object, so this is never populated. Read video instead."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Media file name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "mime_type"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Media MIME type"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "duration"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Duration of media in seconds"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "width"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Media width in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "height"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Media height in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "thumbnail"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Thumbnail image details"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Thumbnail file ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_unique_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique thumbnail file identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_size"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail file size in bytes"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "width"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail width in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "height"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail height in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "thumb"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Secondary thumbnail details (duplicate of thumbnail)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Thumbnail file ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_unique_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique thumbnail file identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_size"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail file size in bytes"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "width"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail width in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "height"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail height in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Media file ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_unique_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique media file identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_size"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Size of media file in bytes"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "document"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Document file details if the message contains a document"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Document file name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "mime_type"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Document MIME type"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "thumbnail"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Document thumbnail information"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Thumbnail file ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_unique_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique thumbnail file identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_size"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail file size in bytes"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "width"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail width in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "height"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail height in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "thumb"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Duplicate thumbnail info (used for compatibility)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Thumbnail file ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_unique_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique thumbnail file identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_size"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail file size in bytes"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "width"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail width in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "height"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail height in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Document file ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_unique_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique document file identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_size"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Size of document file in bytes"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "telegram-send-audio",
      children: "Telegram Send Audio"
    }), "\n", _jsx(_components.p, {
      children: "Send audio files to Telegram channels or users through the Telegram Bot API."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-4",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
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
                children: "chatId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Telegram chat ID (numeric, can be negative for groups)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "audio"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Audio file to send. Pass a file_id or HTTP URL"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "caption"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Audio caption (optional)"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-4",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "message"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Success or error message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "data"
              })
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Telegram message data including voice/audio information"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message_id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Unique Telegram message identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "from"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Information about the sender"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Sender ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "is_bot"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the chat is a bot or not"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "first_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sender's first name (if available)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "username"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sender's username (if available)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "chat"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Information about the chat where the message was sent"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Chat ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "first_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Chat first name (if private chat)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "username"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Chat username (for private or channels)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "type"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Type of chat (private, group, supergroup, or channel)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "date"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Unix timestamp when the message was sent"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "text"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Text content of the sent message (if applicable)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "audio"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Audio file details"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "duration"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Duration of the audio in seconds"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "performer"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Performer of the audio"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "title"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Title of the audio"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Original filename of the audio"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "mime_type"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "MIME type of the audio file"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique file identifier for this audio"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_unique_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique identifier across different bots for this file"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_size"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Size of the audio file in bytes"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "telegram-send-animation",
      children: "Telegram Send Animation"
    }), "\n", _jsx(_components.p, {
      children: "Send animations (GIFs) to Telegram channels or users through the Telegram Bot API."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-5",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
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
                children: "chatId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Telegram chat ID (numeric, can be negative for groups)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "animation"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Animation to send. Pass a file_id or HTTP URL"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "caption"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Animation caption (optional)"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-5",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "message"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Success or error message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "data"
              })
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Telegram message data including optional media"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message_id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Unique Telegram message identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "from"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Information about the sender"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Sender ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "is_bot"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the chat is a bot or not"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "first_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sender's first name (if available)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "username"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sender's username (if available)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "chat"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Information about the chat where message was sent"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Chat ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "first_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Chat first name (if private chat)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "username"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Chat username (for private or channels)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "type"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Type of chat (private, group, supergroup, or channel)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "date"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Unix timestamp when the message was sent"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "text"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Text content of the sent message (if applicable)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "animation"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Animation sent in the message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Animation file ID, reusable to resend the file"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_unique_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique animation file identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "width"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Animation width in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "height"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Animation height in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "duration"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Duration of the animation in seconds"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "thumbnail"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Animation thumbnail details"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Thumbnail file ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_unique_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique thumbnail file identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_size"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail file size in bytes"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "width"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail width in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "height"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail height in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Original animation file name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "mime_type"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Animation MIME type"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_size"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Animation file size in bytes"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "format"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Legacy key: Telegram returns no format object, so this is never populated. Read animation instead."
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Media file name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "mime_type"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Media MIME type"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "duration"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Duration of media in seconds"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "width"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Media width in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "height"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Media height in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "thumbnail"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Thumbnail image details"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Thumbnail file ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_unique_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique thumbnail file identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_size"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail file size in bytes"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "width"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail width in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "height"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail height in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "thumb"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Secondary thumbnail details (duplicate of thumbnail)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Thumbnail file ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_unique_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique thumbnail file identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_size"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail file size in bytes"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "width"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail width in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "height"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail height in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Media file ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_unique_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique media file identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_size"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Size of media file in bytes"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "document"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Document file details if the message contains a document"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Document file name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "mime_type"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Document MIME type"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "thumbnail"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Document thumbnail information"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Thumbnail file ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_unique_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique thumbnail file identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_size"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail file size in bytes"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "width"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail width in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "height"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail height in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "thumb"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Duplicate thumbnail info (used for compatibility)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Thumbnail file ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_unique_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique thumbnail file identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_size"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail file size in bytes"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "width"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail width in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "height"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Thumbnail height in pixels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Document file ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_unique_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique document file identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_size"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Size of document file in bytes"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "telegram-send-document",
      children: "Telegram Send Document"
    }), "\n", _jsx(_components.p, {
      children: "Send documents (PDF, ZIP, DOC, etc.) to Telegram channels or users through the Telegram Bot API."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-6",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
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
                children: "chatId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Telegram chat ID (numeric, can be negative for groups)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "files"
              })
            }), _jsx(_components.td, {
              children: "file[]"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Document file to send (PDF, ZIP, DOC, etc.). Max size: 50MB"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "caption"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Document caption (optional)"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-6",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "message"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Success or error message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "files"
              })
            }), _jsx(_components.td, {
              children: "file[]"
            }), _jsx(_components.td, {
              children: "Files attached to the message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "data"
              })
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Telegram message data including document"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message_id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Unique Telegram message identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "from"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Information about the sender"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Sender ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "is_bot"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the chat is a bot or not"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "first_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sender's first name (if available)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "username"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sender's username (if available)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "chat"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Information about the chat where message was sent"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Chat ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "first_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Chat first name (if private chat)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "username"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Chat username (for private or channels)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "type"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Type of chat (private, group, supergroup, or channel)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "date"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Unix timestamp when the message was sent"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "document"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Document file details"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Document file name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "mime_type"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Document MIME type"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Document file ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_unique_id"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Unique document file identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "file_size"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Size of document file in bytes"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "telegram-edit-message-text",
      children: "Telegram Edit Message Text"
    }), "\n", _jsx(_components.p, {
      children: "Edit the text of an existing message in a Telegram chat or channel through the Telegram Bot API."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-7",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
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
                children: "chatId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Telegram chat ID (numeric, can be negative for groups)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "messageId"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Identifier of the message to edit"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "text"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "New text of the message"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-7",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "message"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Success or error message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "data"
              })
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Edited Telegram message data"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message_id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Unique Telegram message identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "date"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Unix timestamp when message was sent"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "text"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Text content of the edited message"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "telegram-forward-message",
      children: "Telegram Forward Message"
    }), "\n", _jsx(_components.p, {
      children: "Forward a message from one Telegram chat to another through the Telegram Bot API."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-8",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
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
                children: "chatId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Destination chat ID (numeric, can be negative for groups)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "fromChatId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Source chat ID the original message belongs to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "messageId"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Identifier of the message to forward in the source chat"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-8",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "message"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Success or error message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "data"
              })
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Forwarded Telegram message data"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message_id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Identifier of the forwarded message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "date"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Unix timestamp when message was sent"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "text"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Text content of the forwarded message"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "telegram-copy-message",
      children: "Telegram Copy Message"
    }), "\n", _jsx(_components.p, {
      children: "Copy a message to another Telegram chat without a forward header through the Telegram Bot API."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-9",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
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
                children: "chatId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Destination chat ID (numeric, can be negative for groups)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "fromChatId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Source chat ID the original message belongs to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "messageId"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Identifier of the message to copy in the source chat"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "caption"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "New caption for the copied media (keeps the original if omitted)"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-9",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "message"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Success or error message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "data"
              })
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Copied message identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message_id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Identifier of the new copied message"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "telegram-send-location",
      children: "Telegram Send Location"
    }), "\n", _jsx(_components.p, {
      children: "Send a point on the map to a Telegram chat through the Telegram Bot API."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-10",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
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
                children: "chatId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Telegram chat ID (numeric, can be negative for groups)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "latitude"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Latitude of the location"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "longitude"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Longitude of the location"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-10",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "message"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Success or error message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "data"
              })
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Telegram message data for the sent location"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message_id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Unique Telegram message identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "date"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Unix timestamp when message was sent"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "telegram-send-contact",
      children: "Telegram Send Contact"
    }), "\n", _jsx(_components.p, {
      children: "Send a phone contact to a Telegram chat through the Telegram Bot API."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-11",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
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
                children: "chatId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Telegram chat ID (numeric, can be negative for groups)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "phoneNumber"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Contact's phone number"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "firstName"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Contact's first name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "lastName"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Contact's last name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "vcard"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Additional data about the contact in the form of a vCard"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-11",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "message"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Success or error message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "data"
              })
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Telegram message data for the sent contact"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message_id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Unique Telegram message identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "date"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Unix timestamp when message was sent"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "telegram-send-poll",
      children: "Telegram Send Poll"
    }), "\n", _jsx(_components.p, {
      children: "Send a native poll to a Telegram chat through the Telegram Bot API."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-12",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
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
                children: "chatId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Telegram chat ID (numeric, can be negative for groups)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "question"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Poll question (1-300 characters)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "options"
              })
            }), _jsx(_components.td, {
              children: "json"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "List of 1-12 answer options as text strings"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "isAnonymous"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Whether the poll needs to be anonymous (defaults to true)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "allowsMultipleAnswers"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Whether the poll allows multiple answers"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-12",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "message"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Success or error message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "data"
              })
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Telegram message data for the sent poll"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message_id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Unique Telegram message identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "date"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Unix timestamp when message was sent"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "telegram-pin-message",
      children: "Telegram Pin Message"
    }), "\n", _jsx(_components.p, {
      children: "Pin a message in a Telegram chat through the Telegram Bot API."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-13",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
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
                children: "chatId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Telegram chat ID (numeric, can be negative for groups)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "messageId"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Identifier of the message to pin"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "disableNotification"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Pass true to pin silently without notifying chat members"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-13",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "message"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Success or error message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "data"
              })
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Pin operation result"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "ok"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "API response success status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "result"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the message was pinned"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "telegram-unpin-message",
      children: "Telegram Unpin Message"
    }), "\n", _jsx(_components.p, {
      children: "Unpin a pinned message in a Telegram chat through the Telegram Bot API. Unpins the most recent pinned message when no message ID is given."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-14",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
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
                children: "chatId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Telegram chat ID (numeric, can be negative for groups)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "messageId"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Identifier of the message to unpin (omit to unpin the most recent one)"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-14",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "message"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Success or error message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "data"
              })
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Unpin operation result"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "ok"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "API response success status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "result"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the message was unpinned"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "telegram-set-message-reaction",
      children: "Telegram Set Message Reaction"
    }), "\n", _jsx(_components.p, {
      children: "Set or remove an emoji reaction on a message in a Telegram chat through the Telegram Bot API."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-15",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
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
                children: "chatId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Telegram chat ID (numeric, can be negative for groups)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "messageId"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Identifier of the target message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "reaction"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Emoji to react with (leave empty to remove the reaction)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "isBig"
              })
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "No"
            }), _jsx(_components.td, {
              children: "Pass true to show the reaction with a big animation"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-15",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "message"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Success or error message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "data"
              })
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Reaction operation result"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "ok"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "API response success status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "result"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the reaction was set"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "telegram-send-chat-action",
      children: "Telegram Send Chat Action"
    }), "\n", _jsx(_components.p, {
      children: "Show a status action such as a typing indicator in a Telegram chat through the Telegram Bot API."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-16",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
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
                children: "chatId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Telegram chat ID (numeric, can be negative for groups)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "action"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Type of action to broadcast (e.g. typing, upload_photo, record_video, upload_document, find_location)"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-16",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "message"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Success or error message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "data"
              })
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Chat action result"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "ok"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "API response success status"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "result"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the action was broadcast"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "telegram-get-chat",
      children: "Telegram Get Chat"
    }), "\n", _jsx(_components.p, {
      children: "Get up-to-date information about a Telegram chat through the Telegram Bot API."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-17",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "chatId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Telegram chat ID or @username (numeric, can be negative for groups)"
            })]
          })
        })]
      }), _jsx(_components.h4, {
        id: "output-17",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "message"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Success or error message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "data"
              })
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Telegram chat information"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Unique chat identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "type"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Chat type (private, group, supergroup, channel)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "title"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Chat title for groups and channels"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "username"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Chat username, if available"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "first_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "First name for private chats"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "last_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Last name for private chats"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "description"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Chat description"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "bio"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Bio of the other party in a private chat"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "invite_link"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Primary invite link for the chat"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "linked_chat_id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Linked discussion or channel chat ID"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h3, {
      id: "telegram-get-chat-member",
      children: "Telegram Get Chat Member"
    }), "\n", _jsx(_components.p, {
      children: "Get information about a member of a Telegram chat through the Telegram Bot API."
    }), "\n", _jsxs(ReferenceDetails, {
      children: [_jsx(_components.h4, {
        id: "input-18",
        children: "Input"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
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
                children: "chatId"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Telegram chat ID or @username (numeric, can be negative for groups)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "userId"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Unique identifier of the target user"
            })]
          })]
        })]
      }), _jsx(_components.h4, {
        id: "output-18",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "message"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Success or error message"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "data"
              })
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Telegram chat member information"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "status"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Member's status (creator, administrator, member, restricted, left, kicked)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "user"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Information about the user"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Unique user identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "is_bot"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the user is a bot"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "first_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User's first name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "last_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User's last name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "username"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "User's username"
            })]
          })]
        })]
      })]
    }), "\n", _jsx(_components.h2, {
      id: "triggers",
      children: "Triggers"
    }), "\n", _jsx(_components.p, {
      children: "A trigger starts a workflow when a supported event occurs in this service."
    }), "\n", _jsx(_components.h3, {
      id: "telegram-webhook",
      children: "Telegram Webhook"
    }), "\n", _jsx(_components.p, {
      children: "Trigger workflow from Telegram bot messages and events"
    }), "\n", _jsxs(ReferenceDetails, {
      label: "Configuration and outputs",
      children: [_jsx(_components.h4, {
        id: "configuration",
        children: "Configuration"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Required"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsx(_components.tbody, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "botToken"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Yes"
            }), _jsx(_components.td, {
              children: "Your Telegram Bot Token from BotFather"
            })]
          })
        })]
      }), _jsx(_components.h4, {
        id: "output-19",
        children: "Output"
      }), _jsxs(_components.table, {
        children: [_jsx(_components.thead, {
          children: _jsxs(_components.tr, {
            children: [_jsx(_components.th, {
              children: "Parameter"
            }), _jsx(_components.th, {
              children: "Type"
            }), _jsx(_components.th, {
              children: "Description"
            })]
          })
        }), _jsxs(_components.tbody, {
          children: [_jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "message"
              })
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Telegram message data"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Telegram message ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "text"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Message text content (if present)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "date"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Date the message was sent (Unix timestamp)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "messageType"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Detected content type: text, photo, document, audio, video, voice, sticker, location, contact, poll"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "raw"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Raw Telegram message object"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "message_id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Original Telegram message_id"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "date"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Original Telegram message date (Unix timestamp)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "text"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Original Telegram text (if present)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "caption"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Original Telegram caption (if present)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "chat"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Chat information"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Chat identifier"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "username"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Chat username (if available)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "first_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "First name (for private chats)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "last_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Last name (for private chats)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "title"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Chat title (for groups/channels)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "from"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Sender information"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Sender user ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "is_bot"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the sender is a bot"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "first_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sender first name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "last_name"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sender last name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "username"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sender username"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "language_code"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sender language code (if available)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "reply_to_message"
              })]
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Original message being replied to"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "entities"
              })]
            }), _jsx(_components.td, {
              children: "array"
            }), _jsx(_components.td, {
              children: "Message entities (mentions, hashtags, URLs, etc.)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "sender"
              })
            }), _jsx(_components.td, {
              children: "object"
            }), _jsx(_components.td, {
              children: "Sender information"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "id"
              })]
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Sender user ID"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "username"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sender username (if available)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "firstName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sender first name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "lastName"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sender last name"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "languageCode"
              })]
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Sender language code (if available)"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsxs(_components.td, {
              children: ["↳ ", _jsx(_components.code, {
                children: "isBot"
              })]
            }), _jsx(_components.td, {
              children: "boolean"
            }), _jsx(_components.td, {
              children: "Whether the sender is a bot"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "updateId"
              })
            }), _jsx(_components.td, {
              children: "number"
            }), _jsx(_components.td, {
              children: "Update ID for this webhook delivery"
            })]
          }), _jsxs(_components.tr, {
            children: [_jsx(_components.td, {
              children: _jsx(_components.code, {
                children: "updateType"
              })
            }), _jsx(_components.td, {
              children: "string"
            }), _jsx(_components.td, {
              children: "Type of update: message, edited_message, channel_post, edited_channel_post, unknown"
            })]
          })]
        })]
      })]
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
