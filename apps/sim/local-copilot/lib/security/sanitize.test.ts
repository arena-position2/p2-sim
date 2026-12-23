import { describe, expect, it } from 'vitest'
import { sanitizeForLlm, stripRedactionPlaceholders } from '@/local-copilot/lib/security/sanitize'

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

describe('sanitizeForLlm workflow block references', () => {
  const tableId = 'tbl_6f1c2d3e4a5b46c7d8e9f0a1b2c3d4e5'
  const credentialId = '0b6a3f1e-9c2d-4e5f-8a7b-1c2d3e4f5a6b'

  it('keeps table ids under any key, and selector/document ids', () => {
    const inputs = {
      tableSelector: tableId,
      manualTableId: tableId,
      rows: [{ ref: tableId }],
      documentId: '1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789_-xyz',
      spreadsheetId: '1ZyXwVuTsRqPoNmLkJiHgFeDcBa9876543210_-abc',
    }
    expect(sanitizeForLlm(inputs)).toEqual(inputs)
  })

  it('keeps UUID credential references on block inputs', () => {
    const inputs = { credential: credentialId, oauthCredential: credentialId }
    expect(sanitizeForLlm(inputs)).toEqual(inputs)
  })

  it('still redacts non-id secrets under selector and credential keys', () => {
    expect(
      sanitizeForLlm({
        credential: 'xoxb-1234567890-secret-token',
        clientCredential: credentialId,
        note: 'tbl_sales_pipeline_contacts_2026',
      })
    ).toEqual({
      credential: '[REDACTED]',
      clientCredential: '[REDACTED]',
      note: '[REDACTED_SECRET]',
    })
  })
})

describe('stripRedactionPlaceholders', () => {
  it('drops placeholders copied into edit params and reports their paths', () => {
    const { operations, droppedPaths } = stripRedactionPlaceholders([
      {
        block_id: 'slack-1',
        operation_type: 'edit',
        params: {
          inputs: {
            credential: '[REDACTED]',
            channel: 'C0123ABC',
            text: 'Signal for [REDACTED] is ready',
            tableId: '[REDACTED_SECRET]',
            recipients: ['a@example.com', '[REDACTED_BEARER_TOKEN]'],
          },
        },
      },
      'not-an-operation',
    ])

    expect(operations).toEqual([
      {
        block_id: 'slack-1',
        operation_type: 'edit',
        params: {
          inputs: {
            channel: 'C0123ABC',
            text: 'Signal for [REDACTED] is ready',
            recipients: ['a@example.com'],
          },
        },
      },
      'not-an-operation',
    ])
    expect(droppedPaths).toEqual([
      'operations[0].params.inputs.credential',
      'operations[0].params.inputs.tableId',
      'operations[0].params.inputs.recipients[1]',
    ])
  })
})
