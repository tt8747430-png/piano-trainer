import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { importedNotes, importLosses } from '../testing/import-check'

// Random scores, written as MusicXML by hand, then read by the app. What a note should become is worked
// out here, from the score the test wrote, never from the app's own reader.

const RUNS = Number(import.meta.env.RUNS ?? 150)
const DIVISIONS = 12
const TICK = 10_080 / DIVISIONS

interface Length {
  readonly ticks: number
  readonly type: 'whole' | 'half' | 'quarter' | 'eighth' | '16th'
  readonly dot: boolean
  readonly triplet?: true
}

const TRIPLET: Length = { ticks: 4, type: 'eighth', dot: false, triplet: true }
const LENGTHS: readonly Length[] = [
  { ticks: 48, type: 'whole', dot: false },
  { ticks: 36, type: 'half', dot: true },
  { ticks: 24, type: 'half', dot: false },
  { ticks: 18, type: 'quarter', dot: true },
  { ticks: 12, type: 'quarter', dot: false },
  { ticks: 9, type: 'eighth', dot: true },
  { ticks: 6, type: 'eighth', dot: false },
  { ticks: 3, type: '16th', dot: false },
  { ...TRIPLET, ticks: 12 },
]

const TIMES = [
  [2, 4],
  [3, 4],
  [4, 4],
  [5, 4],
  [3, 8],
  [6, 8],
  [9, 8],
] as const
type Time = (typeof TIMES)[number]
const barTicks = ([beats, unit]: Time) => (beats * 4 * DIVISIONS) / unit

const STEPS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 } as const
type Step = keyof typeof STEPS

interface Pitch {
  readonly step: Step
  readonly alter: -1 | 0 | 1
  readonly octave: number
}
const midiOf = (p: Pitch) => (p.octave + 1) * 12 + STEPS[p.step] + p.alter

interface Note {
  readonly length: Length
  readonly pitches: readonly Pitch[]
  readonly tieToNext: boolean
  readonly words: readonly string[]
}

interface Voice {
  readonly staff: 1 | 2
  readonly voice: number
  readonly notes: readonly Note[]
}

interface Bar {
  readonly time: Time
  readonly newTime: boolean
  readonly ticks: number
  readonly fifths?: number
  readonly voices: readonly Voice[]
}

const escapeXml = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

const pitchXml = (p: Pitch) =>
  `<pitch><step>${p.step}</step>${p.alter ? `<alter>${p.alter}</alter>` : ''}<octave>${p.octave}</octave></pitch>`

const noteXml = (n: Note, voice: Voice, tiedFromBefore: boolean) =>
  (n.pitches.length ? n.pitches : [undefined])
    .map((pitch, i) => {
      const ties = pitch
        ? [tiedFromBefore ? 'stop' : '', n.tieToNext ? 'start' : ''].filter(Boolean)
        : []
      return [
        '<note>',
        i > 0 ? '<chord/>' : '',
        pitch ? pitchXml(pitch) : '<rest/>',
        `<duration>${n.length.ticks}</duration>`,
        ...ties.map((type) => `<tie type="${type}"/>`),
        `<voice>${voice.voice}</voice><type>${n.length.type}</type>`,
        n.length.dot ? '<dot/>' : '',
        n.length.triplet
          ? '<time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes></time-modification>'
          : '',
        `<staff>${voice.staff}</staff>`,
        ties.length
          ? `<notations>${ties.map((type) => `<tied type="${type}"/>`).join('')}</notations>`
          : '',
        ...(i === 0 && pitch && !tiedFromBefore ? n.words : []).map(
          (text, verse) =>
            `<lyric number="${verse + 1}"><syllabic>single</syllabic><text>${escapeXml(text)}</text></lyric>`,
        ),
        '</note>',
      ].join('')
    })
    .join('')

