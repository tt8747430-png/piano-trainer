import { statSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BUILT_IN_PATTERNS, METHOD_PATTERNS, PATTERN_IDS, patternNeed } from '@/entities/pattern'
import { collectLocalTexts } from '@/shared/test/local-texts'
import { arrange, type Performance } from '@/shared/lib/arrangement'
import { PRECACHE_FILE_LIMIT } from '@/shared/config'
import { TEMPO_RANGE } from '@/shared/lib/schedule'
import {
  CHORD_SIZES,
  chordSymbol,
  noteName,
  pitchClass,
  tonicSpelling,
  type ChordRole,
  type ChordSize,
} from '@/shared/lib/music'
import {
  COLLECTIONS,
  METHOD_BOOK_PIECES,
  PIECES,
  chartOf,
  harmoniesOf,
  harmonyChart,
  hasChartPlan,
  isDegreePiece,
  isPiece,
  PIECE_TEMPO,
  pieceById,
  pieceFit,
  pieceKey,
  stavesOf,
  type Piece,
  isSongCollectionId,
  SONG_COLLECTIONS,
} from '../index'
import { COLLECTION_IDS } from '../model/types'

const ENTRIES = COLLECTIONS.flatMap((collection) => collection.entries)

describe('the collections', () => {
  it('are the ones COLLECTION_IDS names, in its order', () => {
    expect(COLLECTIONS.map((collection) => collection.id)).toEqual(COLLECTION_IDS)
  })

  it('put on Songs the ones isSongCollectionId knows, with no content needed to check an id', () => {
    expect(SONG_COLLECTIONS.map((collection) => collection.id)).toEqual(
      COLLECTION_IDS.filter(isSongCollectionId),
    )
    expect(isSongCollectionId('hymns')).toBe(true)
    expect(isSongCollectionId('studies')).toBe(false)
  })

  it('give each method book the pieces its patterns are practised on: the studies, and the hymns', () => {
    const studies = METHOD_BOOK_PIECES['called-to-play']
    const hymns = METHOD_BOOK_PIECES['seven-types']
    expect([studies.id, hymns.id]).toEqual(['studies', 'hymns'])
    for (const study of studies.entries) expect(study.source?.book, study.id).toBe('called-to-play')
    for (const hymn of hymns.entries) {
      expect(isPiece(hymn) && BUILT_IN_PATTERNS.require(hymn.pattern).group, hymn.id).toBe(
        'seven-types',
      )
    }
  })
})
const LISTINGS = ENTRIES.filter((entry) => !isPiece(entry))
const LETTERS = 'CDEFGAB'
const ROLE_STEPS: Readonly<Record<ChordRole, number>> = {
  root: 0,
  '9th': 1,
  '3rd': 2,
  '11th': 3,
  '5th': 4,
  '13th': 5,
  '7th': 6,
}

function problemsIn(performance: Performance): string[] {
  const problems: string[] = []
  for (const n of performance.notes) {
    if (n.midi < 21 || n.midi > 108) problems.push(`note ${n.midi} is off the piano`)
    if (n.startTick < 0 || n.startTick + n.durationTicks > performance.totalTicks) {
      problems.push(`a note at ${n.startTick} lasting ${n.durationTicks} is outside the piece`)
    }
  }
  for (const chord of performance.chords) {
    for (const tone of chord.tones) {
      const steps = ROLE_STEPS[tone.role]
      const letter = LETTERS[(LETTERS.indexOf(chord.root.letter) + steps) % 7]
      if (tone.note.letter !== letter)
        problems.push(`${chordSymbol(chord)} writes its ${tone.role} on ${tone.note.letter}`)
    }
  }
  const barsHeard = new Set(performance.beatGroups.map((group) => group.bar))
  performance.bars.forEach((_bar, i) => {
    if (!barsHeard.has(i)) problems.push(`bar ${i + 1} is silent`)
  })
  return problems
}

