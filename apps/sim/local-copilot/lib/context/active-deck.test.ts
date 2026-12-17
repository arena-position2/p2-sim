/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import {
  extractActiveDeckFromTurn,
  looksLikeContinueActiveDeckIntent,
  looksLikeExtendActiveDeckIntent,
  parseActiveDeck,
} from '@/local-copilot/lib/context/active-deck'

const NOW = '2026-12-16T12:00:00.000Z'
const workflowRun = {
  name: 'run_workflow',
  success: true,
  result: {
    output: 'Done https://docs.google.com/presentation/d/deck_one/edit',
  },
}
const slidesCreate = {
  name: 'invoke_integration_tool',
  success: true,
  result: {
    toolId: 'google_slides_create',
    output: {
      metadata: {
        presentationId: 'deck_two',
        title: 'Plan',
        url: 'https://docs.google.com/presentation/d/deck_two/edit',
      },
    },
  },
}

describe('extractActiveDeckFromTurn', () => {
  it('records the deck a template workflow returned', () => {
    expect(
      extractActiveDeckFromTurn({ previous: null, toolRecords: [workflowRun], now: NOW })
    ).toEqual({
      presentationId: 'deck_one',
      url: 'https://docs.google.com/presentation/d/deck_one/edit',
      lastTouchedAt: NOW,
    })
  })

  it('records a DIY deck with its title, and the latest deck of the turn wins', () => {
    expect(
      extractActiveDeckFromTurn({
        previous: null,
        toolRecords: [workflowRun, slidesCreate],
        now: NOW,
      })
    ).toMatchObject({ presentationId: 'deck_two', title: 'Plan' })
  })

  it('keeps the previous deck when the turn touched none or only failed', () => {
    const previous = parseActiveDeck({
      presentationId: 'deck_one',
      url: 'https://docs.google.com/presentation/d/deck_one/edit',
    })
    expect(extractActiveDeckFromTurn({ previous, toolRecords: [] })).toBe(previous)
    expect(
      extractActiveDeckFromTurn({
        previous,
        toolRecords: [{ ...slidesCreate, success: false }],
      })
    ).toBe(previous)
  })
})

describe('parseActiveDeck', () => {
  it('rejects values without an id and url', () => {
    expect(parseActiveDeck(null)).toBeNull()
    expect(parseActiveDeck({ presentationId: 'x' })).toBeNull()
    expect(parseActiveDeck([])).toBeNull()
  })
})

describe('looksLikeExtendActiveDeckIntent', () => {
  it.each([
    'Add pages 28-30 detail to the deck',
    'Shorten the deck to 10 slides',
    'Append a slide on pricing to the presentation',
    'Rewrite the slides in a friendlier tone',
  ])('treats %j as a change to the existing deck', (message) => {
    expect(looksLikeExtendActiveDeckIntent(message)).toBe(true)
  })

  it.each([
    'Create another deck for the healthcare plan',
    'Add pages 28-30 to a new presentation',
    'Add detail to https://docs.google.com/presentation/d/other/edit',
    'What are the key risks in the plan?',
    '',
  ])('leaves %j to normal routing', (message) => {
    expect(looksLikeExtendActiveDeckIntent(message)).toBe(false)
  })
})

describe('looksLikeContinueActiveDeckIntent', () => {
  it.each([
    'Build the remaining slides 5 to 10',
    'Create slides 5-10',
    'Make 3 more slides',
    'Finish the rest of the slides',
    'Generate the missing slides in the same deck',
  ])('continues the existing deck for %j', (message) => {
    expect(looksLikeContinueActiveDeckIntent(message, { hasCurrentUploads: false })).toBe(true)
  })

  it.each([
    'Build a new deck for the healthcare plan',
    'Create a new presentation with slides 1-5',
    'Prepare the 2027 Position2 Business plan deck',
    'Build the remaining slides from the uploaded pdf',
    'Create slides 5-10 from the brief',
    'Build the remaining slides at https://docs.google.com/presentation/d/other/edit',
    'What are the remaining slides?',
    '',
  ])('leaves %j to normal routing', (message) => {
    expect(looksLikeContinueActiveDeckIntent(message, { hasCurrentUploads: false })).toBe(false)
  })

  it('leaves the turn to normal routing when a file is attached to it', () => {
    expect(
      looksLikeContinueActiveDeckIntent('Build the remaining slides 5 to 10', {
        hasCurrentUploads: true,
      })
    ).toBe(false)
  })
})
