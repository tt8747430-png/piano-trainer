import { describe, expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import { backupTitle, isFromNewerApp, openBackup, restoreBackup, writeBackup } from './backup'

const fileOf = (text: string, size = text.length) => ({ size, text: () => Promise.resolve(text) })

describe('openBackup', () => {
  it('opens a backup this app wrote', async () => {
    const made = '2026-12-16T10:00:00.000Z'
    const text = JSON.stringify({ kind: 'piano-trainer-backup', format: 1, made, saves: {} })
    expect(await openBackup(fileOf(text))).toEqual({ ok: true, backup: { made, saves: {} } })
  })

  it('says a file that cannot be read was not read, not that it is no backup', async () => {
    const opened = await openBackup({
      size: 10,
      text: () => Promise.reject(new DOMException('The file was moved', 'NotReadableError')),
    })
    expect(opened).toEqual({ ok: false, problem: 'notRead' })
  })

  it('says another file is no backup', async () => {
    expect(await openBackup(fileOf('{"kind":"other"}'))).toEqual({
      ok: false,
      problem: 'notBackup',
    })
  })

  it('says a file too large to be a backup is too large without reading it', async () => {
    const opened = await openBackup({
      size: 60 * 1024 * 1024,
      text: () => Promise.reject(new Error('read')),
    })
    expect(opened).toEqual({ ok: false, problem: 'tooLarge' })
  })
})

const sheets = { state: { sheets: [], nextId: 1 }, version: 5 }

async function opened(saves: Readonly<Record<string, unknown>>) {
  const made = '2026-12-01T10:00:00.000Z'
  const text = JSON.stringify({ kind: 'piano-trainer-backup', format: 1, made, saves })
  const read = await openBackup(fileOf(text))
  if (!read.ok) throw new Error('not opened')
  return read.backup
}

it('restores an older backup’s chord sheets, to be read into the songs', async () => {
  const backup = await opened({ 'pt-chord-sheets': sheets })
  const storage = createMemoryStorage()
  expect(restoreBackup(storage, backup)).toBe(true)
  expect(storage.getItem('pt-chord-sheets')).toBe(JSON.stringify(sheets))
  expect(writeBackup(storage, new Date(0))).not.toContain('pt-chord-sheets')
})

it('warns of what a newer app saved, not of what an older one did', async () => {
  const saved = (version: number) => ({ 'pt-settings': { state: {}, version } })
  expect(isFromNewerApp(await opened(saved(1)))).toBe(false)
  expect(isFromNewerApp(await opened({ 'pt-chord-sheets': sheets }))).toBe(false)
  expect(isFromNewerApp(await opened(saved(100_000)))).toBe(true)
})

describe('voicings and the change history', () => {
  const save = (state: string) => JSON.stringify({ state, version: 1 })

  it('are in the backup and come back from it', async () => {
    const storage = createMemoryStorage()
    storage.setItem('pt-voicings', save('mine'))
    storage.setItem('pt-history', save('moments'))
    const read = await openBackup(fileOf(writeBackup(storage, new Date(0))))
    if (!read.ok) throw new Error('not opened')
    const other = createMemoryStorage()
    restoreBackup(other, read.backup)
    expect(other.getItem('pt-voicings')).toBe(save('mine'))
    expect(other.getItem('pt-history')).toBe(save('moments'))
  })

  it('go when the backup has none, but voicings stay when it is too old to say', async () => {
    const storage = createMemoryStorage()
    storage.setItem('pt-voicings', save('mine'))
    storage.setItem('pt-history', save('moments'))
    restoreBackup(storage, await opened({}))
    expect(storage.getItem('pt-voicings')).toBe(save('mine'))
    expect(storage.getItem('pt-history')).toBeNull()
    restoreBackup(storage, await opened({ 'pt-voicings': null }))
    expect(storage.getItem('pt-voicings')).toBeNull()
  })
})

it.each([
  ['just after midnight', new Date(2026, 2, 9, 0, 5)],
  ['just before midnight', new Date(2026, 2, 9, 23, 55)],
])('names a backup by the day on the clock: %s', (_, now) => {
  expect(backupTitle(now, (date) => date)).toBe('2026-03-09')
})
