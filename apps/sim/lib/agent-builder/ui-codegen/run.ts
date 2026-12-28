import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { sleep } from '@sim/utils/helpers'
import { generateId, generateShortId } from '@sim/utils/id'
import { generateUiCodeLocally } from '@/lib/agent-builder/ui-codegen/local'
import {
  readClaudeResult,
  readGeminiResult,
  summarizeClaudeEvent,
  summarizeGeminiEvent,
} from '@/lib/agent-builder/ui-codegen/progress'
import {
  isUiAgentAccessFailure,
  isUiAgentCapabilityError,
  UiAgentCapabilityError,
  type UiAgentProvider,
  uiAgentProviderLabel,
} from '@/lib/agent-builder/ui-codegen/provider'
import {
  UI_AGENT_APP_DIR,
  UI_AGENT_CLI_INSTALL,
  UI_AGENT_GEMINI_CLI_INSTALL,
  UI_AGENT_STARTER_FILES,
  UI_AGENT_STARTER_INSTALL,
} from '@/lib/agent-builder/ui-codegen/starter'

const logger = createLogger('AgentUiCodegen')

const BASE_TEMPLATE = 'code-interpreter-v1'
const SANDBOX_LIFETIME_MS = 55 * 60_000
const CHECK_TIMEOUT_MS = 3 * 60_000
const CLAUDE_MAX_TURNS = 40
const MAX_BUNDLE_BYTES = 2 * 1024 * 1024
const MAX_SOURCE_BYTES = 512 * 1024
const ERROR_TAIL_CHARS = 6_000
const DETACHED_LOG_DIR = '/tmp/sim-ui-agent'
const DETACHED_POLL_MS = 3_000
const DETACHED_MAX_UNREACHABLE_MS = 3 * 60_000
/** Kept from the current starter on edits so kit and bridge upgrades reach older apps. */
const STARTER_OWNED_FILES = new Set([
  'src/sim.ts',
  'src/main.tsx',
  'src/index.css',
  'src/lib/utils.ts',
])

const BUILD_INSTRUCTION =
  'Read CLAUDE.md, GEMINI.md, and TASK.md in this directory, then build the app TASK.md describes by editing files under src/. Finish only when `npm run check` passes.'

export interface UiCodeRequest {
  anthropicApiKey: string
  geminiApiKey?: string
  e2bApiKey: string
  model: string
  claudeModel?: string
  geminiModel?: string
  provider?: UiAgentProvider
  /** The TASK.md content. */
  task: string
  /** The previous build's src/ files, restored over the starter so a change request edits that app. */
  previousFiles?: UiCodeFile[]
  /** A prebuilt `sim-ui-agent` template with the CLIs and starter installed; bootstraps on the base template when unset. */
  templateId?: string
  signal?: AbortSignal
}

interface UiCodeFile {
  path: string
  content: string
}

export interface UiCodeOutput {
  html: string
  files: UiCodeFile[]
}

interface CommandOutcome {
  exitCode: number
  stdout: string
  stderr: string
}

type E2BSandbox = Awaited<ReturnType<typeof import('@e2b/code-interpreter')['Sandbox']['create']>>

function tail(text: string): string {
  return text.length > ERROR_TAIL_CHARS ? text.slice(-ERROR_TAIL_CHARS) : text
}

/** `commands.run` throws on a non-zero exit; this returns the exit code instead. */
async function runCommand(
  sandbox: E2BSandbox,
  command: string,
  options: {
    timeoutMs: number
    user?: 'root' | 'user'
    envs?: Record<string, string>
    onStdout?: (chunk: string) => void
  }
): Promise<CommandOutcome> {
  try {
    const result = await sandbox.commands.run(command, {
      cwd: UI_AGENT_APP_DIR,
      timeoutMs: options.timeoutMs,
      ...(options.user ? { user: options.user } : {}),
      ...(options.envs ? { envs: options.envs } : {}),
      ...(options.onStdout ? { onStdout: options.onStdout } : {}),
    })
    return { exitCode: result.exitCode, stdout: result.stdout, stderr: result.stderr }
  } catch (error) {
    const record = error as Partial<CommandOutcome>
    if (typeof record.exitCode === 'number') {
      return {
        exitCode: record.exitCode,
        stdout: record.stdout ?? '',
        stderr: record.stderr ?? '',
      }
    }
    throw error
  }
}

/**
 * Runs a long command detached from the request stream: output goes to files in the sandbox and is
 * polled with short requests, so a dropped connection mid-run only costs a retry. Fails once the
 * sandbox stops or stays unreachable for `DETACHED_MAX_UNREACHABLE_MS`.
 */
