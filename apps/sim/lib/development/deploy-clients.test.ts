/**
 * @vitest-environment node
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { selectReadyDeploymentFromList } from '@/lib/development/deploy-generated-app-to-vercel'
import { editNextjsApp, generateNextjsApp } from '@/lib/development/nextjs-app-generator'
import {
  isVercelManagedNeonError,
  provisionNeonDatabaseViaApi,
} from '@/lib/development/provision-neon-via-api'
import { ensureGitHubRepository } from '@/lib/development/push-generated-app-to-github'

describe('generated app deploy clients', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('refuses to generate or edit an app without the required input', async () => {
    await expect(generateNextjsApp({ userInput: '   ' })).resolves.toEqual({
      success: false,
      error: 'userInput is required',
    })
    await expect(
      editNextjsApp({ userInput: 'Change the header', repoName: 'missing-arena-app' })
    ).resolves.toEqual({
      success: false,
      error:
        'Local copy not found and DEVELOPMENT_GITHUB_TOKEN is not set to clone the repository.',
    })
  })

  it('refuses a GitHub repository when the token is missing or rejected', async () => {
    await expect(ensureGitHubRepository({ repoName: 'demo', githubToken: '  ' })).resolves.toEqual({
      success: false,
      error: 'GitHub token is required to create a remote repository',
    })

    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () => new Response(JSON.stringify({ message: 'Bad credentials' }), { status: 401 })
      )
    )

    await expect(
      ensureGitHubRepository({ repoName: 'demo', githubToken: 'gh-token' })
    ).resolves.toEqual({
      success: false,
      error: 'Invalid GitHub token or insufficient API access',
    })
  })

  it('ignores a deployment that is not ready for the pushed commit', () => {
    const selected = selectReadyDeploymentFromList(
      [
        {
          uid: 'building-deploy',
          readyState: 'BUILDING',
          meta: { githubCommitSha: 'abc1234' },
        },
        {
          uid: 'error-deploy',
          readyState: 'ERROR',
          meta: { githubCommitSha: 'abc1234' },
        },
      ],
      'abc1234'
    )

    expect(selected).toBeUndefined()
  })

  it('refuses Neon provisioning without credentials and recognizes a Vercel-managed org', async () => {
    await expect(
      provisionNeonDatabaseViaApi({
        neonApiKey: '',
        vercelToken: 'vercel',
        vercelProjectId: 'prj_1',
        storeName: 'demo',
      })
    ).resolves.toEqual({
      success: false,
      error: 'Neon API key, Vercel token, project id, and store name are required',
    })

    expect(isVercelManagedNeonError('This organization is managed by Vercel')).toBe(true)
    expect(isVercelManagedNeonError('invalid api key')).toBe(false)
  })
})
