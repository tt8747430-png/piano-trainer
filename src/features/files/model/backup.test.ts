import { describe, expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import { hasOtherVersions, openBackup, restoreBackup, writeBackup } from './backup'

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

describe('an older backup’s chord sheets', () => {
  it('are restored, to be read into the songs, and counted as another version', async () => {
    const sheets = { state: { sheets: [], nextId: 1 }, version: 5 }
    const text = JSON.stringify({
      kind: 'piano-trainer-backup',
      format: 1,
      made: '2026-12-01T10:00:00.000Z',
      saves: { 'pt-chord-sheets': sheets },
    })
    const opened = await openBackup(fileOf(text))
    if (!opened.ok) throw new Error('not opened')
    expect(hasOtherVersions(opened.backup)).toBe(true)
    const storage = createMemoryStorage()
    expect(restoreBackup(storage, opened.backup)).toBe(true)
    expect(storage.getItem('pt-chord-sheets')).toBe(JSON.stringify(sheets))
    expect(writeBackup(storage, new Date(0))).not.toContain('pt-chord-sheets')
  })
})
