import { describe, expect, it } from 'vitest'
import { defaultBand } from '@/entities/piece'
import { catalogPatterns, styleBook } from '@/entities/pattern'
import { textToSheet } from '@/shared/lib/arrangement'
import type { Sound } from '@/shared/lib/schedule'
import { bandMidi, bandSounds, createChordEngine, writtenPiano } from './engine'

const sheet = textToSheet('C 4/4; verse: C | Am | F | G; chorus x2: F | G | C | C')
if (!sheet) throw new Error('no sheet')
const style = styleBook(catalogPatterns.items()).styles[0]
if (!style) throw new Error('no style')

describe('a chord sheet played by the band', () => {
  it('writes the piano as it did before the engines were joined', () => {
    expect(
      writtenPiano(sheet, style, false)?.notes.map((note) => [
        note.midi,
        note.startTick,
        note.durationTicks,
      ]),
    ).toMatchSnapshot()
  })

  it('plays piano, bass and drums as it did before', () => {
    const midi = bandMidi({ sheet, style, tempo: 100, settings: defaultBand() }, 'Checked', {
      piano: 'Piano',
      bass: 'Bass',
      drums: 'Drums',
    })
    expect(Array.from(midi)).toMatchSnapshot()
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
    })
    await engine.ready()
    expect(needed.some((sound) => sound.kind === 'drum')).toBe(true)
    expect(needed.some((sound) => sound.kind === 'note')).toBe(true)
    expect(needed.some((sound) => sound.kind === 'note' && sound.instrument === 'piano')).toBe(
      false,
    )
  })
})
