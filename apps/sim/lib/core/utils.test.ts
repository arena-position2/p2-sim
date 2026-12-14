import { resetEnvMock, setEnv } from '@sim/testing'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { getRotatingApiKey } from '@/lib/core/config/api-keys'

beforeAll(() => {
  setEnv({
    ENCRYPTION_KEY: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
    OPENAI_API_KEY_1: 'test-openai-key-1',
    OPENAI_API_KEY_2: 'test-openai-key-2',
    OPENAI_API_KEY_3: 'test-openai-key-3',
    ANTHROPIC_API_KEY_1: 'test-anthropic-key-1',
    ANTHROPIC_API_KEY_2: 'test-anthropic-key-2',
    ANTHROPIC_API_KEY_3: 'test-anthropic-key-3',
    GEMINI_API_KEY: 'test-gemini-key',
    GEMINI_API_KEY_1: 'test-gemini-key-1',
    GEMINI_API_KEY_2: 'test-gemini-key-2',
    GEMINI_API_KEY_3: 'test-gemini-key-3',
    XAI_API_KEY_1: 'test-xai-key-1',
    XAI_API_KEY_2: 'test-xai-key-2',
    XAI_API_KEY_3: 'test-xai-key-3',
    TYPESAFE_API_KEY_1: 'test-typesafe-key-1',
    TYPESAFE_API_KEY_2: 'test-typesafe-key-2',
    TYPESAFE_API_KEY_3: 'test-typesafe-key-3',
    FIREWORKS_API_KEY_1: 'test-fireworks-key-1',
    FIREWORKS_API_KEY_2: 'test-fireworks-key-2',
    FIREWORKS_API_KEY_3: 'test-fireworks-key-3',
  })
})

afterAll(resetEnvMock)

describe('getRotatingApiKey', () => {
  it('falls back to the single platform Fireworks key when no rotation slot is set', () => {
    setEnv({
      FIREWORKS_API_KEY_1: undefined,
      FIREWORKS_API_KEY_2: undefined,
      FIREWORKS_API_KEY_3: undefined,
      FIREWORKS_API_KEY: 'test-fireworks-platform-key',
    })

    expect(getRotatingApiKey('fireworks')).toBe('test-fireworks-platform-key')
  })
})