async function runDetached(
  sandbox: E2BSandbox,
  command: string,
  options: {
    user?: 'root' | 'user'
    envs?: Record<string, string>
    onStdout?: (chunk: string) => void
    signal?: AbortSignal
  }
): Promise<CommandOutcome> {
  const base = `${DETACHED_LOG_DIR}/${generateShortId()}`
  const files = { stdout: `${base}.out`, stderr: `${base}.err`, exit: `${base}.exit` }
  await runCommand(sandbox, `mkdir -p ${DETACHED_LOG_DIR} && chmod 777 ${DETACHED_LOG_DIR}`, {
    timeoutMs: 30_000,
    user: 'root',
  })
  const handle = await sandbox.commands.run(
    `( ${command} ) > ${files.stdout} 2> ${files.stderr} < /dev/null; echo $? > ${files.exit}`,
    {
      background: true,
      cwd: UI_AGENT_APP_DIR,
      timeoutMs: 0,
      ...(options.user ? { user: options.user } : {}),
      ...(options.envs ? { envs: options.envs } : {}),
    }
  )
  await handle.disconnect().catch(() => {})

  let delivered = 0
  let unreachableSince: number | null = null
  const deliver = (stdout: string) => {
    const end = stdout.lastIndexOf('\n') + 1
    if (end > delivered) {
      options.onStdout?.(stdout.slice(delivered, end))
      delivered = end
    }
  }

  for (;;) {
    options.signal?.throwIfAborted()
    await sleep(DETACHED_POLL_MS)
    try {
      const finished = await sandbox.files.exists(files.exit)
      const stdout = await sandbox.files.read(files.stdout)
      deliver(stdout)
      unreachableSince = null
      if (!finished) continue
      if (delivered < stdout.length) options.onStdout?.(`${stdout.slice(delivered)}\n`)
      const stderr = await sandbox.files.read(files.stderr).catch(() => '')
      const exitCode = Number.parseInt((await sandbox.files.read(files.exit)).trim(), 10)
      return { exitCode: Number.isNaN(exitCode) ? 1 : exitCode, stdout, stderr }
    } catch (error) {
      options.signal?.throwIfAborted()
      const now = Date.now()
      unreachableSince ??= now
      const running = await sandbox.isRunning({ requestTimeoutMs: 15_000 }).catch(() => true)
      if (!running) {
        throw new UiAgentCapabilityError(
          'The UI sandbox stopped before the build finished. Try generating again.'
        )
      }
      if (now - unreachableSince > DETACHED_MAX_UNREACHABLE_MS) {
        throw new UiAgentCapabilityError(
          `The UI sandbox stayed unreachable for over ${DETACHED_MAX_UNREACHABLE_MS / 60_000} minutes: ${getErrorMessage(error)}`
        )
      }
      logger.warn('UI sandbox poll failed; retrying', {
        sandboxId: sandbox.sandboxId,
        error: getErrorMessage(error),
      })
    }
  }
}

/** Splits streamed stdout into whole lines. */
function lineSplitter(onLine: (line: string) => void): (chunk: string) => void {
  let buffer = ''
  return (chunk) => {
    buffer += chunk
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''
    for (const line of lines) if (line.trim()) onLine(line)
  }
}

function cliBinary(provider: UiAgentProvider): string {
  return provider === 'gemini' ? 'gemini' : 'claude'
}

function cliInstallCommand(provider: UiAgentProvider): string {
  return provider === 'gemini' ? UI_AGENT_GEMINI_CLI_INSTALL : UI_AGENT_CLI_INSTALL
}

async function hasCli(sandbox: E2BSandbox, provider: UiAgentProvider): Promise<boolean> {
  const probe = await runCommand(sandbox, `command -v ${cliBinary(provider)}`, {
    timeoutMs: 30_000,
  })
  return probe.exitCode === 0
}

async function installCli(sandbox: E2BSandbox, provider: UiAgentProvider): Promise<void> {
  const cli = await runDetached(sandbox, cliInstallCommand(provider), { user: 'root' })
  if (cli.exitCode !== 0) {
    throw new UiAgentCapabilityError(
      `Installing ${uiAgentProviderLabel(provider)} failed: ${tail(cli.stderr || cli.stdout)}`
    )
  }
}

