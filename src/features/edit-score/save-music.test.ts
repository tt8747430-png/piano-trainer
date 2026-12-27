import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  createPiecesStore,
  musicToSave,
  readDraft,
  sameMusic,
  selectVersion,
  versionableEntry,
  writtenOriginal,
  type PieceMusic,
} from '@/entities/piece'
import { keepContent } from '@/shared/api/content'
import SNAPSHOT_FIXTURE from '@/shared/api/content/testing/snapshot'
import { createMemoryStorage } from '@/shared/lib'
import { createEditorStore } from './model/store'
import { saveMusic } from './save-music'

const ID = 'house'

function openedHouse() {
  const entry = versionableEntry(ID)
  if (!entry || entry.kind === 'listing') throw new Error('The fixture has the house')
  const pieces = createPiecesStore({
    storage: createMemoryStorage(),
    otherTabs: new EventTarget(),
  })
  const original = writtenOriginal(entry)
  const saved: { music: PieceMusic } = { music: original }
  const rebuilt: PieceMusic[] = []
  const editor = createEditorStore(readDraft(original), (draft) => {
    const music = musicToSave(draft)
    if (!music) return
    saved.music = music
    saveMusic(pieces, { kind: 'version', id: ID, original }, music)
  })
  pieces.subscribe((state) => {
    const now = selectVersion(state, ID) ?? original
    if (sameMusic(now, saved.music)) return
    rebuilt.push(now)
    saved.music = now
    editor.replace(readDraft(now))
  })
  return { editor, pieces, rebuilt }
}

describe('saving a learner’s edit of a catalog song', () => {
  beforeEach(() => keepContent(SNAPSHOT_FIXTURE))
  afterEach(() => keepContent([]))

  it('keeps a note edit when a layout option changes after it', () => {
    const { editor, pieces, rebuilt } = openedHouse()
    editor.dispatch({ type: 'place', tick: 0, layer: 'rh' })
    editor.dispatch({ type: 'answer' })
    const noted = selectVersion(pieces.getState(), ID)?.hands
    expect(noted?.rh).toContain('ans:notes')
    expect(noted?.rh?.split(' | ')).toHaveLength(4)
    editor.dispatch({ type: 'layout', layout: { answers: 'hidden' }, of: 'score' })
    const after = selectVersion(pieces.getState(), ID)
    expect(after?.hands).toEqual(noted)
    expect(after?.layouts?.score?.answers).toBe('hidden')
    expect(rebuilt).toEqual([])
  })

  it('keeps a layout option when a note changes after it', () => {
    const { editor, pieces, rebuilt } = openedHouse()
    editor.dispatch({ type: 'layout', layout: { answers: 'hidden' }, of: 'score' })
    editor.dispatch({ type: 'place', tick: 0, layer: 'rh' })
    editor.dispatch({ type: 'answer' })
    const after = selectVersion(pieces.getState(), ID)
    expect(after?.layouts?.score?.answers).toBe('hidden')
    expect(after?.hands?.rh).toContain('ans:notes')
    expect(rebuilt).toEqual([])
  })

  it('keeps the editor as it is while a hairpin is moved', () => {
    const { editor, pieces, rebuilt } = openedHouse()
    editor.dispatch({ type: 'place', tick: 0, layer: 'rh' })
    editor.dispatch({ type: 'line', line: 'cresc' })
    const [hairpin] = editor.getState().draft.spans
    if (!hairpin) throw new Error('The hairpin is written')
    editor.dispatch({
      type: 'chooseMark',
      mark: { layer: 'rh', tick: hairpin.from, to: hairpin.to, kind: 'hairpin' },
      more: false,
    })
    editor.dispatch({ type: 'placeMark', along: 0, by: -3 })
    expect(rebuilt).toEqual([])
    expect(editor.getState().mark?.kind).toBe('hairpin')
    expect(editor.getState().past.length).toBeGreaterThan(0)
    expect(selectVersion(pieces.getState(), ID)?.handSpans?.rh?.[0]?.offset).toEqual({
      hairpin: { x: 0, y: -3 },
    })
  })
})
