import { describe, expect, it } from 'vitest'
import { midi, TICKS_PER_BEAT, type OtherVoice, type SpelledNote } from '@/shared/lib/music'
import { NOTATION_STYLE } from './beams'
import { scoreToMei } from './mei'
import { notate } from './notate'
import type { TimedMusic, TimedNote } from './types'

const BEAT = TICKS_PER_BEAT

const note = (
  key: number,
  spelled: SpelledNote,
  beat: number,
  beats: number,
  voice?: OtherVoice,
): TimedNote => ({
  midi: midi(key),
  spelled,
  hand: 'rh',
  startTick: beat * BEAT,
  durationTicks: beats * BEAT,
  ...(voice ? { voice } : {}),
})

const music = (notes: readonly TimedNote[]): TimedMusic => ({
  key: { tonic: { letter: 'C', accidental: 0 }, minor: false },
  meter: '4/4',
  bars: [{ startTick: 0, beats: 4 }],
  notes,
  chords: [],
})

const FOUR = music([
  note(81, { letter: 'A', accidental: 0 }, 0, 4),
  note(76, { letter: 'E', accidental: 0 }, 2, 2, 2),
  note(72, { letter: 'C', accidental: 0 }, 1, 1, 3),
  note(67, { letter: 'G', accidental: 0 }, 0, 4, 4),
])

const layers = (mei: string) =>
  [
    ...(/<staff n="1">(.*?)<\/staff>/.exec(mei)?.[1] ?? '').matchAll(
      /<layer n="(\d)"[^>]*>(.*?)<\/layer>/g,
    ),
  ].map(([, n, body]) => ({
    n: Number(n),
    body: body ?? '',
  }))

