import { describe, expect, it } from 'vitest'
import { defaultBand } from '@/entities/piece'
import { catalogPatterns, styleBook } from '@/entities/pattern'
import { SECTION, textToSheet, type ChordSheet } from '@piano/music/arrangement'
import { readMidiFile } from '@/shared/lib/read-midi-file'
import type { Sound } from '@/shared/lib/schedule'
import { bandMidi, bandSounds, createChordEngine, writtenPiano, type PlayPlan } from './engine'

function sheetNamed(text: string): ChordSheet {
  const read = textToSheet(text)
  if (!read) throw new Error(`not a chord sheet: ${text}`)
  return read
}

const sheet = sheetNamed('C 4/4; verse: C | Am | F | G; chorus x2: F | G | C | C')
const { styles } = styleBook(catalogPatterns.items())
const [style] = styles
if (!style) throw new Error('no style')

const SHEETS = [
  'C 4/4; verse: C | Am | F | G; chorus x2: F | G | C | C',
  'G 3/4; intro i1: G | D; verse x3 v2 mAB- fill: G D Em C; chorus v3 break e2: C:2 D:1 | G:6',
  'Bb 6/8; verse: Bb | Gm:3 F:3; bridge x2 v4 i2 mDC: Eb | F7',
  'F#m 12/8; verse: F#m | E/G# | D:6 E:6; outro e3: Bm7 | C#7sus4',
  'D 2/4; preChorus: D:1 A:1 | Bm:3; ending x4 m--C: G | A:4',
  'Eb 4/4; interlude: Ebmaj7 Cm7 Fm7 Bb7; solo x2 v2: Abmaj7:8',
]

describe('a chord sheet played by the band', () => {
  it.each(SHEETS)('fills every bar of %s and no more, in every style', (text) => {
    const song = sheetNamed(text)
    for (const each of styles) {
      const piano = writtenPiano(song, each, false)
      if (!piano) throw new Error(`${each.id} has no piano`)
      const starts = piano.bars.map((bar) => bar.startTick)
      const held = starts.map((start, at) => {
        const next = starts[at + 1] ?? Infinity
        const notes = piano.notes.filter(({ startTick }) => startTick >= start && startTick < next)
        return {
          from: Math.min(...notes.map((note) => note.startTick)),
          within: notes.every((note) => note.startTick + note.durationTicks <= next),
        }
      })
      expect(held, each.id).toEqual(starts.map((from) => ({ from, within: true })))
    }
  })

  it('writes piano, bass and drums into a MIDI file at the song’s tempo and time signature', () => {
    const midi = readMidiFile(
      bandMidi({ sheet, style, tempo: 100, settings: defaultBand() }, 'Checked', {
        piano: 'Piano',
        bass: 'Bass',
        drums: 'Drums',
      }),
    )
    expect(midi.title).toBe('Checked')
    expect(midi.tempos).toEqual([{ tick: 0, quarters: 100 }])
    expect(midi.times).toEqual([{ tick: 0, count: 4, unit: 4 }])
    expect(midi.parts.map((part) => part.name)).toEqual(['Piano', 'Bass'])
    expect(midi.drums).toBeGreaterThan(0)
  })
})

describe('the band’s sounds', () => {
  const played = (sound: 'piano' | 'organ', kit: 'sticks' | 'brushes' = 'sticks') =>
    bandSounds({
      sheet,
      style: { ...style, kit },
      tempo: 100,
      settings: { ...defaultBand(), sound, piano: { on: true, level: 40 } },
    })

  it('plays the keyboard part on the sound the learner chose, at the keyboard’s level', () => {
    const { sounds, gain } = played('organ')
    const keys = sounds.filter((sound) => sound.kind === 'note' && sound.instrument === 'organ')
    expect(keys.length).toBeGreaterThan(0)
    expect(keys.every((sound) => gain(sound) === 0.4 * 0.8)).toBe(true)
    expect(sounds.some((sound) => sound.kind === 'note' && sound.instrument === 'piano')).toBe(
      false,
    )
  })

  it('plays the drums on the style’s kit', () => {
    const drums = played('piano', 'brushes').sounds.filter((sound) => sound.kind === 'drum')
    expect(drums.length).toBeGreaterThan(0)
    expect(drums.every((sound) => sound.kit === 'brushes')).toBe(true)
  })

  it('names the keyboard sound and the kit in a MIDI file as General MIDI programs', () => {
    const midi = Array.from(
      bandMidi(
        {
          sheet,
          style: { ...style, kit: 'brushes' },
          tempo: 100,
          settings: { ...defaultBand(), sound: 'organ' },
        },
        'Checked',
        { piano: 'Organ', bass: 'Bass', drums: 'Drums' },
      ),
    )
    const programs = midi.flatMap((byte, at) =>
      byte >= 0xc0 && byte <= 0xcf ? [[byte & 0x0f, midi[at + 1]]] : [],
    )
    expect(programs).toEqual(
      expect.arrayContaining([
        [0, 17],
        [9, 40],
      ]),
    )
  })
})

