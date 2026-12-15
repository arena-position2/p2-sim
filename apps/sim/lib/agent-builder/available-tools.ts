import { stripVersionSuffix } from '@sim/utils/string'
import { getAllBlocks } from '@/blocks/registry'

const ALLOWED_EXACT_TOOL_TYPES = new Set([
  // Core blocks
  'a2a',
  'agent',
  'api',
  'arena_development',
  'chart_generator',
  'condition',
  'file',
  'function',
  'image_generator',
  'knowledge',
  'router',
  'table',
  'video_generator',
  'workflow',
  'workflow_input',
  // AWS blocks
  'appconfig',
  'athena',
  'cloudwatch',
  'dynamodb',
  'ec2',
  'iam',
  'identity_center',
  'lambda',
  'rds',
  's3',
  'secrets_manager',
  'ses',
  'sqs',
  'ssm',
  'sts',
  'textract',
  // Microsoft / Azure blocks
  'intune',
  'mssql',
  'onedrive',
  'outlook',
  'sharepoint',
  // Integrations & triggers
  'algolia',
  'apollo',
  'arena',
  'bing_ads',
  'bitbucket',
  'browser_use',
  'confluence',
  'crunchbase',
  'databricks',
  'datadog',
  'discord',
  'duckduckgo',
  'elasticsearch',
  'elevenlabs',
  'exa',
  'facebook_ads',
  'fireflies',
  'fivetran',
  'github',
  'gitlab',
  'gmail',
  'google_ads',
  'hubspot',
  'huggingface',
  'image_fusion',
  'jira',
  'jira_service_management',
  'jotform',
  'mailchimp',
  'monday',
  'mongodb',
  'mysql',
  'notion',
  'p2_docs',
  'perplexity',
  'pinecone',
  'postgresql',
  'qdrant',
  'rabbitmq',
  'railway',
  'redis',
  'reducto',
  'rss',
  'salesforce',
  'semrush',
  'sendgrid',
  'servicenow',
  'shopify',
  'sim_workspace_event',
  'slack',
  'snowflake',
  'splunk',
  'stripe',
  'supabase',
  'tavily',
  'trello',
  'unipile',
  'vercel',
  'whatsapp',
  'wikipedia',
  'x',
  'youtube',
  'zoho_desk',
  'zoom',
  'zoominfo',
])

const ALLOWED_TOOL_PREFIXES = [
  'aws',
  'azure',
  'gmail',
  'google',
  'microsoft',
  'onedrive',
  'outlook',
  'sharepoint',
] as const

export function isAllowedAgentBuilderTool(blockType: string): boolean {
  const normalized = blockType.toLowerCase()
  const base = stripVersionSuffix(normalized)
  if (ALLOWED_EXACT_TOOL_TYPES.has(normalized) || ALLOWED_EXACT_TOOL_TYPES.has(base)) {
    return true
  }
  return ALLOWED_TOOL_PREFIXES.some(
    (prefix) => normalized.startsWith(prefix) || base.startsWith(prefix)
  )
}

let cachedSummary: string | null = null

export function getAvailableSimToolsSummary(): string {
  if (cachedSummary) return cachedSummary

  const blocks = getAllBlocks()
    .filter(
      (block) =>
        !block.hideFromToolbar &&
        (block.category === 'tools' ||
          block.category === 'triggers' ||
          block.category === 'blocks') &&
        isAllowedAgentBuilderTool(block.type)
    )
    .sort((a, b) => a.name.localeCompare(b.name))

  const lines = blocks.map((block) => {
    const auth = block.authMode ? ` [${block.authMode}]` : ''
    return `- ${block.name} (\`${block.type}\`)${auth}`
  })

  cachedSummary = [
    'IMPORTANT: For any web search requirement, ALWAYS use Exa (`exa`) — the Exa API key is already configured.',
    'IMPORTANT: Use the Agent block (`agent`) only when the workflow needs AI reasoning. Do not add it by default.',
    ...lines,
  ].join('\n')

  return cachedSummary
}
