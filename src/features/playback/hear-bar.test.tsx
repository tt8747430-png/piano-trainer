import { act } from 'react'
import { expect, it } from 'vitest'
import { midi } from '@piano/music'
import { tappedLine } from '@/shared/lib/exercise/testing'
import { practising, pretendAudio } from './testing/practising'

const SONG = tappedLine('C3@0/lh C5@0/rh D5@2/rh E5@4/rh F5@6/rh')
const C5 = midi(72)
const D5 = midi(74)

it('plays the bar in hand for the practised hand, then waits again and counts no pause', async () => {
  const { audio, heard, clock } = pretendAudio()
  const { practice } = await practising(audio, SONG)
  await act(async () => practice.current.play())
  await act(async () => practice.current.hearBar())
  expect(heard).toEqual([[C5, D5]])
  expect(practice.current.hearing).toBe(true)
  clock.now = 10
  await act(async () => practice.current.press(C5, null))
  expect(practice.current.hearing).toBe(false)
  expect(practice.current.state.outcome).toBe('correct')
  expect(practice.current.state.pauses).toEqual({})
})

it('sounds though the practised staff is turned down', async () => {
  const { audio, gains } = pretendAudio()
  const { practice } = await practising(audio, SONG, { mix: { treble: 0 } })
  await act(async () => practice.current.hearBar())
  expect(gains).toEqual([1, 1])
})

it('is called off by a key played while its sounds load', async () => {
  const loading: (() => void)[] = []
  const { audio, heard } = pretendAudio()
  const { practice } = await practising(
    {
      ...audio,
      need: () => new Promise<void>((loaded) => loading.push(loaded)),
    },
    SONG,
  )
  await act(async () => practice.current.hearBar())
  await act(async () => practice.current.press(C5, null))
  await act(async () => loading.forEach((loaded) => loaded()))
  expect(heard).not.toContainEqual([C5, D5])
})

it('is called off by leaving while its sounds load', async () => {
  const loading: (() => void)[] = []
  const { audio, heard } = pretendAudio()
  const { practice, unmount } = await practising(
    {
      ...audio,
      need: () => new Promise<void>((loaded) => loading.push(loaded)),
    },
    SONG,
  )
  await act(async () => practice.current.hearBar())
  await unmount()
  await act(async () => loading.forEach((loaded) => loaded()))
  expect(heard).toEqual([])
})

it('leaves Play to begin when both are asked for while the sounds load', async () => {
  const { practice } = await practising(pretendAudio().audio, SONG)
  await act(async () => {
    practice.current.play()
    practice.current.hearBar()
  })
  expect(practice.current.state.playing).toBe(true)
})

it('turns to the bar played next or before, the second time through a repeat too', async () => {
  const music = tappedLine('C5@0/rh D5@4/rh C5@8/rh E5@12/rh')
  const repeated = {
    ...music,
    bars: music.bars.map((bar, index) => ({ ...bar, written: [0, 1, 0, 2][index] ?? index })),
  }
  const { practice } = await practising(pretendAudio().audio, SONG, { played: repeated })
  const bars: number[] = []
  for (const by of [1, 1, 1, 1, -1] as const) {
    await act(async () => practice.current.turnBar(by))
    bars.push(practice.current.ahead?.()[0] ?? -1)
  }
  expect(bars).toEqual([1, 0, 2, 2, 0])
})