const scoreXml = (bars: readonly Bar[], fifths: number, staves: 1 | 2) => {
  const tiedFromBefore = new Set<Note>()
  const lines = new Map<number, Note[]>()
  for (const bar of bars)
    for (const voice of bar.voices)
      lines.set(voice.voice, [...(lines.get(voice.voice) ?? []), ...voice.notes])
  for (const line of lines.values())
    line.forEach((n, i) => {
      const next = line[i + 1]
      if (n.tieToNext && next) tiedFromBefore.add(next)
    })

  const measures = bars.map((bar, b) => {
    const attributes = [
      b === 0 ? `<divisions>${DIVISIONS}</divisions><key><fifths>${fifths}</fifths></key>` : '',
      b > 0 && bar.fifths !== undefined ? `<key><fifths>${bar.fifths}</fifths></key>` : '',
      b === 0 || bar.newTime
        ? `<time><beats>${bar.time[0]}</beats><beat-type>${bar.time[1]}</beat-type></time>`
        : '',
      b === 0 ? `<staves>${staves}</staves>` : '',
      b === 0
        ? '<clef number="1"><sign>G</sign><line>2</line></clef>' +
          (staves === 2 ? '<clef number="2"><sign>F</sign><line>4</line></clef>' : '')
        : '',
    ].join('')
    const body = bar.voices
      .map((voice, v) => {
        const notes = voice.notes.map((n) => noteXml(n, voice, tiedFromBefore.has(n))).join('')
        const back =
          v < bar.voices.length - 1 ? `<backup><duration>${bar.ticks}</duration></backup>` : ''
        return notes + back
      })
      .join('')
    const pickup = b === 0 && bar.ticks < barTicks(bar.time)
    return `<measure number="${pickup ? 0 : b + 1}"${pickup ? ' implicit="yes"' : ''}>${attributes ? `<attributes>${attributes}</attributes>` : ''}${body}</measure>`
  })
  return new TextEncoder().encode(
    '<?xml version="1.0" encoding="UTF-8"?>' +
      '<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>' +
      `<part id="P1">${measures.join('')}</part></score-partwise>`,
  )
}

// The app counts in beats: a quarter in simple time, a dotted quarter in compound time (6/8, 9/8, 3/8).
const compound = ([beats, unit]: Time) => unit === 8 && beats % 3 === 0
const appTicks = (time: Time, ticks: number) => ticks * (compound(time) ? (TICK * 2) / 3 : TICK)

interface Placed {
  readonly at: number
  readonly length: number
  readonly note: Note
}

const linesOf = (bars: readonly Bar[]) => {
  const lines = new Map<number, Placed[]>()
  let at = 0
  for (const bar of bars) {
    for (const voice of bar.voices) {
      let t = at
      for (const note of voice.notes) {
        const length = appTicks(bar.time, note.length.ticks)
        lines.set(voice.voice, [...(lines.get(voice.voice) ?? []), { at: t, length, note }])
        t += length
      }
    }
    at += appTicks(bar.time, bar.ticks)
  }
  return [...lines.values()]
}

// What the score sounds like: one sound per note, tied notes joined.
function soundsOf(bars: readonly Bar[]): string[] {
  const sounds: string[] = []
  for (const line of linesOf(bars))
    line.forEach((first, i) => {
      if (line[i - 1]?.note.tieToNext) return
      let length = first.length
      for (let j = i; line[j]?.note.tieToNext && line[j + 1]; j++)
        length += line[j + 1]?.length ?? 0
      for (const p of first.note.pitches) sounds.push(`${first.at} ${length} ${midiOf(p)}`)
    })
  return sounds.sort()
}

const wordsOf = (bars: readonly Bar[]): string[] =>
  linesOf(bars)
    .flat()
    .filter(({ note }) => note.words.length && note.pitches.length)
    // A space inside one syllable is kept as a no-break space, so the syllable stays one.
    .map(({ at, note }) => `${at} ${note.words.join('/').replaceAll(' ', '\u00a0')}`)
    .sort()

// Generators.

const pitchArb: fc.Arbitrary<Pitch> = fc.record({
  step: fc.constantFrom<Step>('C', 'D', 'E', 'F', 'G', 'A', 'B'),
  alter: fc.constantFrom<-1 | 0 | 1>(-1, 0, 0, 0, 1),
  octave: fc.integer({ min: 2, max: 6 }),
})

const syllableArb = fc.constantFrom(
  'la',
  'Glo',
  'ri',
  'a',
  'Сла',
  'ва',
  "'tis",
  'rock & roll',
  'a<b',
  'é',
  'Hal-',
  'ДА',
)

const SIXTEENTH: Length = { ticks: 3, type: '16th', dot: false }

