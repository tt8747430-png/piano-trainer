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
