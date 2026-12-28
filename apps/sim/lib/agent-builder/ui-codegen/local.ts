import { spawn } from 'node:child_process'
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { generateShortId } from '@sim/utils/id'
import { compareStrings } from '@sim/utils/string'
import { readClaudeResult, summarizeClaudeEvent } from '@/lib/agent-builder/ui-codegen/progress'
import {
  isUiAgentAccessFailure,
  UiAgentCapabilityError,
} from '@/lib/agent-builder/ui-codegen/provider'
import {
  UI_AGENT_STARTER_FILES,
  UI_AGENT_STARTER_INSTALL,
} from '@/lib/agent-builder/ui-codegen/starter'

const logger = createLogger('AgentUiCodegenLocal')

const CHECK_TIMEOUT_MS = 3 * 60_000
const CLAUDE_MAX_TURNS = 40
const MAX_BUNDLE_BYTES = 2 * 1024 * 1024
const MAX_SOURCE_BYTES = 512 * 1024
const ERROR_TAIL_CHARS = 6_000
const STARTER_OWNED_FILES = new Set([
  'src/sim.ts',
  'src/main.tsx',
  'src/index.css',
  'src/lib/utils.ts',
])

const BUILD_INSTRUCTION =
  'Read CLAUDE.md and TASK.md in this directory, then build the app TASK.md describes by editing files under src/. Finish only when `npm run check` passes.'

export interface LocalUiCodeRequest {
  anthropicApiKey: string
  model: string
  task: string
  previousFiles?: Array<{ path: string; content: string }>
  signal?: AbortSignal
}

export interface LocalUiCodeOutput {
  html: string
  files: Array<{ path: string; content: string }>
}

interface CommandOutcome {
  exitCode: number
  stdout: string
  stderr: string
}

function tail(text: string): string {
  return text.length > ERROR_TAIL_CHARS ? text.slice(-ERROR_TAIL_CHARS) : text
}

function lineSplitter(onLine: (line: string) => void): (chunk: string) => void {
  let buffer = ''
  return (chunk) => {
    buffer += chunk
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''
    for (const line of lines) if (line.trim()) onLine(line)
  }
}

