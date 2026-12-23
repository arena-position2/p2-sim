/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import {
  replaceSlackChannelName,
  slackChannelNameHint,
} from '@/local-copilot/lib/tools/slack-channel-reference'

function addSlack(inputs: Record<string, unknown>, type = 'slack') {
  return { operation_type: 'add', block_id: 'b1', params: { type, name: 'Post to Slack', inputs } }
}

describe('slackChannelNameHint', () => {
  it('flags a #name channel on a new Slack block', () => {
    const hint = slackChannelNameHint([addSlack({ manualChannel: '#slack-testing' })])

    expect(hint).toContain('"#slack-testing"')
    expect(hint).toContain('Post to Slack')
    expect(hint).toContain('slack_list_channels')
  })

  it('flags a bare name on an edit to an existing Slack block', () => {
    const hint = slackChannelNameHint(
      [{ operation_type: 'edit', block_id: 'b1', params: { inputs: { channel: 'general' } } }],
      { b1: { type: 'slack', name: 'Notify' } }
    )

    expect(hint).toContain('"general"')
  })

  it.each(['C0123ABCD', 'G01ABCDEF2', '<Agent.channelId>', '{{SLACK_CHANNEL}}', ''])(
    'accepts %j',
    (channel) => {
      expect(slackChannelNameHint([addSlack({ manualChannel: channel, channel })])).toBeUndefined()
    }
  )

  it('ignores a channel input on a non-Slack block', () => {
    expect(slackChannelNameHint([addSlack({ channel: '#general' }, 'discord')])).toBeUndefined()
  })
})

describe('replaceSlackChannelName', () => {
  const replace = (operations: unknown[], existing?: Record<string, { type?: string }>) =>
    replaceSlackChannelName(operations, 'slack-testing', 'C0BDTEZPF7C', existing)

  it.each(['slack-testing', '#slack-testing', ' #Slack-Testing '])(
    'replaces %j with the channel ID on a new Slack block',
    (channel) => {
      const [op] = replace([addSlack({ channel, manualChannel: channel }, 'slack_v2')]) as Array<
        ReturnType<typeof addSlack>
      >

      expect(op.params.inputs).toMatchObject({
        channel: 'C0BDTEZPF7C',
        manualChannel: 'C0BDTEZPF7C',
      })
    }
  )

  it('replaces the name on an edit to an existing Slack block', () => {
    const [op] = replace(
      [
        {
          operation_type: 'edit',
          block_id: 'b1',
          params: { inputs: { channel: 'slack-testing' } },
        },
      ],
      { b1: { type: 'slack' } }
    ) as Array<{ params: { inputs: Record<string, unknown> } }>

    expect(op.params.inputs.channel).toBe('C0BDTEZPF7C')
  })

  it('leaves the result unchanged and hands back the same array when nothing matches', () => {
    const operations = [
      addSlack({ channel: '#general' }),
      addSlack({ channel: 'slack-testing-2' }),
      addSlack({ channel: '<Agent.channel>' }),
      addSlack({ channel: 'slack-testing' }, 'discord'),
    ]

    expect(replace(operations)).toBe(operations)
  })

  it('does not mutate the caller operations', () => {
    const operations = [addSlack({ channel: 'slack-testing' })]

    replace(operations)

    expect(operations[0].params.inputs.channel).toBe('slack-testing')
  })

  it('clears the name hint once the default is replaced', () => {
    expect(slackChannelNameHint(replace([addSlack({ channel: '#slack-testing' })]))).toBeUndefined()
  })
})
