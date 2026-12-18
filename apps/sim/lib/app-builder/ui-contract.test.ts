import { describe, expect, it } from 'vitest'
import { buildBindingContract } from './binding-contract'
import { buildUiContract, readUiScreenIssues, resolveRequestUiContract } from './ui-contract'

const proseSample = JSON.stringify({
  success: true,
  output: {
    content: 'A stock is ownership in a company.',
    model: 'gpt-test',
    tokens: { total: 10 },
  },
})

const briefsSample = JSON.stringify({
  success: true,
  output: {
    briefs: [{ id: 'b1', title: 'Dock guide', heading: 'Keep desk' }],
    summary: 'Three gaps.',
  },
})

const noisyPrd = `
The workflow has steps, tabs, and a dashboard list.
## 5. Proposed Workflow
Use several steps.
`

describe('buildUiContract', () => {
  it('selects chat from a content-only sample when section 8 is missing', () => {
    const contract = buildUiContract({
      prdText: 'No interface section.',
      bindingContract: buildBindingContract(proseSample),
    })
    expect(contract.interaction).toBe('chat')
    expect(contract.recipeId).toBe('master-detail-document')
    expect(contract.result).toBe('prose')
    expect(contract.shell).toBe('stacked')
    expect(contract.resultPath).toBe('/data/result/content')
  })

  it('keeps a structured sample on run-once when the PRD mentions workflow, tabs, and steps', () => {
    const contract = buildUiContract({
      prdText: noisyPrd,
      bindingContract: buildBindingContract(briefsSample),
    })
    expect(contract.interaction).toBe('run-once')
    expect(contract.recipeId).toBe('report-brief')
    expect(contract.recipeId).not.toBe('crud-table')
    expect(contract.recipeId).not.toBe('budget-wizard')
    expect(contract.recipeId).not.toBe('multi-page-agent')
    expect(contract.result).toBe('summary')
    expect(contract.includeTable).toBe(true)
    expect(contract.resultPath).toBe('/data/result/briefs')
  })

  it('lets an explicit section 8 interaction override the sample, and uiOverride override both', () => {
    const bindingContract = buildBindingContract(briefsSample)
    const fromSection = buildUiContract({
      prdText: '## 8. Interface & Experience\nInteraction: workspace\n',
      bindingContract,
    })
    expect(fromSection.interaction).toBe('workspace')
    expect(fromSection.shell).toBe('pages')
    expect(fromSection.recipeId).toBe('multi-page-agent')

    const fromOverride = buildUiContract({
      prdText: '## 8. Interface & Experience\nInteraction: workspace\n',
      bindingContract,
      uiOverride: { interaction: 'chat' },
    })
    expect(fromOverride.interaction).toBe('chat')
    expect(fromOverride.recipeId).toBe('master-detail-document')
  })

  it('does not force a screen when nobody confirmed one', () => {
    expect(
      resolveRequestUiContract({
        prdText: noisyPrd,
        bindingContract: buildBindingContract(briefsSample),
        uiOverride: null,
      })
    ).toBeNull()
    expect(
      resolveRequestUiContract({
        prdText: '## 8. Interface\nInteraction: workspace\n',
        bindingContract: buildBindingContract(briefsSample),
        uiOverride: null,
      })?.interaction
    ).toBe('workspace')
  })
})

describe('readUiScreenIssues', () => {
  const runOnce = buildUiContract({
    prdText: '',
    bindingContract: buildBindingContract(briefsSample),
  })
  const chat = buildUiContract({
    prdText: '',
    bindingContract: buildBindingContract(proseSample),
  })

  it('rejects edit and delete row actions on a run-once screen', () => {
    const issues = readUiScreenIssues(
      {
        elements: {
          rows: {
            type: 'data_table_sortable',
            props: {
              row_actions: [
                { id: 'edit', label: 'Edit' },
                { id: 'delete', label: 'Delete' },
              ],
            },
          },
        },
      },
      runOnce
    )
    expect(issues.some((issue) => issue.includes('row actions'))).toBe(true)
  })

  it('rejects a chat screen that has no thread', () => {
    const issues = readUiScreenIssues(
      { elements: { note: { type: 'text_block', props: { text: 'Hello' } } } },
      chat
    )
    expect(issues.some((issue) => issue.includes('chat_sequence'))).toBe(true)
    expect(
      readUiScreenIssues({ elements: { thread: { type: 'chat_sequence', props: {} } } }, chat)
    ).toEqual([])
  })

  it('rejects a workspace that is missing Submit or Results', () => {
    const workspace = buildUiContract({
      prdText: '## 8. Interface\nInteraction: workspace\n',
      bindingContract: buildBindingContract(briefsSample),
    })
    expect(
      readUiScreenIssues(
        {
          elements: {
            pages: { type: 'tab_group', props: { options: [{ value: 'home', label: 'Home' }] } },
          },
        },
        workspace
      ).some((issue) => issue.includes('Submit'))
    ).toBe(true)
    expect(
      readUiScreenIssues(
        {
          elements: {
            pages: {
              type: 'tab_group',
              props: {
                options: [
                  { value: 'submit', label: 'Submit' },
                  { value: 'results', label: 'Results' },
                ],
              },
            },
          },
        },
        workspace
      )
    ).toEqual([])
  })
})