describe('the band before its first beat', () => {
  it('has its drums and bass ready, and asks for no piano recording', async () => {
    const needed: Sound[] = []
    const engine = createChordEngine({
      audio: {
        play: () => ({ from: 0, until: 0 }),
        stop: () => undefined,
        now: () => 0,
        isPlaying: () => false,
        unlock: () => Promise.resolve(),
        soundsReady: () => Promise.resolve(),
        need: (sounds) => {
          needed.push(...sounds)
          return Promise.resolve()
        },
      },
      ticker: () => () => undefined,
      plan: () => ({ sheet, style, tempo: 100, settings: defaultBand() }),
      onChange: () => undefined,
      onWindow: () => undefined,
    })
    await engine.ready()
    expect(needed.some((sound) => sound.kind === 'drum')).toBe(true)
    expect(needed.some((sound) => sound.kind === 'note')).toBe(true)
    expect(needed.some((sound) => sound.kind === 'note' && sound.instrument === 'piano')).toBe(
      false,
    )
  })
})

describe('the band playing in time', () => {
  const performed = ({ plays = 1, silent = false }: { plays?: number; silent?: boolean }) => {
    let now = 0
    let tick = () => {}
    const bars: number[] = []
    let plan: PlayPlan = {
      sheet: sheetNamed('C 4/4; verse: C | F; chorus: G | C'),
      style,
      tempo: 120,
      settings: { ...defaultBand(), countIn: 0, plays },
      silent: () => silent,
    }
    const engine = createChordEngine({
      audio: {
        play: (_sounds, at = 0) => ({ from: at, until: at }),
        stop: () => undefined,
        now: () => now,
        isPlaying: () => true,
        unlock: () => Promise.resolve(),
        soundsReady: () => Promise.resolve(),
        need: () => Promise.resolve(),
      },
      ticker: (run) => {
        tick = run
        return () => undefined
      },
      plan: () => plan,
      onChange: () => undefined,
      onWindow: ({ bar, opensBar }) => {
        if (opensBar) bars.push(bar)
      },
    })
    return {
      engine,
      bars,
      change(next: Partial<PlayPlan>) {
        plan = { ...plan, ...next }
      },
      loop(section: number | null) {
        plan = { ...plan, loop: section }
      },
      run(seconds: number) {
        for (const until = now + seconds; now < until && engine.state().playing;) {
          now += 0.05
          tick()
        }
        return now
      },
    }
  }

  it.each([
    ['lets its last chord ring', false, 11],
    ['stops a connected arranger at the last barline', true, 8],
  ])('%s', (_, silent, seconds) => {
    const { engine, run } = performed({ silent })
    engine.play()
    const ended = run(30)
    expect(engine.state().playing).toBe(false)
    expect(Math.abs(ended - seconds)).toBeLessThan(0.3)
  })

  it('counts only whole songs as plays, never the passes of a loop', () => {
    const { engine, bars, loop, run } = performed({ plays: 2 })
    loop(1)
    engine.play()
    run(11)
    loop(null)
    run(30)
    expect(bars.join('')).toBe('23232323' + '0123')
  })

  it.each<[string, string, Partial<PlayPlan>, string]>([
    [
      'a section is added above',
      'C 4/4; intro: Am | Dm; verse: C | F; chorus: G | C',
      {},
      '014' + '5',
    ],
    ['a repeat is added above', 'C 4/4; verse x2: C | F; chorus: G | C', {}, '012' + '3' + '45'],
    ['the section it is in gets shorter', 'C 4/4; verse: C; chorus: G | C', {}, '0' + '12'],
  ])('plays on from the same bar when %s', (_, text, rest, heard) => {
    const { engine, bars, change, run } = performed({})
    engine.play()
    run(heard.startsWith('014') ? 3 : 1)
    change({ sheet: sheetNamed(text), ...rest })
    run(30)
    expect(bars.join('')).toBe(heard)
  })

  it('goes on with the song when an arranger’s own introduction is put before it', () => {
    const { engine, bars, change, run } = performed({})
    engine.play()
    run(1)
    change({ arranger: { start: [SECTION.intro[1]], presses: [] } })
    run(30)
    expect(bars.join('')).toBe('0123')
  })
})

describe('a swung style', () => {
  it('ends each note where the next swung note begins', () => {
    const swing = styles.find((each) => each.swing)
    if (!swing) throw new Error('no swung style')
    const { sounds } = bandSounds({ sheet, style: swing, tempo: 60, settings: defaultBand() })
    const keys = sounds.filter((sound) => sound.kind === 'note' && sound.instrument === 'piano')
    const starts = new Set(keys.map((sound) => sound.at.toFixed(3)))
    const ends = keys.map((sound) =>
      sound.kind === 'note' ? (sound.at + sound.duration / 0.95).toFixed(3) : '',
    )
    const offBeats = [...starts].filter((at) => Math.abs((Number(at) % 1) - 2 / 3) < 0.01)
    expect(offBeats.length).toBeGreaterThan(0)
    expect(ends.filter((at) => Math.abs((Number(at) % 1) - 1 / 2) < 0.01)).toEqual([])
  })
})
