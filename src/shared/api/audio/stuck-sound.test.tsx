import { afterEach, expect, it, vi } from 'vitest'
import { createWebAudioOutput } from './web-audio'

const SECOND = 1000
const opened: AudioContext[] = []

afterEach(() => Promise.all(opened.splice(0).map((context) => context.close())))

function outputOn(clock: () => number) {
  let page = 0
  let look: () => void = () => undefined
  const onStuck = vi.fn<() => void>()
  const output = createWebAudioOutput({
    createContext: () => {
      const context = new AudioContext()
      opened.push(context)
      Object.defineProperty(context, 'currentTime', { get: clock })
      Object.defineProperty(context, 'state', { get: () => 'running' })
      return context
    },
    loadSound: () => Promise.resolve(null),
    pageNow: () => page,
    activated: () => true,
    page: {
      visible: () => true,
      onShown: () => undefined,
      onHidden: () => undefined,
      onRerouted: () => undefined,
    },
    watcher: (onTick) => {
      look = onTick
      return () => undefined
    },
    onStuck,
  })
  const pass = (seconds: number) => {
    for (let second = 0; second < seconds; second++) {
      page += SECOND
      look()
    }
  }
  return { output, onStuck, pass, page: () => page }
}

it('tells once when the sound of the device stands still', () => {
  const { output, onStuck, pass } = outputOn(() => 0.006)
  output.play([{ kind: 'click', at: 0, accent: true }])
  pass(3)
  expect(onStuck).not.toHaveBeenCalled()
  pass(20)
  expect(onStuck).toHaveBeenCalledOnce()
})

it('says nothing while the sound runs', () => {
  const running = outputOn(() => running.page() / SECOND)
  running.output.play([{ kind: 'click', at: 60, accent: true }])
  running.pass(20)
  expect(running.onStuck).not.toHaveBeenCalled()
})
