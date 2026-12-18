import { describe, expect, it } from 'vitest'
import {
  type AttachmentSource,
  buildAttachmentAskFollowUps,
  buildAttachmentAskMessage,
  isAttachedSourceContext,
  isSourceFileQuestion,
  resolveAttachmentChoice,
  resolveAttachmentGate,
} from '@/local-copilot/lib/context/attachment-reference'

const ARENA = 'files/2027 Business Plan - Arena upload (1).pdf'
const RAJIV_1 = 'files/2027 Business Plan - Rajiv - Dec 16 (1).pdf'
const RAJIV = 'files/2027 Business Plan - Rajiv - Dec 16.pdf'

function workspaceFile(path: string, type = ''): AttachmentSource {
  return { name: path.split('/').pop() ?? path, path, type }
}

function chatUpload(name: string, type = ''): AttachmentSource {
  return { name, path: `uploads/${name}`, type }
}

const WORKSPACE_FILES: AttachmentSource[] = [
  workspaceFile(ARENA, 'application/pdf'),
  workspaceFile(RAJIV_1, 'application/pdf'),
  workspaceFile(RAJIV, 'application/pdf'),
  workspaceFile('files/logo.png', 'image/png'),
  workspaceFile('files/landing.html', 'text/html'),
]

const BUSINESS_PLAN_ASK =
  'Prepare the 2027 Position2 Business plan deck using the uploaded pdf. Ensure the output is in ' +
  'Google Slides in Position2 format. Ensure the details come through.'

function gate(
  text: string,
  options: { attached?: boolean; chatUploads?: AttachmentSource[] } = {}
) {
  return resolveAttachmentGate({
    text,
    hasAttachedSource: options.attached ?? false,
    chatUploads: options.chatUploads ?? [],
    workspaceFiles: WORKSPACE_FILES,
  })
}

