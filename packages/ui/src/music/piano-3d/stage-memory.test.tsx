import '@/styles/index.css'
import { midi } from '@piano/music'
import { afterEach, expect, it, vi } from 'vitest'
import { cdp } from 'vitest/browser'
import { createStage, type StageInput } from './stage'

vi.mock('./level', () => ({ handsLevel: () => 'full', slowFrames: () => () => true }))

const INPUT: StageInput = {
  states: { marks: new Map([[midi(60), { tone: 'rh', finger: { hand: 'rh', number: 1 } }]]) },
  fits: { from: midi(48), to: midi(72) },
  focused: null,
  angle: 'seat',
  hands: true,
  apart: 0,
  music: undefined,
  choreography: null,
  names: new Map(),
}

const isBones = (args: readonly unknown[]) => args[2] === WebGL2RenderingContext.RGBA32F

const motion = (value: 'no-preference' | 'reduce') =>
  cdp().send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value }],
  })

afterEach(async () => {
  vi.restoreAllMocks()
  await motion('reduce')
})

it('frees the full hand when a slow device gets the light one', async () => {
  await motion('no-preference')
  const context = WebGL2RenderingContext.prototype
  const stored = vi.spyOn(context, 'texStorage2D')
  const deleted = vi.spyOn(context, 'deleteTexture')
  const onHandsFailed = vi.fn()
  const canvas = document.body.appendChild(document.createElement('canvas'))
  const stage = createStage(canvas, INPUT, { onFailed: vi.fn(), onHandsFailed })
  stage.resize(600, 300)
  await vi.waitFor(() => expect(stored.mock.calls.filter(isBones)).toHaveLength(2), 10000)
  const freed = deleted.mock.calls.length
  stage.dispose()
  canvas.remove()
  expect(onHandsFailed).not.toHaveBeenCalled()
  expect(freed).toBe(1)
})
