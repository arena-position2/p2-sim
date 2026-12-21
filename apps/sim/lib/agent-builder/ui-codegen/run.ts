import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import { generateId } from '@sim/utils/id'
import { readClaudeResult, summarizeClaudeEvent } from '@/lib/agent-builder/ui-codegen/progress'
import {
  UI_AGENT_APP_DIR,
  UI_AGENT_CLI_INSTALL,
  UI_AGENT_STARTER_FILES,
  UI_AGENT_STARTER_INSTALL,
} from '@/lib/agent-builder/ui-codegen/starter'

const logger = createLogger('AgentUiCodegen')

const BASE_TEMPLATE = 'code-interpreter-v1'
const SANDBOX_LIFETIME_MS = 15 * 60_000
const CLAUDE_TIMEOUT_MS = 12 * 60_000
const REPAIR_TIMEOUT_MS = 5 * 60_000
const INSTALL_TIMEOUT_MS = 5 * 60_000
const CHECK_TIMEOUT_MS = 3 * 60_000
const CLAUDE_MAX_TURNS = 40
const MAX_BUNDLE_BYTES = 2 * 1024 * 1024
const MAX_SOURCE_BYTES = 512 * 1024
const ERROR_TAIL_CHARS = 6_000
/** Kept from the current starter on edits so kit and bridge upgrades reach older apps. */
const STARTER_OWNED_FILES = new Set([
  'src/sim.ts',
  'src/main.tsx',
  'src/index.css',
  'src/lib/utils.ts',
])

const BUILD_INSTRUCTION =
  'Read CLAUDE.md and TASK.md in this directory, then build the app TASK.md describes by editing files under src/. Finish only when `npm run check` passes.'

export interface UiCodeRequest {
  anthropicApiKey: string
  e2bApiKey: string
  model: string
  /** The TASK.md content. */
  task: string
  /** The previous build's src/ files, restored over the starter so a change request edits that app. */
  previousFiles?: UiCodeFile[]
  /** A prebuilt `sim-ui-agent` template with the CLI and starter installed; bootstraps on the base template when unset. */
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

async function bootstrap(sandbox: E2BSandbox, onProgress: (text: string) => void): Promise<void> {
  onProgress('Preparing the sandbox')
  await sandbox.files.makeDir(UI_AGENT_APP_DIR)
  for (const file of UI_AGENT_STARTER_FILES) {
    await sandbox.files.write(`${UI_AGENT_APP_DIR}/${file.path}`, file.content)
  }
  const [cli, deps] = await Promise.all([
    runCommand(sandbox, UI_AGENT_CLI_INSTALL, { timeoutMs: INSTALL_TIMEOUT_MS, user: 'root' }),
    runCommand(sandbox, UI_AGENT_STARTER_INSTALL, { timeoutMs: INSTALL_TIMEOUT_MS }),
  ])
  if (cli.exitCode !== 0) {
    throw new Error(`Installing Claude Code failed: ${tail(cli.stderr || cli.stdout)}`)
  }
  if (deps.exitCode !== 0) {
    throw new Error(`Installing the app starter failed: ${tail(deps.stderr || deps.stdout)}`)
  }
}

/** A template counts as prepared only when it ships the CLI and the installed starter. */
async function isPreparedTemplate(sandbox: E2BSandbox): Promise<boolean> {
  await sandbox.files.makeDir(UI_AGENT_APP_DIR)
  const probe = await runCommand(
    sandbox,
    'command -v claude && test -f package.json && test -d node_modules/vite',
    { timeoutMs: 30_000 }
  )
  return probe.exitCode === 0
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
  const outcome = await runCommand(sandbox, claudeCommand(request.model, prompt, resume), {
    timeoutMs: resume ? REPAIR_TIMEOUT_MS : CLAUDE_TIMEOUT_MS,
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
  if (failure) throw new Error(`Claude Code failed: ${failure}`)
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

/**
 * Runs Claude Code over the starter in a fresh E2B sandbox and returns the built single-file app.
 * The build is re-verified with `npm run check`; one `--continue` turn may fix a failing build.
 * The sandbox is always killed, including when `request.signal` aborts.
 */
export async function generateUiCode(
  request: UiCodeRequest,
  onProgress: (text: string) => void
): Promise<UiCodeOutput> {
  const { Sandbox } = await import('@e2b/code-interpreter')
  request.signal?.throwIfAborted()
  const sandbox = await Sandbox.create(request.templateId || BASE_TEMPLATE, {
    apiKey: request.e2bApiKey,
    timeoutMs: SANDBOX_LIFETIME_MS,
    idempotencyKey: generateId(),
  })
  const kill = () => {
    void sandbox.kill().catch(() => {})
  }
  request.signal?.addEventListener('abort', kill, { once: true })
  logger.info('Started UI agent sandbox', { sandboxId: sandbox.sandboxId })

  try {
    if (!request.templateId || !(await isPreparedTemplate(sandbox))) {
      if (request.templateId) {
        logger.warn('UI agent template lacks the CLI or starter; bootstrapping', {
          templateId: request.templateId,
        })
      }
      await bootstrap(sandbox, onProgress)
    }
    for (const file of request.previousFiles ?? []) {
      if (!/^src\/[\w./-]+$/.test(file.path) || file.path.includes('..')) continue
      if (STARTER_OWNED_FILES.has(file.path) || file.path.startsWith('src/components/ui/')) continue
      await sandbox.files.write(`${UI_AGENT_APP_DIR}/${file.path}`, file.content)
    }
    await sandbox.files.write(`${UI_AGENT_APP_DIR}/TASK.md`, request.task)

    onProgress('Claude Code is building the app')
    await runClaude(sandbox, request, BUILD_INSTRUCTION, false, onProgress)

    onProgress('Verifying the build')
    let verified = await check(sandbox)
    if (verified.exitCode !== 0) {
      onProgress('The build failed; asking Claude Code to fix it')
      await runClaude(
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
      bytes: Buffer.byteLength(html),
      files: files.length,
    })
    return { html, files }
  } catch (error) {
    if (request.signal?.aborted) throw new Error('Generation was cancelled.')
    logger.warn('UI agent build failed', {
      sandboxId: sandbox.sandboxId,
      error: getErrorMessage(error),
    })
    throw error
  } finally {
    request.signal?.removeEventListener('abort', kill)
    kill()
  }
}