describe('resolveAttachmentGate', () => {
  it('asks instead of picking a workspace PDF when the referenced upload is missing', () => {
    const result = gate(BUSINESS_PLAN_ASK)

    expect(result.kind).toBe('ask')
    if (result.kind !== 'ask') return
    expect(result.fileKind).toBe('pdf')
    expect(result.candidates.map((candidate) => candidate.path)).toEqual([ARENA, RAJIV_1, RAJIV])
  })

  it('proceeds when the file is attached to this message', () => {
    expect(gate(BUSINESS_PLAN_ASK, { attached: true })).toEqual({ kind: 'proceed' })
  })

  it('still asks when the chat has one earlier upload but the user did not point at it', () => {
    const result = gate(BUSINESS_PLAN_ASK, {
      chatUploads: [chatUpload('Plan.pdf', 'application/pdf')],
    })

    expect(result.kind).toBe('ask')
    if (result.kind !== 'ask') return
    expect(result.candidates[0].path).toBe('uploads/Plan.pdf')
  })

  it('uses the most recent matching upload when the user says "last"', () => {
    const uploads = [
      chatUpload('old.pdf', 'application/pdf'),
      chatUpload('photo.png', 'image/png'),
      chatUpload('newest.pdf', 'application/pdf'),
    ]

    expect(gate('Build the deck from the last PDF I uploaded', { chatUploads: uploads })).toEqual({
      kind: 'use_earlier',
      source: uploads[2],
    })
  })

  it('asks when "earlier" matches several uploads, and uses the single match otherwise', () => {
    const two = [chatUpload('a.pdf', 'application/pdf'), chatUpload('b.pdf', 'application/pdf')]
    expect(gate('Summarize the PDF I uploaded earlier', { chatUploads: two }).kind).toBe('ask')

    const one = [chatUpload('a.pdf', 'application/pdf'), chatUpload('x.png', 'image/png')]
    expect(gate('Summarize the PDF I uploaded earlier', { chatUploads: one })).toEqual({
      kind: 'use_earlier',
      source: one[0],
    })
  })

  it('asks when "last" has no upload of that kind', () => {
    const result = gate('Use the last PDF I uploaded', {
      chatUploads: [chatUpload('photo.png', 'image/png')],
    })
    expect(result.kind).toBe('ask')
  })

  it.each([
    ['describe the attached screenshot', 'image', ['files/logo.png']],
    ['fix the uploaded html file', 'html', ['files/landing.html']],
    ['crop the photo I sent you', 'image', ['files/logo.png']],
  ])('filters candidates by the referenced kind: %s', (text, fileKind, paths) => {
    const result = gate(text)
    expect(result.kind).toBe('ask')
    if (result.kind !== 'ask') return
    expect(result.fileKind).toBe(fileKind)
    expect(result.candidates.map((candidate) => candidate.path)).toEqual(paths)
  })

  it('offers every file for a generic reference', () => {
    const result = gate("I've attached the brief, turn it into a one-pager")
    expect(result.kind).toBe('ask')
    if (result.kind !== 'ask') return
    expect(result.fileKind).toBe('file')
    expect(result.candidates).toHaveLength(5)
  })

  it('caps candidates at five and keeps a chat upload over a same-named workspace file', () => {
    const uploads = Array.from({ length: 4 }, (_, i) => chatUpload(`p${i}.pdf`, 'application/pdf'))
    uploads.push(chatUpload('2027 Business Plan - Arena upload (1).pdf', 'application/pdf'))
    const result = gate('Summarize the uploaded pdf', { chatUploads: uploads })

    expect(result.kind).toBe('ask')
    if (result.kind !== 'ask') return
    expect(result.candidates).toHaveLength(5)
    expect(
      result.candidates.filter((c) => c.name.startsWith('2027 Business Plan - Arena'))
    ).toEqual([uploads[4]])
  })

  it.each([
    ['names the file', 'Build the deck from 2027 Business Plan - Rajiv - Dec 16.pdf'],
    ['gives a link', 'Build a deck from https://docs.google.com/document/d/abc123/edit'],
    ['asks to upload something', 'Upload the deck to Google Drive'],
    ['asks to create a file', 'Create an HTML file for the landing page'],
    ['asks for a pdf output', 'Make a pdf report of Q3 sales'],
    ['refers to an output in Drive', 'Share the PDF uploaded to Drive with the team'],
    ['mentions files shared with a client', 'List the files we shared with Acme last week'],
    ['writes plain prose', 'Write a short summary of our 2027 goals'],
  ])('proceeds when the user %s', (_label, text) => {
    expect(gate(text)).toEqual({ kind: 'proceed' })
  })
})

describe('isSourceFileQuestion', () => {
  it.each([
    "I don't see a PDF attached to this message. Which file should I use for the 2027 plan?",
    'Which PDF should I use — the Arena upload or the Rajiv draft?',
    'Which image did you mean?',
    "Please attach the HTML file and I'll continue.",
    'No spreadsheet was uploaded with this request.',
    "I couldn't find an uploaded image in this chat.",
  ])('matches a question about the input file: %s', (text) => {
    expect(isSourceFileQuestion(text)).toBe(true)
  })

  it.each([
    'I can build this two ways: run the Position2 template workflow, or build it directly (DIY). Which do you prefer?',
    'To continue, please connect your Google Drive account in Integrations.',
    'Let me read the PDF next and build the outline.',
    "I'll export the file to Drive once the deck is done.",
    'Your deck is ready: https://docs.google.com/presentation/d/abc/edit',
  ])('ignores other replies: %s', (text) => {
    expect(isSourceFileQuestion(text)).toBe(false)
  })
})