const fill = (ticks: number, picks: readonly number[]): Length[] => {
  const out: Length[] = []
  let left = ticks
  let i = 0
  while (left > 0) {
    const want = LENGTHS[(picks[i++ % Math.max(picks.length, 1)] ?? 0) % LENGTHS.length]
    if (want?.triplet && want.ticks <= left) {
      out.push(TRIPLET, TRIPLET, TRIPLET)
      left -= want.ticks
      continue
    }
    const length =
      want && want.ticks <= left
        ? want
        : (LENGTHS.find((l) => !l.triplet && l.ticks <= left) ?? SIXTEENTH)
    out.push(length)
    left -= length.ticks
  }
  return out
}

const distinct = (pitches: readonly Pitch[]) => {
  const seen = new Set<number>()
  return pitches.filter((p) => !seen.has(midiOf(p)) && seen.add(midiOf(p)))
}

const voiceArb = (staff: 1 | 2, voice: number, ticks: number): fc.Arbitrary<Voice> =>
  fc
    .array(fc.nat({ max: LENGTHS.length - 1 }), { minLength: 1, maxLength: 8 })
    .chain((picks) => {
      const lengths = fill(ticks, picks)
      return fc.tuple(
        ...lengths.map((length) =>
          fc
            .record({
              rest: fc.nat({ max: 5 }).map((n) => n === 0),
              pitches: fc.array(pitchArb, { minLength: 1, maxLength: 3 }).map(distinct),
              words: fc.array(syllableArb, { maxLength: 3 }),
              tie: fc.boolean(),
            })
            .map(({ rest, pitches, words, tie }) => ({
              length,
              pitches: rest ? [] : pitches,
              words: rest ? [] : words,
              tieToNext: !rest && tie && pitches.length === 1,
            })),
        ),
      )
    })
    .map((notes) => ({ staff, voice, notes }))

// A tie joins the same pitch to the very next note of its voice, so the note after a tie copies the
// pitch, and a voice that sits out the next bar ties nothing over the bar line.
const keepTiesTrue = (bars: readonly Bar[]): Bar[] => {
  const last = new Map<number, Note>()
  return bars.map((bar, b) => ({
    ...bar,
    voices: bar.voices.map((voice) => {
      const goesOn = bars[b + 1]?.voices.some((next) => next.voice === voice.voice) ?? false
      const notes: Note[] = []
      voice.notes.forEach((note, i) => {
        const before = i > 0 ? notes[i - 1] : last.get(voice.voice)
        let n = before?.tieToNext ? { ...note, pitches: before.pitches, words: [] } : note
        const lastInBar = i === voice.notes.length - 1
        if (n.pitches.length !== 1 || (lastInBar && !goesOn)) n = { ...n, tieToNext: false }
        notes.push(n)
      })
      const end = notes.at(-1)
      if (end) last.set(voice.voice, end)
      return { ...voice, notes }
    }),
  }))
}

const scoreArb = fc
  .record({
    staves: fc.constantFrom<1 | 2>(1, 2),
    fifths: fc.integer({ min: -7, max: 7 }),
    times: fc.array(fc.constantFrom(...TIMES), { minLength: 1, maxLength: 4 }),
    keys: fc.array(fc.option(fc.integer({ min: -7, max: 7 }), { freq: 3 }), {
      minLength: 4,
      maxLength: 4,
    }),
    pickup: fc.boolean(),
    second: fc.array(fc.boolean(), { minLength: 4, maxLength: 4 }),
  })
  .chain(({ staves, fifths, times, keys, pickup, second }) =>
    fc
      .tuple(
        ...times.map((time, b) => {
          // A pickup bar holds one beat: a quarter, or a dotted quarter in compound time.
          const beat = compound(time) ? 18 : (4 * DIVISIONS) / time[1]
          const ticks = b === 0 && pickup && times.length > 1 ? beat : barTicks(time)
          const voices = [
            voiceArb(1, 1, ticks),
            ...(second[0] ? [voiceArb(1, 2, ticks)] : []),
            ...(staves === 2 ? [voiceArb(2, 5, ticks)] : []),
            ...(staves === 2 && second[1] ? [voiceArb(2, 6, ticks)] : []),
          ]
          return fc.tuple(...voices).map((v): Bar => ({
            time,
            newTime: b > 0 && times[b - 1] !== time,
            ticks,
            ...(b > 0 && keys[b] !== null && keys[b] !== undefined ? { fifths: keys[b] } : {}),
            voices: v,
          }))
        }),
      )
      .map((bars) => ({ staves, fifths, bars: keepTiesTrue(bars) })),
  )