async function bootstrap(sandbox: E2BSandbox, onProgress: (text: string) => void): Promise<void> {
  onProgress('Preparing the sandbox')
  await sandbox.files.makeDir(UI_AGENT_APP_DIR)
  for (const file of UI_AGENT_STARTER_FILES) {
    await sandbox.files.write(`${UI_AGENT_APP_DIR}/${file.path}`, file.content)
  }
  const [claudeCli, geminiCli, deps] = await Promise.all([
    runDetached(sandbox, UI_AGENT_CLI_INSTALL, { user: 'root' }),
    runDetached(sandbox, UI_AGENT_GEMINI_CLI_INSTALL, { user: 'root' }),
    runDetached(sandbox, UI_AGENT_STARTER_INSTALL, {}),
  ])
  if (deps.exitCode !== 0) {
    throw new UiAgentCapabilityError(
      `Installing the app starter failed: ${tail(deps.stderr || deps.stdout)}`
    )
  }
  if (claudeCli.exitCode !== 0) {
    logger.warn('Installing Claude Code in the sandbox failed', {
      error: tail(claudeCli.stderr || claudeCli.stdout),
    })
  }
  if (geminiCli.exitCode !== 0) {
    logger.warn('Installing Gemini CLI in the sandbox failed', {
      error: tail(geminiCli.stderr || geminiCli.stdout),
    })
  }
}

/** A template counts as prepared only when it ships the installed starter. */
async function isPreparedTemplate(sandbox: E2BSandbox): Promise<boolean> {
  await sandbox.files.makeDir(UI_AGENT_APP_DIR)
  const probe = await runCommand(sandbox, 'test -f package.json && test -d node_modules/vite', {
    timeoutMs: 30_000,
  })
  return probe.exitCode === 0
}

async function ensureCli(
  sandbox: E2BSandbox,
  provider: UiAgentProvider,
  onProgress: (text: string) => void
): Promise<void> {
  if (await hasCli(sandbox, provider)) return
  onProgress(`Installing ${uiAgentProviderLabel(provider)}`)
  await installCli(sandbox, provider)
}

function claudeCommand(model: string, prompt: string, resume: boolean): string {
  const quoted = `'${prompt.replace(/'/g, `'\\''`)}'`
  return [
    'claude',
    resume ? '--continue' : '',
    '-p',
    quoted,
    '--output-format stream-json',
    '--verbose',
    '--dangerously-skip-permissions',
    `--max-turns ${CLAUDE_MAX_TURNS}`,
    `--model ${model}`,
  ]
    .filter(Boolean)
    .join(' ')
}

async function runClaude(
  sandbox: E2BSandbox,
  request: UiCodeRequest,
  prompt: string,
  resume: boolean,
  onProgress: (text: string) => void
): Promise<void> {
  let failure: string | null = null
  const outcome = await runDetached(sandbox, claudeCommand(request.model, prompt, resume), {
    signal: request.signal,
    envs: {
      ANTHROPIC_API_KEY: request.anthropicApiKey,
      IS_SANDBOX: '1',
      DISABLE_AUTOUPDATER: '1',
      CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1',
    },
    onStdout: lineSplitter((line) => {
      for (const text of summarizeClaudeEvent(line)) onProgress(text)
      const result = readClaudeResult(line)
      if (result?.isError) failure = result.text || 'Claude Code stopped with an error.'
    }),
  })
  if (outcome.exitCode !== 0 && !failure) {
    failure =
      tail(outcome.stderr || outcome.stdout) || `Claude Code exited with ${outcome.exitCode}.`
  }
  if (failure) {
    if (isUiAgentAccessFailure(failure)) {
      throw new UiAgentCapabilityError(`Claude Code failed: ${failure}`)
    }
    throw new Error(`Claude Code failed: ${failure}`)
  }
}

function geminiCommand(model: string, prompt: string, resume: boolean): string {
  const quoted = `'${prompt.replace(/'/g, `'\\''`)}'`
  return [
    'gemini',
    resume ? '-r latest' : '',
    '-p',
    quoted,
    '--skip-trust',
    '--approval-mode yolo',
    '--output-format stream-json',
    `-m ${model}`,
  ]
    .filter(Boolean)
    .join(' ')
}

