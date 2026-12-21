/**
 * @vitest-environment node
 */
import { describe, expect, it } from 'vitest'
import { slackChannelNameHint } from '@/local-copilot/lib/tools/slack-channel-reference'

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
