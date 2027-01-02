import { beforeEach, expect, it, vi } from 'vitest'
import type { CloudSync } from '@/shared/api/sync'
import { createMemoryStorage, saveNow } from '@/shared/lib'
import type { SyncDocument } from '@/shared/lib/sync'
import { createStores, createSync } from './composition-root'

const DAY = '2027-01-02'

beforeEach(() => {
  vi.stubGlobal(
    'StorageEvent',
    class extends Event {
      readonly key: string | null
      readonly newValue: string | null
      constructor(type: string, { key = null, newValue = null }: StorageEventInit = {}) {
        super(type)
        this.key = key
        this.newValue = newValue
      }
    },
  )
})

function account() {
  const rows = new Map<string, SyncDocument>()
  const browser = () => {
    const disk = createMemoryStorage()
    return (beforePush: () => void = () => undefined) => {
      const cloud: CloudSync = {
        fetch: (table) => Promise.resolve({ ok: true, value: rows.get(table) ?? null }),
        push: async (table, document, base) => {
          if (table === 'progress') {
            beforePush()
            await new Promise((resolve) => setTimeout(resolve, 5))
          }
          const held = rows.get(table)
          if (held && held.updatedAt !== base?.updatedAt) return { ok: true, value: held }
          rows.set(table, document)
          return { ok: true, value: null }
        },
      }
      const events = new EventTarget()
      const sync = createSync(cloud, { ...disk, length: 0 }, events)
      const { progress, takes } = createStores(
        { storage: sync.storage, join: sync.join, otherTabs: events },
        { languages: ['en'], finePointer: true },
      )
      const practise = (seconds: number) =>
        progress.setState(({ seconds: before }) => ({
          seconds: { ...before, [DAY]: (before[DAY] ?? 0) + seconds },
        }))
      return { sync, progress, takes, practise }
    }
  }
  const practised = (): unknown => Object(rows.get('progress')?.data.seconds)[DAY]
  return { browser, practised }
}

it('counts practice once when two tabs sync in the same moment', async () => {
  const { browser, practised } = account()
  const open = browser()
  const other = open()
  const syncs: Promise<unknown>[] = []
  const meanwhile = { on: false }
  const one = open(() => {
    if (!meanwhile.on) return
    meanwhile.on = false
    other.practise(10)
    saveNow()
    syncs.push(other.sync.syncNow())
  })
  one.practise(5)
  await one.sync.syncNow()
  one.practise(60)
  meanwhile.on = true
  syncs.push(one.sync.syncNow())
  await Promise.all(syncs)
  await Promise.all(syncs)
  expect(practised()).toBe(75)
})

it('keeps what another tab just brought from the account when this tab has not read it yet', async () => {
  const { browser, practised } = account()
  const phone = browser()()
  const open = browser()
  const [one, other] = [open(), open()]
  one.practise(5)
  await one.sync.syncNow()
  phone.progress.setState({ bestTake: 90 })
  await phone.sync.syncNow()
  await other.sync.syncNow()
  one.practise(5)
  await one.sync.syncNow()
  await phone.sync.syncNow()
  expect(practised()).toBe(10)
  expect(phone.progress.getState().bestTake).toBe(90)
  expect(one.progress.getState().bestTake).toBe(90)
})
