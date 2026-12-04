import { getAllBlocks } from '@/blocks/registry'

const ALLOWED_EXACT_TOOL_TYPES = new Set([
  'algolia',
  'apollo',
  'bing_ads',
  'browser_use',
  'exa',
  'facebook_ads',
  'gmail',
  'gmail_v2',
  'google_ads',
  'huggingface',
  'image_fusion',
  'monday',
  'mysql',
  'notion_v2',
  'onedrive',
  'outlook',
  'perplexity',
  'pinecone',
  'postgresql',
  'qdrant',
  'rabbitmq',
  'railway',
  'redis',
  'reducto_v2',
  's3',
  'semrush',
  'sendgrid',
  'sharepoint',
  'sharepoint_v2',
  'shopify',
  'sim_workspace_event',
  'slack',
  'snowflake',
  'splunk',
  'supabase',
  'tavily',
  'trello',
  'unipile',
  'whatsapp',
  'wikipedia',
  'x',
  'youtube',
  'zoom',
  'zoominfo',
])

const ALLOWED_TOOL_PREFIXES = [
  'google',
  'gmail',
  'microsoft',
  'outlook',
  'onedrive',
  'sharepoint',
  'aws',
] as const

export function isAllowedAgentBuilderTool(blockType: string): boolean {
  const normalized = blockType.toLowerCase()
  if (ALLOWED_EXACT_TOOL_TYPES.has(normalized)) return true
  return ALLOWED_TOOL_PREFIXES.some((prefix) => normalized.startsWith(prefix))
}

let cachedSummary: string | null = null

export function getAvailableSimToolsSummary(): string {
  if (cachedSummary) return cachedSummary

  const blocks = getAllBlocks()
    .filter(
      (block) =>
        !block.hideFromToolbar &&
        (block.category === 'tools' || block.category === 'triggers') &&
        isAllowedAgentBuilderTool(block.type)
    )
    .sort((a, b) => a.name.localeCompare(b.name))

  const lines = blocks.map((block) => {
    const auth = block.authMode ? ` [${block.authMode}]` : ''
    return `- ${block.name} (\`${block.type}\`)${auth}`
  })

  cachedSummary = [
    'IMPORTANT: For any web search requirement, ALWAYS use Exa (`exa`) — the Exa API key is already configured.',
    ...lines,
  ].join('\n')

  return cachedSummary
}
