import type { StateModel } from '@json-render/core'
import { type NextRequest, NextResponse } from 'next/server'
import {
  formatBindingContractInstruction,
  resolveResponseSample,
} from '@/lib/app-builder/binding-contract'
import {
  describeEndpoint,
  parseWorkflowCurls,
  redactSecrets,
  replaceSimEmailInText,
  splitCurlText,
  textHasWorkflowApi,
} from '@/lib/app-builder/curl'
import { DEFAULT_MODEL } from '@/lib/app-builder/defaults'
import { openSpecStream, readSpecText } from '@/lib/app-builder/generate'
import { hydrateRevisionAttachments } from '@/lib/app-builder/hydrate-attachments.server'
import {
  buildInputContract,
  formatInputContractInstruction,
} from '@/lib/app-builder/input-contract'
import { readRepairRequest } from '@/lib/app-builder/repair'
import { readRevisionRequest } from '@/lib/app-builder/revise'
import {
  bindingContractFromTestCases,
  collectUiTestCases,
  formatTestCaseInstruction,
  inputFieldsFromTestCases,
  mergeInputFields,
} from '@/lib/app-builder/test-case-samples'
import {
  formatUiContractInstruction,
  readUiOverride,
  resolveRequestUiContract,
} from '@/lib/app-builder/ui-contract'
import { getSession } from '@/lib/auth'
import { withRouteHandler } from '@/lib/core/utils/with-route-handler'

function readText(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

/**
 * Generates the json-render spec on the server and streams its text to the page. The browser sends only the
 * app prompt and the PRD & APIs text (which may include cURL commands). Curls are parsed here, headers are
 * dropped by `describeEndpoint`, and credentials in the text are redacted before anything reaches the model.
 * Requires a signed-in session, since each call spends the server's Anthropic key.
 */
export const POST = withRouteHandler(async (request: NextRequest) => {
  const session = await getSession()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body: unknown = await request.json().catch(() => null)
  const record = isRecord(body) ? body : {}
  const prompt = readText(record.prompt).trim()
  const actorEmail = session.user.email?.trim() ?? ''
  const prdSource = readText(record.prdText).trim()
  const curlSource = readText(record.curls).trim()
  if (textHasWorkflowApi(`${prdSource}\n${curlSource}`) && !actorEmail) {
    return NextResponse.json(
      { error: 'A signed-in email is required to call a workflow API.' },
      { status: 400 }
    )
  }
  const prdText = replaceSimEmailInText(prdSource, actorEmail)
  const rawCurls = replaceSimEmailInText(curlSource, actorEmail)
  const curlInput = splitCurlText(rawCurls || prdText)
  const repair = readRepairRequest(record.repair)
  const revision = readRevisionRequest(record.revision)
  const workspaceId = readText(record.workspaceId).trim()
  const apiKey = process.env.ANTHROPIC_API_KEY ?? ''
  const model = DEFAULT_MODEL

  if (!prompt) return NextResponse.json({ error: 'The app prompt is required.' }, { status: 400 })
  if (!apiKey)
    return NextResponse.json(
      { error: 'ANTHROPIC_API_KEY is not set on the server.' },
      { status: 400 }
    )

  const parsed = curlInput.curls
    ? parseWorkflowCurls(curlInput.curls)
    : { ok: true as const, endpoints: [] }
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 })
  const endpoints = parsed.endpoints.map((endpoint) => describeEndpoint(endpoint, actorEmail))
  // The model sees only endpoint descriptors. Form state is not sent, and the app's /form starts empty.
  const state: StateModel = { config: { endpoints } }

  const sections = [redactSecrets(prompt)]
  if (prdText) sections.push(`PRD & APIs:\n${redactSecrets(prdText)}`)
  if (rawCurls) {
    const notes = redactSecrets(curlInput.notes)
    if (notes) sections.push(`API notes:\n${notes}`)
  }
  const fullPrompt = sections.join('\n\n---\n\n')

  const responseSampleSource = readText(record.responseSample).trim()
  const responseSample = resolveResponseSample({
    responseSample: responseSampleSource,
    prdText,
  })
  const testCases = collectUiTestCases({ testCases: record.testCases, prdText })
  const { contract: bindingContract, selection } = bindingContractFromTestCases(
    testCases,
    responseSample ?? undefined
  )
  const bindingContractInstruction = bindingContract
    ? formatBindingContractInstruction(bindingContract)
    : undefined
  const testCaseInstruction = formatTestCaseInstruction(selection)
  const uiOverride = readUiOverride(record.uiOverride)
  const uiContract = resolveRequestUiContract({
    prdText,
    bindingContract,
    uiOverride,
  })
  const inputContract = buildInputContract({
    prdText,
    inputFields: mergeInputFields(
      endpoints.flatMap((endpoint) => endpoint.inputFields),
      inputFieldsFromTestCases(selection.selected)
    ),
  })

  let revisionForStream = revision
  if (revision?.attachments?.some((attachment) => attachment.key)) {
    if (!workspaceId || !session.session?.id) {
      return NextResponse.json(
        { error: 'A workspace is required to read the attached files.' },
        { status: 400 }
      )
    }
    try {
      revisionForStream = {
        ...revision,
        attachments: await hydrateRevisionAttachments({
          principal: { kind: 'session', userId: session.user.id, sessionId: session.session.id },
          workspaceId,
          attachments: revision.attachments ?? [],
          request,
        }),
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not read the attached files.'
      return NextResponse.json({ error: message }, { status: 400 })
    }
  }

  let upstream: ReadableStream<Uint8Array>
  try {
    upstream = await openSpecStream({
      apiKey,
      model,
      prompt: fullPrompt,
      endpoints,
      state,
      bindingContractInstruction,
      uiContract,
      uiContractInstruction: uiContract
        ? formatUiContractInstruction(uiContract, Boolean(revisionForStream))
        : undefined,
      inputContractInstruction: inputContract
        ? formatInputContractInstruction(inputContract)
        : undefined,
      testCaseInstruction: testCaseInstruction || undefined,
      repair: repair ?? undefined,
      revision: revisionForStream ?? undefined,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not reach Anthropic.'
    return NextResponse.json({ error: message }, { status: 502 })
  }

  const encoder = new TextEncoder()
  const output = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        await readSpecText(upstream, (chunk) => {
          controller.enqueue(encoder.encode(chunk))
        })
        controller.close()
      } catch (error) {
        controller.error(error)
      }
    },
  })

  return new Response(output, {
    status: 200,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache' },
  })
})
