/**
 * Protects the Connect-Drive pause: the continuation turn must route like the
 * original ask, and the stop path must hand back the deck link for any job.
 */
import { describe, expect, it } from 'vitest'
import { createRepeatedArtifactLoadWarner } from '@/local-copilot/lib/agent/tool-stagnation'
import {
  isCredentialSetupContinuationMessage,
  resolveContinuationIntentText,
} from '@/local-copilot/lib/writes/credential-continuation'
import {
  resolveLargeSourceStopOrCloserMessage,
  userAskedForDeckTemplate,
} from '@/local-copilot/lib/writes/large-source-job'
import { resolveTurnJob } from '@/local-copilot/lib/writes/turn-job'

const ORIGINAL =
  'Read the pages from 20-30 from the google docs - https://docs.google.com/document/d/1RZ0xCU_VRBM6h2jBrKlLtbhdVNrNfkqOfyF5ZZmftVU/edit?usp=sharing\nThen create a Google Slide.'
const CONNECTED =
  'Credential setup submitted — {"integrations":[{"name":"Google Drive","status":"connected"}],"secrets":[]}'
const SKIPPED =
  'Credential setup submitted — {"integrations":[{"name":"Google Drive","status":"skipped"}],"secrets":[]}'

const history = [
  { role: 'user', content: ORIGINAL },
  { role: 'assistant', content: 'Connect Google Drive, then continue.' },
]

const job = (userMessage: string) =>
  resolveTurnJob({
    userMessage,
    resolveReason: 'none',
    preferredPath: null,
    currentTurnUploadPaths: [],
  })

describe('credential setup continuation', () => {
  it('without the fix the connect message alone is not the large-source job', () => {
    expect(job(CONNECTED)).toBe('general')
  })

  it('resolves the connected message back to the last real user ask', () => {
    const text = resolveContinuationIntentText(CONNECTED, history)
    expect(text).toBe(ORIGINAL)
    expect(job(text)).toBe('create_from_large_source')
  })

  it('skips earlier credential submissions to find the real ask', () => {
    const text = resolveContinuationIntentText(CONNECTED, [
      ...history,
      { role: 'user', content: CONNECTED },
      { role: 'assistant', content: 'Connect Gmail too.' },
    ])
    expect(text).toBe(ORIGINAL)
  })

  it('keeps a skipped submission and ordinary messages as they are', () => {
    expect(isCredentialSetupContinuationMessage(SKIPPED)).toBe(false)
    expect(resolveContinuationIntentText(SKIPPED, history)).toBe(SKIPPED)
    expect(resolveContinuationIntentText('Continue', history)).toBe('Continue')
  })

  it('keeps the message when there is no earlier ask', () => {
    expect(resolveContinuationIntentText(CONNECTED, [])).toBe(CONNECTED)
  })

  it('carries the named-template ask across the pause', () => {
    const template = 'Prepare a Position2 deck from https://docs.google.com/document/d/x/edit'
    const text = resolveContinuationIntentText(CONNECTED, [{ role: 'user', content: template }])
    expect(userAskedForDeckTemplate(text)).toBe(true)
    expect(userAskedForDeckTemplate(resolveContinuationIntentText(CONNECTED, history))).toBe(false)
  })
})

describe('stop path after google_slides_create (any job)', () => {
  const createdShell = [
    {
      name: 'invoke_integration_tool',
      success: true,
      result: {
        toolId: 'google_slides_create',
        output: {
          presentationId: 'pres123',
          url: 'https://docs.google.com/presentation/d/pres123/edit',
          title: 'Pages 20-30',
        },
      },
    },
  ]
  const fallback = "I couldn't finish that last step cleanly. re-run the workflow"

  it('returns the deck link instead of the re-run-the-workflow text for a general job', () => {
    const message = resolveLargeSourceStopOrCloserMessage({
      isCreateFromLargeSourceJob: false,
      records: createdShell,
      fallbackMessage: fallback,
    })
    expect(message).toContain('https://docs.google.com/presentation/d/pres123/edit')
    expect(message).toMatch(/Continue/)
    expect(message).not.toMatch(/outline/)
    expect(message).not.toMatch(/re-run the workflow/)
  })

  it('keeps the fallback when no presentation was created', () => {
    expect(
      resolveLargeSourceStopOrCloserMessage({
        isCreateFromLargeSourceJob: false,
        records: [],
        fallbackMessage: fallback,
      })
    ).toBe(fallback)
  })
})

describe('createRepeatedArtifactLoadWarner', () => {
  const args = JSON.stringify({ artifactId: 'S30n-UBAW4xu' })

  it('warns on the second identical load only', () => {
    const warner = createRepeatedArtifactLoadWarner()
    expect(warner.record('load_copilot_artifact', args, true)).toBeNull()
    expect(warner.record('load_copilot_artifact', args, true)).toMatch(/already loaded/)
    expect(warner.record('load_copilot_artifact', args, true)).toBeNull()
  })

  it('does not warn for a different artifact or another tool', () => {
    const warner = createRepeatedArtifactLoadWarner()
    warner.record('load_copilot_artifact', args, true)
    expect(
      warner.record('load_copilot_artifact', JSON.stringify({ artifactId: 'other' }), true)
    ).toBeNull()
    expect(warner.record('read', args, true)).toBeNull()
  })
})
