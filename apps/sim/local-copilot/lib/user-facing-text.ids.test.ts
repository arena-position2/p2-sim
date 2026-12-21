/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import { stripIdsFromUserFacingText } from '@/local-copilot/lib/user-facing-text'

const UUID = '3f2b8c1d-4e5a-4b6c-9d7e-8f9a0b1c2d3e'

describe('stripIdsFromUserFacingText', () => {
  it('keeps the English word ID in prose', () => {
    expect(
      stripIdsFromUserFacingText(
        'The Slack block needs a channel ID. Paste the table ID, then run.'
      )
    ).toBe('The Slack block needs a channel ID. Paste the table ID, then run.')
    expect(stripIdsFromUserFacingText('Use the Channel ID')).toBe('Use the Channel ID')
  })

  it('removes an ID label together with the UUID it introduces', () => {
    expect(stripIdsFromUserFacingText(`Saved the run with ID ${UUID}.`)).toBe('Saved the run with.')
    expect(stripIdsFromUserFacingText(`Workflow ready (ID: ${UUID}).`)).toBe('Workflow ready.')
  })

  it('removes a dangling ID label left after its value was stripped', () => {
    expect(stripIdsFromUserFacingText('Saved the workflow ID: , then ran it.')).toBe(
      'Saved the workflow, then ran it.'
    )
  })
})