function accompaniments(piece: Piece) {
  const own = BUILT_IN_PATTERNS.require(piece.pattern).pattern
  return [
    { pattern: own, methods: hasChartPlan(piece) ? METHOD_PATTERNS : undefined },
    ...PATTERN_IDS.map((id) => ({
      pattern: BUILT_IN_PATTERNS.require(id).pattern,
      methods: undefined,
    })),
  ]
}

describe('the catalog', () => {
  it('leaves the Player’s own words free: no piece is called walk', () => {
    expect(pieceById('walk')).toBeUndefined()
  })
  it('holds 96 pieces and 7 listings in 8 collections, each id once', () => {
    expect(COLLECTIONS.map((collection) => collection.id)).toEqual([...COLLECTION_IDS])
    expect(COLLECTIONS).toHaveLength(8)
    expect(PIECES).toHaveLength(96)
    expect(PIECES.filter(isDegreePiece).map((piece) => [piece.id, piece.kind])).toEqual([
      ['romashki', 'song'],
    ])
    expect(LISTINGS).toHaveLength(7)
    const ids = ENTRIES.map((entry) => entry.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('lists the songbook in number order', () => {
    const songbook =
      COLLECTIONS.find((collection) => collection.id === 'bozhe-spasibo')?.entries ?? []
    expect(songbook.map((entry) => entry.source?.number)).toEqual(
      Array.from({ length: 20 }, (_, i) => i + 1),
    )
  })

  it.each(PIECES.map((piece) => [piece.id, piece] as const))(
    'parses %s at every chord size it allows',
    (_id, piece) => {
      const chordSizes =
        isDegreePiece(piece) && piece.chordSize.choosable ? CHORD_SIZES : [undefined]
      for (const chordSize of chordSizes) expect(() => chartOf(piece, chordSize)).not.toThrow()
      expect(() => stavesOf(piece)).not.toThrow()
    },
  )

  it.each(PIECES.map((piece) => [piece.id, piece] as const))(
    'arranges %s in all 12 keys with every accompaniment',
    (_id, piece) => {
      const chart = chartOf(piece)
      const staves = stavesOf(piece)
      const { minor } = pieceKey(piece)
      const problems: string[] = []
      for (let pc = 0; pc < 12; pc++) {
        const tonic = tonicSpelling(pitchClass(pc), minor)
        for (const { pattern, methods } of accompaniments(piece)) {
          const performance = arrange(chart, {
            tonic,
            pattern,
            methods,
            staves,
            hearTune: true,
          })
          problems.push(
            ...problemsIn(performance).map(
              (problem) => `${noteName(tonic)} ${pattern.id}: ${problem}`,
            ),
          )
        }
      }
      expect(problems.slice(0, 5)).toEqual([])
    },
  )

  it('fits every single staff inside its chart', () => {
    for (const piece of PIECES) {
      const chart = arrange(chartOf(piece), {
        tonic: pieceKey(piece).tonic,
        pattern: BUILT_IN_PATTERNS.require('block').pattern,
      })
      for (const { notes } of stavesOf(piece)) {
        const last = notes.at(-1)
        expect((last?.startTick ?? 0) + (last?.durationTicks ?? 0), piece.id).toBeLessThanOrEqual(
          chart.totalTicks,
        )
      }
    }
  })

  it('gives each chord version its song’s bars and new chords, each id once', () => {
    const chords = (chart: ReturnType<typeof chartOf>) =>
      chart.sections.flatMap((section) =>
        section.lines.flat().flatMap((bar) => bar.chords.map(chordSymbol)),
      )
    for (const piece of PIECES) {
      const ids = harmoniesOf(piece).map((each) => each.id)
      expect(new Set(ids).size, piece.id).toBe(ids.length)
      const written = chartOf(piece)
      for (const id of ids)
        expect(chords(harmonyChart(piece, written, id)), `${piece.id} ${id}`).not.toEqual(
          chords(written),
        )
    }
    const song = pieceById('cum-va-fi')
    expect(song && harmoniesOf(song).length).toBe(6)
  })

  it('sets a playable tempo', () => {
    for (const piece of PIECES) {
      expect(piece.tempo, piece.id).toBeGreaterThanOrEqual(PIECE_TEMPO.min)
      expect(piece.tempo, piece.id).toBeLessThanOrEqual(PIECE_TEMPO.max)
    }
  })

  it('plays any piece from half its tempo to twice it, the learner’s speeds (ADR 0105)', () => {
    expect(PIECE_TEMPO).toEqual({ min: 20, max: 300 })
    expect(TEMPO_RANGE.min).toBeLessThanOrEqual(PIECE_TEMPO.min / 2)
    expect(TEMPO_RANGE.max).toBeGreaterThanOrEqual(PIECE_TEMPO.max * 2)
  })

  it('keeps credit names as printed, with the role apart', () => {
    for (const entry of ENTRIES) {
      for (const credit of entry.credits ?? []) {
        if (credit.role === 'unknown') continue
        expect(credit.names.trim(), entry.id).not.toBe('')
        expect(credit.names, entry.id).not.toContain(':')
      }
    }
  })

  it('writes every text in both languages', () => {
    for (const { path, text } of collectLocalTexts(COLLECTIONS)) {
      expect(text.en.trim(), `${path}.en`).not.toBe('')
      expect(text.ru.trim(), `${path}.ru`).not.toBe('')
    }
  })

  it('times every recording: bar 1 in the file, a steady tempo the Player can play', () => {
    const recorded = PIECES.flatMap((piece) => (piece.recording ? [piece] : []))
    expect(recorded.map((piece) => piece.id)).toEqual(['romashki'])
    for (const { recording } of recorded) {
      expect(recording?.start).toBeGreaterThanOrEqual(0)
      expect(recording?.tempo).toBeGreaterThanOrEqual(TEMPO_RANGE.min)
      expect(recording?.tempo).toBeLessThanOrEqual(TEMPO_RANGE.max)
      expect(recording?.src).toMatch(/romashki-vocal.*\.m4a$/)
    }
  })

  it('gives every piece a pattern it can play: on the beat in 6/8 or 12/8, a tune where it plays one', () => {
    for (const piece of PIECES)
      expect(
        patternNeed(BUILT_IN_PATTERNS.require(piece.pattern), pieceFit(piece)),
        piece.id,
      ).toBeNull()
  })

  it('keeps every recording small enough to be precached, so it plays offline (ADR 0034)', () => {
    for (const piece of PIECES) {
      if (!piece.recording) continue
      const { size } = statSync(`.${piece.recording.src}`)
      expect(size, piece.id).toBeLessThanOrEqual(PRECACHE_FILE_LIMIT)
    }
  })

  it('reads Ромашковые поля as the course writes it, growing only its 7th chords', () => {
    const romashki = pieceById('romashki')
    if (!romashki) throw new Error('missing piece')
    const lines = (size: ChordSize) =>
      chartOf(romashki, size).sections.map((section) =>
        section.lines.map((line) =>
          line.map((bar) => bar.chords.map((chord) => chordSymbol(chord)).join(' ')).join(' | '),
        ),
      )
    expect(lines('sevenths')).toEqual([
      [
        'Dm7 | Gm7 Asus4 | Dm7',
        'Gm Csus4 | Am D | D/F# Gm',
        'Csus4 C F | B♭ Gm',
        'Em7♭5 | Asus4 A',
      ],
      ['Dm7 Gm7 | Csus2 C Fmaj7 D7', 'Gm7 Dm/F | Em7♭5 Asus4 A'],
      ['Dm7 Gm7 | Csus2 C Fmaj7 D7', 'Gm7 Dm/F | Em7♭5 A Dm6'],
    ])
    expect(lines('ninths')[1]).toEqual(['Dm9 Gm9 | Csus2 C Fmaj9 D7♭9', 'Gm9 Dm/F | Em7♭5 Asus4 A'])
    expect(lines('triads')[1]).toEqual(['Dm Gm | Csus2 C F D', 'Gm Dm/F | E° Asus4 A'])
  })
})
