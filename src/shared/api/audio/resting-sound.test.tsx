import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createWebAudioOutput } from './web-audio'

const MINUTE = 60_000
const opened: AudioContext[] = []

beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] }))
afterEach(() => {
  vi.useRealTimers()
  return Promise.all(opened.splice(0).map((context) => context.close()))
})

function appWithSound() {
  let state: AudioContextState = 'running'
  let visible = true
  const listeners: { shown?: () => void; hidden?: () => void } = {}
  const output = createWebAudioOutput({
    createContext: () => {
      const context = new AudioContext()
      opened.push(context)
      Object.defineProperty(context, 'state', { get: () => state })
      context.suspend = () => Promise.resolve(void (state = 'suspended'))
      context.resume = () => Promise.resolve(void (state = 'running'))
      return context
    },
    loadSound: () => Promise.resolve(null),
    activated: () => true,
    page: {
      visible: () => visible,
      onShown: (shown) => (listeners.shown = shown),
      onHidden: (hidden) => (listeners.hidden = hidden),
      onRerouted: () => undefined,
    },
    watcher: () => () => undefined,
  })
  output.prime()
  return {
    output,
    state: () => state,
    hide() {
      visible = false
      listeners.hidden?.()
    },
    show() {
      visible = true
      listeners.shown?.()
    },
  }
}

it('rests while the app is in the background and wakes when it is back', () => {
  const app = appWithSound()
  vi.advanceTimersByTime(MINUTE)
  expect(app.state()).toBe('running')
  app.hide()
  vi.advanceTimersByTime(MINUTE)
  expect(app.state()).toBe('suspended')
  app.show()
  expect(app.state()).toBe('running')
})

it('plays on in the background, and rests once the music has ended', () => {
  const app = appWithSound()
  app.output.play([{ kind: 'click', at: 3600, accent: true }])
  app.hide()
  vi.advanceTimersByTime(MINUTE)
  expect(app.state()).toBe('running')
  app.output.stop()
  vi.advanceTimersByTime(MINUTE)
  expect(app.state()).toBe('suspended')
})
