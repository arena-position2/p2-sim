/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import {
  buildCreateFromLargeSourceContinuationMessage,
  buildCreateFromLargeSourceJobSystemMessage,
  buildEditRangeJobSystemMessage,
  filterCreateFromLargeSourceForcedTools,
  hasGoogleWorkspaceSourceUrl,
  looksLikeCreateFromLargeSourceIntent,
  looksLikeEditRangeIntent,
  prefersDeckWorkflowRoute,
  shouldActivateCreateFromLargeSourceMidStreamSuppress,
  turnHasLargeSourceEmitProgress,
} from '@/local-copilot/lib/writes/large-source-job'
import { resolveTurnJob } from '@/local-copilot/lib/writes/turn-job'

const BUSINESS_PLAN_DECK =
  'Prepare the 2027 Position2 Business plan deck using the uploaded pdf. ' +
  'Ensure the output is in Google Slides in Position2 format. Emphasize bullet points.'

describe('looksLikeCreateFromLargeSourceIntent', () => {
  it('detects PDF → Google Slides / deck asks', () => {
    expect(looksLikeCreateFromLargeSourceIntent(BUSINESS_PLAN_DECK)).toBe(true)
    expect(
      looksLikeCreateFromLargeSourceIntent('Create a Google Slides presentation from this PDF')
    ).toBe(true)
    expect(looksLikeCreateFromLargeSourceIntent('Turn this doc into a slide deck')).toBe(true)
  })

  it('does not steal HTML prototype or plain summarize', () => {
    expect(
      looksLikeCreateFromLargeSourceIntent('Build an HTML prototype page from this brief')
    ).toBe(false)
    expect(looksLikeCreateFromLargeSourceIntent('Summarise the PDF content.')).toBe(false)
  })
})

describe('looksLikeEditRangeIntent', () => {
  it('detects slide/page range rewrite asks', () => {
    expect(
      looksLikeEditRangeIntent('Analyse the 15-20 pages of Google Slide and rewrite them')
    ).toBe(true)
    expect(looksLikeEditRangeIntent('Rewrite slides 15-20 to be shorter')).toBe(true)
    expect(looksLikeEditRangeIntent('Edit pages 3 to 13 of the doc')).toBe(true)
  })

  it('ignores create-from-scratch deck asks', () => {
    expect(looksLikeEditRangeIntent(BUSINESS_PLAN_DECK)).toBe(false)
  })
})

describe('hasGoogleWorkspaceSourceUrl', () => {
  it('detects Docs/Slides URLs', () => {
    expect(
      hasGoogleWorkspaceSourceUrl(
        'Use https://docs.google.com/document/d/abc/edit pages 3-13 for a deck'
      )
    ).toBe(true)
  })
})

describe('resolveTurnJob large-source lattice', () => {
  it('classifies uploaded PDF → Google Slides as create_from_large_source', () => {
    expect(
      resolveTurnJob({
        userMessage: BUSINESS_PLAN_DECK,
        resolveReason: 'none',
        preferredPath: null,
        currentTurnUploadPaths: ['uploads/2027 Business Plan - Arena upload.pdf'],
      })
    ).toBe('create_from_large_source')
  })

  it('classifies Doc URL → Slides as create_from_large_source', () => {
    expect(
      resolveTurnJob({
        userMessage:
          'Prepare a Position2 Google Slides deck from https://docs.google.com/document/d/xyz/edit',
        resolveReason: 'none',
        preferredPath: null,
        currentTurnUploadPaths: [],
      })
    ).toBe('create_from_large_source')
  })

  it('classifies slide range rewrite as edit_range', () => {
    expect(
      resolveTurnJob({
        userMessage: 'Analyse slides 15-20 and rewrite them',
        resolveReason: 'none',
        preferredPath: null,
        currentTurnUploadPaths: [],
      })
    ).toBe('edit_range')
  })

  it('keeps HTML prototype create_from_document distinct', () => {
    expect(
      resolveTurnJob({
        userMessage: 'Create an HTML prototype page from this brief',
        resolveReason: 'preferred',
        preferredPath: 'uploads/brief.docx',
        currentTurnUploadPaths: ['uploads/brief.docx'],
      })
    ).toBe('create_from_document')
  })
})

describe('prefersDeckWorkflowRoute', () => {
  it('matches Position2 / deck skills and workflows', () => {
    expect(
      prefersDeckWorkflowRoute({
        skillNames: ['position2-deck-default'],
        workflowNames: [],
      })
    ).toBe(true)
    expect(
      prefersDeckWorkflowRoute({
        skillNames: [],
        workflowNames: ['Position2 Template/Themed Presentation/Slides/PPT Generator'],
      })
    ).toBe(true)
    expect(
      prefersDeckWorkflowRoute({
        skillNames: [],
        skillGuidance: 'Use the themed presentation generator for Position2 decks.',
        workflowNames: [],
      })
    ).toBe(true)
  })

  it('is false without deck-related skills or workflows', () => {
    expect(
      prefersDeckWorkflowRoute({
        skillNames: ['email-drafter'],
        workflowNames: ['Weekly standup notifier'],
      })
    ).toBe(false)
    expect(prefersDeckWorkflowRoute({ skillNames: [], workflowNames: [] })).toBe(false)
  })
})