function quote(value: string): string {
  return `'${value.replace(/'/g, `'\\''`)}'`
}

async function runLocalCommand(
  cwd: string,
  command: string,
  options: {
    timeoutMs: number
    env?: Record<string, string>
    onStdout?: (chunk: string) => void
    signal?: AbortSignal
  }
): Promise<CommandOutcome> {
  options.signal?.throwIfAborted()
  return await new Promise((resolve, reject) => {
    const child = spawn('bash', ['-lc', command], {
      cwd,
      env: { ...process.env, ...options.env },
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    let stdout = ''
    let stderr = ''
    const timer = setTimeout(() => {
      child.kill('SIGTERM')
    }, options.timeoutMs)
    const onAbort = () => {
      child.kill('SIGTERM')
    }
    options.signal?.addEventListener('abort', onAbort, { once: true })
    child.stdout.on('data', (chunk: Buffer) => {
      const text = chunk.toString('utf8')
      stdout += text
      options.onStdout?.(text)
    })
    child.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString('utf8')
    })
    child.on('error', (error) => {
      clearTimeout(timer)
      options.signal?.removeEventListener('abort', onAbort)
      reject(error)
    })
    child.on('close', (code) => {
      clearTimeout(timer)
      options.signal?.removeEventListener('abort', onAbort)
      if (options.signal?.aborted) {
        reject(new Error('Generation was cancelled.'))
        return
      }
      resolve({ exitCode: code ?? 1, stdout, stderr })
    })
  })
}

async function resolveClaudeCommand(): Promise<string> {
  const probe = await runLocalCommand(tmpdir(), 'command -v claude', { timeoutMs: 15_000 })
  if (probe.exitCode === 0 && probe.stdout.trim()) return 'claude'
  return 'npx --yes @anthropic-ai/claude-code'
}

function claudeCommand(binary: string, model: string, prompt: string, resume: boolean): string {
  return [
    binary,
    resume ? '--continue' : '',
    '-p',
    quote(prompt),
    '--output-format stream-json',
    '--verbose',
    '--dangerously-skip-permissions',
    `--max-turns ${CLAUDE_MAX_TURNS}`,
    `--model ${model}`,
  ]
    .filter(Boolean)
    .join(' ')
}

async function writeStarter(appDir: string): Promise<void> {
  for (const file of UI_AGENT_STARTER_FILES) {
    const target = join(appDir, file.path)
    await mkdir(dirname(target), { recursive: true })
    await writeFile(target, file.content, 'utf8')
  }
}

async function collectSources(
  appDir: string,
  relative = 'src'
): Promise<Array<{ path: string; content: string }>> {
  const root = join(appDir, relative)
  const entries = await readdir(root, { withFileTypes: true }).catch(() => [])
  const files: Array<{ path: string; content: string }> = []
  for (const entry of entries) {
    const path = `${relative}/${entry.name}`
    if (entry.isDirectory()) {
      files.push(...(await collectSources(appDir, path)))
      continue
    }
    if (!/\.(ts|tsx|css)$/.test(entry.name)) continue
    files.push({ path, content: await readFile(join(appDir, path), 'utf8') })
  }
  return files.sort((left, right) => compareStrings(left.path, right.path))
}

async function runClaudeLocally(
  appDir: string,
  binary: string,
  request: LocalUiCodeRequest,
  prompt: string,
  resume: boolean,
  onProgress: (text: string) => void
): Promise<void> {
  let failure: string | null = null
  const outcome = await runLocalCommand(
    appDir,
    claudeCommand(binary, request.model, prompt, resume),
    {
      timeoutMs: 40 * 60_000,
      signal: request.signal,
      env: {
        ANTHROPIC_API_KEY: request.anthropicApiKey,
        DISABLE_AUTOUPDATER: '1',
        CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1',
      },
      onStdout: lineSplitter((line) => {
        for (const text of summarizeClaudeEvent(line)) onProgress(text)
        const result = readClaudeResult(line)
        if (result?.isError) failure = result.text || 'Claude Code stopped with an error.'
      }),
    }
  )
  if (outcome.exitCode !== 0 && !failure) {
    failure =
      tail(outcome.stderr || outcome.stdout) || `Claude Code exited with ${outcome.exitCode}.`
  }
  if (failure) {
    if (isUiAgentAccessFailure(failure))
      throw new UiAgentCapabilityError(`Claude Code failed: ${failure}`)
    throw new Error(`Claude Code failed: ${failure}`)
  }
}

/**
 * Runs Claude Code on the current Sim instance when neither coding CLI can run in E2B.
 * Gemini stays sandbox-only; this fallback is Claude only.
 */
export async function generateUiCodeLocally(
  request: LocalUiCodeRequest,
  onProgress: (text: string) => void
): Promise<LocalUiCodeOutput> {
  request.signal?.throwIfAborted()
  const appDir = await mkdtemp(join(tmpdir(), `sim-ui-agent-${generateShortId()}-`))
  logger.info('Started local UI agent build', { appDir })
  try {
    onProgress('Preparing a local Claude Code workspace')
    await writeStarter(appDir)
    const deps = await runLocalCommand(appDir, UI_AGENT_STARTER_INSTALL, {
      timeoutMs: 5 * 60_000,
      signal: request.signal,
    })
    if (deps.exitCode !== 0) {
      throw new Error(`Installing the app starter failed: ${tail(deps.stderr || deps.stdout)}`)
    }
    for (const file of request.previousFiles ?? []) {
      if (!/^src\/[\w./-]+$/.test(file.path) || file.path.includes('..')) continue
      if (STARTER_OWNED_FILES.has(file.path) || file.path.startsWith('src/components/ui/')) continue
      const target = join(appDir, file.path)
      await mkdir(dirname(target), { recursive: true })
      await writeFile(target, file.content, 'utf8')
    }
    await writeFile(join(appDir, 'TASK.md'), request.task, 'utf8')

    const binary = await resolveClaudeCommand()
    onProgress('Claude Code is building the app on this instance')
    await runClaudeLocally(appDir, binary, request, BUILD_INSTRUCTION, false, onProgress)

    onProgress('Verifying the build')
    let verified = await runLocalCommand(appDir, 'npm run check 2>&1', {
      timeoutMs: CHECK_TIMEOUT_MS,
      signal: request.signal,
    })
    if (verified.exitCode !== 0) {
      onProgress('The build failed; asking Claude Code to fix it')
      await runClaudeLocally(
        appDir,
        binary,
        request,
        `\`npm run check\` fails with the output below. Fix every error, then run it again until it passes.\n\n${tail(verified.stdout)}`,
        true,
        onProgress
      )
      verified = await runLocalCommand(appDir, 'npm run check 2>&1', {
        timeoutMs: CHECK_TIMEOUT_MS,
        signal: request.signal,
      })
      if (verified.exitCode !== 0) {
        throw new Error(`The generated app does not build:\n${tail(verified.stdout)}`)
      }
    }

    const html = await readFile(join(appDir, 'dist/index.html'), 'utf8')
    if (Buffer.byteLength(html) > MAX_BUNDLE_BYTES) {
      throw new Error('The generated app is larger than 2 MB.')
    }
    const collected = await collectSources(appDir)
    const files: Array<{ path: string; content: string }> = []
    let total = 0
    for (const file of collected) {
      total += file.content.length
      if (total > MAX_SOURCE_BYTES) break
      files.push(file)
    }
    logger.info('Local UI agent build finished', {
      bytes: Buffer.byteLength(html),
      files: files.length,
    })
    return { html, files }
  } catch (error) {
    if (request.signal?.aborted) throw new Error('Generation was cancelled.')
    logger.warn('Local UI agent build failed', { error: getErrorMessage(error) })
    throw error
  } finally {
    await rm(appDir, { recursive: true, force: true }).catch(() => {})
  }
}
