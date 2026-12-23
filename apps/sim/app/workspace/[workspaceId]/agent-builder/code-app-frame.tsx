'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@sim/emcn'
import { asRecord, type WorkflowEndpoint } from '@/lib/app-builder/curl'
import { runEndpoint } from '@/lib/app-builder/runtime'

const EMAIL_INPUT = 'email'

/**
 * The app's input with `email` set to the signed-in user when the endpoint takes an email, so every
 * row and history entry is stored under the real caller whatever the app sent.
 */
function withActorEmail(
  endpoint: WorkflowEndpoint,
  input: Record<string, unknown>,
  actorEmail: string
): Record<string, unknown> {
  const takesEmail = EMAIL_INPUT in asRecord(endpoint.body.input) || EMAIL_INPUT in input
  return takesEmail && actorEmail ? { ...input, [EMAIL_INPUT]: actorEmail } : input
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

      const callInput = withActorEmail(endpoint, asRecord(input), emailRef.current)
      const run = await runEndpoint(endpoint, callInput, controller.signal, (update) => {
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