async function runGemini(
  sandbox: E2BSandbox,
  request: UiCodeRequest,
  prompt: string,
  resume: boolean,
  onProgress: (text: string) => void
): Promise<void> {
  if (!request.geminiApiKey) {
    throw new UiAgentCapabilityError('No Gemini API key is configured for UI generation.')
  }
  let failure: string | null = null
  const outcome = await runDetached(
    sandbox,
    geminiCommand(request.geminiModel || request.model, prompt, resume),
    {
      signal: request.signal,
      envs: {
        GEMINI_API_KEY: request.geminiApiKey,
        GEMINI_CLI_TRUST_WORKSPACE: 'true',
      },
      onStdout: lineSplitter((line) => {
        for (const text of summarizeGeminiEvent(line)) onProgress(text)
        const result = readGeminiResult(line)
        if (result?.isError) failure = result.text || 'Gemini CLI stopped with an error.'
      }),
    }
  )
  if (outcome.exitCode !== 0 && !failure) {
    failure =
      tail(outcome.stderr || outcome.stdout) || `Gemini CLI exited with ${outcome.exitCode}.`
  }
  if (failure) {
    if (isUiAgentAccessFailure(failure) || outcome.exitCode === 41) {
      throw new UiAgentCapabilityError(`Gemini CLI failed: ${failure}`)
    }
    throw new Error(`Gemini CLI failed: ${failure}`)
  }
}

async function runAgent(
  sandbox: E2BSandbox,
  request: UiCodeRequest,
  prompt: string,
  resume: boolean,
  onProgress: (text: string) => void
): Promise<void> {
  if (request.provider === 'gemini') {
    await runGemini(sandbox, request, prompt, resume, onProgress)
    return
  }
  await runClaude(sandbox, request, prompt, resume, onProgress)
}

async function check(sandbox: E2BSandbox): Promise<CommandOutcome> {
  return runCommand(sandbox, 'npm run check 2>&1', { timeoutMs: CHECK_TIMEOUT_MS })
}

async function readSources(sandbox: E2BSandbox): Promise<UiCodeFile[]> {
  const listing = await runCommand(
    sandbox,
    "find src -type f \\( -name '*.ts' -o -name '*.tsx' -o -name '*.css' \\) | sort",
    { timeoutMs: 30_000 }
  )
  const files: UiCodeFile[] = []
  let total = 0
  for (const path of listing.stdout.split('\n').map((line) => line.trim())) {
    if (!path) continue
    const content = await sandbox.files.read(`${UI_AGENT_APP_DIR}/${path}`)
    total += content.length
    if (total > MAX_SOURCE_BYTES) break
    files.push({ path, content })
  }
  return files
}

function sandboxProviders(request: UiCodeRequest): UiAgentProvider[] {
  const preferred = request.provider ?? 'gemini'
  const order: UiAgentProvider[] =
    preferred === 'gemini' ? ['gemini', 'claude'] : ['claude', 'gemini']
  return order.filter((provider) =>
    provider === 'gemini' ? Boolean(request.geminiApiKey) : Boolean(request.anthropicApiKey)
  )
}

/**
 * Runs the selected coding CLI over the starter in a fresh E2B sandbox and returns the built
 * single-file app. The build is re-verified with `npm run check`; one resume turn may fix a failing
 * build. The sandbox is deleted before this returns, including when `request.signal` aborts.
 */
