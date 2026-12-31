import { describe, expect, it } from 'vitest'
import { readDraft } from '@/entities/piece'
import { readSong } from '../testing/read-song'
import { songOfMusicXml } from './song-of-music-xml'

interface Sung {
  readonly step: string
  readonly octave: number
  readonly voice: number
  readonly word?: string
  readonly chord?: true
}

const note = ({ step, octave, voice, word, chord }: Sung) =>
  `<note>${chord ? '<chord/>' : ''}<pitch><step>${step}</step><octave>${octave}</octave></pitch><duration>4</duration><voice>${voice}</voice><type>whole</type>${word ? `<lyric number="1"><syllabic>single</syllabic><text>${word}</text></lyric>` : ''}</note>`

const back = '<backup><duration>4</duration></backup>'

const part = (id: string, clef: string, bars: readonly (readonly Sung[][])[]) =>
  `<part id="${id}">${bars
    .map(
      (voices, at) =>
        `<measure number="${at + 1}">${at === 0 ? `<attributes><divisions>1</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><clef>${clef}</clef></attributes>` : ''}${voices.map((voice) => voice.map(note).join('')).join(back)}</measure>`,
    )
    .join('')}</part>`

const score = (parts: readonly { name: string; instrument?: string; xml: string }[]) =>
  '<?xml version="1.0" encoding="UTF-8"?><score-partwise version="4.0"><part-list>' +
  parts
    .map(
      (each, at) =>
        `<score-part id="P${at + 1}"><part-name>${each.name}</part-name>${each.instrument ? `<score-instrument id="P${at + 1}-I1"><instrument-name>${each.instrument}</instrument-name></score-instrument>` : ''}</score-part>`,
    )
    .join('') +
  '</part-list>' +
  parts.map((each) => each.xml).join('') +
  '</score-partwise>'

const G = '<sign>G</sign><line>2</line>'
const F = '<sign>F</sign><line>4</line>'

const satb = score([
  {
    name: 'Soprano Alto',
    xml: part('P1', G, [
      [
        [{ step: 'E', octave: 5, voice: 1, word: 'Glo' }],
        [{ step: 'C', octave: 5, voice: 2, word: 'Ho' }],
      ],
      [
        [{ step: 'D', octave: 5, voice: 1, word: 'ri' }],
        [{ step: 'B', octave: 4, voice: 2, word: 'ly' }],
      ],
    ]),
  },
  {
    name: 'Tenor Bass',
    xml: part('P2', F, [
      [[{ step: 'G', octave: 3, voice: 1, word: 'Glo' }], [{ step: 'C', octave: 3, voice: 2 }]],
      [[{ step: 'G', octave: 3, voice: 1, word: 'ri' }], [{ step: 'G', octave: 2, voice: 2 }]],
    ]),
  },
])

const imported = (xml: string) => readSong(songOfMusicXml(xml, 'choir.musicxml')).song.music

describe('a choir printed SA and TB', () => {
  it('becomes four players, each with its notes and words, condensed as it was printed', () => {
    const music = imported(satb)
    expect(music.staves?.map((staff) => staff.name)).toEqual([
      { en: 'Soprano', ru: 'Сопрано' },
      { en: 'Alto', ru: 'Альт' },
      { en: 'Tenor', ru: 'Тенор' },
      { en: 'Bass', ru: 'Бас' },
    ])
    expect(music.staves?.map((staff) => staff.clef ?? 'treble')).toEqual([
      'treble',
      'treble',
      'treble-8vb',
      'bass',
    ])
    expect(music.layouts?.score?.condense).toBe(true)
    const draft = readDraft(music)
    expect(draft.staves.map((staff) => staff.notes.map((n) => n.midi))).toEqual([
      [76, 74],
      [72, 71],
      [55, 55],
      [48, 43],
    ])
    expect(draft.staves.map((staff) => staff.notes.map((n) => n.lyrics?.[0]?.text ?? ''))).toEqual([
      ['Glo', 'ri'],
      ['Ho', 'ly'],
      ['Glo', 'ri'],
      ['', ''],
    ])
  })

  it('splits a staff of chords named for two voices by pitch, both singing its words', () => {
    const music = imported(
      score([
        {
          name: 'S. A.',
          xml: part('P1', G, [
            [
              [
                { step: 'E', octave: 5, voice: 1, word: 'Ah' },
                { step: 'C', octave: 5, voice: 1, chord: true },
              ],
            ],
            [[{ step: 'D', octave: 5, voice: 1, word: 'men' }]],
          ]),
        },
      ]),
    )
    const draft = readDraft(music)
    expect(draft.staves.map((staff) => staff.notes.map((n) => n.midi))).toEqual([
      [76, 74],
      [72, 74],
    ])
    expect(draft.staves[1]?.notes.map((n) => n.lyrics?.[0]?.text)).toEqual(['Ah', 'men'])
  })

  it.each([
    ['', 'Tenor 1, Tenor 2', ['Tenor 1', 'Tenor 2']],
    ['Tenor1 Tenor2', 'Tenor 1, Tenor 2', ['Tenor 1', 'Tenor 2']],
    ['Bariton Bas', 'Baritone, Bass', ['Baritone', { en: 'Bass', ru: 'Бас' }]],
    ['', 'Piano', [undefined]],
  ])('printed as "%s" over %s, names its staves by the voices', (name, instrument, names) => {
    const voices = [
      [{ step: 'G', octave: 3, voice: 1, word: 'La' }],
      [{ step: 'E', octave: 3, voice: 2 }],
    ]
    const music = imported(
      score([{ name, instrument, xml: part('P1', F, [voices.slice(0, names.length)]) }]),
    )
    expect(music.staves?.map((staff) => staff.name)).toEqual(names)
  })

  it('keeps a choir printed on four staves as four staves', () => {
    const music = imported(
      score(
        (['Soprano', 'Alto'] as const).map((name, at) => ({
          name,
          xml: part(`P${at + 1}`, G, [[[{ step: 'C', octave: 5, voice: 1, word: 'La' }]]]),
        })),
      ),
    )
    expect(music.staves).toHaveLength(2)
    expect(music.layouts).toBeUndefined()
  })

  it.each([
    [1, 2],
    [2, 1],
  ])(
    'keeps an unnamed staff whole when voice %i sings and voice %i only for a moment',
    (most, least) => {
      const upper = (word: string) => [{ step: 'E', octave: 5, voice: most, word }]
      const music = imported(
        score([
          {
            name: 'Voice',
            xml: part('P1', G, [
              [upper('Glo'), [{ step: 'C', octave: 5, voice: least, word: 'Ho' }]],
              [upper('ri')],
              [upper('a')],
            ]),
          },
        ]),
      )
      const draft = readDraft(music)
      expect(draft.staves.map((staff) => staff.notes.map((n) => n.midi))).toEqual([
        [72, 76, 76, 76],
      ])
    },
  )
})
