import index from '@/components/a2ui/index.generated.json'
import type { A2uiAtomName } from '@/components/a2ui/schemas.generated'

/** How many matched atoms get a worked example. The system prompt still lists every catalog atom. */
export const MAX_SELECTED_ATOMS = 15

/** Specialized atoms offered with a UI contract, including the result pack. */
export const MAX_CONTRACT_ATOMS = 24

const CHAT_ATOM_PACK = [
  'chat_sequence',
  'chat_header',
  'chat_composer',
  'conversation_list',
  'typing_indicator',
  'status_timeline',
  'text_callout',
  'callout',
] as const

const RESULT_ATOM_PACKS: Record<string, readonly string[]> = {
  cards: ['take_away_card', 'tag_chip', 'badge', 'text_callout', 'key_takeaways', 'callout'],
  summary: ['key_takeaways', 'callout', 'gradient_hero', 'badge', 'tag_chip', 'text_callout'],
  metrics: [
    'chartjs_bar',
    'chartjs_line',
    'chartjs_pie',
    'sparkline',
    'donut_stat',
    'trend_indicator',
  ],
  table: ['data_grid', 'tag_chip', 'empty_state', 'task_list', 'badge'],
  prose: ['text_callout', 'callout', 'key_takeaways'],
}

/** Matches below this share of the best score are incidental word overlap, not the atom the request wants. */
const RELATIVE_FLOOR = 0.45
const MIN_SCORE = 8

type IndexEntry = {
  name: string
  compact: string
  routing: string
  intents: string[]
  aliases: string[]
  fields: string[]
}

const STOPWORDS = new Set(
  'a an and are as at be by can for from has have how i in into is it its of on or our show that the their them then there these this to use user users using want we what when where which while who will with you your app page view should must each one all any also'.split(
    ' '
  )
)

/** Lowercase word stems: plurals and common suffixes trimmed so "charts" meets "chart" and "tracking" meets "track". */
function stems(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 1 && !STOPWORDS.has(word))
    .map((word) => word.replace(/(ies)$/, 'y').replace(/(ing|ed|es|s)$/, '') || word)
}

type Doc = {
  name: A2uiAtomName
  nameStems: string[]
  phrases: string[]
  terms: Map<string, number>
}

const entries = index as IndexEntry[]

const docs: Doc[] = entries.map((entry) => {
  const terms = new Map<string, number>()
  const add = (text: string, weight: number) => {
    for (const stem of stems(text)) terms.set(stem, Math.max(terms.get(stem) ?? 0, weight))
  }
  add(entry.routing, 1)
  add(entry.compact, 1)
  for (const phrase of entry.intents) add(phrase, 1.5)
  for (const alias of entry.aliases) add(alias.replace(/_/g, ' '), 3)
  add(entry.name.replace(/_/g, ' '), 3)
  return {
    name: entry.name as A2uiAtomName,
    nameStems: stems(entry.name.replace(/_/g, ' ')),
    phrases: [entry.name, ...entry.aliases]
      .map((phrase) => phrase.replace(/_/g, ' ').toLowerCase())
      .concat(
        entry.intents
          .map((phrase) => phrase.toLowerCase())
          .filter((phrase) => phrase.split(' ').length >= 2)
      ),
    terms,
  }
})

/** Inverse document frequency per stem, so "chart" outweighs "data" and a word in every atom counts for nothing. */
const idf = new Map<string, number>()
for (const doc of docs) for (const stem of doc.terms.keys()) idf.set(stem, (idf.get(stem) ?? 0) + 1)
for (const [stem, count] of idf) idf.set(stem, Math.log(1 + docs.length / count))

