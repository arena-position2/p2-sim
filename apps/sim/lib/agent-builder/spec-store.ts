import { createLogger } from '@sim/logger'
import { getErrorMessage } from '@sim/utils/errors'
import {
  type AgentSpec,
  compileAgentSpec,
  renderPrdFromSpec,
  specFingerprint,
  toAgentSlug,
} from '@/lib/agent-builder/agent-spec'
import {
  ensureWorkspaceFileFolderPath,
  findWorkspaceFileFolderIdByPath,
} from '@/lib/uploads/contexts/workspace/file-folder-manager'
import {
  fetchWorkspaceFileBuffer,
  getWorkspaceFileByName,
  updateWorkspaceFileContent,
  uploadWorkspaceFile,
} from '@/lib/uploads/contexts/workspace/file-manager'

const logger = createLogger('AgentBuilderSpecStore')
const MAX_SPEC_BYTES = 2 * 1024 * 1024

export type StoredAgentSpec = {
  version: 1
  confirmed: boolean
  fingerprint: string
  spec: AgentSpec
}

export type LoadedAgentSpec = {
  stored: StoredAgentSpec
  specPath: string
  prdPath: string
  markdown: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function specPathFromPrdPath(prdPath: string): string {
  return prdPath.replace(/-prd\.md$/i, '-spec.json')
}

function agentFolder(agentId: string): string {
  return `agent-builder/${agentId}`
}

function agentPrdPath(agentId: string): string {
  return `${agentFolder(agentId)}/${agentId}-prd.md`
}

function clarifyPathFromAgentId(agentId: string): string {
  return `${agentFolder(agentId)}/${agentId}-clarify.json`
}

function clarifyPathFromSlug(agentSlug: string): string {
  return `agent-builder/${agentSlug}/${agentSlug}-clarify.json`
}

async function readWorkspaceText(
  workspaceId: string,
  path: string,
  maxBytes: number
): Promise<string | null> {
  const segments = path.split('/').filter(Boolean)
  const fileName = segments.pop()
  if (!fileName) return null
  const folderId =
    segments.length > 0 ? await findWorkspaceFileFolderIdByPath(workspaceId, segments) : null
  const fileRecord = await getWorkspaceFileByName(workspaceId, fileName, {
    folderId: folderId ?? null,
  })
  if (!fileRecord) return null
  const buffer = await fetchWorkspaceFileBuffer(fileRecord, { maxBytes })
  return buffer.toString('utf-8')
}

async function writeWorkspaceText(params: {
  workspaceId: string
  userId: string
  path: string
  content: string
  mimeType: string
}): Promise<void> {
  const segments = params.path.split('/').filter(Boolean)
  const fileName = segments.pop()
  if (!fileName) throw new Error('Spec path is missing a file name.')
  const folderSegments = segments
  const folderId =
    folderSegments.length > 0
      ? await findWorkspaceFileFolderIdByPath(params.workspaceId, folderSegments)
      : null
  const existing = await getWorkspaceFileByName(params.workspaceId, fileName, {
    folderId: folderId ?? null,
  })
  const buffer = Buffer.from(params.content, 'utf-8')
  if (existing) {
    await updateWorkspaceFileContent(
      params.workspaceId,
      existing.id,
      params.userId,
      buffer,
      params.mimeType,
      { version: { source: 'api', authorUserId: params.userId } }
    )
    return
  }
  const { folderId: ensuredFolderId } = await ensureWorkspaceFileFolderPath({
    workspaceId: params.workspaceId,
    userId: params.userId,
    pathSegments: folderSegments.length > 0 ? folderSegments : ['agent-builder'],
  })
  await uploadWorkspaceFile(params.workspaceId, params.userId, buffer, fileName, params.mimeType, {
    folderId: ensuredFolderId,
    notifyWorkspaceChange: true,
  })
}

const LEGACY_INTERFACE_LINE =
  '- JSON Render is out of this slice. The product is the deployed execute API.'
const CURRENT_INTERFACE_LINE =
  '- JSON Render calls the deployed execute API. Graphs that need a timeline stream `includeSteps` and the UI binds `/run/steps`.'

function specWithoutToolCallFlag(spec: AgentSpec): unknown {
  return {
    ...spec,
    workflows: spec.workflows.map((workflow) => ({
      name: workflow.name,
      nested: workflow.nested,
      startInputs: workflow.startInputs,
      outputKind: workflow.outputKind,
      terminal: workflow.terminal,
      ...(workflow.replyPath ? { replyPath: workflow.replyPath } : {}),
      outputSchema: workflow.outputSchema,
      responseStyle: workflow.responseStyle,
      streamSections: workflow.streamSections,
      requireThinking: workflow.requireThinking,
    })),
    records: spec.records,
  }
}

function fingerprintMatches(stored: unknown, spec: AgentSpec, markdown: string): boolean {
  if (typeof stored !== 'string') return false
  if (stored === specFingerprint(spec, markdown)) return true
  const legacyMarkdown = markdown.replace(CURRENT_INTERFACE_LINE, LEGACY_INTERFACE_LINE)
  const stripped = specWithoutToolCallFlag(spec)
  return (
    stored === specFingerprint(stripped, markdown) ||
    stored === specFingerprint(spec, legacyMarkdown) ||
    stored === specFingerprint(stripped, legacyMarkdown)
  )
}

function parseStoredSpec(raw: string): StoredAgentSpec | null {
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!isRecord(parsed)) return null
    const compiled = compileAgentSpec(parsed.spec, { inferStyles: false })
    if (!compiled.ok) return null
    const markdown = renderPrdFromSpec(compiled.spec, '')
    const fingerprint = specFingerprint(compiled.spec, markdown)
    if (!fingerprintMatches(parsed.fingerprint, compiled.spec, markdown)) return null
    return {
      version: 1,
      confirmed: parsed.confirmed === true,
      fingerprint,
      spec: compiled.spec,
    }
  } catch {
    return null
  }
}

