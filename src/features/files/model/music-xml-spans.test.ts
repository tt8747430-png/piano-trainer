import { describe, expect, it } from 'vitest'
import { readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import { TICKS_PER_BEAT } from '@piano/music'
import { mscxToMusicXml, musicXmlToMscx, readMusicXml } from '@/shared/lib/musicxml'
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
  it('keeps lines from note to note, in a staff and between the staves', () => {
    const lined: PieceMusic = {
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C'],
      hands: { rh: 'E5/1 F5/1 G5/1 A5/1', lh: 'C3/1 D3/1 E3/1 F3/1' },
      handSpans: {
        rh: [
          {
            kind: 'noteLine',
            look: 'wavy',
            from: { bar: 1, beat: '0' },
            to: { bar: 1, beat: '1' },
          },
          { kind: 'slur', from: { bar: 1, beat: '0' }, to: { bar: 1, beat: '2' } },
        ],
        lh: [
          {
            kind: 'noteLine',
            look: 'dashed-arrow',
            from: { bar: 1, beat: '0' },
            to: { bar: 1, beat: '3' },
            endsOn: 'above',
          },
        ],
      },
    }
    const { draft } = draftOfScore(readMusicXml(musicXmlOf(lined, NAMES)))
    expect(spansOf(writeDraft(draft))).toEqual(spansOf(lined))
    expect(draft.hands.rh.some((n) => n.marks?.glissando)).toBe(false)
  })

  it('keeps slurs that start at a grace note, to its own note and past it', () => {
    const pitch = (step: string) => `<pitch><step>${step}</step><octave>5</octave></pitch>`
    const slur = (type: string, number: number) => `<slur type="${type}" number="${number}"/>`
    const grace = (step: string, slurs: string) =>
      `<note><grace/>${pitch(step)}<voice>1</voice><type>eighth</type><notations>${slurs}</notations></note>`
    const quarter = (step: string, slurs: string) =>
      `<note>${pitch(step)}<duration>1</duration><voice>1</voice><type>quarter</type><notations>${slurs}</notations></note>`
    const xml = `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>${grace('D', slur('start', 1))}${quarter('C', slur('stop', 1))}${grace('E', '')}${grace('F', slur('start', 1))}${quarter('E', '')}${quarter('D', slur('stop', 1))}${quarter('C', '')}</measure></part></score-partwise>`
    const { draft } = draftOfScore(readMusicXml(xml))
    const wanted = [
      { kind: 'slur', from: 0, to: 0, grace: 0 },
      { kind: 'slur', from: TICKS_PER_BEAT, to: 2 * TICKS_PER_BEAT, grace: 1 },
    ]
    expect(spansOf(writeDraft(draft))).toMatchObject(wanted)
    const again = musicXmlOf(writeDraft(draft), NAMES)
    expect(spansOf(writeDraft(draftOfScore(readMusicXml(again)).draft))).toMatchObject(wanted)
  })

  it('keeps a second voice’s slur that ends on the first voice’s note, in its bar and past it', () => {
    const music: PieceMusic = {
      ...SPANNED,
      staves: [
        {
          notes: 'C5/1 D5/1 E5/1 F5/1 v2:E4/1@1 v2:F4/1@2 | G5/4 v2:B4/2@5 v2:C5/2@7 | C5/4',
          spans: [
            { kind: 'slur', from: { bar: 1, beat: '0' }, to: { bar: 1, beat: '1' } },
            {
              kind: 'slur',
              voice: 2,
              from: { bar: 1, beat: '0' },
              to: { bar: 1, beat: '3' },
              endVoice: 1,
            },
            {
              kind: 'slur',
              voice: 2,
              from: { bar: 2, beat: '0' },
              to: { bar: 3, beat: '0' },
              endVoice: 1,
            },
          ],
        },
      ],
    }
    const again = writeDraft(draftOfScore(readMusicXml(musicXmlOf(music, NAMES))).draft)
    expect(spansOf(again)).toEqual(spansOf(music))
  })

  it('writes nested slurs, a slur to a rest and hairpins across a barline, and reads them back', () => {
    const xml = musicXmlOf(SPANNED, NAMES)
    expect(xml.match(/<slur type="start"/g)).toHaveLength(3)
    expect(xml.match(/<wedge type="(crescendo|diminuendo)"/g)).toHaveLength(2)
    expect(readMusicXml(xml).spans).toHaveLength(5)
    const again = writeDraft(draftOfScore(readMusicXml(xml)).draft)
    expect(spansOf(again)).toEqual(spansOf(SPANNED))
  })

  it('reads a hairpin in each hand at once when the file numbers neither', () => {
    const wedge = (type: string, staff: number) =>
      `<direction><direction-type><wedge type="${type}"/></direction-type><staff>${staff}</staff></direction>`
    const half = (step: string, staff: number) =>
      `<note><pitch><step>${step}</step><octave>4</octave></pitch><duration>2</duration><voice>${staff}</voice><type>half</type><staff>${staff}</staff></note>`
    const quarter = (step: string, staff: number) =>
      half(step, staff).replace('<duration>2', '<duration>1').replace('half', 'quarter')
    const back = '<backup><duration>4</duration></backup>'
    const read = readMusicXml(
      `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time><staves>2</staves></attributes>${half('C', 1)}${wedge('crescendo', 1)}${half('D', 1)}${back}${half('E', 2)}${wedge('crescendo', 2)}${half('F', 2)}</measure><measure number="2">${half('C', 1)}${wedge('stop', 1)}${half('D', 1)}${back}${quarter('E', 2)}${wedge('stop', 2)}${wedge('diminuendo', 2)}${quarter('F', 2)}${half('G', 2)}${wedge('stop', 2)}</measure></part></score-partwise>`,
    )
    expect(
      read.spans.map(({ staff, span }) => [
        staff,
        span.kind === 'hairpin' && span.form,
        span.from / TICKS_PER_BEAT,
        span.to / TICKS_PER_BEAT,
      ]),
    ).toEqual([
      [0, 'cresc', 2, 6],
      [1, 'cresc', 2, 5],
      [1, 'dim', 5, 8],
    ])
  })

  it('reads a slur in each hand at once when both carry the same number', () => {
    const slur = (type: string) => `<notations><slur type="${type}" number="1"/></notations>`
    const quarter = (step: string, staff: number, marks = '') =>
      `<note><pitch><step>${step}</step><octave>4</octave></pitch><duration>1</duration><voice>${staff}</voice><type>quarter</type><staff>${staff}</staff>${marks}</note>`
    const read = readMusicXml(
      `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time><staves>2</staves></attributes>${quarter('C', 1)}${quarter('D', 1, slur('start'))}${quarter('E', 1, slur('stop'))}${quarter('F', 1)}<backup><duration>4</duration></backup>${quarter('G', 2, slur('start'))}${quarter('A', 2)}${quarter('B', 2)}${quarter('C', 2, slur('stop'))}</measure></part></score-partwise>`,
    )
    expect(
      read.spans.map(({ staff, span }) => [
        staff,
        span.from / TICKS_PER_BEAT,
        span.to / TICKS_PER_BEAT,
      ]),
    ).toEqual([
      [0, 1, 2],
      [1, 0, 3],
    ])
  })

  it('starts a slur begun on a tied note at the first of the tie, and drops one that only doubles the tie', () => {
    const slur = (type: string, number: number) => `<slur type="${type}" number="${number}"/>`
    const quarter = (step: string, ties: string, slurs: string) =>
      `<note><pitch><step>${step}</step><octave>4</octave></pitch><duration>1</duration>${ties}<voice>1</voice><type>quarter</type><notations>${slurs}</notations></note>`
    const read = readMusicXml(
      `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time></attributes>${quarter('C', '', '')}${quarter('D', '<tie type="start"/>', slur('start', 1))}${quarter('D', '<tie type="stop"/>', slur('stop', 1) + slur('start', 2))}${quarter('E', '', slur('stop', 2))}</measure></part></score-partwise>`,
    )
    expect(
      read.spans.map(({ span }) => [span.from / TICKS_PER_BEAT, span.to / TICKS_PER_BEAT]),
    ).toEqual([[1, 3]])
  })

  it.each([
    ['cresc', 'crescendo'],
    ['dim', 'stop'],
  ] as const)('writes the niente of a %s on its %s', (form, type) => {
    const xml = musicXmlOf(
      {
        ...SPANNED,
        staves: [
          {
            notes: 'C5/2 D5/2',
            spans: [
              {
                kind: 'hairpin',
                from: { bar: 1, beat: '0' },
                to: { bar: 1, beat: '2' },
                form,
                niente: true,
              },
            ],
          },
        ],
      },
      NAMES,
    )
    expect(xml.match(/<wedge [^>]*niente="yes"[^>]*>/g)).toEqual([
      expect.stringContaining(`type="${type}"`),
    ])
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
              offset: { slur: { x: 1, y: 2 }, arch: { x: 0, y: 3 } },
            },
            {
              kind: 'hairpin',
              from: { bar: 1, beat: '1' },
              to: { bar: 3, beat: '0' },
              form: 'cresc',
              offset: { hairpin: { x: 1, y: -2 } },
            },
          ],
        },
      ],
    }
    const again = writeDraft(draftOfScore(readMusicXml(musicXmlOf(moved, NAMES))).draft)
    expect(spansOf(again)).toEqual(spansOf(moved))
  })
})