async function generateUiCodeInSandbox(
  request: UiCodeRequest,
  onProgress: (text: string) => void
): Promise<UiCodeOutput> {
  const provider = request.provider ?? 'gemini'
  const label = uiAgentProviderLabel(provider)
  const { Sandbox } = await import('@e2b/code-interpreter')
  request.signal?.throwIfAborted()
  let sandbox: E2BSandbox
  try {
    sandbox = await Sandbox.create(request.templateId || BASE_TEMPLATE, {
      apiKey: request.e2bApiKey,
      timeoutMs: SANDBOX_LIFETIME_MS,
      idempotencyKey: generateId(),
    })
  } catch (error) {
    throw new UiAgentCapabilityError(`The UI sandbox could not start: ${getErrorMessage(error)}`)
  }
  let killPromise: Promise<void> | null = null
  const kill = (): Promise<void> => {
    killPromise ??= (async () => {
      try {
        await sandbox.kill()
        logger.info('Deleted UI agent sandbox', { sandboxId: sandbox.sandboxId })
      } catch (error) {
        logger.warn('UI agent sandbox kill failed; retrying by id', {
          sandboxId: sandbox.sandboxId,
          error: getErrorMessage(error),
        })
        try {
          await Sandbox.kill(sandbox.sandboxId, { apiKey: request.e2bApiKey })
          logger.info('Deleted UI agent sandbox', { sandboxId: sandbox.sandboxId })
        } catch (retryError) {
          logger.warn('UI agent sandbox could not be deleted', {
            sandboxId: sandbox.sandboxId,
            error: getErrorMessage(retryError),
          })
        }
      }
    })()
    return killPromise
  }
  const onAbort = () => {
    void kill()
  }
  request.signal?.addEventListener('abort', onAbort, { once: true })
  logger.info('Started UI agent sandbox', { sandboxId: sandbox.sandboxId, provider })

  try {
    if (!request.templateId || !(await isPreparedTemplate(sandbox))) {
      if (request.templateId) {
        logger.warn('UI agent template lacks the starter; bootstrapping', {
          templateId: request.templateId,
        })
      }
      await bootstrap(sandbox, onProgress)
    } else {
      for (const file of UI_AGENT_STARTER_FILES) {
        if (file.path === 'package.json') continue
        await sandbox.files.write(`${UI_AGENT_APP_DIR}/${file.path}`, file.content)
      }
    }
    await ensureCli(sandbox, provider, onProgress)
    for (const file of request.previousFiles ?? []) {
      if (!/^src\/[\w./-]+$/.test(file.path) || file.path.includes('..')) continue
      if (STARTER_OWNED_FILES.has(file.path) || file.path.startsWith('src/components/ui/')) continue
      await sandbox.files.write(`${UI_AGENT_APP_DIR}/${file.path}`, file.content)
    }
    await sandbox.files.write(`${UI_AGENT_APP_DIR}/TASK.md`, request.task)

    onProgress(`${label} is building the app`)
    await runAgent(sandbox, request, BUILD_INSTRUCTION, false, onProgress)

    onProgress('Verifying the build')
    let verified = await check(sandbox)
    if (verified.exitCode !== 0) {
      onProgress(`The build failed; asking ${label} to fix it`)
      await runAgent(
        sandbox,
        request,
        `\`npm run check\` fails with the output below. Fix every error, then run it again until it passes.\n\n${tail(verified.stdout)}`,
        true,
        onProgress
      )
      verified = await check(sandbox)
      if (verified.exitCode !== 0) {
        throw new Error(`The generated app does not build:\n${tail(verified.stdout)}`)
      }
    }

    const html = await sandbox.files.read(`${UI_AGENT_APP_DIR}/dist/index.html`)
    if (Buffer.byteLength(html) > MAX_BUNDLE_BYTES) {
      throw new Error('The generated app is larger than 2 MB.')
    }
    const files = await readSources(sandbox)
    logger.info('UI agent build finished', {
      sandboxId: sandbox.sandboxId,
      provider,
      bytes: Buffer.byteLength(html),
      files: files.length,
    })
    return { html, files }
  } catch (error) {
    if (request.signal?.aborted) throw new Error('Generation was cancelled.')
    logger.warn('UI agent build failed', {
      sandboxId: sandbox.sandboxId,
      provider,
      error: getErrorMessage(error),
    })
    throw error
  } finally {
    request.signal?.removeEventListener('abort', onAbort)
    await kill()
  }
}

/**
 * Builds the agent UI with Gemini CLI or Claude Code. Prefers the selected provider in E2B, then the
 * other CLI in E2B when the first cannot run there. If neither CLI can run in E2B, Claude Code runs
 * on the current Sim instance.
 */
export async function generateUiCode(
  request: UiCodeRequest,
  onProgress: (text: string) => void
): Promise<UiCodeOutput> {
  request.signal?.throwIfAborted()
  const failures: string[] = []

  if (request.e2bApiKey) {
    for (const provider of sandboxProviders(request)) {
      const model =
        provider === 'gemini'
          ? request.geminiModel || request.model
          : request.claudeModel || request.model
      try {
        return await generateUiCodeInSandbox({ ...request, provider, model }, onProgress)
      } catch (error) {
        if (request.signal?.aborted) throw new Error('Generation was cancelled.')
        if (!isUiAgentCapabilityError(error)) throw error
        const message = getErrorMessage(error)
        failures.push(message)
        logger.warn('UI agent CLI cannot run in E2B', { provider, error: message })
        onProgress(`${uiAgentProviderLabel(provider)} cannot run in the sandbox`)
      }
    }
  } else {
    failures.push('E2B_API_KEY is not set on the server.')
  }

  if (!request.anthropicApiKey) {
    throw new Error(
      failures[0] ||
        'Neither Gemini CLI nor Claude Code can run in the sandbox, and no Anthropic API key is configured for the local Claude fallback.'
    )
  }

  onProgress('Neither coding CLI can run in the sandbox; using Claude Code on this instance')
  return generateUiCodeLocally(
    {
      anthropicApiKey: request.anthropicApiKey,
      model: request.claudeModel || request.model,
      task: request.task,
      previousFiles: request.previousFiles,
      signal: request.signal,
    },
    onProgress
  )
}
