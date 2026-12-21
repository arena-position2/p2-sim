import { describe, expect, it } from 'vitest'
import type { AgentSpecInput } from '@/lib/agent-builder/spec'
import {
  exampleLinks,
  inputForTestRun,
  missingRealValues,
  type RealValueSpec,
  realValueKind,
  sourceEntryError,
  sourceFieldKeys,
} from '@/lib/agent-builder/test-inputs'

function spec(overrides: Partial<RealValueSpec> & { inputs: AgentSpecInput[] }): RealValueSpec {
  return {
    class: 'run-once',
    goal: 'Summarize what the user gives you',
    successCriteria: 'A short summary',
    ...overrides,
  }
}

const article: AgentSpecInput = {
  key: 'article',
  label: 'Article',
  type: 'string',
  required: true,
  description: 'The article text or a link',
}

describe('real values a test cannot invent', () => {
  it('holds pasted text or a link instead of running a sample', () => {
    const agent = spec({
      goal: 'Summarize input text or a link',
      inputs: [article, { key: 'tone', label: 'Tone', type: 'string', required: false }],
    })
    const tone = agent.inputs[1]
    expect(realValueKind(article, agent)).toBe('verbatim')
    expect(tone ? realValueKind(tone, agent) : 'missing').toBeNull()

    const sample = {
      article: 'Climate change is a long-term shift in temperatures.',
      tone: 'plain',
    }
    const cleared = inputForTestRun(agent, { input: sample })
    expect(cleared.article).toBeNull()
    expect(missingRealValues(agent, cleared)).toEqual(['article'])

    const given = inputForTestRun(agent, {
      input: { ...sample, article: 'The full article the user pasted.' },
      confirmedInputs: ['article'],
    })
    expect(given.article).toBe('The full article the user pasted.')
    expect(missingRealValues(agent, given)).toEqual([])
    expect([...exampleLinks(agent, given).keys()]).toEqual([])
  })

  it('checks a link the user pasted and rejects a placeholder', () => {
    const agent = spec({ inputs: [article] })
    const link = 'https://www.reuters.com/world/story'
    const given = inputForTestRun(agent, {
      input: { article: link },
      confirmedInputs: ['article'],
    })
    expect(exampleLinks(agent, given).get('article')).toBe(link)
    expect(missingRealValues(agent, { article: 'https://example.com/post' })).toEqual(['article'])
  })

  it('keeps a link-only article field as a link when the goal does not offer text', () => {
    const link: AgentSpecInput = {
      key: 'articleUrl',
      label: 'Article link',
      type: 'string',
      required: true,
      format: 'url',
    }
    const agent = spec({
      goal: 'Summarise the article at a link',
      inputs: [link],
    })
    expect(realValueKind(link, agent)).toBe('url')
    const url = 'https://www.reuters.com/world/story'
    expect(inputForTestRun(agent, { input: { articleUrl: url } }).articleUrl).toBe(url)
    expect(missingRealValues(agent, { articleUrl: 'https://example.com/post' })).toEqual([
      'articleUrl',
    ])
    expect(missingRealValues(agent, { articleUrl: url })).toEqual([])
  })

  it('asks for the article text or link on a pre-spec agent and rejects a made-up pair', () => {
    const goals =
      'I want a tool where I can paste the link to one of those articles, or just paste the article itself'
    const fields = [
      'input',
      'conversationId',
      'files',
      'article_url',
      'article_text',
      'page_type',
      'target_topic',
      'company_website',
    ]
    expect(sourceFieldKeys(fields, goals)).toEqual(['article_url', 'article_text'])
    expect(
      sourceEntryError({ article_url: '', article_text: '' }, ['article_url', 'article_text'])
    ).toEqual({
      field: 'article_url',
      message: 'Paste the article text or a link.',
    })
    expect(
      sourceEntryError({ article_url: 'https://example.com/post', article_text: '' }, [
        'article_url',
        'article_text',
      ])?.message
    ).toContain('real link')
    expect(
      sourceEntryError(
        {
          article_url: 'https://www.reuters.com/world/story',
          article_text: 'The pasted article',
        },
        ['article_url', 'article_text']
      )?.message
    ).toContain('not both')
  })

  it('asks for text or a link on the only required field when the goal says so', () => {
    const source: AgentSpecInput = {
      key: 'source',
      label: 'Source',
      type: 'string',
      required: true,
    }
    const agent = spec({
      goal: 'The user provides input text or a link',
      inputs: [source],
    })
    expect(realValueKind(source, agent)).toBe('verbatim')
    expect(inputForTestRun(agent, { input: { source: 'A made-up paragraph.' } }).source).toBeNull()
  })
})
