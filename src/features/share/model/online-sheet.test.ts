import { expect, it } from 'vitest'
import { createPiecesStore, MOST_CHORD_TRACKS, personalSongId } from '@/entities/piece'
import type { ChordSharePort, OnlineSheet } from '@/shared/api/chord-share'
import { saveNow } from '@/shared/lib/saved-store'
import { createMemoryStorage } from '@/shared/lib/safe-storage'
import {
  openLink,
  saveOnline,
  sendUnsent,
  setSheetAccess,
  shareSheet,
  takeOnline,
} from './online-sheet'

const LINK = '00000000-0000-4000-8000-000000000001'
const OFFLINE = { ok: false, reason: 'offline' } as const

async function sharedSheet(body: string) {
  let sheet: OnlineSheet = {
    name: 'Waltz',
    body,
    style: 'pop',
    tempo: 90,
    canEdit: true,
    revision: 1,
    mine: false,
  }
  let online = true
  const answer = <T>(value: T) => Promise.resolve(online ? ({ ok: true, value } as const) : OFFLINE)
  const write = (body: string, band: Partial<Pick<OnlineSheet, 'style' | 'tempo'>> = {}) => {
    sheet = { ...sheet, ...band, body, revision: sheet.revision + 1 }
    return sheet.revision
  }
  const port: ChordSharePort = {
    share: () => answer(LINK),
    setAccess: () => answer(undefined),
    read: () => answer(sheet),
    write: (_, content) =>
      online ? answer(write(content.body, content)) : Promise.resolve(OFFLINE),
    open: () => ({ sendPlaying: () => undefined, close: () => undefined }),
  }
  const storage = createMemoryStorage()
  const opensApp = () => createPiecesStore({ storage, otherTabs: new EventTarget() })
  const store = opensApp()
  const opened = await openLink(port, store, LINK)
  const id = opened.ok && opened.value.as === 'sheet' ? opened.value.id : ''
  const song = (of = store) => of.getState().songs.find((each) => each.id === id)
  const lines = (of = store) => song(of)?.lines
  return {
    port,
    store,
    opensApp,
    id,
    song,
    lines,
    online: () => sheet,
    elsewhere: write,
    connect: (next: boolean) => {
      online = next
    },
    edit: (...next: string[]) =>
      store.setState(({ chordTracks }) => ({
        chordTracks: {
          ...chordTracks,
          drafts: { ...chordTracks.drafts, [id]: { key: 'C', meter: '4/4', lines: next } },
        },
      })),
  }
}

it('joins a sheet saved offline with what someone else saved meanwhile', async () => {
  const sheet = await sharedSheet('C 4/4; verse: C | G')
  sheet.connect(false)
  sheet.edit('{verse} Em G')
  expect(await saveOnline(sheet.port, sheet.store, sheet.id)).toEqual(OFFLINE)
  sheet.elsewhere('C 4/4; verse: C | D')
  takeOnline(sheet.store, sheet.id, sheet.online())
  expect(sheet.lines()).toEqual(['{verse} Em G'])
  sheet.connect(true)
  await sendUnsent(sheet.port, sheet.store, sheet.id)
  expect(sheet.online().body).toBe('C 4/4; verse: Em | D')
  expect(sheet.lines()).toEqual(['{verse} Em D'])
})

it('still knows after a reload what both sides last agreed on, also when saved offline twice', async () => {
  const sheet = await sharedSheet('C 4/4; verse: C | G')
  sheet.connect(false)
  sheet.edit('{verse} Em G')
  await saveOnline(sheet.port, sheet.store, sheet.id)
  sheet.edit('{verse} Am G')
  await saveOnline(sheet.port, sheet.store, sheet.id)
  saveNow()
  const reloaded = sheet.opensApp()
  sheet.elsewhere('C 4/4; verse: C | D')
  sheet.connect(true)
  await sendUnsent(sheet.port, reloaded, sheet.id)
  expect(sheet.lines(reloaded)).toEqual(['{verse} Am D'])
})

