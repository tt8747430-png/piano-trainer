import { describe, expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import { flowsOfMusic } from './flows-step'
import { changesApplied } from './music-changes'
import { parsePieceRecord } from './piece-schema'
import { sharedMusicInBars } from './sections-step'
import { versionMusic, publishedMusic } from './version-changes'
import { createPiecesStore, PIECES_STORAGE_KEY, PIECES_VERSION, savedPieces } from './store'
import { versionsShareMusic } from './versions-step'

const MUSIC = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F G C'],
  staves: [{ notes: 'C5/4 | F4/4 | G4/4 | C5/4' }],
}
const SIMPLER = { ...MUSIC, staves: [{ notes: 'C5/4 | F4/4 | G4/2 G4/2 | C5/4' }] }
const ADDED = '2026-11-01T09:00:00.000Z'

const inFlows = (music: Record<string, unknown>) => flowsOfMusic(music)

describe('the step that keeps versions as their changes', () => {
  it('turns the learner’s copies into changes, read back to the same music', () => {
    const song = { id: 'song-1', title: 'Morning', added: ADDED, ...inFlows(MUSIC) }
    const saved = {
      versions: { bz1: inFlows(SIMPLER) },
      songs: [song],
      songVersions: {
        'song-1': { list: [{ id: 'v1', name: 'Slow', params: {}, music: inFlows(SIMPLER) }] },
        silent: { list: [{ id: 'built:choir', name: 'choir', params: {}, music: inFlows(MUSIC) }] },
      },
    }
    const moved = versionsShareMusic(saved)
    expect(moved).toMatchObject({
      songVersions: {
        'song-1': {
          list: [
            {
              id: 'v1',
              changes: {
                cleared: ['title'],
                flows: { f1: { staves: { at: { 0: { notes: { at: { 2: ' G4/2 G4/2 ' } } } } } } },
              },
            },
          ],
        },
      },
    })
    const changes = (body: unknown, id: string) =>
      JSON.parse(JSON.stringify(body)).songVersions[id].list[0].changes
    expect(changesApplied(song, changes(moved, 'song-1'))).toEqual(inFlows(SIMPLER))
    expect(changesApplied({}, changes(moved, 'silent'))).toEqual(inFlows(MUSIC))
    const catalog = JSON.parse(JSON.stringify(moved)).versions.bz1
    expect(changesApplied({ flows: [] }, catalog)).toEqual(inFlows(SIMPLER))
    expect(versionsShareMusic('broken')).toBe('broken')
  })

  it('carries a version-42 save forward and keeps the old save', () => {
    const storage = createMemoryStorage()
    storage.setItem(
      PIECES_STORAGE_KEY,
      JSON.stringify({
        state: {
          versions: { bz1: inFlows(SIMPLER) },
          songs: [{ id: 'song-1', title: 'Morning', added: ADDED, ...inFlows(MUSIC) }],
          nextSong: 2,
          songVersions: {
            'song-1': {
              list: [{ id: 'v1', name: 'Slow', params: {}, music: inFlows(SIMPLER) }],
              opens: 'v1',
              next: 2,
              names: {},
            },
          },
        },
        version: 42,
      }),
    )
    const state = createPiecesStore({ storage, otherTabs: new EventTarget() }).getState()
    expect(PIECES_VERSION).toBe(47)
    const [song] = state.songs
    const changes = state.songVersions['song-1']?.list[0]?.changes
    expect(song && changes && versionMusic(song, () => song, changes)).toMatchObject({
      staves: SIMPLER.staves,
    })
    expect(savedPieces(state)).toMatchObject({
      songVersions: { 'song-1': { list: [{ id: 'v1', changes: { cleared: ['title'] } }] } },
    })
    expect(storage.getItem(`${PIECES_STORAGE_KEY}.v42`)).not.toBeNull()
  })
})

describe('a catalog song’s versions', () => {
  const body = {
    id: 'morning',
    kind: 'song',
    title: 'Morning',
    ...MUSIC,
    versions: [{ id: 'easy', name: { en: 'Easy', ru: 'Лёгкая' }, music: SIMPLER }],
  }

  it('reads a body whose versions are whole copies as their changes', () => {
    const shared = sharedMusicInBars(body)
    expect(shared).toMatchObject({
      versions: [
        {
          id: 'easy',
          changes: {
            flows: { f1: { staves: { at: { 0: { notes: { at: { 2: ' G4/2 G4/2 ' } } } } } } },
          },
        },
      ],
    })
    const parsed = parsePieceRecord(body)
    if (!parsed.ok) throw new Error(parsed.problem)
    const piece = parsed.value
    if (piece.kind !== 'song' || 'progression' in piece) throw new Error('a chart song')
    const [easy] = piece.versions ?? []
    expect(easy && publishedMusic(piece, easy)).toMatchObject({ staves: SIMPLER.staves })
  })

  it('reads a version from another version, and refuses changes that break the music', () => {
    const shared = sharedMusicInBars(body)
    const versions = [
      ...(JSON.parse(JSON.stringify(shared)).versions ?? []),
      {
        id: 'easier',
        name: { en: 'Easier', ru: 'Ещё легче' },
        from: 'easy',
        changes: { flows: { f1: { set: { tempo: 60 } } } },
      },
    ]
    const parsed = parsePieceRecord({ ...JSON.parse(JSON.stringify(shared)), versions })
    if (!parsed.ok) throw new Error(parsed.problem)
    const piece = parsed.value
    if (piece.kind !== 'song' || 'progression' in piece) throw new Error('a chart song')
    const easier = piece.versions?.find((each) => each.id === 'easier')
    expect(easier && publishedMusic(piece, easier)).toMatchObject({
      tempo: 60,
      staves: SIMPLER.staves,
    })
    const broken = [{ ...versions[1], from: 'missing' }]
    expect(parsePieceRecord({ ...JSON.parse(JSON.stringify(shared)), versions: broken }).ok).toBe(
      false,
    )
    const unplayable = [
      {
        id: 'odd',
        name: { en: 'Odd', ru: 'Странная' },
        changes: { flows: { f1: { set: { tempo: 'fast' } } } },
      },
    ]
    expect(
      parsePieceRecord({ ...JSON.parse(JSON.stringify(shared)), versions: unplayable }).ok,
    ).toBe(false)
  })
})
