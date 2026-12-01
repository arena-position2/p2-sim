import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { compareStrings } from '@sim/utils/string'
import { z } from 'zod'
import { parseApiBindings } from '@/lib/arena-generative-ui/parse-inputs'
import { ARENA_GENERATIVE_ARCHETYPES } from '@/lib/arena-generative-ui/structured-brief'
import type { ArenaGenerativeApiBinding } from '@/lib/arena-generative-ui/types'

const evalCaseFileSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  seed: z.string(),
  brief: z.string().min(1),
  bindings: z.array(z.unknown()).min(1),
  expected: z.object({
    archetype: z.enum(ARENA_GENERATIVE_ARCHETYPES),
    /** Binding keys a visitor must be able to reach through some actionId or page onLoad. */
    actions: z.array(z.string()),
    /** Form field names that must be rendered as controls somewhere in the app. */
    fields: z.array(z.string()),
    /** The app must carry a Chat composer wired to a chatProtocol binding. */
    chat: z.boolean().optional(),
  }),
})

export interface GenerativeEvalCase {
  id: string
  seed: string
  brief: string
  bindings: ArenaGenerativeApiBinding[]
  expected: z.output<typeof evalCaseFileSchema>['expected']
}

/** Directory holding the checked-in eval cases, one JSON file per case. */
const GENERATIVE_EVAL_CASES_DIR = path.join(process.cwd(), 'lib/arena-generative-ui/eval/cases')

/**
 * Reads and validates every case file. Bindings go through `parseApiBindings`,
 * the same parser the generate route uses, so a case cannot hold a binding the
 * product would reject.
 */
export function loadGenerativeEvalCases(dir = GENERATIVE_EVAL_CASES_DIR): GenerativeEvalCase[] {
  const files = readdirSync(dir)
    .filter((file) => file.endsWith('.json'))
    .sort(compareStrings)
  return files.map((file) => {
    const raw: unknown = JSON.parse(readFileSync(path.join(dir, file), 'utf8'))
    const parsed = evalCaseFileSchema.parse(raw)
    if (`${parsed.id}.json` !== file) {
      throw new Error(
        `Eval case ${file} declares id "${parsed.id}"; the id must match the file name`
      )
    }
    return { ...parsed, bindings: parseApiBindings(parsed.bindings) }
  })
}
