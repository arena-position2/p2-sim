/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import {
  buildCreateFromLargeSourceContinuationMessage,
  buildCreateFromLargeSourceJobSystemMessage,
  buildEditRangeJobSystemMessage,
  buildFalseSettleContinuationMessage,
  buildIncompleteLargeSourceCloserMessage,
  buildTemplateCleanExtractContractHint,
  buildTemplateDiySlidesBlockedMessage,
  collectSlidesBatchPopulatedPageIds,
  collectSlidesPopulatedKeys,
  countGoogleSlidesShellSlides,
  countGoogleSlidesWriteCalls,
  detectTemplateDeckMandatoryFollowUp,
  estimateRemainingSlidesToPopulate,
  extractGoogleSlidesPresentationRef,
  filterCreateFromLargeSourceDiyWorkflowTools,
  filterCreateFromLargeSourceForcedTools,
  hasGoogleWorkspaceSourceUrl,
  isCreateFromLargeSourceJobIncomplete,
  isDiySlidesToolBlockedForTemplate,
  isDuplicateBlockerSettle,
  isLargeSourceForceStalled,
  isLikelyFalseSettleNarration,
  isRealUserFacingBlockerNarration,
  looksLikeCreateFromLargeSourceIntent,
  looksLikeEditRangeIntent,
  mergeTemplateDeckMandatoryFollowUp,
  prefersDeckWorkflowRoute,
  resolveBlockerFingerprint,
  resolveCreateFromLargeSourceForcePhase,
  resolveFalseSettleFinishReplacement,
  resolveLargeSourceStopOrCloserMessage,
  shouldActivateCreateFromLargeSourceMidStreamSuppress,
  shouldEmitIncompleteLargeSourceCloser,
  shouldEnsureIncompleteLargeSourceClosingMessage,
  shouldForceContinueAfterFalseSettle,
  shouldForceCreateFromLargeSourceContinuation,
  shouldHoldDuplicateBlockerProse,
  shouldHoldRepeatedDeckReply,
  shouldSuppressToolForceAfterBlockerSettle,
  TEMPLATE_RUN_WORKFLOW_FOLLOW_UP_ID,
  turnHasLargeSourceDeckCompletion,
  turnHasLargeSourceEmitProgress,
  turnHasLargeSourcePopulateProgress,
  turnHasLargeSourceShellProgress,
  turnHasSuccessfulPresentationWorkflow,
  userAskedForDeckTemplate,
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

describe('userAskedForDeckTemplate', () => {
  it('is false for generic Doc → slides asks', () => {
    expect(
      userAskedForDeckTemplate(
        'Convert this doc into the slides - https://docs.google.com/document/d/abc/edit'
      )
    ).toBe(false)
    expect(userAskedForDeckTemplate('Create a Google Slides presentation from this PDF')).toBe(
      false
    )
  })

  it('is true when the user names Position2 / template / themed deck', () => {
    expect(userAskedForDeckTemplate(BUSINESS_PLAN_DECK)).toBe(true)
    expect(
      userAskedForDeckTemplate(
        'Prepare a Position2 Google Slides deck from https://docs.google.com/document/d/xyz/edit'
      )
    ).toBe(true)
    expect(userAskedForDeckTemplate('Build slides with the official template generator')).toBe(true)
    expect(userAskedForDeckTemplate('Make a themed presentation from this brief')).toBe(true)
  })
})

describe('prefersDeckWorkflowRoute', () => {
  it('never forces a workflow route from skills/workspace names alone', () => {
    expect(
      prefersDeckWorkflowRoute({
        skillNames: ['position2-deck-default'],
        workflowNames: [],
      })
    ).toBe(false)
    expect(
      prefersDeckWorkflowRoute({
        skillNames: [],
        workflowNames: ['Position2 Template/Themed Presentation/Slides/PPT Generator'],
      })
    ).toBe(false)
    expect(
      prefersDeckWorkflowRoute({
        skillNames: [],
        skillGuidance: 'Use the themed presentation generator for Position2 decks.',
        workflowNames: ['default-agent'],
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

  it('tells the model DIY-only and to ignore loaded deck skills on generic asks', () => {
    const diy = buildCreateFromLargeSourceJobSystemMessage()
    expect(diy).toMatch(/Do NOT call get_workflow_run_options \/ run_workflow/)
    expect(diy).toMatch(/Ignore loaded deck\/template skills/)
    expect(diy).toMatch(/deck-outline\.md/)
    expect(diy).toMatch(/google_slides_write only/)
    expect(buildCreateFromLargeSourceContinuationMessage()).toMatch(/Do NOT\s+run_workflow/)
  })

  it('uses a workflow-only playbook when allowDeckWorkflow is set', () => {
    const templated = buildCreateFromLargeSourceJobSystemMessage({ allowDeckWorkflow: true })
    expect(templated).toMatch(/named deck template/)
    expect(templated).toMatch(/BLOCKED/i)
    expect(templated).toMatch(/run_workflow/)
    expect(templated).toMatch(/query_logs/)
    expect(templated).not.toMatch(/google_slides_write only/)
    expect(templated).not.toMatch(/Write Slides from that outline/)
    expect(buildTemplateCleanExtractContractHint()).toMatch(/run_workflow/)
    expect(buildTemplateCleanExtractContractHint()).toMatch(/Do NOT create_file a deck-outline/)
    expect(buildTemplateCleanExtractContractHint()).not.toMatch(/Write Slides from that outline/)
    const force = buildCreateFromLargeSourceContinuationMessage({ allowDeckWorkflow: true })
    expect(force).toMatch(/run_workflow NOW/)
    expect(force).not.toMatch(/Do NOT run_workflow/)
    expect(
      resolveCreateFromLargeSourceForcePhase({
        hasShellProgress: true,
        hasPopulateProgress: false,
        allowDeckWorkflow: true,
      })
    ).toBe('workflow')
  })

  it('requires run_workflow after options or extract on template asks', () => {
    expect(
      detectTemplateDeckMandatoryFollowUp({
        allowDeckWorkflow: true,
        records: [{ name: 'get_workflow_run_options', success: true }],
      })
    ).toMatchObject({
      id: TEMPLATE_RUN_WORKFLOW_FOLLOW_UP_ID,
      resolveWith: ['run_workflow'],
    })
    expect(
      detectTemplateDeckMandatoryFollowUp({
        allowDeckWorkflow: true,
        records: [{ name: 'function_execute', success: true }],
      })
    ).toMatchObject({
      id: TEMPLATE_RUN_WORKFLOW_FOLLOW_UP_ID,
      resolveWith: ['get_workflow_run_options', 'run_workflow'],
    })
    expect(
      detectTemplateDeckMandatoryFollowUp({
        allowDeckWorkflow: true,
        records: [
          { name: 'get_workflow_run_options', success: true },
          { name: 'run_workflow', success: false },
        ],
      })
    ).toBeNull()
    expect(
      detectTemplateDeckMandatoryFollowUp({
        allowDeckWorkflow: false,
        records: [{ name: 'get_workflow_run_options', success: true }],
      })
    ).toBeNull()
    expect(isDiySlidesToolBlockedForTemplate('google_slides_create')).toBe(true)
    expect(isDiySlidesToolBlockedForTemplate('google_drive_export')).toBe(false)
    expect(buildTemplateDiySlidesBlockedMessage()).toMatch(/run_workflow/)

    const diyBlocked = {
      id: TEMPLATE_RUN_WORKFLOW_FOLLOW_UP_ID,
      hint: 'blocked diy',
      resolveWith: ['run_workflow'],
    }
    expect(
      mergeTemplateDeckMandatoryFollowUp([diyBlocked], {
        allowDeckWorkflow: true,
        records: [],
      })
    ).toEqual([diyBlocked])
    expect(
      mergeTemplateDeckMandatoryFollowUp([diyBlocked], {
        allowDeckWorkflow: true,
        records: [{ name: 'get_workflow_run_options', success: true }],
      })
    ).toMatchObject([{ id: TEMPLATE_RUN_WORKFLOW_FOLLOW_UP_ID, resolveWith: ['run_workflow'] }])
    expect(
      mergeTemplateDeckMandatoryFollowUp([diyBlocked], {
        allowDeckWorkflow: true,
        records: [{ name: 'run_workflow', success: true }],
      })
    ).toEqual([])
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
    expect(turnHasLargeSourcePopulateProgress([{ name: 'run_workflow', success: true }])).toBe(
      false
    )
    expect(turnHasLargeSourceEmitProgress([{ name: 'read', success: true }])).toBe(false)
    expect(turnHasLargeSourceEmitProgress([{ name: 'create_file', success: true }])).toBe(true)
    expect(turnHasLargeSourceEmitProgress([createShell])).toBe(true)
  })

  it('treats presentation workflow URL as deck completion only when allowed', () => {
    const workflowWithUrl = {
      name: 'run_workflow' as const,
      success: true,
      result: {
        output: {
          url: 'https://docs.google.com/presentation/d/pres_wf/edit',
        },
      },
    }
    const workflowNoUrl = {
      name: 'run_workflow' as const,
      success: true,
      result: { output: { status: 'ok' } },
    }
    expect(turnHasSuccessfulPresentationWorkflow([workflowWithUrl])).toBe(true)
    expect(turnHasSuccessfulPresentationWorkflow([workflowNoUrl])).toBe(false)
    expect(turnHasLargeSourceDeckCompletion([workflowWithUrl])).toBe(false)
    expect(
      turnHasLargeSourceDeckCompletion([workflowWithUrl], { allowWorkflowCompletion: true })
    ).toBe(true)
    expect(
      turnHasLargeSourceDeckCompletion([workflowNoUrl], { allowWorkflowCompletion: true })
    ).toBe(false)
    expect(
      shouldForceCreateFromLargeSourceContinuation({
        postBuildToolMode: 'all',
        isCreateFromLargeSourceJob: true,
        forcedContinuations: 0,
        maxForcedContinuations: 8,
        round: 3,
        maxToolRounds: 40,
        hasPopulateProgress: turnHasLargeSourceDeckCompletion([workflowWithUrl], {
          allowWorkflowCompletion: true,
        }),
      })
    ).toBe(false)
    expect(
      isCreateFromLargeSourceJobIncomplete([workflowWithUrl], { allowWorkflowCompletion: true })
    ).toBe(false)
    expect(isCreateFromLargeSourceJobIncomplete([workflowWithUrl])).toBe(true)
  })

  it('strips workflow runners on DIY create-from-large-source turns', () => {
    const tools = [
      { name: 'invoke_integration_tool' },
      { name: 'run_workflow' },
      { name: 'get_workflow_run_options' },
      { name: 'run_workflow_until_block' },
      { name: 'create_file' },
    ]
    expect(
      filterCreateFromLargeSourceDiyWorkflowTools(tools, {
        isCreateFromLargeSourceJob: true,
        allowDeckWorkflow: false,
      }).map((t) => t.name)
    ).toEqual(['invoke_integration_tool', 'create_file'])
    expect(
      filterCreateFromLargeSourceDiyWorkflowTools(tools, {
        isCreateFromLargeSourceJob: true,
        allowDeckWorkflow: true,
      }).map((t) => t.name)
    ).toEqual(tools.map((t) => t.name))
    expect(
      filterCreateFromLargeSourceDiyWorkflowTools(tools, {
        isCreateFromLargeSourceJob: false,
        allowDeckWorkflow: false,
      }).map((t) => t.name)
    ).toEqual(tools.map((t) => t.name))
    expect(
      filterCreateFromLargeSourceDiyWorkflowTools(tools, {
        isCreateFromLargeSourceJob: false,
        allowDeckWorkflow: true,
        blockForDeckEdit: true,
      }).map((t) => t.name)
    ).toEqual(['invoke_integration_tool', 'create_file'])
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
    expect(
      buildCreateFromLargeSourceContinuationMessage({ phase: 'workflow', allowDeckWorkflow: true })
    ).toMatch(/run_workflow NOW/)
    expect(
      shouldEmitIncompleteLargeSourceCloser({
        isCreateFromLargeSourceJob: true,
        records: [
          {
            name: 'invoke_integration_tool',
            success: true,
            result: {
              toolId: 'google_slides_create',
              output: {
                metadata: {
                  presentationId: 'pres_tpl',
                  url: 'https://docs.google.com/presentation/d/pres_tpl/edit',
                },
              },
            },
          },
        ],
        visibleText: '',
        allowDeckWorkflow: true,
      })
    ).toBe(false)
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

describe('incomplete large-source closer (#3)', () => {
  const createShell = {
    name: 'invoke_integration_tool',
    success: true,
    result: {
      toolId: 'google_slides_create',
      output: {
        metadata: {
          presentationId: 'pres_abc',
          title: '2027 Plan',
          url: 'https://docs.google.com/presentation/d/pres_abc/edit',
        },
      },
    },
  }
  const addShell = {
    name: 'invoke_integration_tool',
    success: true,
    result: {
      toolId: 'google_slides_add_slide',
      output: { metadata: { presentationId: 'pres_abc' } },
    },
  }
  const batchShells = {
    name: 'invoke_integration_tool',
    success: true,
    result: {
      toolId: 'google_slides_batch_update',
      output: {
        replies: [{ createSlide: { objectId: 's2' } }, { createSlide: { objectId: 's3' } }, {}],
        metadata: {
          presentationId: 'pres_abc',
          url: 'https://docs.google.com/presentation/d/pres_abc/edit',
        },
      },
    },
  }
  const write = {
    name: 'invoke_integration_tool',
    success: true,
    result: {
      toolId: 'google_slides_write',
      output: { metadata: { presentationId: 'pres_abc' } },
    },
  }

  it('extracts presentation url from create and counts shells vs writes', () => {
    const records = [createShell, addShell, addShell, batchShells, write]
    expect(extractGoogleSlidesPresentationRef(records)).toEqual({
      presentationId: 'pres_abc',
      url: 'https://docs.google.com/presentation/d/pres_abc/edit',
      title: '2027 Plan',
    })
    // create(1) + 2 add + 2 createSlide in batch = 5
    expect(countGoogleSlidesShellSlides(records)).toBe(5)
    expect(countGoogleSlidesWriteCalls(records)).toBe(1)
    expect(estimateRemainingSlidesToPopulate(records)).toBe(4)
  })

  it('builds URL + Continue closer instead of silent / couldn’t-finish', () => {
    const records = [createShell, addShell, addShell]
    const message = buildIncompleteLargeSourceCloserMessage({ records })
    expect(message).toMatch(/docs\.google\.com\/presentation\/d\/pres_abc/)
    expect(message).toMatch(/About 3 slides still need content/)
    expect(message).toMatch(/Reply "Continue"/)
    expect(message).toMatch(/2027 Plan/)
  })

  it('emits closer when visible text is empty or generic couldn’t-finish', () => {
    const records = [createShell]
    expect(
      shouldEmitIncompleteLargeSourceCloser({
        isCreateFromLargeSourceJob: true,
        records,
        visibleText: '',
      })
    ).toBe(true)
    expect(
      shouldEmitIncompleteLargeSourceCloser({
        isCreateFromLargeSourceJob: true,
        records,
        visibleText:
          "I couldn't finish that last step cleanly. Tell me how you'd like to continue.",
      })
    ).toBe(true)
    expect(
      shouldEnsureIncompleteLargeSourceClosingMessage({
        isCreateFromLargeSourceJob: true,
        records,
        streamedUserFacingText: "I couldn't finish that last step cleanly.",
      })
    ).toBe(true)
  })

  it('skips closer when all shells are written or job is not large-source', () => {
    const complete = [createShell, write]
    expect(estimateRemainingSlidesToPopulate(complete)).toBe(0)
    expect(
      shouldEmitIncompleteLargeSourceCloser({
        isCreateFromLargeSourceJob: true,
        records: complete,
        visibleText: '',
      })
    ).toBe(false)
    expect(
      shouldEmitIncompleteLargeSourceCloser({
        isCreateFromLargeSourceJob: false,
        records: [createShell],
        visibleText: '',
      })
    ).toBe(false)
  })

  it('skips when visible text already has url + Continue', () => {
    const records = [createShell, addShell]
    const closer = buildIncompleteLargeSourceCloserMessage({ records })
    expect(closer).toBeTruthy()
    expect(
      shouldEmitIncompleteLargeSourceCloser({
        isCreateFromLargeSourceJob: true,
        records,
        visibleText: closer!,
      })
    ).toBe(false)
  })

  it('upgrades stagnation fallback to incomplete closer when presentation exists', () => {
    const records = [createShell, addShell]
    const resolved = resolveLargeSourceStopOrCloserMessage({
      isCreateFromLargeSourceJob: true,
      records,
      fallbackMessage: "I couldn't finish that last step cleanly.",
    })
    expect(resolved).toMatch(/docs\.google\.com\/presentation/)
    expect(resolved).toMatch(/Continue/)
    expect(
      resolveLargeSourceStopOrCloserMessage({
        isCreateFromLargeSourceJob: true,
        records: [],
        fallbackMessage: "I couldn't finish that last step cleanly.",
      })
    ).toBe("I couldn't finish that last step cleanly.")
  })
})

describe('false settle suppression (#1)', () => {
  const createShell = {
    name: 'invoke_integration_tool',
    success: true,
    result: {
      toolId: 'google_slides_create',
      output: {
        metadata: {
          presentationId: 'pres_fs',
          url: 'https://docs.google.com/presentation/d/pres_fs/edit',
        },
      },
    },
  }
  const write = {
    name: 'invoke_integration_tool',
    success: true,
    result: {
      toolId: 'google_slides_write',
      output: { metadata: { presentationId: 'pres_fs' } },
    },
  }

  const blockedChoice =
    "I'm blocked and haven't built the deck. There are two ways to unblock it. " +
    'Which do you prefer, and should I use the Position2 template workflow or build the Slides directly?'

  it('detects choice / blocked / paste / conflict; allows OAuth and incomplete closer', () => {
    expect(isLikelyFalseSettleNarration(blockedChoice)).toBe(true)
    expect(
      isLikelyFalseSettleNarration(
        'The text came back truncated. Paste the page content or section titles here so I can continue.'
      )
    ).toBe(true)
    expect(
      isLikelyFalseSettleNarration(
        'There is a conflict between the skill and the system instruction that I have not resolved.'
      )
    ).toBe(true)
    expect(isLikelyFalseSettleNarration('Let me export the document next.')).toBe(false)
    expect(
      isRealUserFacingBlockerNarration(
        'Connect your Google Drive account to continue exporting the document.'
      )
    ).toBe(true)
    expect(
      isLikelyFalseSettleNarration(
        'Connect your Google Drive account to continue exporting the document.'
      )
    ).toBe(false)

    const closer = buildIncompleteLargeSourceCloserMessage({ records: [createShell] })
    expect(closer).toBeTruthy()
    expect(isLikelyFalseSettleNarration(closer!)).toBe(false)
  })

  it('forces continue on false settle while job incomplete and no tool calls', () => {
    expect(isCreateFromLargeSourceJobIncomplete([])).toBe(true)
    expect(isCreateFromLargeSourceJobIncomplete([createShell, write])).toBe(false)

    expect(
      shouldForceContinueAfterFalseSettle({
        postBuildToolMode: 'all',
        isCreateFromLargeSourceJob: true,
        hasToolCallsThisRound: false,
        forcedContinuations: 0,
        maxForcedContinuations: 8,
        round: 3,
        maxToolRounds: 40,
        records: [createShell],
        roundDisplayText: blockedChoice,
      })
    ).toBe(true)

    expect(
      shouldForceContinueAfterFalseSettle({
        postBuildToolMode: 'all',
        isCreateFromLargeSourceJob: true,
        hasToolCallsThisRound: true,
        forcedContinuations: 0,
        maxForcedContinuations: 8,
        round: 3,
        maxToolRounds: 40,
        records: [createShell],
        roundDisplayText: blockedChoice,
      })
    ).toBe(false)

    expect(
      shouldForceContinueAfterFalseSettle({
        postBuildToolMode: 'all',
        isCreateFromLargeSourceJob: true,
        hasToolCallsThisRound: false,
        forcedContinuations: 0,
        maxForcedContinuations: 8,
        round: 3,
        maxToolRounds: 40,
        records: [createShell, write],
        roundDisplayText: blockedChoice,
      })
    ).toBe(false)

    expect(
      shouldForceContinueAfterFalseSettle({
        postBuildToolMode: 'all',
        isCreateFromLargeSourceJob: true,
        hasToolCallsThisRound: false,
        forcedContinuations: 0,
        maxForcedContinuations: 8,
        round: 3,
        maxToolRounds: 40,
        records: [],
        roundDisplayText: 'Connect your Google Drive account to continue exporting the document.',
      })
    ).toBe(false)
  })

  it('builds a silent continue that bans asking the user', () => {
    expect(buildFalseSettleContinuationMessage({ phase: 'populate' })).toMatch(
      /Do NOT ask the user/
    )
    expect(buildFalseSettleContinuationMessage({ phase: 'populate' })).toMatch(
      /google_slides_write/
    )
  })

  it('replaces leaked false settle at finish with link or Continue', () => {
    expect(
      resolveFalseSettleFinishReplacement({
        isCreateFromLargeSourceJob: true,
        records: [createShell],
        visibleText: blockedChoice,
      })
    ).toMatch(/docs\.google\.com\/presentation\/d\/pres_fs/)

    expect(
      resolveFalseSettleFinishReplacement({
        isCreateFromLargeSourceJob: true,
        records: [createShell, write],
        visibleText: blockedChoice,
      })
    ).toMatch(/deck is ready/)

    expect(
      resolveFalseSettleFinishReplacement({
        isCreateFromLargeSourceJob: true,
        records: [],
        visibleText: blockedChoice,
      })
    ).toMatch(/Reply "Continue"/)

    expect(
      resolveFalseSettleFinishReplacement({
        isCreateFromLargeSourceJob: true,
        records: [],
        visibleText: 'Your deck looks good.',
      })
    ).toBeNull()
  })
})

describe('blocker prose dedupe (#3)', () => {
  const connectDrive =
    "I still can't build the Slides deck. Connect your Google Drive account in workspace " +
    "integrations settings, then tell me. I will not use a teammate's Drive unless you say so."

  const connectDriveAgain =
    "I'm still blocked on the same thing. You have no Google Drive connection under your " +
    'account. Reply "Connected" after you link Drive, or name a teammate.'

  const connectSlack =
    'Slack is not connected for your account. Connect Slack in workspace integrations, then reply.'

  it('fingerprints Drive vs Slack separately', () => {
    expect(resolveBlockerFingerprint(connectDrive)).toBe('oauth:google-drive')
    expect(resolveBlockerFingerprint(connectDriveAgain)).toBe('oauth:google-drive')
    expect(resolveBlockerFingerprint(connectSlack)).toBe('oauth:slack')
    expect(isDuplicateBlockerSettle(connectDrive, connectDriveAgain)).toBe(true)
    expect(isDuplicateBlockerSettle(connectDrive, connectSlack)).toBe(false)
  })

  it('holds duplicate Drive essays but not the first ask', () => {
    expect(
      shouldHoldDuplicateBlockerProse({
        display: connectDriveAgain,
        alreadyStreamedText: '',
      })
    ).toBe(false)
    expect(
      shouldHoldDuplicateBlockerProse({
        display: connectDriveAgain,
        alreadyStreamedText: connectDrive,
      })
    ).toBe(true)
    expect(
      shouldHoldDuplicateBlockerProse({
        display: connectSlack,
        alreadyStreamedText: connectDrive,
      })
    ).toBe(false)
  })

  it('suppresses tool force-continue after a Connect settle this turn', () => {
    expect(
      shouldSuppressToolForceAfterBlockerSettle({
        streamedUserFacingText: '',
        roundDisplayText: connectDrive,
      })
    ).toBe(true)
    expect(
      shouldSuppressToolForceAfterBlockerSettle({
        streamedUserFacingText: connectDrive,
        roundDisplayText: connectDriveAgain,
      })
    ).toBe(true)
    expect(
      shouldSuppressToolForceAfterBlockerSettle({
        streamedUserFacingText: '',
        roundDisplayText: 'Let me export the document and build the outline next.',
      })
    ).toBe(false)
  })
})

describe('decks populated through google_slides_batch_update', () => {
  const url = 'https://docs.google.com/presentation/d/pres_abc/edit'
  const slidesBatch = (populatedSlideIds: string[], replies: unknown[] = []) => ({
    name: 'invoke_integration_tool',
    success: true,
    result: {
      toolId: 'google_slides_batch_update',
      output: { replies, metadata: { presentationId: 'pres_abc', url } },
      ...(populatedSlideIds.length > 0 ? { populatedSlideIds } : {}),
    },
  })
  const shells = slidesBatch(
    [],
    [
      { createSlide: { objectId: 's1' } },
      { createSlide: { objectId: 's2' } },
      { createSlide: { objectId: 's3' } },
    ]
  )

  it('collects the slides a batch writes content onto', () => {
    expect(
      collectSlidesBatchPopulatedPageIds({
        requests: [
          { createSlide: { objectId: 's1' } },
          { createShape: { elementProperties: { pageObjectId: 's1' } } },
          { createTable: { elementProperties: { pageObjectId: 's1' } } },
          { createImage: { elementProperties: { pageObjectId: 's2' } } },
          { insertText: { objectId: 'x', text: 'hi' } },
        ],
      })
    ).toEqual(['s1', 's2'])
    expect(
      collectSlidesBatchPopulatedPageIds({ requests: [{ createSlide: { objectId: 's1' } }] })
    ).toEqual([])
    expect(collectSlidesBatchPopulatedPageIds({ requests: 'not a list' })).toEqual([])
    expect(collectSlidesBatchPopulatedPageIds(null)).toEqual([])
  })

  it('counts content batches as populate progress and deck completion', () => {
    expect(turnHasLargeSourcePopulateProgress([shells])).toBe(false)
    expect(turnHasLargeSourcePopulateProgress([shells, slidesBatch(['s1'])])).toBe(true)
    expect(turnHasLargeSourceDeckCompletion([shells, slidesBatch(['s1'])])).toBe(true)
    expect(isCreateFromLargeSourceJobIncomplete([shells, slidesBatch(['s1', 's2', 's3'])])).toBe(
      false
    )
  })

  it('leaves no slides to populate once every shell has content', () => {
    expect(estimateRemainingSlidesToPopulate([shells])).toBe(3)
    expect(estimateRemainingSlidesToPopulate([shells, slidesBatch(['s1'])])).toBe(2)
    expect(
      estimateRemainingSlidesToPopulate([
        shells,
        slidesBatch(['s1', 's2']),
        slidesBatch(['s2', 's3']),
      ])
    ).toBe(0)
    expect(
      shouldEmitIncompleteLargeSourceCloser({
        isCreateFromLargeSourceJob: true,
        records: [shells, slidesBatch(['s1', 's2', 's3'])],
        visibleText: '',
      })
    ).toBe(false)
  })

  it('treats content on an existing deck (no shells this turn) as done', () => {
    expect(estimateRemainingSlidesToPopulate([slidesBatch(['s5'])])).toBe(0)
    expect(estimateRemainingSlidesToPopulate([slidesBatch([], [])])).toBeNull()
  })

  it('keys the slides a create, write, or batch put content on', () => {
    expect(collectSlidesPopulatedKeys('google_slides_create', { content: 'Title\nSub' })).toEqual([
      'index:0',
    ])
    expect(collectSlidesPopulatedKeys('google_slides_create', { title: 'Only a title' })).toEqual(
      []
    )
    expect(collectSlidesPopulatedKeys('google_slides_write', { slideIndex: 4 })).toEqual([
      'index:4',
    ])
    expect(collectSlidesPopulatedKeys('google_slides_write', {})).toEqual([])
    expect(
      collectSlidesPopulatedKeys('google_slides_batch_update', {
        requests: [{ createShape: { elementProperties: { pageObjectId: 's1' } } }],
      })
    ).toEqual(['page:s1'])
  })

  it('does not report a phantom slide when the title slide was filled by the create call', () => {
    const created = {
      name: 'invoke_integration_tool',
      success: true,
      result: {
        toolId: 'google_slides_create',
        output: { presentationId: 'pres_abc', url },
        populatedSlideIds: ['index:0'],
      },
    }
    const addShells = slidesBatch(
      [],
      [{ createSlide: { objectId: 's2' } }, { createSlide: { objectId: 's3' } }]
    )
    const write = (index: number) => ({
      name: 'invoke_integration_tool',
      success: true,
      result: {
        toolId: 'google_slides_write',
        output: { presentationId: 'pres_abc', url },
        populatedSlideIds: [`index:${index}`],
      },
    })

    expect(estimateRemainingSlidesToPopulate([created, addShells, write(1), write(2)])).toBe(0)
    expect(estimateRemainingSlidesToPopulate([created, addShells, write(1), write(1)])).toBe(1)
  })

  it('words the closer by slides filled, and leaves the link out when the reply has it', () => {
    const records = [shells, slidesBatch(['s1'])]
    const withLink = buildIncompleteLargeSourceCloserMessage({ records })
    expect(withLink).toContain('I filled 1 slide so far')
    expect(withLink).toContain(url)

    const withoutLink = buildIncompleteLargeSourceCloserMessage({ records, omitLink: true })
    expect(withoutLink).toContain('About 2 slides still need content')
    expect(withoutLink).not.toContain(url)
  })

  it('hands back the deck link on a stop when no shells were created this turn', () => {
    const message = resolveLargeSourceStopOrCloserMessage({
      isCreateFromLargeSourceJob: false,
      records: [slidesBatch(['s5'])],
      fallbackMessage: 'generic failure',
    })
    expect(message).toContain(url)
    expect(message).toContain('Reply "Continue"')

    expect(
      resolveLargeSourceStopOrCloserMessage({
        isCreateFromLargeSourceJob: false,
        records: [],
        fallbackMessage: 'generic failure',
      })
    ).toBe('generic failure')
  })

  it('stops forcing after a forced round that produced no tool call', () => {
    expect(isLargeSourceForceStalled(null, 3)).toBe(false)
    expect(isLargeSourceForceStalled(2, 3)).toBe(true)
    expect(isLargeSourceForceStalled(2, 5)).toBe(false)
  })

  it('holds a repeated reply that restates the same deck link after a forced round', () => {
    const first = `Your deck is ready: ${url}`
    const repeat = `Nothing to change this round. Open the deck: ${url}`
    expect(
      shouldHoldRepeatedDeckReply({
        afterForcedRound: true,
        display: repeat,
        alreadyStreamedText: first,
      })
    ).toBe(true)
    expect(
      shouldHoldRepeatedDeckReply({
        afterForcedRound: false,
        display: repeat,
        alreadyStreamedText: first,
      })
    ).toBe(false)
    expect(
      shouldHoldRepeatedDeckReply({
        afterForcedRound: true,
        display: 'Here is another deck: https://docs.google.com/presentation/d/other/edit',
        alreadyStreamedText: first,
      })
    ).toBe(false)
  })
})
