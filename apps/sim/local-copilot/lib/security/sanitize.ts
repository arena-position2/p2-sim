import { isRecordLike } from '@sim/utils/object'
import { isTableIdShaped } from '@/lib/table/ids'

const SECRET_KEY_PATTERN =
  /(api[_-]?key|secret|password|token|refresh|access[_-]?token|private[_-]?key|authorization|credential)/i

const BEARER_PATTERN = /^Bearer\s+[A-Za-z0-9._-]+$/i

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Keys whose string values are resource identifiers, not secrets. */
const IDENTIFIER_KEY_PATTERN =
  /^(id|workflowId|workspaceId|tableId|tableSelector|manualTableId|knowledgeBaseId|executionId|chatId|conversationId|blockId|triggerBlockId|credentialId|fileId|folderId|messageId|runId|createdWorkflowId|existingWorkflowId|presentationId|documentId|spreadsheetId|[A-Za-z]*ObjectId)$/i

/** Block inputs that hold a credential reference (an id), not the secret itself. */
const CREDENTIAL_REFERENCE_KEY_PATTERN = /^(credential|manualCredential|oauthCredential)$/i

const REDACTION_PLACEHOLDER_PATTERN = /^\[REDACTED(?:_[A-Z_]+)?\]$/

/**
 * Redacts known secret patterns from strings before sending to the LLM.
 * Preserves UUIDs and other opaque identifiers so the model can call tools.
 */
export function redactSecrets(value: string): string {
  const trimmed = value.trim()
  if (UUID_PATTERN.test(trimmed)) return value
  if (isTableIdShaped(trimmed)) return value
  if (BEARER_PATTERN.test(trimmed)) return '[REDACTED_BEARER_TOKEN]'
  if (trimmed.length > 20 && /^[A-Za-z0-9+/=_-]{20,}$/.test(trimmed)) return '[REDACTED_SECRET]'
  return value
}

/**
 * Deep-sanitizes workflow and context objects, stripping secret-like values.
 */
export function sanitizeForLlm<T>(input: T): T {
  return sanitizeValue(input) as T
}

function sanitizeValue(value: unknown, key?: string): unknown {
  if (typeof value === 'string') {
    if (key && IDENTIFIER_KEY_PATTERN.test(key)) return value
    return redactSecrets(value)
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item))
  }

  if (!isRecordLike(value)) {
    return value
  }

  const result: Record<string, unknown> = {}
  for (const [nestedKey, nested] of Object.entries(value)) {
    if (
      CREDENTIAL_REFERENCE_KEY_PATTERN.test(nestedKey) &&
      typeof nested === 'string' &&
      UUID_PATTERN.test(nested.trim())
    ) {
      result[nestedKey] = nested
      continue
    }
    if (SECRET_KEY_PATTERN.test(nestedKey) && !IDENTIFIER_KEY_PATTERN.test(nestedKey)) {
      result[nestedKey] = '[REDACTED]'
      continue
    }
    result[nestedKey] = sanitizeValue(nested, nestedKey)
  }
  return result
}

/**
 * Drops `[REDACTED…]` placeholders the model copied back from sanitized tool
 * output into edit operation params, so a placeholder never overwrites a real
 * value. Returns the cleaned operations and the dotted paths that were dropped.
 */
export function stripRedactionPlaceholders(operations: unknown[]): {
  operations: unknown[]
  droppedPaths: string[]
} {
  const droppedPaths: string[] = []
  const strip = (value: unknown, path: string): unknown => {
    if (Array.isArray(value)) {
      return value
        .map((item, index) => {
          if (typeof item === 'string' && REDACTION_PLACEHOLDER_PATTERN.test(item.trim())) {
            droppedPaths.push(`${path}[${index}]`)
            return undefined
          }
          return strip(item, `${path}[${index}]`)
        })
        .filter((item) => item !== undefined)
    }
    if (!isRecordLike(value)) return value
    const result: Record<string, unknown> = {}
    for (const [key, nested] of Object.entries(value)) {
      const nextPath = path ? `${path}.${key}` : key
      if (typeof nested === 'string' && REDACTION_PLACEHOLDER_PATTERN.test(nested.trim())) {
        droppedPaths.push(nextPath)
        continue
      }
      result[key] = strip(nested, nextPath)
    }
    return result
  }

  const cleaned = operations.map((operation, index) => {
    if (!isRecordLike(operation) || !isRecordLike(operation.params)) return operation
    return { ...operation, params: strip(operation.params, `operations[${index}].params`) }
  })
  return { operations: cleaned, droppedPaths }
}

/**
 * Validates that a patch payload does not contain raw secret values.
 */
export function patchContainsSecrets(patch: unknown): string[] {
  const violations: string[] = []
  scanForSecrets(patch, '', violations)
  return violations
}

function scanForSecrets(value: unknown, path: string, violations: string[]): void {
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (BEARER_PATTERN.test(trimmed)) {
      violations.push(`${path || 'root'}: bearer token detected`)
    }
    if (trimmed.length >= 32 && /^sk-[A-Za-z0-9]+$/.test(trimmed)) {
      violations.push(`${path || 'root'}: API key pattern detected`)
    }
    return
  }

  if (Array.isArray(value)) {
    value.forEach((item, index) => scanForSecrets(item, `${path}[${index}]`, violations))
    return
  }

  if (!isRecordLike(value)) return

  for (const [key, nested] of Object.entries(value)) {
    const nextPath = path ? `${path}.${key}` : key
    if (SECRET_KEY_PATTERN.test(key) && typeof nested === 'string' && nested.length > 0) {
      violations.push(`${nextPath}: secret field must not contain values in patches`)
    }
    scanForSecrets(nested, nextPath, violations)
  }
}