function savedPrdMatches(saved: string, spec: AgentSpec, agentName: string): boolean {
  const current = renderPrdFromSpec(spec, agentName).trim()
  const trimmed = saved.trim()
  if (trimmed === current) return true
  return trimmed === current.replace(CURRENT_INTERFACE_LINE, LEGACY_INTERFACE_LINE).trim()
}

function resolveLoadPrdPath(params: {
  prdPath: string | null
  agentName: string
  agentId?: string
}): string {
  if (params.prdPath) return params.prdPath
  if (params.agentId) return agentPrdPath(params.agentId)
  const slug = toAgentSlug(params.agentName)
  return `agent-builder/${slug}/${slug}-prd.md`
}

export async function loadAgentSpec(params: {
  workspaceId: string
  prdPath: string | null
  agentName: string
  agentId?: string
}): Promise<LoadedAgentSpec | null> {
  const prdPath = resolveLoadPrdPath(params)
  const specPath = specPathFromPrdPath(prdPath)
  try {
    const raw = await readWorkspaceText(params.workspaceId, specPath, MAX_SPEC_BYTES)
    if (!raw) return null
    const stored = parseStoredSpec(raw)
    if (!stored) return null
    const savedMarkdown = await readWorkspaceText(params.workspaceId, prdPath, MAX_SPEC_BYTES)
    if (!savedMarkdown || !savedPrdMatches(savedMarkdown, stored.spec, params.agentName)) {
      return null
    }
    return { stored, specPath, prdPath, markdown: savedMarkdown }
  } catch (error) {
    logger.warn('Could not load Agent spec file', {
      workspaceId: params.workspaceId,
      specPath,
      error: getErrorMessage(error),
    })
    return null
  }
}

export async function saveAgentSpec(params: {
  workspaceId: string
  userId: string
  agentName: string
  agentId: string
  spec: AgentSpec
  confirmed?: boolean
  existingPrdPath?: string | null
}): Promise<LoadedAgentSpec> {
  const agentPrefix = `${agentFolder(params.agentId)}/`
  const prdPath = params.existingPrdPath?.startsWith(agentPrefix)
    ? params.existingPrdPath
    : agentPrdPath(params.agentId)
  const specPath = specPathFromPrdPath(prdPath)
  const markdownForFingerprint = renderPrdFromSpec(params.spec, '')
  const fingerprint = specFingerprint(params.spec, markdownForFingerprint)
  const stored: StoredAgentSpec = {
    version: 1,
    confirmed: params.confirmed === true,
    fingerprint,
    spec: params.spec,
  }
  const markdown = renderPrdFromSpec(params.spec, params.agentName)
  await writeWorkspaceText({
    workspaceId: params.workspaceId,
    userId: params.userId,
    path: specPath,
    content: `${JSON.stringify(stored, null, 2)}\n`,
    mimeType: 'application/json',
  })
  await writeWorkspaceText({
    workspaceId: params.workspaceId,
    userId: params.userId,
    path: prdPath,
    content: markdown,
    mimeType: 'text/markdown',
  })
  const reloaded = await loadAgentSpec({
    workspaceId: params.workspaceId,
    prdPath,
    agentName: params.agentName,
    agentId: params.agentId,
  })
  if (!reloaded || reloaded.stored.fingerprint !== fingerprint) {
    throw new Error('Spec and PRD save did not fingerprint together.')
  }
  if (reloaded.markdown !== markdown) {
    throw new Error('Rendered PRD does not match the saved spec.')
  }
  return reloaded
}

export async function confirmAgentSpec(params: {
  workspaceId: string
  userId: string
  agentName: string
  agentId: string
  prdPath: string | null
}): Promise<LoadedAgentSpec> {
  const loaded = await loadAgentSpec(params)
  if (!loaded) throw new Error('A compiled spec is required before confirm.')
  return saveAgentSpec({
    workspaceId: params.workspaceId,
    userId: params.userId,
    agentName: params.agentName,
    agentId: params.agentId,
    spec: loaded.stored.spec,
    confirmed: true,
    existingPrdPath: loaded.prdPath,
  })
}

export async function requireConfirmedAgentSpec(params: {
  workspaceId: string
  prdPath: string | null
  agentName: string
  agentId?: string
}): Promise<LoadedAgentSpec> {
  const loaded = await loadAgentSpec(params)
  if (!loaded) {
    throw new Error('Regenerate the PRD so a compiled spec exists.')
  }
  if (!loaded.stored.confirmed) {
    throw new Error('Confirm the PRD before later steps.')
  }
  return loaded
}

export async function loadClarifyJson(
  workspaceId: string,
  agentId: string,
  agentName?: string
): Promise<unknown> {
  const paths = [clarifyPathFromAgentId(agentId)]
  if (agentName) paths.push(clarifyPathFromSlug(toAgentSlug(agentName)))
  for (const path of paths) {
    const raw = await readWorkspaceText(workspaceId, path, MAX_SPEC_BYTES)
    if (!raw) continue
    try {
      return JSON.parse(raw) as unknown
    } catch {
      return null
    }
  }
  return null
}

export async function saveClarifyJson(params: {
  workspaceId: string
  userId: string
  agentId: string
  value: unknown
}): Promise<void> {
  await writeWorkspaceText({
    workspaceId: params.workspaceId,
    userId: params.userId,
    path: clarifyPathFromAgentId(params.agentId),
    content: `${JSON.stringify(params.value, null, 2)}\n`,
    mimeType: 'application/json',
  })
}
