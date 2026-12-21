'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@sim/emcn'
import {
  asRecord,
  parseWorkflowCurls,
  splitCurlText,
  type WorkflowEndpoint,
  withBlankSampleInputs,
  withoutSelectedOutputs,
} from '@/lib/app-builder/curl'
import { runEndpoint } from '@/lib/app-builder/runtime'

/**
 * Workflow endpoints named in PRD or curl text, as the generation route parsed them. Code apps read
 * the run's final output and send their own input, so block selections and sample values are dropped.
 */
export function endpointsFromText(text: string): WorkflowEndpoint[] {
  const { curls } = splitCurlText(text)
  if (!curls.trim()) return []
  const parsed = parseWorkflowCurls(curls)
  return parsed.ok
    ? parsed.endpoints.map((endpoint) => withBlankSampleInputs(withoutSelectedOutputs(endpoint)))
    : []
}

interface CodeAppFrameProps {
  html: string
  endpoints: WorkflowEndpoint[]
  actorEmail: string
  className?: string
}

/**
 * Runs a generated app in an opaque-origin iframe (no `allow-same-origin`), so it cannot read Sim's
 * cookies, storage, or DOM. The app's `src/sim.ts` posts `call` and `context` requests; this host runs
 * workflow calls with `runEndpoint`, which adds the signed-in user's headers, and posts the result back.
 */
export function CodeAppFrame({ html, endpoints, actorEmail, className }: CodeAppFrameProps) {
  const frameRef = useRef<HTMLIFrameElement>(null)
  const endpointsRef = useRef(endpoints)
  const emailRef = useRef(actorEmail)
  endpointsRef.current = endpoints
  emailRef.current = actorEmail

  useEffect(() => {
    const controller = new AbortController()

    const reply = (target: MessageEventSource, payload: Record<string, unknown>) => {
      ;(target as Window).postMessage({ source: 'sim-host', ...payload }, '*')
    }

    const onMessage = async (event: MessageEvent) => {
      const frameWindow = frameRef.current?.contentWindow
      if (!frameWindow || event.source !== frameWindow) return
      const data = asRecord(event.data)
      if (data.source !== 'sim-app' || typeof data.id !== 'string') return
      const id = data.id

      if (data.type === 'context') {
        reply(frameWindow, {
          id,
          email: emailRef.current,
          endpoints: endpointsRef.current.map((endpoint) => endpoint.name),
        })
        return
      }
      if (data.type !== 'call') return

      const available = endpointsRef.current
      const endpoint =
        available.find((candidate) => candidate.name === data.endpoint) ??
        (available.length === 1 && typeof data.endpoint !== 'string' ? available[0] : undefined)
      if (!endpoint) {
        reply(frameWindow, {
          id,
          ok: false,
          output: null,
          blockOutputs: null,
          error: `Unknown endpoint "${String(data.endpoint)}".`,
        })
        return
      }
      const input = data.input
      if (
        input !== undefined &&
        (input === null || typeof input !== 'object' || Array.isArray(input))
      ) {
        reply(frameWindow, {
          id,
          ok: false,
          output: null,
          blockOutputs: null,
          error: 'The endpoint input must be an object.',
        })
        return
      }

      const run = await runEndpoint(endpoint, asRecord(input), controller.signal, (update) => {
        if (controller.signal.aborted) return
        reply(frameWindow, {
          id,
          type: 'stream',
          status: update.status,
          blocks: update.blocks,
          output: update.output ?? null,
          blockOutputs: update.blockOutputs ?? null,
        })
      })
      if (controller.signal.aborted) return
      reply(frameWindow, {
        id,
        ok: run.status === 'done',
        output: run.output ?? null,
        blockOutputs: run.blockOutputs ?? null,
        blocks: run.blocks,
        error: run.status === 'done' ? '' : run.error || `The run ended with status ${run.status}.`,
      })
    }

    const listener = (event: MessageEvent) => {
      void onMessage(event)
    }
    window.addEventListener('message', listener)
    return () => {
      controller.abort()
      window.removeEventListener('message', listener)
    }
  }, [])

  return (
    <iframe
      ref={frameRef}
      title='Agent app'
      sandbox='allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox'
      srcDoc={html}
      className={cn('size-full border-0 bg-white', className)}
    />
  )
}