describe('playbook system messages', () => {
  it('encode durable outline + batch emit guidance on DIY route', () => {
    expect(buildCreateFromLargeSourceJobSystemMessage()).toMatch(/deck-outline\.md/)
    expect(buildCreateFromLargeSourceJobSystemMessage()).toMatch(/materialize/)
    expect(buildCreateFromLargeSourceJobSystemMessage()).toMatch(/hard-stop/)
    expect(buildCreateFromLargeSourceJobSystemMessage({ route: 'diy' })).toMatch(
      /google_slides_batch_update/
    )
    expect(buildCreateFromLargeSourceJobSystemMessage({ route: 'diy' })).toMatch(
      /parallel google_slides_add_slide/
    )
    expect(buildCreateFromLargeSourceContinuationMessage()).toMatch(/unavailable this round/)
    expect(buildCreateFromLargeSourceContinuationMessage({ route: 'diy' })).toMatch(/batch_update/)
    expect(buildEditRangeJobSystemMessage()).toMatch(/structureOnly/)
    expect(buildEditRangeJobSystemMessage()).toMatch(/working set/i)
    expect(buildEditRangeJobSystemMessage()).toMatch(/mode=replace/)
    expect(buildEditRangeJobSystemMessage()).toMatch(/slideTextAfter/)
  })

  it('encodes run_workflow-first guidance on workflow route', () => {
    expect(buildCreateFromLargeSourceJobSystemMessage({ route: 'workflow' })).toMatch(
      /run_workflow/
    )
    expect(buildCreateFromLargeSourceJobSystemMessage({ route: 'workflow' })).toMatch(
      /get_workflow_run_options/
    )
    expect(buildCreateFromLargeSourceJobSystemMessage({ route: 'workflow' })).not.toMatch(
      /deck-outline\.md/
    )
    expect(buildCreateFromLargeSourceContinuationMessage({ route: 'workflow' })).toMatch(
      /run_workflow NOW/
    )
    expect(buildCreateFromLargeSourceContinuationMessage({ route: 'workflow' })).toMatch(
      /Do not create_file outline/
    )
  })
})

describe('mid-stream large-source force (source-text thrash fix)', () => {
  it('activates immediately after successful function_execute extract', () => {
    expect(
      shouldActivateCreateFromLargeSourceMidStreamSuppress({
        turnJob: 'create_from_large_source',
        alreadyActive: false,
        inspectionCount: 0,
        inspectionsBeforeEmitNudge: 3,
        hasSuccessfulFunctionExecute: true,
        hasEmitProgress: false,
        forcedContinuations: 0,
        maxForcedContinuations: 2,
      })
    ).toBe(true)
  })

  it('activates after 3 inspects without waiting for extract', () => {
    expect(
      shouldActivateCreateFromLargeSourceMidStreamSuppress({
        turnJob: 'create_from_large_source',
        alreadyActive: false,
        inspectionCount: 3,
        inspectionsBeforeEmitNudge: 3,
        hasSuccessfulFunctionExecute: false,
        hasEmitProgress: false,
        forcedContinuations: 0,
        maxForcedContinuations: 2,
      })
    ).toBe(true)
  })

  it('does not activate once outline/slides progress exists', () => {
    expect(
      shouldActivateCreateFromLargeSourceMidStreamSuppress({
        turnJob: 'create_from_large_source',
        alreadyActive: false,
        inspectionCount: 10,
        inspectionsBeforeEmitNudge: 3,
        hasSuccessfulFunctionExecute: true,
        hasEmitProgress: true,
        forcedContinuations: 0,
        maxForcedContinuations: 2,
      })
    ).toBe(false)
  })

  it('treats create_file and google_slides invoke as emit progress', () => {
    expect(turnHasLargeSourceEmitProgress([{ name: 'read', success: true }])).toBe(false)
    expect(turnHasLargeSourceEmitProgress([{ name: 'create_file', success: true }])).toBe(true)
    expect(turnHasLargeSourceEmitProgress([{ name: 'run_workflow', success: true }])).toBe(true)
    expect(
      turnHasLargeSourceEmitProgress([
        {
          name: 'invoke_integration_tool',
          success: true,
          result: { toolId: 'google_slides_create' },
        },
      ])
    ).toBe(true)
  })

  it('strips read/grep after suppress so source-text cannot be paged again', () => {
    const tools = [
      { name: 'read' },
      { name: 'create_file' },
      { name: 'invoke_integration_tool' },
      { name: 'function_execute' },
      { name: 'load_copilot_artifact' },
    ]
    expect(filterCreateFromLargeSourceForcedTools(tools, true).map((t) => t.name)).toEqual([
      'create_file',
      'invoke_integration_tool',
    ])
  })
})
