import { describe, expect, it } from 'vitest'
import { catalogPatterns } from '@/entities/pattern/@x/piece'
import { arrangePiece, ownChoice } from './arrange-piece'
import type { Piece } from './types'

const song = (pattern: string): Piece => ({
  id: 'sections',
  kind: 'song',
  title: 'Sections',
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: [`{verse pattern=${pattern}} C F G C`],
})

describe('a section that names its own pattern', () => {
  it('plays when the pattern is no longer in the library, with the song’s own', () => {
    const piece = song('pattern-404')
    expect(() => arrangePiece(piece, ownChoice(piece), catalogPatterns)).not.toThrow()
  })
})
