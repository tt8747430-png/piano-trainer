import { describe, expect, it } from 'vitest'
import { beatsPerBar, beatsToTicks, midi, note, type Meter } from '@/shared/lib/music'
import { notate, type TimedMusic } from '@/shared/lib/notation'
import { readMusicXml } from './read'
import { scoreToMusicXml } from './write'

const twoBars = (meter: Meter, timeSymbol = false): TimedMusic => {
  const beats = beatsPerBar(meter)
  return {
    key: { tonic: note('C'), minor: false },
    meter,
    bars: [
      { startTick: 0, beats },
      { startTick: beatsToTicks(beats), beats, barline: 'final' },
    ],
    notes: [
      {
        midi: midi(60),
        spelled: note('C'),
        hand: 'rh',
        startTick: 0,
        durationTicks: beatsToTicks(beats),
      },
    ],
    chords: [],
    ...(timeSymbol ? { timeSymbol: true } : {}),
  }
}

describe('scoreToMusicXml’s time signatures (R31-E)', () => {
  it.each(['3/1', '2/1', '5/16', '7/16', '12/16', '15/8', '13/8', '16/4', '11/2', '7/8'] as const)(
    'writes %s by its figures, read back as the same meter',
    (meter) => {
      const xml = scoreToMusicXml(notate(twoBars(meter)))
      const [count, unit] = meter.split('/')
      expect(xml).toContain(`<beats>${count}</beats><beat-type>${unit}</beat-type>`)
      const read = readMusicXml(xml)
      expect(read.meter).toBe(meter)
      expect(read.timeSymbol).toBeUndefined()
    },
  )

  it('writes common and cut time as their signs, read back as the score asked', () => {
    for (const [meter, sign] of [
      ['4/4', 'common'],
      ['2/2', 'cut'],
    ] as const) {
      const xml = scoreToMusicXml(notate(twoBars(meter, true)))
      expect(xml).toContain(`<time symbol="${sign}">`)
      expect(readMusicXml(xml)).toMatchObject({ meter, timeSymbol: true })
      expect(scoreToMusicXml(notate(twoBars(meter)))).not.toContain('symbol=')
    }
  })
})

describe('scoreToMusicXml’s opening tempo', () => {
  const opening = (music: TimedMusic): TimedMusic => ({
    ...music,
    bars: music.bars.map((bar, index) => (index === 0 ? { ...bar, tempo: 120 } : bar)),
  })

  it('writes a tempo range as its per-minute text, read back as the same range', () => {
    const xml = scoreToMusicXml(notate({ ...opening(twoBars('4/4')), tempoTo: 132 }))
    expect(xml).toContain('<per-minute>120-132</per-minute>')
    expect(readMusicXml(xml)).toMatchObject({ tempo: 120, tempoTo: 132 })
  })

  it('writes a single tempo as one number, read back with no range', () => {
    const xml = scoreToMusicXml(notate(opening(twoBars('4/4'))))
    expect(xml).toContain('<per-minute>120</per-minute>')
    expect(readMusicXml(xml)).not.toHaveProperty('tempoTo')
  })
})

describe('scoreToMusicXml’s chord symbols', () => {
  it('writes a hidden chord symbol unprinted, read back hidden, and a bracketed one plain, as MusicXML has no brackets on a harmony (Dorico B4.5, B5.1)', () => {
    const chords = [
      { startTick: 0, symbol: 'G7', look: 'bracketed' as const },
      { startTick: beatsToTicks(2), symbol: 'C', look: 'hidden' as const },
      { startTick: beatsToTicks(4), symbol: 'F' },
    ]
    const xml = scoreToMusicXml(notate({ ...twoBars('4/4'), chords }))
    expect(xml).toContain('<harmony><root><root-step>G</root-step>')
    expect(xml).toContain('<harmony print-object="no"><root><root-step>C</root-step>')
    expect(xml).toContain('<harmony><root><root-step>F</root-step>')
    expect(readMusicXml(xml).chords.map(({ startTick, look }) => [startTick, look])).toEqual([
      [0, undefined],
      [beatsToTicks(2), 'hidden'],
      [beatsToTicks(4), undefined],
    ])
  })
})

