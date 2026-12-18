import { describe, expect, it } from 'vitest'
import { readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import { TICKS_PER_BEAT } from '@/shared/lib/music'
import { readMusicXml } from '@/shared/lib/musicxml'
import { musicXmlOf, type SongFileNames } from './music-xml-of'
import { draftOfScore } from './draft-of-score'

const NAMES: SongFileNames = { title: 'Spans', headings: [], staffNames: [], piano: 'Piano' }

const SPANNED: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C C'],
  staves: [
    {
      notes: 'C5/1 D5/1 E5/1 F5/1 | G5/2 r/2 | C5/4',
      spans: [
        { kind: 'slur', from: { bar: 1, beat: '0' }, to: { bar: 2, beat: '0' } },
        { kind: 'slur', from: { bar: 1, beat: '1' }, to: { bar: 1, beat: '2' }, side: 'below' },
        { kind: 'slur', from: { bar: 2, beat: '0' }, to: { bar: 2, beat: '2' }, dashed: true },
        {
          kind: 'hairpin',
          from: { bar: 1, beat: '2' },
          to: { bar: 3, beat: '0' },
          form: 'cresc',
          niente: true,
        },
        { kind: 'hairpin', from: { bar: 3, beat: '1' }, to: { bar: 3, beat: '3' }, form: 'dim' },
      ],
    },
  ],
  leadSheet: true,
}

const spansOf = (music: PieceMusic) =>
  readDraft(music)
    .spans.map(({ layer: _layer, ...span }) => span)
    .toSorted((a, b) => a.from - b.from || a.to - b.to)

describe('slurs and hairpins in MusicXML', () => {
  it('writes nested slurs, a slur to a rest and hairpins across a barline, and reads them back', () => {
    const xml = musicXmlOf(SPANNED, NAMES)
    expect(xml.match(/<slur type="start"/g)).toHaveLength(3)
    expect(xml.match(/<wedge type="(crescendo|diminuendo)"/g)).toHaveLength(2)
    expect(readMusicXml(xml).spans).toHaveLength(5)
    const again = writeDraft(draftOfScore(readMusicXml(xml)).draft)
    expect(spansOf(again)).toEqual(spansOf(SPANNED))
  })

  it('keeps a hairpin that ends where no note starts', () => {
    const xml = musicXmlOf(
      {
        ...SPANNED,
        staves: [
          {
            notes: 'C5/4 | C5/4 | C5/4',
            spans: [
              {
                kind: 'hairpin',
                from: { bar: 1, beat: '1' },
                to: { bar: 2, beat: '2.5' },
                form: 'cresc',
              },
            ],
          },
        ],
      },
      NAMES,
    )
    const [read] = readMusicXml(xml).spans
    expect(read?.span).toMatchObject({ kind: 'hairpin', form: 'cresc' })
    expect((read?.span.to ?? 0) - (read?.span.from ?? 0)).toBe(
      (readMusicXml(xml).bars[1]?.startTick ?? 0) + 1.5 * TICKS_PER_BEAT,
    )
  })

  it('keeps where a slur and a hairpin were moved and how far a slur arches', () => {
    const moved: PieceMusic = {
      ...SPANNED,
      staves: [
        {
          notes: 'C5/1 D5/1 E5/1 F5/1 | G5/4 | C5/4',
          spans: [
            {
              kind: 'slur',
              from: { bar: 1, beat: '0' },
              to: { bar: 2, beat: '0' },
              offsets: { slur: 2, arch: 3 },
              shifts: { slur: 1 },
            },
            {
              kind: 'hairpin',
              from: { bar: 1, beat: '1' },
              to: { bar: 3, beat: '0' },
              form: 'cresc',
              offsets: { hairpin: -2 },
              shifts: { hairpin: 1 },
            },
          ],
        },
      ],
    }
    const again = writeDraft(draftOfScore(readMusicXml(musicXmlOf(moved, NAMES))).draft)
    expect(spansOf(again)).toEqual(spansOf(moved))
  })
})
