import '@/styles/index.css'
import { midi } from '@piano/music'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cdp } from 'vitest/browser'
import { choreograph } from './choreography'
import { createStage, type StageInput } from './stage'

const STILL: StageInput = {
  states: {},
  fits: { from: midi(48), to: midi(72) },
  focused: null,
  angle: 'seat',
  hands: false,
  apart: 0,
  music: undefined,
  choreography: null,
  names: new Map(),
}

const nextFrames = async (count: number) => {
  for (let frame = 0; frame < count; frame++)
    await new Promise((resolve) => requestAnimationFrame(resolve))
}

const moveToScreenOf = async (deviceScaleFactor: number) => {
  await cdp().send('Emulation.setDeviceMetricsOverride', {
    width: 0,
    height: 0,
    deviceScaleFactor,
    mobile: false,
  })
  for (const { value } of vi.mocked(window.matchMedia).mock.results)
    if (value.media.includes('resolution') && !value.matches)
      value.dispatchEvent(new Event('change'))
}

let canvas: HTMLCanvasElement
beforeEach(() => {
  vi.spyOn(window, 'matchMedia')
  canvas = document.body.appendChild(document.createElement('canvas'))
})
afterEach(async () => {
  vi.restoreAllMocks()
  canvas.remove()
  await cdp().send('Emulation.clearDeviceMetricsOverride')
})

const open = (input: StageInput, onFailed = vi.fn()) => {
  const stage = createStage(canvas, input, { onFailed, onHandsFailed: vi.fn() })
  stage.resize(300, 150)
  return stage
}

it('draws as sharply as the screen it is moved to, twice the pixels at most', async () => {
  await moveToScreenOf(1)
  const stage = open(STILL)
  expect(canvas.width).toBe(300)
  await moveToScreenOf(1.5)
  expect(canvas.width).toBe(450)
  await moveToScreenOf(3)
  expect(canvas.width).toBe(600)
  stage.dispose()
  await moveToScreenOf(1)
  expect(canvas.width).toBe(600)
})

it('stops working once the browser has taken its picture away', async () => {
  const tick = vi.fn(() => 0)
  const onFailed = vi.fn()
  const stage = open(
    {
      ...STILL,
      hands: true,
      music: { notes: [], tick, perSecond: 960, playing: true },
      choreography: choreograph([
        {
          midi: midi(60),
          spelled: { letter: 'C', accidental: 0 },
          startTick: 0,
          durationTicks: 960,
          hand: 'rh',
          velocity: 80,
        },
      ]),
    },
    onFailed,
  )
  await nextFrames(2)
  canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()
  await vi.waitFor(() => expect(onFailed).toHaveBeenCalledOnce())
  const asked = tick.mock.calls.length
  expect(asked).toBeGreaterThan(0)
  await nextFrames(5)
  expect(tick).toHaveBeenCalledTimes(asked)
  stage.dispose()
})

it('gives its picture back to the browser when it goes, and calls that no failure', async () => {
  const onFailed = vi.fn()
  open(STILL, onFailed).dispose()
  expect(canvas.getContext('webgl2')?.isContextLost()).toBe(true)
  await nextFrames(3)
  expect(onFailed).not.toHaveBeenCalled()
})