const FORMATS: readonly [string, (xml: string) => string][] = [
  ['MusicXML', (xml) => xml],
  ['MuseScore', (xml) => mscxToMusicXml(musicXmlToMscx(xml))],
]

describe.each(FORMATS)('a slur between hands or voices in a %s file', (_format, through) => {
  const { staves: _staves, leadSheet: _sheet, ...song } = SPANNED
  const played = (rh: string, lh: string, handSpans: PieceMusic['handSpans']): PieceMusic => ({
    ...song,
    hands: { rh: `${rh} | C5/4 | C5/4`, lh: `${lh} | C3/4 | C3/4` },
    handSpans,
  })
  const from = { bar: 1, beat: '0' }
  const to = { bar: 1, beat: '2' }
  it.each([
    [
      'left to right',
      played('r/2 E5/2', 'C3/2 r/2', { lh: [{ kind: 'slur', from, to, endsOn: 'above' }] }),
    ],
    [
      'right to left',
      played('E5/2 r/2', 'r/2 C3/2', { rh: [{ kind: 'slur', from, to, endsOn: 'below' }] }),
    ],
    [
      'one voice to another',
      played('C5/2 v2:E4/2@3', 'C3/4', { rh: [{ kind: 'slur', from, to, endVoice: 2 }] }),
    ],
  ])('keeps %s', (_which, music) => {
    const read = draftOfScore(readMusicXml(through(musicXmlOf(music, NAMES)))).draft
    expect(spansOf(writeDraft(read))).toEqual(spansOf(music))
    expect(read.spans.map((span) => span.layer)).toEqual(
      readDraft(music).spans.map((span) => span.layer),
    )
  })
})

