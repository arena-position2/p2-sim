import { describe, expect, it } from 'vitest'
import { sanitizeForLlm } from '@/local-copilot/lib/security/sanitize'

describe('sanitizeForLlm Google Slides identifiers', () => {
  it('keeps the auto-generated speaker notes shape id the model needs to write notes', () => {
    const page = {
      slideProperties: {
        notesPage: {
          objectId: 's1_JGOung:notes',
          pageElements: [
            { objectId: 'SLIDES_API282404613_0' },
            { objectId: 'SLIDES_API282404613_1' },
          ],
          notesProperties: { speakerNotesObjectId: 'SLIDES_API282404613_1' },
        },
      },
    }

    expect(sanitizeForLlm(page)).toEqual(page)
  })

  it('keeps presentation and page object ids', () => {
    const ids = {
      presentationId: '16x_nuAb05jXdrnETF3O2Dv0Ex0u-PX8XaGTK-tdbVcc',
      pageObjectId: 'SLIDES_API1190187543_0',
      layoutObjectId: 'SLIDES_API1190187543_1',
      masterObjectId: 'SLIDES_API1190187543_2',
    }

    expect(sanitizeForLlm(ids)).toEqual(ids)
  })

  it('still redacts secret-like values under non-identifier keys', () => {
    const out = sanitizeForLlm({
      note: 'SLIDES_API282404613_1',
      apiKey: 'abc',
      accessToken: 'ya29.secret',
    })

    expect(out).toEqual({
      note: '[REDACTED_SECRET]',
      apiKey: '[REDACTED]',
      accessToken: '[REDACTED]',
    })
  })
})
