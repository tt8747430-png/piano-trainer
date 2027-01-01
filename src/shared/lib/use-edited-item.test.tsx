import { expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { useEditedItem, type ChangedElsewhere } from './use-edited-item'

async function editing() {
  const listeners = new Set<() => void>()
  let held = 'as opened'
  const store = (value: string) => {
    held = value
    for (const listener of listeners) listener()
  }
  const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => void listeners.delete(listener)
  }
  const reopen = vi.fn<(now: string) => void>()
  const beside = vi.fn<(elsewhere: ChangedElsewhere<string> | null) => void>()
  const { result } = await renderHook(() =>
    useEditedItem<string>({
      stored: () => held,
      subscribe,
      write: (mine, elsewhere) => {
        beside(elsewhere)
        store(mine)
      },
      reopen,
    }),
  )
  return { editor: result.current, store, reopen, beside, held: () => held }
}

it('opens what another device wrote while nothing is unsaved here', async () => {
  const { store, reopen } = await editing()
  store('theirs')
  expect(reopen).toHaveBeenCalledExactlyOnceWith('theirs')
})

it('hands over what another device wrote when saving over it, and reopens nothing', async () => {
  const { editor, store, reopen, beside, held } = await editing()
  editor.save('mine')
  store('theirs')
  editor.flush()
  expect(beside).toHaveBeenCalledExactlyOnceWith({ theirs: 'theirs', before: 'as opened' })
  expect(held()).toBe('mine')
  expect(reopen).not.toHaveBeenCalled()
})

it('takes its own saves for its own', async () => {
  const { editor, reopen, beside } = await editing()
  editor.save('one')
  editor.flush()
  editor.save('two')
  editor.flush()
  expect(beside.mock.calls).toEqual([[null], [null]])
  expect(reopen).not.toHaveBeenCalled()
})
