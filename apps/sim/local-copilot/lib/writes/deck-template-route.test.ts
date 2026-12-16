/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import {
  DECK_TEMPLATE_UNAVAILABLE_FOLLOW_UPS,
  DECK_TEMPLATES,
  matchNamedDeckTemplate,
  parseDeckTemplateWorkflowRef,
  resolveDeckTemplateRoute,
  resolveTemplateFallbackAcceptance,
  STANDARD_DECK_OFFER_TITLE,
} from '@/local-copilot/lib/writes/deck-template-route'

const GENERATOR_ID = '92a69130-83ae-4b13-bfa2-f8573b679cdf'
const workflows = [
  { id: GENERATOR_ID, name: 'Position2 Deck Generator' },
  { id: '11111111-1111-4111-8111-111111111111', name: 'Weekly Report' },
]
const position2 = DECK_TEMPLATES[0]
const ask =
  'Prepare the 2027 Position2 Business plan deck using the uploaded pdf. Ensure the output is in Google Slides in Position2 format.'

describe('matchNamedDeckTemplate', () => {
  it('matches a known template named in a deck ask', () => {
    expect(matchNamedDeckTemplate(ask)?.label).toBe('Position2')
  })

  it('leaves a plain deck ask and an unknown template on the standard path', () => {
    expect(matchNamedDeckTemplate('Create a Google Slides deck from pages 20-30')).toBeNull()
    expect(matchNamedDeckTemplate('Create a deck in our branded template')).toBeNull()
  })
})

describe('parseDeckTemplateWorkflowRef', () => {
  it('reads a workflow line by id, name, or inside markdown', () => {
    expect(parseDeckTemplateWorkflowRef(`Intro\nworkflow: ${GENERATOR_ID}\nmore`)).toBe(
      GENERATOR_ID
    )
    expect(parseDeckTemplateWorkflowRef('- **Workflow**: `Position2 Deck Generator`')).toBe(
      'Position2 Deck Generator'
    )
  })

  it('falls back to the first uuid, else null', () => {
    expect(parseDeckTemplateWorkflowRef(`Run ${GENERATOR_ID} for decks`)).toBe(GENERATOR_ID)
    expect(parseDeckTemplateWorkflowRef('Use the generator')).toBeNull()
  })
})

describe('resolveDeckTemplateRoute', () => {
  it('names no route without a named template', () => {
    expect(resolveDeckTemplateRoute({ template: null, skillContent: 'x', workflows }).kind).toBe(
      'none'
    )
  })

  it('asks first when the skill is absent or blank', () => {
    expect(
      resolveDeckTemplateRoute({ template: position2, skillContent: null, workflows })
    ).toEqual({ kind: 'unavailable', label: 'Position2', reason: 'skill_missing' })
    expect(
      resolveDeckTemplateRoute({ template: position2, skillContent: '  ', workflows }).kind
    ).toBe('unavailable')
  })

  it('asks first when the skill names a workflow this workspace does not have', () => {
    const route = resolveDeckTemplateRoute({
      template: position2,
      skillContent: 'workflow: 99999999-9999-4999-8999-999999999999',
      workflows,
    })
    expect(route).toMatchObject({ kind: 'unavailable', reason: 'workflow_missing' })
  })

  it('pins the workflow the skill names, by id or by name', () => {
    for (const content of [`workflow: ${GENERATOR_ID}`, 'workflow: position2 deck generator']) {
      expect(
        resolveDeckTemplateRoute({ template: position2, skillContent: content, workflows })
      ).toMatchObject({ kind: 'template', workflowId: GENERATOR_ID })
    }
  })

  it('routes to the template without a pin when the skill names no workflow', () => {
    expect(
      resolveDeckTemplateRoute({ template: position2, skillContent: 'Make decks.', workflows })
    ).toMatchObject({ kind: 'template', workflowId: null })
  })
})

describe('resolveTemplateFallbackAcceptance', () => {
  const notice =
    "The Position2 template isn't set up in this workspace, so I can't build this deck in Position2 format. I can create a standard Google Slides deck instead — reply yes."
  const history = [
    { role: 'user', content: ask },
    { role: 'assistant', content: notice },
  ]

  it('returns the original ask when the user accepts the offer', () => {
    expect(resolveTemplateFallbackAcceptance('yes', history)).toBe(ask)
    expect(resolveTemplateFallbackAcceptance('Sure, go ahead', history)).toBe(ask)
  })

  it('treats a click on the standard-deck follow-up as acceptance, and the decline as not', () => {
    const [accept, decline] = DECK_TEMPLATE_UNAVAILABLE_FOLLOW_UPS
    expect(accept).toBe(STANDARD_DECK_OFFER_TITLE)
    expect(resolveTemplateFallbackAcceptance(accept, history)).toBe(ask)
    expect(resolveTemplateFallbackAcceptance(decline, history)).toBeNull()
  })

  it('ignores replies that are not an acceptance, or follow some other message', () => {
    expect(resolveTemplateFallbackAcceptance('Make it 5 slides about churn', history)).toBeNull()
    expect(
      resolveTemplateFallbackAcceptance('yes', [
        { role: 'user', content: ask },
        { role: 'assistant', content: 'Done — here is your deck.' },
      ])
    ).toBeNull()
  })
})
