import { expect, it } from 'vitest'
import { databaseOf } from './indexed-db'

it('opens a database once, and again after it was refused or closed by the browser', async () => {
  const name = `test-${crypto.randomUUID()}`
  let refused = true
  let opens = 0
  const factory: IDBFactory = {
    open: (asked, version) => {
      opens += 1
      if (refused) throw new DOMException('Refused', 'SecurityError')
      return indexedDB.open(asked, version)
    },
    cmp: (first, second) => indexedDB.cmp(first, second),
    databases: () => indexedDB.databases(),
    deleteDatabase: (asked) => indexedDB.deleteDatabase(asked),
  }
  const database = databaseOf(name, (made) => void made.createObjectStore('items'), factory)
  await expect(database()).rejects.toThrow('Refused')
  refused = false
  const first = await database()
  expect([...first.objectStoreNames]).toEqual(['items'])
  expect(await database()).toBe(first)
  first.close()
  first.dispatchEvent(new Event('close'))
  const again = await database()
  expect(again).not.toBe(first)
  expect(opens).toBe(3)
  again.close()
  indexedDB.deleteDatabase(name)
})