const sounds = async (bytes: Uint8Array) =>
  (await importedNotes(bytes, 'random.musicxml'))
    .map((n) => `${n.startTick} ${n.durationTicks} ${n.midi}`)
    .sort()

const words = async (bytes: Uint8Array) =>
  (await importedNotes(bytes, 'random.musicxml'))
    .filter((n) => n.lyrics?.some((s) => s?.text))
    .map((n) => `${n.startTick} ${(n.lyrics ?? []).map((s) => s?.text ?? '').join('/')}`)
    .sort()

describe('any score an import is given', () => {
  it('sounds as written: every pitch, start and length, ties joined', async () => {
    await fc.assert(
      fc.asyncProperty(scoreArb, async ({ staves, fifths, bars }) => {
        expect(await sounds(scoreXml(bars, fifths, staves))).toEqual(soundsOf(bars))
      }),
      { numRuns: RUNS },
    )
  }, 600_000)

  it('keeps every verse on the note it is sung on', async () => {
    await fc.assert(
      fc.asyncProperty(scoreArb, async ({ staves, fifths, bars }) => {
        expect(await words(scoreXml(bars, fifths, staves))).toEqual(wordsOf(bars))
      }),
      { numRuns: RUNS },
    )
  }, 600_000)

  it('exports and reads back the same notes and words, leaving nothing out', async () => {
    await fc.assert(
      fc.asyncProperty(scoreArb, async ({ staves, fifths, bars }) => {
        expect(await importLosses(scoreXml(bars, fifths, staves), 'random.musicxml')).toEqual([])
      }),
      { numRuns: RUNS },
    )
  }, 600_000)
})

// Scores the properties above once found broken, kept so each stays fixed.
const C4: Pitch = { step: 'C', alter: 0, octave: 4 }
const E4: Pitch = { step: 'E', alter: 0, octave: 4 }
const lengthOf = (ticks: number) => LENGTHS.find((l) => !l.triplet && l.ticks === ticks) ?? TRIPLET
const sung = (ticks: number, pitch?: Pitch): Note => ({
  length: lengthOf(ticks),
  pitches: pitch ? [pitch] : [],
  tieToNext: false,
  words: [],
})
const triplets = (pitch: Pitch): Note[] =>
  [1, 2, 3].map(() => ({ ...sung(4, pitch), length: TRIPLET }))
const barOf = (time: Time, notes: readonly Note[], more: Partial<Bar> = {}): Bar => ({
  time,
  newTime: true,
  ticks: barTicks(time),
  voices: [{ staff: 1, voice: 1, notes }],
  ...more,
})

describe('a meter that lasts one bar', () => {
  const kept = async (bars: readonly Bar[]) => {
    const bytes = scoreXml(bars, 0, 1)
    expect(await importLosses(bytes, 'one-bar.musicxml')).toEqual([])
    expect(await sounds(bytes)).toEqual(soundsOf(bars))
  }

  it('keeps a 5/4 bar between 3/8 and 2/4, longer than four bars of 3/8', async () => {
    await kept([
      barOf([3, 8], [sung(18, C4)], { newTime: false }),
      barOf([5, 4], [sung(48, E4), sung(12, C4)]),
      barOf([2, 4], [sung(24, C4)]),
    ])
  })

  it('keeps a one-bar meter whose bar also changes the key', async () => {
    await kept([
      barOf([5, 4], [sung(48, C4), sung(12)], { newTime: false }),
      barOf([2, 4], [sung(24, E4)]),
      barOf([3, 8], [sung(18, C4)], { fifths: -1 }),
      barOf([5, 4], [sung(48, E4), sung(12, C4)]),
    ])
  })

  it('keeps triplets off the beat in a 5/4 bar after 9/8, each a third of a quarter', async () => {
    await kept([
      barOf([9, 8], [sung(18)], { newTime: false, ticks: 18 }),
      barOf([5, 4], [sung(9), ...triplets(C4), sung(36, E4), sung(3)]),
      barOf([3, 8], [sung(18, C4)]),
    ])
  })
})