it('keeps a second save that fails while the first one is still on its way', async () => {
  const sheet = await sharedSheet('C 4/4; verse: C | G')
  let arrive = () => {}
  const arrived = new Promise<void>((resolve) => {
    arrive = resolve
  })
  const slow: ChordSharePort = {
    ...sheet.port,
    write: async (id, content) => {
      await arrived
      return sheet.port.write(id, content)
    },
  }
  sheet.edit('{verse} Em G')
  const first = saveOnline(slow, sheet.store, sheet.id)
  sheet.edit('{verse} Am G')
  const second = saveOnline(
    { ...sheet.port, read: () => Promise.resolve(OFFLINE) },
    sheet.store,
    sheet.id,
  )
  arrive()
  await Promise.all([first, second])
  expect(sheet.lines()).toEqual(['{verse} Am G'])
  await sendUnsent(sheet.port, sheet.store, sheet.id)
  expect(sheet.online().body).toBe('C 4/4; verse: Am | G')
})

it('keeps the tempo and style someone else changed while a sheet was saved offline', async () => {
  const sheet = await sharedSheet('C 4/4; verse: C | G')
  sheet.connect(false)
  sheet.edit('{verse} Em G')
  await saveOnline(sheet.port, sheet.store, sheet.id)
  sheet.elsewhere('C 4/4; verse: C | G', { tempo: 120, style: 'swing' })
  sheet.connect(true)
  await sendUnsent(sheet.port, sheet.store, sheet.id)
  expect(sheet.online()).toMatchObject({ tempo: 120, style: 'swing' })
  expect(sheet.song()).toMatchObject({ tempo: 120, band: { style: 'swing' } })
})

it('keeps a tempo chosen here when someone else changes only chords', async () => {
  const sheet = await sharedSheet('C 4/4; verse: C | G')
  sheet.store.setState(({ songs }) => ({
    songs: songs.map((song) => (song.id === sheet.id ? { ...song, tempo: 70 } : song)),
  }))
  sheet.elsewhere('C 4/4; verse: C | D')
  takeOnline(sheet.store, sheet.id, sheet.online())
  expect(sheet.song()).toMatchObject({ tempo: 70, lines: ['{verse} C D'] })
})

it('joins a second save that fails with what someone else had saved before the first one', async () => {
  const sheet = await sharedSheet('C 4/4; verse: C | G')
  sheet.elsewhere('C 4/4; verse: C | D')
  let arrive = () => {}
  const arrived = new Promise<void>((resolve) => {
    arrive = resolve
  })
  const slow: ChordSharePort = {
    ...sheet.port,
    write: async (id, content) => {
      await arrived
      return sheet.port.write(id, content)
    },
  }
  sheet.edit('{verse} Em G')
  const first = saveOnline(slow, sheet.store, sheet.id)
  sheet.edit('{verse} Am G')
  const second = saveOnline(
    { ...sheet.port, read: () => Promise.resolve(OFFLINE) },
    sheet.store,
    sheet.id,
  )
  arrive()
  await Promise.all([first, second])
  await sendUnsent(sheet.port, sheet.store, sheet.id)
  expect(sheet.online().body).toBe('C 4/4; verse: Am | D')
})

it('sends what was saved while the link was still being made', async () => {
  const sheet = await sharedSheet('C 4/4; verse: C | G')
  sheet.store.setState(({ chordTracks }) => ({ chordTracks: { ...chordTracks, links: {} } }))
  let arrive = () => {}
  const arrived = new Promise<void>((resolve) => {
    arrive = resolve
  })
  const slow: ChordSharePort = {
    ...sheet.port,
    share: async (...asked) => {
      await arrived
      return sheet.port.share(...asked)
    },
  }
  const sharing = shareSheet(slow, sheet.store, sheet.id, true)
  sheet.store.setState(({ songs }) => ({
    songs: songs.map((song) =>
      song.id === sheet.id ? { ...song, lines: ['{verse} Am F'] } : song,
    ),
  }))
  arrive()
  await sharing
  await sendUnsent(sheet.port, sheet.store, sheet.id)
  expect(sheet.online().body).toBe('C 4/4; verse: Am | F')
})

