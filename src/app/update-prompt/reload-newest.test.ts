import { expect, it, vi } from 'vitest'
import { reloadNewest } from './reload-newest'

function workers(waiting: boolean) {
  let changed = () => {}
  const postMessage = vi.fn(() => changed())
  return {
    postMessage,
    container: {
      addEventListener: (_type: 'controllerchange', listener: () => void) => {
        changed = listener
      },
      getRegistration: () =>
        Promise.resolve({
          waiting: waiting
            ? { state: 'installed' as const, postMessage, addEventListener: () => {} }
            : null,
        }),
    },
  }
}

it('puts a waiting version in place before it reloads', async () => {
  const { container, postMessage } = workers(true)
  const reload = vi.fn(() => expect(postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' }))
  await reloadNewest(container, reload)
  expect(reload).toHaveBeenCalledOnce()
})

it.each([
  ['no version waits', workers(false).container],
  ['the browser has no workers', undefined],
  [
    'the workers can’t be read',
    { addEventListener: () => {}, getRegistration: () => Promise.reject(new Error('denied')) },
  ],
])('reloads at once when %s', async (_case, container) => {
  const reload = vi.fn()
  await reloadNewest(container, reload)
  expect(reload).toHaveBeenCalledOnce()
})
