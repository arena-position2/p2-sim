import { HttpError } from '@/lib/core/utils/http-error'
import { isFileFieldType } from '@/lib/workflows/input-format'
import type { InputFormatField } from '@/lib/workflows/types'

/**
 * A Start run omitted a field marked `required: true`.
 * The product Start editor does not set that flag; Agent Builder freeze does.
 */
export class RequiredStartInputError extends HttpError {
  readonly statusCode = 400

  constructor(message: string) {
    super(message)
    this.name = 'RequiredStartInputError'
  }
}

function isMissingRequiredValue(field: InputFormatField, value: unknown): boolean {
  if (value === undefined || value === null) return true
  if (typeof value === 'string' && value.trim() === '') return true
  if (isFileFieldType(field.type) && (!Array.isArray(value) || value.length === 0)) return true
  return false
}

/**
 * Rejects a run when a Start field marked required is still empty after
 * defaults are applied. Optional fields and fields without `required: true`
 * keep the existing lenient Start behavior.
 */
export function assertRequiredStartFields(
  inputFormat: InputFormatField[],
  values: Record<string, unknown>,
  blockName: string
): void {
  for (const field of inputFormat) {
    if (field.required !== true) continue
    const name = field.name?.trim()
    if (!name) continue
    if (!isMissingRequiredValue(field, values[name])) continue
    throw new RequiredStartInputError(`Start block "${blockName}" field "${name}" is required.`)
  }
}
