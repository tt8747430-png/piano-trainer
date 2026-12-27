import { expect, it, vi } from 'vitest'
import { reloadNewest, type Workers } from './reload-newest'

type At = 'waiting' | 'installing' | 'none'

function workersWith(at: At, found: At = at) {
  let changed = () => {}
  let moved = () => {}
  let now = at
  let state: ServiceWorkerState = 'installing'
  const postMessage = vi.fn(() => changed())
  const worker = {
    get state() {
      return state
    },
    postMessage,
    addEventListener: (_type: 'statechange', listener: () => void) => {
      moved = listener
    },
  }
  if (found === 'waiting') state = 'installed'
  const workers: Workers = {
    addEventListener: (_type, listener) => {
      changed = listener
    },
    getRegistration: () =>
      Promise.resolve({
        get waiting() {
          return now === 'waiting' ? worker : null
        },
        get installing() {
          return now === 'installing' ? worker : null
        },
        update: () => {
          now = found
          return Promise.resolve()
        },
      }),
  }
  const installed = () => {
    state = 'installed'
    moved()
  }
  return { workers, postMessage, installed }
}

it('puts a waiting version in place before it reloads', async () => {
  const { workers, postMessage } = workersWith('waiting')
  const reload = vi.fn(() => expect(postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' }))
  await reloadNewest(workers, reload)
  expect(reload).toHaveBeenCalledOnce()
})

it('looks for a newer version, and waits until it is installed', async () => {
  const { workers, postMessage, installed } = workersWith('none', 'installing')
  const reload = vi.fn()
  await reloadNewest(workers, reload)
  expect(reload).not.toHaveBeenCalled()
  installed()
  expect(postMessage).toHaveBeenCalledOnce()
  expect(reload).toHaveBeenCalledOnce()
})

it.each([
  ['there is no newer version', workersWith('none').workers],
  ['the browser has no workers', undefined],
  [
    'the workers can’t be read',
    { addEventListener: () => {}, getRegistration: () => Promise.reject(new Error('denied')) },
  ],
])('reloads at once when %s', async (_case, workers) => {
  const reload = vi.fn()
  await reloadNewest(workers, reload)
  expect(reload).toHaveBeenCalledOnce()
})