/** Scores every atom against the request. Exported for tests. */
export function scoreAtoms(request: string): Array<{ name: A2uiAtomName; score: number }> {
  const query = new Map<string, number>()
  for (const stem of stems(request)) query.set(stem, (query.get(stem) ?? 0) + 1)
  const lower = ` ${request.toLowerCase().replace(/[^a-z0-9]+/g, ' ')} `
  return docs
    .map((doc) => {
      let score = 0
      for (const [stem, weight] of doc.terms) {
        const hits = query.get(stem)
        if (hits) score += weight * (idf.get(stem) ?? 0) * Math.min(3, 1 + Math.log(hits))
      }
      if (doc.nameStems.length > 1 && doc.nameStems.every((stem) => query.has(stem))) score += 6
      for (const phrase of doc.phrases)
        if (lower.includes(` ${phrase} `)) score += phrase.includes(' ') ? 8 : 4
      return { name: doc.name, score }
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || (a.name < b.name ? -1 : 1))
}

/**
 * Atoms that get a worked example: ones the request names or an earlier spec already uses, then the
 * best lexical matches, up to MAX_SELECTED_ATOMS. The catalog prompt lists every atom either way.
 */
export function selectAtoms(request: string, alreadyUsed: Iterable<string> = []): A2uiAtomName[] {
  const known = new Set<string>(entries.map((entry) => entry.name))
  const picked = new Set<A2uiAtomName>()
  for (const name of alreadyUsed)
    if (known.has(name) && picked.size < MAX_SELECTED_ATOMS) picked.add(name as A2uiAtomName)
  const scored = scoreAtoms(request)
  const floor = Math.max(MIN_SCORE, (scored[0]?.score ?? 0) * RELATIVE_FLOOR)
  for (const { name, score } of scored) {
    if (picked.size >= MAX_SELECTED_ATOMS || score < floor) break
    picked.add(name)
  }
  return [...picked]
}

/** Atom names and aliases written as whole phrases. Intents are not mentions. */
function atomsMentioned(text: string): A2uiAtomName[] {
  const lower = ` ${text.toLowerCase().replace(/[^a-z0-9]+/g, ' ')} `
  const found: A2uiAtomName[] = []
  for (const entry of entries) {
    const labels = [entry.name, ...entry.aliases].map((phrase) =>
      phrase.replace(/_/g, ' ').toLowerCase()
    )
    if (labels.some((phrase) => phrase.length >= 4 && lower.includes(` ${phrase} `))) {
      found.push(entry.name as A2uiAtomName)
    }
  }
  return found
}

/** The pack for a screen. Chat replaces the result pack so the thread atoms are present. */
export function atomPackFor(interaction: string, result: string): readonly string[] {
  if (interaction === 'chat') return CHAT_ATOM_PACK
  return RESULT_ATOM_PACKS[result] ?? RESULT_ATOM_PACKS.summary
}

/**
 * Atoms for a chosen screen: the result pack, any atom named in the short query, then lexical
 * matches of that query up to MAX_CONTRACT_ATOMS. Atoms already in a spec are kept past the cap.
 */
export function selectAtomsForContract(options: {
  pack: readonly string[]
  query: string
  alreadyUsed?: Iterable<string>
}): A2uiAtomName[] {
  const known = new Set<string>(entries.map((entry) => entry.name))
  const picked: A2uiAtomName[] = []
  const add = (name: string) => {
    if (!known.has(name) || picked.includes(name as A2uiAtomName)) return
    picked.push(name as A2uiAtomName)
  }
  for (const name of options.alreadyUsed ?? []) add(name)
  const reserved = picked.length
  for (const name of options.pack) add(name)
  for (const name of atomsMentioned(options.query)) add(name)
  if (picked.length - reserved < MAX_CONTRACT_ATOMS) {
    const scored = scoreAtoms(options.query)
    const floor = Math.max(MIN_SCORE, (scored[0]?.score ?? 0) * RELATIVE_FLOOR)
    for (const { name, score } of scored) {
      if (picked.length - reserved >= MAX_CONTRACT_ATOMS || score < floor) break
      add(name)
    }
  }
  return picked
}
