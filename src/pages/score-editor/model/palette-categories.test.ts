import { describe, expect, it } from 'vitest'
import { categoryWait, PALETTE_CATEGORIES } from './palette-categories'

describe('the palette’s categories', () => {
  it('reads as Dorico’s toolboxes: the notes’ own sections, then the notations as a score is read', () => {
    expect(PALETTE_CATEGORIES).toEqual([
      'recent',
      'notes',
      'pitch',
      'articulations',
      'clef',
      'key',
      'time',
      'tempo',
      'dynamics',
      'ornaments',
      'repeats',
      'measures',
      'holds',
      'techniques',
      'lines',
      'comments',
      'text',
    ])
  })

  it('keeps every section on the chord row, greyed with its reason where it needs a staff', () => {
    for (const category of [
      'pitch',
      'articulations',
      'ornaments',
      'dynamics',
      'tempo',
      'clef',
    ] as const)
      expect(categoryWait(category, 'chords', true)).toBe('onStaff')
    for (const category of [
      'recent',
      'notes',
      'measures',
      'key',
      'time',
      'repeats',
      'text',
    ] as const)
      expect(categoryWait(category, 'chords', false)).toBeNull()
  })

  it('asks for a note before the categories whose every tool changes notes', () => {
    for (const category of [
      'pitch',
      'articulations',
      'ornaments',
      'dynamics',
      'holds',
      'techniques',
      'lines',
    ] as const) {
      expect(categoryWait(category, 'staff0', false)).toBe('chooseNote')
      expect(categoryWait(category, 'staff0', true)).toBeNull()
    }
    for (const category of ['notes', 'measures', 'clef', 'key', 'time', 'repeats', 'text'] as const)
      expect(categoryWait(category, 'lh', false)).toBeNull()
  })
})
