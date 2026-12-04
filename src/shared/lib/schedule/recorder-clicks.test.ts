import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@/shared/lib/music'
import { recorderClicks } from './recorder-clicks'

const B = TICKS_PER_BEAT

const heard = (sounds: readonly { at: number; accent: boolean }[]) =>
  sounds.map(({ at, accent }) => `${at}${accent ? '!' : ''}`)

describe('recorderClicks', () => {
  it('counts in a bar, then clicks on the piece’s bars, the meter’s past its end', () => {
    const clicks = recorderClicks({
      bars: [
        { startTick: 0, beats: 4 },
        { startTick: 4 * B, beats: 2 },
      ],
      meter: '4/4',
      from: 0,
      tempo: 120,
      click: true,
      longest: 6,
    })
    expect(clicks.downbeat).toBe(2)
    expect(heard(clicks.sounds)).toEqual([
      ...['0!', '0.5', '1', '1.5'],
      ...['2!', '2.5', '3', '3.5'],
      ...['4!', '4.5'],
      ...['5!', '5.5', '6', '6.5'],
      ...['7!', '7.5'],
    ])
    expect(clicks.barStarts).toEqual([0, 2, 3, 5])
  })

  it('counts in two bars, or none, as Start countdown says (A40)', () => {
    const plan = {
      bars: [{ startTick: 0, beats: 2 }],
      meter: '2/4' as const,
      from: 0,
      tempo: 120,
      click: false,
      longest: 1,
    }
    const two = recorderClicks({ ...plan, countIn: 2 })
    expect(two.downbeat).toBe(2)
    expect(heard(two.sounds)).toEqual(['0!', '0.5', '1!', '1.5'])
    const none = recorderClicks({ ...plan, countIn: 0 })
    expect(none.downbeat).toBe(0)
    expect(none.sounds).toEqual([])
  })

  it('clicks a bar in its own meter, and the bars past the end in the last one’s (ADR 0097)', () => {
    const clicks = recorderClicks({
      bars: [
        { startTick: 0, beats: 4 },
        { startTick: 4 * B, beats: 3, meter: '3/4' },
      ],
      meter: '4/4',
      from: 1,
      tempo: 60,
      click: true,
      longest: 7,
    })
    expect(heard(clicks.sounds)).toEqual([
      ...['0!', '1', '2'],
      ...['3!', '4', '5'],
      ...['6!', '7', '8'],
      '9!',
    ])
    expect(clicks.barStarts).toEqual([0, 3, 6])
  })

  it('counts in alone when the click is off, and still knows where the bars start', () => {
    const clicks = recorderClicks({
      bars: [{ startTick: 0, beats: 3 }],
      meter: '3/4',
      from: 0,
      tempo: 60,
      click: false,
      longest: 7,
    })
    expect(heard(clicks.sounds)).toEqual(['0!', '1', '2'])
    expect(clicks.downbeat).toBe(3)
    expect(clicks.barStarts).toEqual([0, 3, 6])
  })

  it('counts a compound meter in its dotted quarters', () => {
    const clicks = recorderClicks({
      bars: [{ startTick: 0, beats: 2 }],
      meter: '6/8',
      from: 0,
      tempo: 60,
      click: true,
      longest: 3,
    })
    expect(heard(clicks.sounds)).toEqual(['0!', '1', '2!', '3', '4!'])
    expect(clicks.barStarts).toEqual([0, 2])
  })

  it('counts a pickup in on the meter’s beats, as the Player does: the pickup comes on its beat', () => {
    const clicks = recorderClicks({
      bars: [
        { startTick: 0, beats: 1 },
        { startTick: B, beats: 4 },
      ],
      meter: '4/4',
      from: 0,
      tempo: 60,
      click: true,
      longest: 6,
    })
    expect(clicks.downbeat).toBe(4)
    expect(heard(clicks.sounds)).toEqual([
      ...['0', '1!', '2', '3'],
      '4',
      ...['5!', '6', '7', '8'],
      '9!',
    ])
    expect(clicks.barStarts).toEqual([0, 1, 5])
  })

  it('starts from a later bar of the piece', () => {
    const clicks = recorderClicks({
      bars: [
        { startTick: 0, beats: 4 },
        { startTick: 4 * B, beats: 4 },
        { startTick: 8 * B, beats: 4 },
      ],
      meter: '4/4',
      from: 1,
      tempo: 120,
      click: true,
      longest: 3,
    })
    expect(clicks.downbeat).toBe(2)
    expect(heard(clicks.sounds)).toEqual([
      ...['0!', '0.5', '1', '1.5'],
      ...['2!', '2.5', '3', '3.5'],
      ...['4!', '4.5'],
    ])
    expect(clicks.barStarts).toEqual([0, 2])
  })
})