describe('scoreToMusicXml’s tuplet ratios', () => {
  const B = beatsToTicks(1)
  const quintuplet = (first: number): TimedMusic => {
    const eighth = (3 * B) / 10
    const starts = [0, 2 * eighth, 3 * eighth, 4 * eighth]
    return {
      ...twoBars('4/4'),
      notes: starts.map((startTick, i) => ({
        midi: midi(60),
        spelled: note('C'),
        hand: 'rh',
        startTick,
        durationTicks: i === 0 ? first : eighth,
        ...(i === 0 ? { marks: { ratio: { num: 5, numbase: 3, unit: 8 } } } : {}),
      })),
    }
  }

  it('writes five eighths in the time of three with their ratio and base, read back the same (N3.6)', () => {
    const music = quintuplet((6 * B) / 10)
    const xml = scoreToMusicXml(notate(music))
    expect(xml).toContain(
      '<time-modification><actual-notes>5</actual-notes><normal-notes>3</normal-notes><normal-type>eighth</normal-type></time-modification>',
    )
    expect(xml).toMatch(/<tuplet type="start" show-number="both"\/>/)
    const read = readMusicXml(xml)
    expect(read.notes.map(({ startTick, durationTicks }) => [startTick, durationTicks])).toEqual(
      music.notes.map(({ startTick, durationTicks }) => [startTick, durationTicks]),
    )
    expect(read.notes[0]?.marks?.ratio).toEqual({ num: 5, numbase: 3, unit: 8 })
    expect(read.notes.slice(1).some((n) => n.marks?.ratio)).toBe(false)
  })

  it('keeps an ordinary triplet’s number alone and reads it back with no ratio of its own', () => {
    const triplets: TimedMusic = {
      ...twoBars('4/4'),
      notes: [0, 1, 2].map((i) => ({
        midi: midi(60),
        spelled: note('C'),
        hand: 'rh',
        startTick: (i * B) / 3,
        durationTicks: B / 3,
      })),
    }
    const xml = scoreToMusicXml(notate(triplets))
    expect(xml).toContain('show-number="actual"')
    expect(xml).not.toContain('normal-type')
    expect(readMusicXml(xml).notes.some((n) => n.marks?.ratio)).toBe(false)
  })
})

describe('scoreToMusicXml’s voices', () => {
  it('writes voices 3 and 4 of a piano staff as MusicXML voices 3 and 4, read back on their staff', () => {
    const base = twoBars('4/4')
    const voiced = (key: number, letter: 'C' | 'E' | 'G', voice?: 2 | 3 | 4) => ({
      midi: midi(key),
      spelled: note(letter),
      hand: 'rh' as const,
      startTick: 0,
      durationTicks: beatsToTicks(4),
      ...(voice ? { voice } : {}),
    })
    const xml = scoreToMusicXml(
      notate({
        ...base,
        notes: [voiced(72, 'C'), voiced(67, 'G', 2), voiced(64, 'E', 3), voiced(60, 'C', 4)],
      }),
    )
    const first = xml.slice(0, xml.indexOf('</measure>'))
    expect(first.match(/<voice>\d<\/voice>/g)).toEqual([
      '<voice>1</voice>',
      '<voice>2</voice>',
      '<voice>3</voice>',
      '<voice>4</voice>',
      '<voice>5</voice>',
    ])
    const read = readMusicXml(xml).notes.filter((n) => n.startTick === 0)
    expect(read.map((n) => [n.midi, n.voice.split(':').at(-1)])).toEqual([
      [60, '4'],
      [64, '3'],
      [67, '2'],
      [72, '1'],
    ])
  })
})