describe('four voices on a staff', () => {
  it('writes voices 1 and 3 stems up, 2 and 4 stems down, each in its own layer', () => {
    const score = notate(FOUR)
    const voices = score.measures[0]?.staves.treble ?? []
    expect(voices.map((voice) => [voice.voice ?? 1, voice.stem])).toEqual([
      [1, 'up'],
      [2, 'down'],
      [3, 'up'],
      [4, 'down'],
    ])
    const mei = scoreToMei(score)
    expect(layers(mei).map(({ n }) => n)).toEqual([1, 2, 3, 4])
    for (const { n, body } of layers(mei))
      for (const [dir] of body.matchAll(/stem\.dir="(up|down)"/g))
        expect(dir).toBe(n % 2 === 1 ? 'stem.dir="up"' : 'stem.dir="down"')
  })

  it('stems a voice in its usual direction in a bar where it is the only voice', () => {
    const alone = notate(music([note(60, { letter: 'C', accidental: 0 }, 0, 4, 2)]))
    expect(alone.measures[0]?.staves.treble?.map((voice) => voice.stem)).toEqual(['auto'])
    expect(scoreToMei(alone)).not.toContain('stem.dir=')
  })

  it('draws one rest where two voices rest alike, as Dorico consolidates them', () => {
    const mei = scoreToMei(
      notate(
        music([
          note(72, { letter: 'C', accidental: 0 }, 0, 2),
          note(64, { letter: 'E', accidental: 0 }, 0, 2, 2),
        ]),
      ),
    )
    const [first, second] = layers(mei)
    expect(first?.body).toContain('<rest xml:id="r-treble-20160-1" dur="2"/>')
    expect(second?.body).toContain('<space xml:id="r-treble-20160-2" dur="2"/>')
  })

  it('pads a written voice with rests, as Dorico does, and names each note by its voice', () => {
    const mei = scoreToMei(notate(FOUR))
    const [, second, third] = layers(mei)
    expect(second?.body).toMatch(/^<rest xml:id="r-treble-0-2" dur="2"\/>/)
    expect(third?.body).toMatch(/^<rest xml:id="r-treble-0-3" dur="4"\/>/)
    expect(third?.body).toContain('xml:id="n-treble-10080-3-0"')
    expect(mei).not.toContain('type="hidden"')
  })

  it('keeps the notes of one voice where they were when another voice is added', () => {
    const alone = scoreToMei(notate(music([note(72, { letter: 'C', accidental: 0 }, 1, 1, 3)])))
    expect(alone).toContain('xml:id="n-treble-10080-3-0"')
  })

  it('hides the rests of a voice it splits from overlapping notes', () => {
    const mei = scoreToMei(
      notate(
        music([
          note(76, { letter: 'E', accidental: 0 }, 0, 4),
          note(72, { letter: 'C', accidental: 0 }, 2, 1),
        ]),
      ),
    )
    expect(mei).toContain('type="hidden"')
  })

  it('shows only the voices a layout names for a staff', () => {
    const score = notate(FOUR, { voices: { treble: [2] } })
    const voices = score.measures[0]?.staves.treble ?? []
    expect(voices.map((voice) => voice.voice ?? 1)).toEqual([2])
    expect(voices[0]?.stem).toBe('auto')
  })

  it('stems a voice the way the song sets for it, where voices share the staff', () => {
    const voices = notate(FOUR, { stems: { 2: 'up', 3: 'down' } }).measures[0]?.staves.treble ?? []
    expect(voices.map((voice) => [voice.voice ?? 1, voice.stem])).toEqual([
      [1, 'up'],
      [2, 'up'],
      [3, 'down'],
      [4, 'down'],
    ])
  })

  it('puts a voice-specific dynamic of an up-stem voice above the staff, any other below', () => {
    const marked = music([
      {
        ...note(81, { letter: 'A', accidental: 0 }, 0, 4),
        marks: { dynamic: 'f', dynamicVoice: true },
      },
      { ...note(64, { letter: 'E', accidental: 0 }, 0, 4, 2), marks: { dynamic: 'p' } },
    ])
    const mei = scoreToMei(notate(marked))
    expect(mei).toMatch(/<dynam[^>]*place="above">f</)
    const shared = scoreToMei(
      notate(
        music([
          { ...note(81, { letter: 'A', accidental: 0 }, 0, 4), marks: { dynamic: 'f' } },
          note(64, { letter: 'E', accidental: 0 }, 0, 4, 2),
        ]),
      ),
    )
    expect(shared).toMatch(/<dynam[^>]*place="below">f</)
    expect(mei).toMatch(/<dynam[^>]*place="below">p</)
    const alone = scoreToMei(
      notate(
        music([{ ...note(81, { letter: 'A', accidental: 0 }, 0, 4), marks: { dynamic: 'f' } }]),
      ),
    )
    expect(alone).toMatch(/<dynam[^>]*place="below">f</)
  })

  it('puts the dynamics of a staff with lyrics above it, as Dorico and Sibelius do', () => {
    const sung = scoreToMei(
      notate(
        music([
          {
            ...note(64, { letter: 'E', accidental: 0 }, 0, 4),
            marks: { dynamic: 'p' },
            lyrics: [{ text: 'Glo', hyphen: true, held: 0 }],
          },
        ]),
      ),
    )
    expect(sung).toMatch(/<dynam[^>]*place="above">p</)
  })

  it('keeps the dynamics of an introduction between the staves, away from the words', () => {
    const loud = (bar: number): TimedNote => ({
      ...note(64, { letter: 'E', accidental: 0 }, bar * 4, 4),
      marks: { dynamic: 'f' },
    })
    const introduced = {
      ...music([
        loud(0),
        loud(1),
        loud(2),
        { ...loud(3), lyrics: [{ text: 'Glo', hyphen: true, held: 0 }] },
      ]),
      bars: [0, 4, 8, 12].map((beat) => ({ startTick: beat * BEAT, beats: 4 })),
    }
    const places = [...scoreToMei(notate(introduced)).matchAll(/<dynam [^>]*place="(\w+)"/g)].map(
      ([, place]) => place,
    )
    expect(places).toEqual(['below', 'below', 'above', 'above'])
  })

  it('writes a dynamic once where two voices share it', () => {
    const shared = scoreToMei(
      notate(
        music([
          { ...note(72, { letter: 'C', accidental: 0 }, 0, 4), marks: { dynamic: 'mf' } },
          { ...note(64, { letter: 'E', accidental: 0 }, 0, 4, 2), marks: { dynamic: 'mf' } },
        ]),
      ),
    )
    expect(shared.match(/<dynam /g)).toHaveLength(1)
  })

  it('draws a staff at the size its layout gives it', () => {
    const mei = scoreToMei(notate(music([note(64, { letter: 'E', accidental: 0 }, 0, 4)])), {
      style: { ...NOTATION_STYLE, staffScales: { treble: 75 } },
    })
    expect(mei).toMatch(/<staffDef n="1"[^>]* scale="75%"/)
  })

  it('gives a staff its own space above, in half spaces', () => {
    const mei = scoreToMei(notate(music([note(64, { letter: 'E', accidental: 0 }, 0, 4)])), {
      style: { ...NOTATION_STYLE, staffSpaces: { bass: 9 } },
    })
    expect(mei).toMatch(/<staffDef n="2"[^>]* spacing="18vu"/)
    expect(mei).not.toMatch(/<staffDef n="1"[^>]* spacing/)
  })

  it('hides the other voices’ rests when the song asks, as Dorico’s option does', () => {
    const shown = notate(FOUR).measures[0]?.staves.treble ?? []
    const hidden = notate(FOUR, { voiceRests: 'hidden' }).measures[0]?.staves.treble ?? []
    const rests = (voices: typeof shown) =>
      voices.slice(1).flatMap((voice) => voice.events.filter((event) => event.kind === 'rest'))
    expect(rests(shown).every((rest) => rest.kind === 'rest' && !rest.hidden)).toBe(true)
    expect(rests(hidden).length).toBeGreaterThan(0)
    expect(rests(hidden).every((rest) => rest.kind === 'rest' && rest.hidden)).toBe(true)
  })

  it('draws a hidden voice rest as a hidden rest, as a deleted rest in Dorico', () => {
    const two = music([
      note(72, { letter: 'C', accidental: 0 }, 0, 4),
      note(64, { letter: 'E', accidental: 0 }, 0, 2, 2),
    ])
    const rests = notate({
      ...two,
      rests: [
        {
          hand: 'rh',
          startTick: 2 * BEAT,
          durationTicks: 2 * BEAT,
          voice: 2,
          marks: { hidden: ['rest'] },
        },
      ],
    }).measures[0]?.staves.treble?.[1]?.events.filter((event) => event.kind === 'rest')
    expect(rests?.map((rest) => rest.kind === 'rest' && rest.hidden)).toEqual([true])
  })

  it('counts a crossed note’s accidental on the staff it is drawn on, as Sibelius’s cross-staff rule', () => {
    const sharp = { letter: 'F', accidental: 1 } as const
    const score = notate(
      music([
        { ...note(66, sharp, 0, 1), cross: 'below' },
        { ...note(66, sharp, 1, 1), hand: 'lh' },
        note(66, sharp, 2, 1),
      ]),
    )
    const accidentals = (staff: 'treble' | 'bass') =>
      (score.measures[0]?.staves[staff]?.[0]?.events ?? []).flatMap((event) =>
        event.kind === 'notes' ? event.notes.map((n) => n.accidental) : [],
      )
    expect(accidentals('treble')).toEqual([1, 1])
    expect(accidentals('bass')).toEqual([null])
  })
})
