'use client'

import {
  AtomCard,
  type AtomProps,
  color,
  EmptyNote,
  pick,
  type Rec,
  Rich,
  records,
  text,
} from '../shared'

type Message = {
  role: 'user' | 'assistant' | 'system'
  label: string
  body: string
}

export default function ConversationSnippet({ props }: AtomProps<'conversation_snippet'>) {
  const raw = props as Rec
  const userLabel = text(props.user_label, 'You')
  const aiLabel = text(props.ai_label, 'Assistant')
  const accent = color(props.accent, 'var(--aurora-accent)')

  const rawMessages = Array.isArray(raw.messages) ? records(raw.messages) : []
  const messages: Message[] = []

  if (rawMessages.length) {
    for (const msg of rawMessages) {
      const roleWord = text(msg.role, 'user').toLowerCase()
      const role: Message['role'] =
        roleWord === 'system' ? 'system' : roleWord === 'user' ? 'user' : 'assistant'
      const body = pick(msg, 'content', 'text', 'body', 'message')
      if (!body) continue
      const label =
        pick(msg, 'label', 'name') ||
        (role === 'user' ? userLabel : role === 'assistant' ? aiLabel : 'System')
      messages.push({ role, label, body })
    }
  } else {
    const userText = text(props.user)
    const aiText = text(props.response)
    if (userText) messages.push({ role: 'user', label: userLabel, body: userText })
    if (aiText) messages.push({ role: 'assistant', label: aiLabel, body: aiText })
  }

  if (!messages.length) {
    return (
      <AtomCard>
        <EmptyNote>No conversation messages provided.</EmptyNote>
      </AtomCard>
    )
  }

  return (
    <AtomCard bodyClassName='flex flex-col gap-3'>
      {messages.map((msg, idx) => {
        if (msg.role === 'system') {
          return (
            <div
              key={idx}
              className='rounded-lg bg-[var(--aurora-glass2)] px-3 py-2 text-center text-[12px] text-[var(--aurora-text3)] italic'
            >
              {msg.body}
            </div>
          )
        }
        const isUser = msg.role === 'user'
        return (
          <div
            key={idx}
            className={isUser ? 'flex flex-col items-end gap-1' : 'flex flex-col items-start gap-1'}
          >
            <span
              className='px-1 font-semibold text-[11px]'
              style={{ color: isUser ? accent : 'var(--aurora-text3)' }}
            >
              {msg.label}
            </span>
            <div
              className={
                isUser
                  ? 'max-w-[85%] rounded-2xl rounded-br-sm border px-3.5 py-2.5 text-[14px] text-[var(--aurora-text)]'
                  : 'max-w-[85%] rounded-2xl rounded-bl-sm border border-[var(--aurora-line)] bg-[var(--aurora-glass2)] px-3.5 py-2.5 text-[14px] text-[var(--aurora-text)]'
              }
              style={
                isUser
                  ? {
                      background: `color-mix(in srgb, ${accent} 12%, transparent)`,
                      borderColor: `color-mix(in srgb, ${accent} 30%, transparent)`,
                    }
                  : undefined
              }
            >
              <Rich value={msg.body} className='text-[13px] leading-relaxed' />
            </div>
          </div>
        )
      })}
    </AtomCard>
  )
}
