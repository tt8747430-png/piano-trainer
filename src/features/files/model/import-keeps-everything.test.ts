import { describe, expect, it } from 'vitest'
import { importedNotes, importLosses } from '../testing/import-check'

type Length = 'whole' | 'half' | 'quarter' | 'eighth' | '16th'

interface Note {
  readonly pitch?: string
  readonly length: Length
  readonly dot?: boolean
  readonly chord?: boolean
  readonly tie?: 'start' | 'stop' | 'both'
  readonly staff?: 1 | 2
  readonly words?: readonly string[]
}

interface Voice {
  readonly staff: 1 | 2
  readonly voice: number
  readonly notes: readonly Note[]
}

interface Bar {
  readonly time?: readonly [number, number]
  readonly dynamic?: string
  readonly voices: readonly Voice[]
}

const DIVISIONS = 12
const QUARTER = 10_080
const TICKS: Record<Length, number> = { whole: 48, half: 24, quarter: 12, eighth: 6, '16th': 3 }
const ticksOf = (n: Note) => (TICKS[n.length] * (n.dot ? 3 : 2)) / 2

const pitchXml = (pitch: string) => {
  const [, step, accidental, octave] = /^([A-G])(#|b)?(-?\d)$/.exec(pitch) ?? []
  const alter =
    accidental === '#' ? '<alter>1</alter>' : accidental === 'b' ? '<alter>-1</alter>' : ''
  return `<pitch><step>${step}</step>${alter}<octave>${octave}</octave></pitch>`
}

const tiesOf = (n: Note): readonly string[] =>
  n.tie === 'both' ? ['stop', 'start'] : n.tie ? [n.tie] : []

const noteXml = (n: Note, voice: Voice) =>
  [
    '<note>',
    n.chord ? '<chord/>' : '',
    n.pitch ? pitchXml(n.pitch) : '<rest/>',
    `<duration>${ticksOf(n)}</duration>`,
    ...tiesOf(n).map((type) => `<tie type="${type}"/>`),
    `<voice>${voice.voice}</voice><type>${n.length}</type>`,
    n.dot ? '<dot/>' : '',
    `<staff>${n.staff ?? voice.staff}</staff>`,
    n.tie
      ? `<notations>${tiesOf(n)
          .map((type) => `<tied type="${type}"/>`)
          .join('')}</notations>`
      : '',
    ...(n.words ?? []).map(
      (text, verse) =>
        `<lyric number="${verse + 1}"><syllabic>single</syllabic><text>${text}</text></lyric>`,
    ),
    '</note>',
  ].join('')

const barXml = (bar: Bar, number: number, staves: number) => {
  const attributes = [
    number === 1 ? `<divisions>${DIVISIONS}</divisions><key><fifths>0</fifths></key>` : '',
    bar.time
      ? `<time><beats>${bar.time[0]}</beats><beat-type>${bar.time[1]}</beat-type></time>`
      : '',
    number === 1 ? `<staves>${staves}</staves>` : '',
    number === 1
      ? '<clef number="1"><sign>G</sign><line>2</line></clef>' +
        (staves === 2 ? '<clef number="2"><sign>F</sign><line>4</line></clef>' : '')
      : '',
  ].join('')
  const dynamic = bar.dynamic
    ? `<direction placement="below"><direction-type><dynamics><other-dynamics>${bar.dynamic}</other-dynamics></dynamics></direction-type><staff>1</staff></direction>`
    : ''
  const voices = bar.voices.map((voice, i) => {
    const length = voice.notes.filter((n) => !n.chord).reduce((sum, n) => sum + ticksOf(n), 0)
    const back = i < bar.voices.length - 1 ? `<backup><duration>${length}</duration></backup>` : ''
    return voice.notes.map((n) => noteXml(n, voice)).join('') + back
  })
  return `<measure number="${number}">${attributes ? `<attributes>${attributes}</attributes>` : ''}${dynamic}${voices.join('')}</measure>`
}

const musicXml = (bars: readonly Bar[]) => {
  const staves = Math.max(...bars.flatMap((bar) => bar.voices.map((voice) => voice.staff)))
  return new TextEncoder().encode(
    '<?xml version="1.0" encoding="UTF-8"?>' +
      '<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>' +
      `<part id="P1">${bars.map((bar, i) => barXml(bar, i + 1, staves)).join('')}</part></score-partwise>`,
  )
}

const q = (pitch: string, words?: readonly string[]): Note => ({ pitch, length: 'quarter', words })
const h = (pitch: string, words?: readonly string[]): Note => ({ pitch, length: 'half', words })

const played = async (bytes: Uint8Array) =>
  (await importedNotes(bytes, 'built.musicxml'))
    .map((n) => [n.midi, n.startTick, n.durationTicks])
    .sort((a, b) => (a[1] ?? 0) - (b[1] ?? 0) || (a[0] ?? 0) - (b[0] ?? 0))

describe('an import keeps everything', () => {
  it('keeps four sung voices on two staves, each with its words', async () => {
    const bars: Bar[] = [
      {
        time: [4, 4],
        voices: [
          { staff: 1, voice: 1, notes: [q('E5', ['Glo']), q('D5', ['ry']), h('C5', ['be'])] },
          { staff: 1, voice: 2, notes: [q('C5', ['Glo']), q('B4', ['ry']), h('A4', ['be'])] },
          { staff: 2, voice: 5, notes: [q('G3', ['Glo']), q('G3', ['ry']), h('E3', ['be'])] },
          { staff: 2, voice: 6, notes: [q('C3', ['Glo']), q('G2', ['ry']), h('A2', ['be'])] },
        ],
      },
    ]
    expect(await importLosses(musicXml(bars), 'satb.musicxml')).toEqual([])
    const notes = await importedNotes(musicXml(bars), 'satb.musicxml')
    expect(notes.filter((n) => n.lyrics?.[0]?.text).length).toBe(12)
    expect((await played(musicXml(bars))).length).toBe(12)
  })

  it('keeps every verse under a tune', async () => {
    const bars: Bar[] = [
      {
        time: [3, 4],
        voices: [
          {
            staff: 1,
            voice: 1,
            notes: [
              q('G4', ['A', 'Through', 'When']),
              q('A4', ['maz', 'ma', 'we']),
              q('B4', ['ing', 'ny', "'ve"]),
            ],
          },
        ],
      },
    ]
    expect(await importLosses(musicXml(bars), 'verses.musicxml')).toEqual([])
    const notes = await importedNotes(musicXml(bars), 'verses.musicxml')
    expect(notes.map((n) => n.lyrics?.map((syllable) => syllable?.text))).toEqual([
      ['A', 'Through', 'When'],
      ['maz', 'ma', 'we'],
      ['ing', 'ny', "'ve"],
    ])
  })

  it('keeps a note tied over the bar line as one sound', async () => {
    const bars: Bar[] = [
      {
        time: [4, 4],
        voices: [
          { staff: 1, voice: 1, notes: [h('C5'), { pitch: 'E5', length: 'half', tie: 'start' }] },
        ],
      },
      {
        voices: [
          { staff: 1, voice: 1, notes: [{ pitch: 'E5', length: 'half', tie: 'stop' }, h('D5')] },
        ],
      },
    ]
    expect(await importLosses(musicXml(bars), 'ties.musicxml')).toEqual([])
    expect(await played(musicXml(bars))).toEqual([
      [72, 0, 2 * QUARTER],
      [76, 2 * QUARTER, 4 * QUARTER],
      [74, 6 * QUARTER, 2 * QUARTER],
    ])
  })

  it('keeps a chord in one voice', async () => {
    const bars: Bar[] = [
      {
        time: [4, 4],
        voices: [
          {
            staff: 1,
            voice: 1,
            notes: [
              { pitch: 'C4', length: 'whole' },
              { pitch: 'E4', length: 'whole', chord: true },
              { pitch: 'G4', length: 'whole', chord: true },
            ],
          },
        ],
      },
    ]
    expect(await importLosses(musicXml(bars), 'chord.musicxml')).toEqual([])
    expect(await played(musicXml(bars))).toEqual([
      [60, 0, 4 * QUARTER],
      [64, 0, 4 * QUARTER],
      [67, 0, 4 * QUARTER],
    ])
  })

  it('keeps a note held longer than 24 beats as one sound, through its export', async () => {
    const held = (tie: Note['tie']): Note => ({ pitch: 'B1', length: 'whole', tie })
    const bars: Bar[] = Array.from({ length: 8 }, (_, i) => ({
      ...(i === 0 ? { time: [4, 4] as const } : {}),
      voices: [
        { staff: 1, voice: 1, notes: [{ pitch: 'B4', length: 'whole' }] },
        { staff: 2, voice: 5, notes: [held(i === 0 ? 'start' : i === 7 ? 'stop' : 'both')] },
      ],
    }))
    expect(await importLosses(musicXml(bars), 'pedal.musicxml')).toEqual([])
    expect((await played(musicXml(bars))).filter(([midi]) => midi === 35)).toEqual([
      [35, 0, 32 * QUARTER],
    ])
  })

  it('keeps a held chord tone over a moving one in the same voice, through its export', async () => {
    const e = (pitch: string, more: Partial<Note> = {}): Note => ({
      pitch,
      length: 'eighth',
      ...more,
    })
    const bars: Bar[] = [
      {
        time: [4, 4],
        voices: [
          {
            staff: 1,
            voice: 1,
            notes: [
              h('C4'),
              q('G3'),
              { ...q('G4'), chord: true },
              e('F3', { tie: 'start' }),
              e('Eb4', { chord: true }),
              e('G4', { chord: true, tie: 'start' }),
              e('F3', { tie: 'stop' }),
              e('D4', { chord: true }),
              e('G4', { chord: true, tie: 'stop' }),
            ],
          },
          {
            staff: 2,
            voice: 2,
            notes: [
              ...['D2', 'D3', 'F3', 'Ab3'].map((pitch): Note => ({ pitch, length: '16th' })),
              ...['C4', 'D4', 'F4', 'Ab4'].map((pitch): Note => ({
                pitch,
                length: '16th',
                staff: 1,
              })),
              q('G2'),
              q('B2'),
            ],
          },
        ],
      },
    ]
    expect(await importLosses(musicXml(bars), 'held.musicxml')).toEqual([])
    expect(
      (await played(musicXml(bars))).filter(
        ([midi, start]) => (start ?? 0) >= 2 * QUARTER && (midi === 53 || midi === 67),
      ),
    ).toEqual([
      [67, 2 * QUARTER, QUARTER],
      [53, 3 * QUARTER, QUARTER],
      [67, 3 * QUARTER, QUARTER],
    ])
  })

  it('keeps a time that changes between simple and compound, each bar on its own beat', async () => {
    const BEAT = QUARTER
    const dottedHalf: Note = { pitch: 'G4', length: 'half', dot: true }
    const bars: Bar[] = [
      { time: [4, 4], voices: [{ staff: 1, voice: 1, notes: [q('C5'), q('D5'), h('E5')] }] },
      {
        time: [6, 8],
        voices: [
          {
            staff: 1,
            voice: 1,
            notes: [
              { pitch: 'F5', length: 'eighth' },
              { pitch: 'E5', length: 'eighth' },
              { pitch: 'D5', length: 'eighth' },
              { pitch: 'C5', length: 'quarter', dot: true },
            ],
          },
        ],
      },
      { voices: [{ staff: 1, voice: 1, notes: [dottedHalf] }] },
      { time: [4, 4], voices: [{ staff: 1, voice: 1, notes: [{ pitch: 'C5', length: 'whole' }] }] },
    ]
    expect(await importLosses(musicXml(bars), 'simple-to-compound.musicxml')).toEqual([])
    expect(await played(musicXml(bars))).toEqual([
      [72, 0, BEAT],
      [74, BEAT, BEAT],
      [76, 2 * BEAT, 2 * BEAT],
      [77, 4 * BEAT, BEAT / 3],
      [76, 4 * BEAT + BEAT / 3, BEAT / 3],
      [74, 4 * BEAT + (2 * BEAT) / 3, BEAT / 3],
      [72, 5 * BEAT, BEAT],
      [67, 6 * BEAT, 2 * BEAT],
      [72, 8 * BEAT, 4 * BEAT],
    ])
  })

  it('keeps a short bar that carries no new time', async () => {
    const bars: Bar[] = [
      { time: [4, 4], voices: [{ staff: 1, voice: 1, notes: [q('C5'), q('D5'), h('E5')] }] },
      { voices: [{ staff: 1, voice: 1, notes: [h('F5')] }] },
      { voices: [{ staff: 1, voice: 1, notes: [{ pitch: 'C5', length: 'whole' }] }] },
    ]
    expect(await importLosses(musicXml(bars), 'irregular.musicxml')).toEqual([])
    expect(await played(musicXml(bars))).toEqual([
      [72, 0, QUARTER],
      [74, QUARTER, QUARTER],
      [76, 2 * QUARTER, 2 * QUARTER],
      [77, 4 * QUARTER, 2 * QUARTER],
      [72, 6 * QUARTER, 4 * QUARTER],
    ])
  })

  it('keeps a note above the piano’s highest key', async () => {
    const bars: Bar[] = [
      { time: [4, 4], voices: [{ staff: 1, voice: 1, notes: [h('C8'), h('D8')] }] },
    ]
    expect(await importLosses(musicXml(bars), 'above-the-keys.musicxml')).toEqual([])
    expect(await played(musicXml(bars))).toEqual([
      [108, 0, 2 * QUARTER],
      [98, 2 * QUARTER, 2 * QUARTER],
    ])
  })

  it('keeps a dynamic the app has no sign for', async () => {
    const bars: Bar[] = [
      {
        time: [4, 4],
        dynamic: 'sffzp',
        voices: [{ staff: 1, voice: 1, notes: [{ pitch: 'C5', length: 'whole' }] }],
      },
    ]
    expect(await importLosses(musicXml(bars), 'unknown-dynamic.musicxml')).toEqual([])
    expect(JSON.stringify(await importedNotes(musicXml(bars), 'dynamic.musicxml'))).toContain(
      'sffzp',
    )
  })
})