const tied = (rh: string, lh: string, handSpans: PieceMusic['handSpans']): PieceMusic => {
  const { staves: _staves, leadSheet: _sheet, ...song } = SPANNED
  return {
    ...song,
    hands: { rh: `${rh} | D5/4 | D5/4`, lh: `${lh} | D3/4 | D3/4` },
    handSpans,
  }
}

describe.each(FORMATS)('a tie in a %s file', (_format, through) => {
  const from = { bar: 1, beat: '0' }
  const to = { bar: 1, beat: '3' }
  it.each<[string, PieceMusic]>([
    [
      'to a later note',
      tied('C5/1 E5/1 G5/1 C5+E5/1', 'D3/4', {
        rh: [{ kind: 'tie', from, to }],
      }),
    ],
    [
      'from one hand to the other',
      tied('r/3 C4/1', 'C4/3 r/1', { lh: [{ kind: 'tie', from, to, endsOn: 'above' }] }),
    ],
    [
      'from one voice to another',
      tied('C5/2 r/2 v2:C5/1@4', 'D3/4', { rh: [{ kind: 'tie', from, to, endVoice: 2 }] }),
    ],
  ])('keeps one %s', (_which, music) => {
    const read = draftOfScore(readMusicXml(through(musicXmlOf(music, NAMES)))).draft
    const again = writeDraft(read)
    expect(spansOf(again)).toEqual(spansOf(music))
    expect(again.hands).toEqual(writeDraft(readDraft(music)).hands)
  })
})

describe.each(FORMATS)(
  'ties between notes struck one after another in a %s file',
  (_format, through) => {
    const at = (beat: string, bar = 1) => ({ bar, beat })
    const tie = (from: string, to: string) => ({ kind: 'tie' as const, from: at(from), to: at(to) })
    it.each<[string, PieceMusic]>([
      [
        'in one voice',
        tied('C5/1 C5/1 C5/1 C5/1', 'D3/4', { rh: [tie('0', '1'), tie('1', '2'), tie('2', '3')] }),
      ],
      [
        'over the barline',
        tied('r/3 D5/1', 'D3/4', { rh: [{ kind: 'tie', from: at('3'), to: at('0', 2) }] }),
      ],
      ['from a grace note', tied('C5/4[gr:C5]', 'D3/4', { rh: [{ ...tie('0', '0'), grace: 0 }] })],
      [
        'to another voice',
        tied('C5/2 r/2 v2:C5/2@3', 'D3/4', { rh: [{ ...tie('0', '2'), endVoice: 2 }] }),
      ],
      [
        'to the other hand',
        tied('r/2 C4/2', 'C4/2 r/2', { lh: [{ ...tie('0', '2'), endsOn: 'above' }] }),
      ],
    ])('stay ties, and the notes keep their lengths, %s', (_where, music) => {
      const again = writeDraft(draftOfScore(readMusicXml(through(musicXmlOf(music, NAMES)))).draft)
      expect(spansOf(again)).toEqual(spansOf(music))
      expect(again.hands).toEqual(writeDraft(readDraft(music)).hands)
    })
  },
)