describe('isAttachedSourceContext', () => {
  it.each([
    [{ type: 'uploaded_file', content: 'File "Plan.pdf"' }, true],
    [{ type: 'file', content: '', path: 'files/Plan.pdf' }, true],
    [{ type: 'current_workflow', content: '', path: 'workflows/My Flow' }, false],
    [{ type: 'workflow', content: 'state' }, false],
    [{ type: 'logs', content: 'recent runs' }, false],
    [{ type: 'docs', content: 'Sim documentation' }, false],
    [{ type: 'knowledge', content: '', path: 'knowledgebases/Sales/Q3 plan.pdf' }, true],
  ])('%o counts as an attached source: %s', (entry, expected) => {
    expect(isAttachedSourceContext(entry)).toBe(expected)
  })
})

describe('buildAttachmentAskMessage', () => {
  it('lists the candidates and says nothing was started', () => {
    const result = gate(BUSINESS_PLAN_ASK)
    if (result.kind !== 'ask') throw new Error('expected ask')
    const message = buildAttachmentAskMessage(result)

    expect(message).toMatch(/couldn['’]t find an attached PDF/)
    expect(message).toContain('2027 Business Plan - Arena upload (1).pdf')
    expect(buildAttachmentAskFollowUps(result)).toEqual([
      'Use 2027 Business Plan - Arena upload (1).pdf',
      'Use 2027 Business Plan - Rajiv - Dec 16 (1).pdf',
      'Use 2027 Business Plan - Rajiv - Dec 16.pdf',
    ])
  })

  it('asks for the file when there is nothing to offer', () => {
    const result = resolveAttachmentGate({
      text: 'Summarize the attached pdf',
      hasAttachedSource: false,
      chatUploads: [],
      workspaceFiles: [],
    })
    if (result.kind !== 'ask') throw new Error('expected ask')

    expect(buildAttachmentAskMessage(result)).toMatch(/attach the PDF/)
    expect(buildAttachmentAskFollowUps(result)).toEqual([])
  })
})

describe('resolveAttachmentChoice', () => {
  const ask = gate(BUSINESS_PLAN_ASK)
  if (ask.kind !== 'ask') throw new Error('expected ask')
  const history = [
    { role: 'user', content: BUSINESS_PLAN_ASK },
    { role: 'assistant', content: buildAttachmentAskMessage(ask) },
  ]

  it('resumes the original request with the clicked file', () => {
    const choice = resolveAttachmentChoice({
      currentText: 'Use 2027 Business Plan - Rajiv - Dec 16.pdf',
      history,
      currentUploadPaths: [],
      sources: WORKSPACE_FILES,
    })

    expect(choice).toEqual({ originalRequest: BUSINESS_PLAN_ASK, sourcePath: RAJIV })
  })

  it('prefers the longest matching name so "(1)" copies are not confused', () => {
    const choice = resolveAttachmentChoice({
      currentText: 'Use 2027 Business Plan - Rajiv - Dec 16 (1).pdf',
      history,
      currentUploadPaths: [],
      sources: WORKSPACE_FILES,
    })

    expect(choice?.sourcePath).toBe(RAJIV_1)
  })

  it('resumes with a file attached on the reply', () => {
    const choice = resolveAttachmentChoice({
      currentText: 'here it is',
      history,
      currentUploadPaths: ['uploads/Plan.pdf'],
      sources: WORKSPACE_FILES,
    })

    expect(choice).toEqual({ originalRequest: BUSINESS_PLAN_ASK, sourcePath: 'uploads/Plan.pdf' })
  })

  it('ignores replies that pick nothing', () => {
    expect(
      resolveAttachmentChoice({
        currentText: 'never mind, write a poem',
        history,
        currentUploadPaths: [],
        sources: WORKSPACE_FILES,
      })
    ).toBeNull()
  })

  it('ignores a file name when the last assistant message was not the ask', () => {
    expect(
      resolveAttachmentChoice({
        currentText: 'Use 2027 Business Plan - Rajiv - Dec 16.pdf',
        history: [
          { role: 'user', content: 'hi' },
          { role: 'assistant', content: 'Hello!' },
        ],
        currentUploadPaths: [],
        sources: WORKSPACE_FILES,
      })
    ).toBeNull()
  })
})
