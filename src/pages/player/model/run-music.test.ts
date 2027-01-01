import { describe, expect, it } from 'vitest'
import { tappedLine } from '@/shared/lib/exercise/testing'
import { atAnyTempoOrPiece, runPlace, shownHand, unplayedBars } from './run-music'

describe('the place in a run', () => {
  it('counts chords when every key holds a single chord', () => {
    expect(runPlace(0, 13, 13)).toEqual({ unit: 'chord', at: 1, of: 13 })
  })

  it('counts keys when a key holds several chords', () => {
    expect(runPlace(4, 36, 12)).toEqual({ unit: 'key', at: 2, of: 12 })
  })

  it('counts chords in a run of one key', () => {
    expect(runPlace(2, 3, 1)).toEqual({ unit: 'chord', at: 3, of: 3 })
  })
})

describe('the hand a chord run waits for', () => {
  const bothHands = tappedLine('C4@0 C3@0/lh')

  it('is the right hand, whose chord the staff and the keys show', () => {
    expect(shownHand(bothHands, { mode: 'wait', hands: 'both' }).hands).toBe('rh')
  })

  it('is both hands when the run is played or tapped', () => {
    expect(shownHand(bothHands, { mode: 'listen', hands: 'both' }).hands).toBe('both')
    expect(shownHand(bothHands, { mode: 'rhythm', hands: 'both' }).hands).toBe('both')
  })

  it('stays both hands when the right hand has nothing to play', () => {
    expect(shownHand(tappedLine('C3@0/lh'), { mode: 'wait', hands: 'both' }).hands).toBe('both')
  })
})

describe('the bars left out of a run', () => {
  const restsFirst = tappedLine('C3@0/lh C4@4 D4@8')

  it('are none when every bar with notes for the hand was played', () => {
    expect(unplayedBars(restsFirst, { hands: 'rh', mine: null }, (bar) => bar > 0)).toEqual([])
  })

  it('are the ones not reached, a bar of rests among them', () => {
    expect(unplayedBars(restsFirst, { hands: 'rh', mine: null }, (bar) => bar === 2)).toEqual([
      0, 1,
    ])
  })
})

describe('the address a run is kept under', () => {
  it.each([
    ['?hands=rh&tempo=60&mode=wait', '?hands=rh&mode=wait'],
    ['?tempo=60&hands=rh', '?hands=rh'],
    ['?tempo=60', ''],
    ['?hands=rh', '?hands=rh'],
    ['', ''],
  ])('leaves the tempo out: %s', (search, kept) => {
    expect(atAnyTempoOrPiece(search)).toBe(kept)
  })
})
