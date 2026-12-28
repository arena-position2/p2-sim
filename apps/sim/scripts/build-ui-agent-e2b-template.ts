#!/usr/bin/env bun

/**
 * Builds the E2B sandbox template the agent builder's "Code" UI generation runs in.
 *
 * Layers the Claude Code CLI, Gemini CLI, and the installed app starter (`lib/agent-builder/ui-codegen/starter.ts`)
 * onto E2B's `code-interpreter` base, so a run skips the ~1 minute install. Without this template the
 * route bootstraps the same starter at run start.
 *
 * Usage:
 *   E2B_API_KEY=... bun run apps/sim/scripts/build-ui-agent-e2b-template.ts [--name <name>] [--no-cache]
 *
 * After it builds, set the printed value in the Sim app's .env:
 *   E2B_UI_AGENT_TEMPLATE_ID=<name>
 * Rebuild whenever starter.ts changes.
 */

import { defaultBuildLogger, Template, waitForTimeout } from '@e2b/code-interpreter'
import {
  UI_AGENT_APP_DIR,
  UI_AGENT_CLI_INSTALL,
  UI_AGENT_GEMINI_CLI_INSTALL,
  UI_AGENT_STARTER_FILES,
  UI_AGENT_STARTER_INSTALL,
} from '@/lib/agent-builder/ui-codegen/starter'

const DEFAULT_TEMPLATE_NAME = 'sim-ui-agent'

function writeFileCommand(path: string, content: string): string {
  const target = `${UI_AGENT_APP_DIR}/${path}`
  const encoded = Buffer.from(content, 'utf8').toString('base64')
  return `mkdir -p "$(dirname ${target})" && echo ${encoded} | base64 -d > ${target}`
}

const uiAgentTemplate = Template()
  .fromTemplate('code-interpreter-v1')
  .runCmd(UI_AGENT_CLI_INSTALL, { user: 'root' })
  .runCmd(UI_AGENT_GEMINI_CLI_INSTALL, { user: 'root' })
  .runCmd(
    UI_AGENT_STARTER_FILES.map((file) => writeFileCommand(file.path, file.content)),
    { user: 'user' }
  )
  .runCmd(`cd ${UI_AGENT_APP_DIR} && ${UI_AGENT_STARTER_INSTALL}`, { user: 'user' })
  .setStartCmd('sleep infinity', waitForTimeout(1_000))

async function main() {
  if (!process.env.E2B_API_KEY) {
    console.error('E2B_API_KEY is required')
    process.exit(1)
  }
  const args = process.argv.slice(2)
  const nameIdx = args.indexOf('--name')
  const templateName = nameIdx !== -1 ? args[nameIdx + 1] : DEFAULT_TEMPLATE_NAME
  const skipCache = args.includes('--no-cache')

  console.log(`Building UI agent E2B template: ${templateName}`)
  const result = await Template.build(uiAgentTemplate, templateName, {
    cpuCount: 2,
    memoryMB: 4096,
    onBuildLogs: defaultBuildLogger(),
    ...(skipCache ? { skipCache: true } : {}),
  })
  console.log(`\nTemplate built: ${result.templateId}`)
  console.log(`Set in .env: E2B_UI_AGENT_TEMPLATE_ID=${templateName}`)
}

main().catch((error) => {
  console.error('Template build failed:', error)
  process.exit(1)
})