it('sends what was saved while who may edit was being changed', async () => {
  const sheet = await sharedSheet('C 4/4; verse: C | G')
  sheet.store.setState(({ chordTracks }) => ({ chordTracks: { ...chordTracks, links: {} } }))
  await shareSheet(sheet.port, sheet.store, sheet.id, true)
  let arrive = () => {}
  const arrived = new Promise<void>((resolve) => {
    arrive = resolve
  })
  const slow: ChordSharePort = {
    ...sheet.port,
    setAccess: async (...asked) => {
      await arrived
      return sheet.port.setAccess(...asked)
    },
  }
  const changing = setSheetAccess(slow, sheet.store, sheet.id, false)
  sheet.connect(false)
  sheet.edit('{verse} Am F')
  await saveOnline(sheet.port, sheet.store, sheet.id)
  sheet.connect(true)
  arrive()
  await changing
  await sendUnsent(sheet.port, sheet.store, sheet.id)
  expect(sheet.online().body).toBe('C 4/4; verse: Am | F')
})

it('says the library is full when a readable sheet has no room', async () => {
  const { port, song } = await sharedSheet('C 4/4; verse: C | G')
  const sheet = song()
  if (!sheet) throw new Error('The sheet did not open')
  const store = createPiecesStore({ storage: createMemoryStorage(), otherTabs: new EventTarget() })
  store.setState({
    songs: Array.from({ length: MOST_CHORD_TRACKS }, (_, at) => ({
      ...sheet,
      id: personalSongId(at + 1),
    })),
  })
  expect(await openLink(port, store, LINK)).toEqual({ ok: true, value: { as: 'full' } })
})

it('still has a tempo and a style to send when only they were saved while the first save was on its way', async () => {
  const sheet = await sharedSheet('C 4/4; verse: C | G')
  let arrive = () => {}
  const arrived = new Promise<void>((resolve) => {
    arrive = resolve
  })
  const slow: ChordSharePort = {
    ...sheet.port,
    write: async (id, content) => {
      await arrived
      return sheet.port.write(id, content)
    },
  }
  sheet.edit('{verse} Em G')
  const first = saveOnline(slow, sheet.store, sheet.id)
  sheet.store.setState(({ songs }) => ({
    songs: songs.map((song) =>
      song.id === sheet.id && song.band
        ? { ...song, tempo: 70, band: { ...song.band, style: 'swing' } }
        : song,
    ),
  }))
  const second = saveOnline(
    { ...sheet.port, read: () => Promise.resolve(OFFLINE) },
    sheet.store,
    sheet.id,
  )
  arrive()
  await Promise.all([first, second])
  await sendUnsent(sheet.port, sheet.store, sheet.id)
  expect(sheet.online()).toMatchObject({ tempo: 70, style: 'swing' })
})

it('follows a sheet that became view only, and keeps what was not sent as a draft', async () => {
  const sheet = await sharedSheet('C 4/4; verse: C | G')
  sheet.connect(false)
  sheet.edit('{verse} Em G')
  await saveOnline(sheet.port, sheet.store, sheet.id)
  sheet.elsewhere('C 4/4; verse: C | D')
  takeOnline(sheet.store, sheet.id, { ...sheet.online(), canEdit: false })
  const { drafts, links } = sheet.store.getState().chordTracks
  expect(sheet.lines()).toEqual(['{verse} C D'])
  expect(drafts[sheet.id]?.lines).toEqual(['{verse} Em D'])
  expect(links[sheet.id]).toMatchObject({ canEdit: false, unsent: false })
})

it('opens a link once when it is asked for twice before the answer', async () => {
  const sheet = await sharedSheet('C 4/4; verse: C | G')
  const store = createPiecesStore({ storage: createMemoryStorage(), otherTabs: new EventTarget() })
  const [first, second] = await Promise.all([
    openLink(sheet.port, store, LINK),
    openLink(sheet.port, store, LINK),
  ])
  expect(store.getState().songs).toHaveLength(1)
  expect(second).toEqual(first)
})
