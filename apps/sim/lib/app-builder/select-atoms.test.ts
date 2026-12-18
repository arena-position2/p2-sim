import { describe, expect, it } from 'vitest'
import {
  atomPackFor,
  MAX_SELECTED_ATOMS,
  selectAtoms,
  selectAtomsForContract,
} from './select-atoms'

describe('selectAtomsForContract', () => {
  it('offers take_away_card for a cards result without that word in the query', () => {
    const atoms = selectAtomsForContract({
      pack: atomPackFor('run-once', 'cards'),
      query: 'quarterly revenue report',
    })
    expect(atoms).toContain('take_away_card')
    expect(atoms.length).toBeLessThanOrEqual(24)
  })

  it('adds an atom named in the query even when it is outside the pack', () => {
    const atoms = selectAtomsForContract({
      pack: atomPackFor('run-once', 'cards'),
      query: 'add a timeline of launches',
    })
    expect(atoms).toContain('timeline')
    expect(atomPackFor('run-once', 'cards')).not.toContain('timeline')
  })

  it('uses the chat pack for a chat screen', () => {
    const atoms = selectAtomsForContract({
      pack: atomPackFor('chat', 'prose'),
      query: 'assistant',
    })
    expect(atoms).toContain('chat_sequence')
    expect(atoms).toContain('chat_composer')
  })
})

describe('selectAtoms', () => {
  it('stays within the uncapped fallback limit', () => {
    const atoms = selectAtoms(
      'chart table timeline badge list dashboard metric card map kanban calendar sparkline heatmap treemap'
    )
    expect(atoms.length).toBeLessThanOrEqual(MAX_SELECTED_ATOMS)
  })
})
