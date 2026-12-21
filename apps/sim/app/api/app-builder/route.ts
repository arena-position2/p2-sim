import type { StateModel } from '@json-render/core'
import { type NextRequest, NextResponse } from 'next/server'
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
import { readRepairRequest } from '@/lib/app-builder/repair'
import { readRevisionRequest } from '@/lib/app-builder/revise'
import { getSession } from '@/lib/auth'
import { getRotatingApiKey } from '@/lib/core/config/api-keys'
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
  let apiKey = ''
  try {
    apiKey = getRotatingApiKey('anthropic')
  } catch {
    apiKey = ''
  }
  const model = DEFAULT_MODEL

  if (!prompt) return NextResponse.json({ error: 'The app prompt is required.' }, { status: 400 })
  if (!apiKey)
    return NextResponse.json(
      {
        error:
          'No Anthropic API key is configured (set ANTHROPIC_API_KEY or ANTHROPIC_API_KEY_1.._3).',
      },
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

  let upstream: ReadableStream<Uint8Array>
  try {
    upstream = await openSpecStream({
      apiKey,
      model,
      prompt: fullPrompt,
      endpoints,
      state,
      repair: repair ?? undefined,
      revision: revision ?? undefined,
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
