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
  resolveCreateFromLargeSourceForcePhase,
  shouldActivateCreateFromLargeSourceMidStreamSuppress,
  shouldForceCreateFromLargeSourceContinuation,
  turnHasLargeSourceEmitProgress,
  turnHasLargeSourcePopulateProgress,
  turnHasLargeSourceShellProgress,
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
  it('encode clean source-text + deck-outline + batch emit on DIY route', () => {
    const diy = buildCreateFromLargeSourceJobSystemMessage({ route: 'diy' })
    expect(diy).toMatch(/source-text\.txt/)
    expect(diy).toMatch(/deck-outline\.md/)
    expect(diy).toMatch(/materialize/)
    expect(diy).toMatch(/newlines with spaces|collapse whitespace|Clean extract/i)
    expect(diy).toMatch(/google_slides_batch_update/)
    expect(diy).toMatch(/parallel google_slides_add_slide/)
    expect(diy).not.toMatch(/hard-stop/)
    expect(buildCreateFromLargeSourceContinuationMessage()).toMatch(/unavailable this round/)
    expect(buildCreateFromLargeSourceContinuationMessage({ route: 'diy' })).toMatch(
      /source-text\.txt/
    )
    expect(buildCreateFromLargeSourceContinuationMessage({ route: 'diy' })).toMatch(
      /deck-outline\.md/
    )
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
        hasPopulateProgress: false,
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
        hasPopulateProgress: false,
        forcedContinuations: 0,
        maxForcedContinuations: 2,
      })
    ).toBe(true)
  })

  it('stays active after slide shells until google_slides_write (empty-deck re-page bug)', () => {
    expect(
      shouldActivateCreateFromLargeSourceMidStreamSuppress({
        turnJob: 'create_from_large_source',
        alreadyActive: true,
        inspectionCount: 10,
        inspectionsBeforeEmitNudge: 3,
        hasSuccessfulFunctionExecute: true,
        hasPopulateProgress: false,
        forcedContinuations: 1,
        maxForcedContinuations: 8,
      })
    ).toBe(true)
  })

  it('clears only after populate (write / workflow), not after create_file alone', () => {
    expect(
      shouldActivateCreateFromLargeSourceMidStreamSuppress({
        turnJob: 'create_from_large_source',
        alreadyActive: false,
        inspectionCount: 10,
        inspectionsBeforeEmitNudge: 3,
        hasSuccessfulFunctionExecute: true,
        hasPopulateProgress: true,
        forcedContinuations: 0,
        maxForcedContinuations: 2,
      })
    ).toBe(false)
  })

  it('splits shell vs populate vs outline emit progress', () => {
    const createShell = {
      name: 'invoke_integration_tool' as const,
      success: true,
      result: { toolId: 'google_slides_create' },
    }
    const batchShell = {
      name: 'invoke_integration_tool' as const,
      success: true,
      result: { toolId: 'google_slides_batch_update' },
    }
    const write = {
      name: 'invoke_integration_tool' as const,
      success: true,
      result: { toolId: 'google_slides_write' },
    }

    expect(turnHasLargeSourceShellProgress([createShell])).toBe(true)
    expect(turnHasLargeSourceShellProgress([batchShell])).toBe(true)
    expect(turnHasLargeSourcePopulateProgress([createShell, batchShell])).toBe(false)
    expect(turnHasLargeSourcePopulateProgress([write])).toBe(true)
    expect(turnHasLargeSourcePopulateProgress([{ name: 'run_workflow', success: true }])).toBe(true)
    expect(turnHasLargeSourceEmitProgress([{ name: 'read', success: true }])).toBe(false)
    expect(turnHasLargeSourceEmitProgress([{ name: 'create_file', success: true }])).toBe(true)
    expect(turnHasLargeSourceEmitProgress([createShell])).toBe(true)
  })

  it('forces populate continuation after shells with no writes', () => {
    expect(
      shouldForceCreateFromLargeSourceContinuation({
        postBuildToolMode: 'all',
        isCreateFromLargeSourceJob: true,
        forcedContinuations: 1,
        maxForcedContinuations: 8,
        round: 5,
        maxToolRounds: 40,
        hasPopulateProgress: false,
      })
    ).toBe(true)
    expect(
      shouldForceCreateFromLargeSourceContinuation({
        postBuildToolMode: 'all',
        isCreateFromLargeSourceJob: true,
        forcedContinuations: 1,
        maxForcedContinuations: 8,
        round: 5,
        maxToolRounds: 40,
        hasPopulateProgress: true,
      })
    ).toBe(false)
    expect(
      resolveCreateFromLargeSourceForcePhase({
        hasShellProgress: true,
        hasPopulateProgress: false,
      })
    ).toBe('populate')
    expect(buildCreateFromLargeSourceContinuationMessage({ phase: 'populate' })).toMatch(
      /google_slides_write/
    )
    expect(buildCreateFromLargeSourceContinuationMessage({ phase: 'populate' })).toMatch(
      /Empty shells are not Done/
    )
  })

  it('strips read/grep/function_execute after suppress so source cannot be re-paged', () => {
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
