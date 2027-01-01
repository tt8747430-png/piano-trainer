import { useCallback, useEffect, useState } from 'react'
import {
  flowOf,
  focusFlow,
  musicToSave,
  readDraft,
  sameMusic,
  useHistoryStoreApi,
  usePiecesStoreApi,
  useSongsRepository,
} from '@/entities/piece'
import { selectEditorMode, useSettingsStoreApi } from '@/entities/settings'
import {
  createEditorStore,
  recordMoment,
  savedMusic,
  saveMusic,
  savingTo,
  isShownInPlayer,
  type EditorTarget,
} from '@/features/edit-score'
import { setEditorMode } from '@/features/preferences'
import { marksFollow } from './marks-follow'

export function useOpenedDraft(target: EditorTarget, flow: string | undefined) {
  const pieces = usePiecesStoreApi()
  const songs = useSongsRepository()
  const moments = useHistoryStoreApi()
  const [saved] = useState(() => ({ music: target.music }))
  const [unsaved, setUnsaved] = useState(false)
  const settings = useSettingsStoreApi()
  const [startMode] = useState(() => selectEditorMode(settings.getState()))
  const [follow] = useState(() => marksFollow(pieces, target.id, isShownInPlayer(target)))
  const [store] = useState(() =>
    createEditorStore(
      readDraft(flow ? focusFlow(target.music, flow) : target.music),
      (draft, was) => {
        follow(draft, was)
        const music = musicToSave(draft)
        setUnsaved(music === null)
        if (!music) return
        saved.music = music
        if (target.kind === 'original' || target.kind === 'example') target.save(music)
        else {
          saveMusic(pieces, savingTo(target), music)
          if (!target.ver) recordMoment(moments, target.id, target.music, music, Date.now())
        }
      },
      startMode === 'insert',
    ),
  )
  useEffect(
    () =>
      store.subscribe(({ insert }, was) => {
        if (insert !== was.insert) setEditorMode(settings, insert ? 'insert' : 'replace')
      }),
    [store, settings],
  )
  useEffect(
    () =>
      pieces.subscribe((state) => {
        const now = savedMusic(songs, state, target)
        if (!now) return
        const { id } = flowOf(store.getState().draft)
        const here = focusFlow(now, id)
        if (sameMusic(here, focusFlow(saved.music, id))) return
        saved.music = now
        store.replace(readDraft(here))
      }),
    [pieces, songs, store, target, saved],
  )
  const dismissUnsaved = useCallback(() => setUnsaved(false), [])
  return { store, unsaved, dismissUnsaved }
}
