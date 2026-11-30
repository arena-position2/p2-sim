import {Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs} from "react/jsx-runtime";
import __docsImage0 from "@/public/static/search/answer-with-citations.webp";
import __docsImage1 from "@/public/static/search/atlas-readiness-brief.webp";
import __docsImage2 from "@/public/static/search/launch-update-draft.webp";
import __docsImage3 from "@/public/static/search/assistant-action-review.png";
import {Image} from '@/components/ui/image';
function _createMdxContent(props) {
  const _components = {
    a: "a",
    blockquote: "blockquote",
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
    children: [_jsx(_components.p, {
      children: "Ask Sim a question when you want an explanation, a summary, or an answer drawn from your connected apps. Keep the conversation open as you check the sources and ask follow-ups."
    }), "\n", _jsxs(_components.p, {
      children: ["Your organization must enable Search and make a source available to you. ", _jsx(_components.a, {
        href: "/search/connect-your-account",
        children: "Connect your account"
      }), " if that source requires a personal connection."]
    }), "\n", _jsx(_components.h2, {
      id: "ask-your-first-question",
      children: "Ask your first question"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsxs(_components.li, {
        children: ["Open ", _jsx(_components.strong, {
          children: "Search"
        }), " in the organization sidebar. From a workspace, open the workspace menu and select ", _jsx(_components.strong, {
          children: "Back to organization"
        }), " first."]
      }), "\n", _jsxs(_components.li, {
        children: ["Choose ", _jsx(_components.strong, {
          children: "Assistant"
        }), " at the top of the Search view."]
      }), "\n", _jsxs(_components.li, {
        children: ["Ask a specific question and press ", _jsx(_components.strong, {
          children: "Enter"
        }), "."]
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "For example:"
    }), "\n", _jsxs(_components.blockquote, {
      children: ["\n", _jsx(_components.p, {
        children: "What belongs in a product requirements document? Use the Confluence template and cite it. Keep the answer to three short bullets."
      }), "\n"]
    }), "\n", _jsx(Image, {
      src: __docsImage0,
      alt: "A Search conversation answering a question about a product requirements template, with inline Confluence citations and a source count below the answer",
      width: 1512,
      height: 900,
      variant: "result",
      background: "san-francisco"
    }), "\n", _jsx(_components.p, {
      children: "Include the project, topic, or timeframe that matters. If you know where the answer lives, name the app or document:"
    }), "\n", _jsxs(_components.blockquote, {
      children: ["\n", _jsx(_components.p, {
        children: "Find our launch plan in Confluence. Summarize the scope and the launch date, with sources."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Assistant finds and reads information. When your sources don't have the answer and it's likely public, such as a product's download page or a published standard, Assistant can search the public web if your deployment enables web search. It checks your sources first, sends only public terms to the web, and cites web pages the same way as your documents."
    }), "\n", _jsxs(_components.p, {
      children: ["You can also ask it to ", _jsx(_components.a, {
        href: "/search/ask-questions#draft-from-your-sources",
        children: "draft content from the findings"
      }), "; the draft stays in the conversation until you choose where to use it."]
    }), "\n", _jsx(_components.h2, {
      id: "check-the-sources",
      children: "Check the sources"
    }), "\n", _jsx(_components.p, {
      children: "Select an inline citation to open the supporting document. To review the conversation's references together:"
    }), "\n", _jsxs(_components.ol, {
      children: ["\n", _jsx(_components.li, {
        children: "Select the book icon and source count beneath the answer."
      }), "\n", _jsxs(_components.li, {
        children: ["Select ", _jsx(_components.strong, {
          children: "View all sources"
        }), " to open the ", _jsx(_components.strong, {
          children: "Sources"
        }), " panel beside the conversation."]
      }), "\n", _jsx(_components.li, {
        children: "Select a source title to open the original."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Check the source's date and context before relying on a detail. If documents disagree, ask Sim to compare them and identify the difference. If the answer is incomplete, narrow the question or name another source to check."
    }), "\n", _jsx(_components.h2, {
      id: "follow-up-in-the-same-conversation",
      children: "Follow up in the same conversation"
    }), "\n", _jsx(_components.p, {
      children: "You don't need to repeat the original question. Ask for the next useful detail:"
    }), "\n", _jsxs(_components.blockquote, {
      children: ["\n", _jsx(_components.p, {
        children: "Turn the template's sections into a short checklist of information I need to gather."
      }), "\n"]
    }), "\n", _jsxs(_components.blockquote, {
      children: ["\n", _jsx(_components.p, {
        children: "What belongs in the out-of-scope section?"
      }), "\n"]
    }), "\n", _jsxs(_components.blockquote, {
      children: ["\n", _jsx(_components.p, {
        children: "Which parts are filled in, and which are still placeholders?"
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Review the cited material for each answer. A summary can miss context, and an unavailable source can leave a gap. Sim can only retrieve content allowed by your account and the organization's source settings."
    }), "\n", _jsx(_components.h2, {
      id: "summarize-and-compare",
      children: "Summarize and compare"
    }), "\n", _jsx(_components.p, {
      children: "Specify what you want extracted, rather than just “summarize this.”"
    }), "\n", _jsxs(_components.table, {
      children: [_jsx(_components.thead, {
        children: _jsxs(_components.tr, {
          children: [_jsx(_components.th, {
            children: "Task"
          }), _jsx(_components.th, {
            children: "Example prompt"
          })]
        })
      }), _jsxs(_components.tbody, {
        children: [_jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Compare options"
          }), _jsx(_components.td, {
            children: "“Compare these two vendor proposals against our evaluation requirements. Cite the evidence and distinguish missing information from requirements a vendor does not meet.”"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Catch up on a project"
          }), _jsx(_components.td, {
            children: "“Summarize Atlas updates from the past two weeks. Separate decisions, blockers, and next steps. Include owners only where the sources name them, and cite each item.”"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Find an owner"
          }), _jsx(_components.td, {
            children: "“Who owns the launch checklist? Cite the document that assigns responsibility.”"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Resolve a disagreement"
          }), _jsx(_components.td, {
            children: "“These documents give different dates. Compare their context and identify what is confirmed.”"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Understand a decision"
          }), _jsx(_components.td, {
            children: "“Find the decision about Atlas authentication. Summarize the options, chosen approach, and trade-offs. Distinguish final decisions from proposals and cite the decision record.”"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Find troubleshooting steps"
          }), _jsx(_components.td, {
            children: "“Find our SSO sign-in troubleshooting guide. Summarize the checks in order, cite the source, and identify when to escalate.”"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Understand a policy"
          }), _jsx(_components.td, {
            children: "“What does our travel policy say about hotels and meals? Cite the policy sections, identify regional differences, and flag cases it doesn't address.”"
          })]
        }), _jsxs(_components.tr, {
          children: [_jsx(_components.td, {
            children: "Compare feedback with a proposal"
          }), _jsx(_components.td, {
            children: "“Compare onboarding feedback with the new proposal. Show each need, whether the proposal addresses it, and the supporting source. Mark gaps explicitly.”"
          })]
        })]
      })]
    }), "\n", _jsx(_components.p, {
      children: "Follow up with “Which decisions changed an earlier plan?” or “Turn the gaps into questions for our review.”"
    }), "\n", _jsx(_components.p, {
      children: "If the sources don't assign an owner or confirm a date, ask Sim to say so. Include the timeframe you care about, and distinguish a document's update date from the event it describes. A live search is still subject to provider freshness and retrieval limits."
    }), "\n", _jsx(_components.h2, {
      id: "prepare-for-a-meeting",
      children: "Prepare for a meeting"
    }), "\n", _jsx(_components.p, {
      children: "Connect Google Calendar and the apps that hold your team's documents, such as Confluence and Google Drive. Then ask Sim to bring the meeting details and relevant project context together:"
    }), "\n", _jsxs(_components.blockquote, {
      children: ["\n", _jsx(_components.p, {
        children: "Find the Atlas readiness review on November 16, 2026 in my calendar. Use the Atlas project pages in Confluence and the readiness update and pilot feedback in Google Drive to prepare a brief: meeting time, decisions needed, open questions, and what I should read beforehand. Cite the sources."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Use your own meeting name and date. Naming the meeting and its related documents helps Sim find the right context. If you need a particular time zone, include it in the request."
    }), "\n", _jsx(_components.p, {
      children: "Follow up with “Turn the open questions into a proposed agenda” or “Which items need an update from each owner?” Check the event citation for scheduling details and the document citations for project facts. The proposed agenda is a draft; it doesn't change the calendar event."
    }), "\n", _jsx(Image, {
      src: __docsImage1,
      alt: "Atlas readiness brief showing the November 16 meeting at 10:00–10:30 AM Pacific with a Google Calendar citation",
      width: 1470,
      height: 470,
      variant: "result",
      background: "ridges"
    }), "\n", _jsx(_components.h2, {
      id: "draft-from-your-sources",
      children: "Draft from your sources"
    }), "\n", _jsxs(_components.p, {
      children: ["Once you've checked the findings, ask Sim to turn them into a brief, update, email, FAQ, or presentation outline in the same conversation. Include the ", _jsx(_components.strong, {
        children: "source material, audience, format, and constraints"
      }), ":"]
    }), "\n", _jsxs(_components.blockquote, {
      children: ["\n", _jsx(_components.p, {
        children: "Using the Atlas launch brief and approved rollout decision, draft an internal launch announcement for customer success. Keep it under 200 words. Include what is changing, who it affects, and what the team needs to do. Keep source references next to factual claims and mark unconfirmed details as questions."
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "If you haven't found the evidence yet, ask Sim to retrieve it first. You can combine retrieval and drafting in one request when the scope is clear."
    }), "\n", _jsx(Image, {
      src: __docsImage2,
      alt: "A refined Atlas launch update with links to the Google Drive launch brief and readiness update beside the supporting claims",
      width: 1470,
      height: 1000,
      variant: "result",
      background: "architecture"
    }), "\n", _jsx(_components.p, {
      children: "Continue with specific revisions:"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsx(_components.li, {
        children: "“Cut this to half the length without losing the action items or source links.”"
      }), "\n", _jsx(_components.li, {
        children: "“Separate confirmed facts from proposed next steps.”"
      }), "\n", _jsx(_components.li, {
        children: "“Use the tone of this approved example: [paste an example].”"
      }), "\n", _jsx(_components.li, {
        children: "“Turn this product overview into an FAQ for customer-facing teams. Cite each answer and list questions the overview doesn't resolve.”"
      }), "\n", _jsx(_components.li, {
        children: "“Turn this into a six-slide outline with a title, three key points, and supporting sources for each slide.”"
      }), "\n"]
    }), "\n", _jsx(_components.p, {
      children: "Provide a style example or brand guidance when consistency matters. Check names, numbers, dates, links, and commitments against the sources. For an external audience, include only information intended for that audience and keep internal supporting material separate for your review."
    }), "\n", _jsx(_components.p, {
      children: "Copy the reviewed draft into another app, or ask Assistant to create it using your connected account when that operation is available."
    }), "\n", _jsx(_components.h2, {
      id: "review-actions",
      children: "Review actions"
    }), "\n", _jsx(_components.p, {
      children: "Assistant can answer questions and take supported actions in the same conversation. For example, ask it to draft an email in Gmail or create a Jira issue using your own connected account."
    }), "\n", _jsxs(_components.p, {
      children: ["Reads run without a prompt by default. Writes wait for review by default. Each proposal appears inline in the conversation with its app, account, destination, and proposed content. Select ", _jsx(_components.strong, {
        children: "Edit"
      }), " to change supported fields, then choose ", _jsx(_components.strong, {
        children: "Allow"
      }), " or ", _jsx(_components.strong, {
        children: "Cancel"
      }), " for each action. After several proposals, ", _jsx(_components.strong, {
        children: "Allow N shown"
      }), " or ", _jsx(_components.strong, {
        children: "Cancel N shown"
      }), " applies your choice to that displayed batch. You can approve individual actions first, then cancel the remaining batch."]
    }), "\n", _jsx(Image, {
      src: __docsImage3,
      alt: "Compact inline Jira proposals showing the account, destination, proposed content, Edit, Allow, and Cancel",
      width: 1440,
      height: 1000,
      variant: "detail"
    }), "\n", _jsxs(_components.p, {
      children: ["Decisions remain in the conversation as expandable receipts after reload. ", _jsx(_components.strong, {
        children: "Approved"
      }), " means review is complete; the status changes to ", _jsx(_components.strong, {
        children: "Running"
      }), ", ", _jsx(_components.strong, {
        children: "Completed"
      }), ", or ", _jsx(_components.strong, {
        children: "Failed"
      }), " as execution proceeds. ", _jsx(_components.strong, {
        children: "Cancelled"
      }), " records a skipped proposal. ", _jsx(_components.strong, {
        children: "Outcome unknown"
      }), " means you should check the original app before repeating the action."]
    }), "\n", _jsx(_components.p, {
      children: "Each decision applies to that proposal. Changing its account or destination requires a new proposal. An action can still fail if your account is disconnected or an administrator changes access before execution. If the provider outcome is unknown, check the original app before asking Assistant to repeat a write."
    }), "\n", _jsxs(_components.p, {
      children: ["Configure persistent ", _jsx(_components.strong, {
        children: "Allow"
      }), ", ", _jsx(_components.strong, {
        children: "Ask"
      }), ", or ", _jsx(_components.strong, {
        children: "Block"
      }), " preferences under ", _jsx(_components.strong, {
        children: "Integrations → app → account"
      }), ". See ", _jsx(_components.a, {
        href: "/search/connect-your-account#tool-permissions",
        children: "tool permissions"
      }), "."]
    }), "\n", _jsx(_components.h2, {
      id: "start-from-a-document",
      children: "Start from a document"
    }), "\n", _jsxs(_components.p, {
      children: ["If you already found the right document in ", _jsx(_components.strong, {
        children: "Search"
      }), ", open its ", _jsx(_components.strong, {
        children: "…"
      }), " menu and select ", _jsx(_components.strong, {
        children: "Summarize"
      }), ". Sim starts a conversation focused on that result. Continue with questions about its decisions, dates, or next steps."]
    }), "\n", _jsx(_components.p, {
      children: "You can also paste a relevant excerpt or attach an image to add context. Search conversations accept images; retrieve PDF or spreadsheet content through connected sources."
    }), "\n", _jsx(_components.p, {
      children: "Your conversations remain private to you. Copying a source link does not give someone else access to the original document."
    }), "\n", _jsx(_components.h2, {
      id: "related-docs",
      children: "Related docs"
    }), "\n", _jsxs(_components.ul, {
      children: ["\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/search/find-content",
          children: "Find content"
        }), ": Search directly, filter results, and reopen recent sources."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/search/connect-your-account",
          children: "Connect your account"
        }), ": Check source connections and recover access."]
      }), "\n", _jsxs(_components.li, {
        children: [_jsx(_components.a, {
          href: "/search/slack#use-sim-search-in-slack",
          children: "Use Sim Search in Slack"
        }), ": Ask questions from Slack when your organization has enabled it."]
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
