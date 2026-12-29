import { expect, it, vi } from 'vitest'
import { createMemoryStorage, guardedStorage, onSavesHeld, savesHeld } from './safe-storage'

function smallStorage(room: number): Storage {
  const storage = createMemoryStorage()
  const { setItem } = storage
  const used = (without: string) =>
    Array.from({ length: storage.length }, (_, at) => storage.key(at) ?? '')
      .filter((key) => key !== without)
      .reduce((sum, key) => sum + (storage.getItem(key)?.length ?? 0), 0)
  storage.setItem = (key, value) => {
    if (used(key) + value.length > room) throw new DOMException('full', 'QuotaExceededError')
    setItem(key, value)
  }
  return storage
}

it('writes a change that found no room as soon as something is deleted', () => {
  const storage = smallStorage(10)
  const guard = guardedStorage(storage)
  const held = vi.fn()
  const stop = onSavesHeld(held)
  guard.setItem('recording', '12345678')
  guard.setItem('library', 'abcd')
  expect(storage.getItem('library')).toBeNull()
  expect(guard.getItem('library')).toBe('abcd')
  expect(held).toHaveBeenLastCalledWith(true)
  expect(savesHeld()).toBe(true)
  guard.setItem('recording', '12')
  expect(storage.getItem('library')).toBe('abcd')
  expect(held).toHaveBeenLastCalledWith(false)
  expect(savesHeld()).toBe(false)
  stop()
})

it('gives way to what another tab saved in the meantime', () => {
  const storage = smallStorage(10)
  const guard = guardedStorage(storage)
  guard.setItem('recording', '12345678')
  guard.setItem('library', 'abcd')
  storage.setItem('library', 'zz')
  guard.removeItem('recording')
  expect(guard.getItem('library')).toBe('zz')
  expect(storage.getItem('library')).toBe('zz')
})
