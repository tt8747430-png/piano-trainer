import { useSearch } from '@tanstack/react-router'
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useStore } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import {
  entryTitles,
  layoutOf,
  layoutStillThere,
  notationLayoutOf,
  stavesOutside,
  useLayoutWords,
} from '@/entities/piece'
import {
  CHORD_WINDOW_MS,
  selectMidi,
  selectPractice,
  selectScoreView,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { hiddenStaves, useMidiCommands, useMidiKeyDown } from '@/features/playback'
import {
  useEditorKeys,
  type EditorDialog,
  type EditorTarget,
  type EditSearch,
  type ScoreEditorValue,
  printsWritten,
} from '@/features/edit-score'
import { useWakeLock } from '@/shared/lib'
import { useSheetLayout } from '@/widgets/player-setup'
import { useEditorStaves } from '@/widgets/score-panels'
import type { Midi } from '@piano/music'
import type { NamedCue, StaffId } from '@piano/music/notation'
import { useLatestCallback, useLocale, useUp } from '@piano/ui/lib'
import { useBarsPicture } from './use-bars-picture'
import { useEditorAddress, type EditorOpening } from './use-editor-address'
import { ownsKeys, useEditorCommands } from './use-editor-commands'
import { useEditorPlayback } from './use-editor-playback'
import { useEditorTakes } from './use-editor-takes'
import { useEqualSelection } from './use-equal-selection'
import { useHeardEdits } from './use-heard-edits'
import { useLayerInSight } from './use-layer-in-sight'
import { useOpenedDraft } from './use-opened-draft'
import { useOpenField } from './use-open-field'
import { usePianoLetters } from './use-piano-letters'

function useCloseTo(target: EditorTarget): () => void {
  const up = useUp()
  return target.kind === 'example' ? target.close : up
}

const NO_STAVES: readonly StaffId[] = []
const NO_CUES: readonly NamedCue[] = []

export function useScoreEditor(
  target: EditorTarget,
  openNotations: () => void,
  opening: EditorOpening = {},
): ScoreEditorValue {
  useWakeLock()
  const locale = useLocale()
  const editorKeys = useEditorKeys()
  const settings = useSettingsStoreApi()
  const { chordSymbols: chordsInView, lyrics } = useSettings(selectScoreView)
  const { layout } = useSheetLayout('beside-notes')
  const fingers = useSettings((state) => selectPractice(state).fingerNumbers)
  const together = useSettings((state) => CHORD_WINDOW_MS[selectMidi(state).chordWindow])
  const { store, unsaved, dismissUnsaved } = useOpenedDraft(target, opening.flow)
  const { goToBar, creditsFrom, setCredits } = useEditorAddress(store, opening)
  const [goingTo, setGoingTo] = useState(false)
  const [lasso, setLasso] = useState(false)
  const [dialog, setDialog] = useState<EditorDialog | null>(null)
  const [menu, setMenu] = useState(false)
  const [menuPlace, setMenuPlace] = useState<string | null>(null)
  const { field, openField } = useOpenField(store, settings)
  const [staves] = useEditorStaves()
  const { layout: asked = 'score' }: Partial<EditSearch> = useSearch({ strict: false })
  const tab = useStore(store, (state) => layoutStillThere(state.draft, asked))
  useLayoutEffect(() => store.dispatch({ type: 'openLayout', layoutRef: tab }), [store, tab])
  const outside = useStore(
    store,
    useShallow((state) => stavesOutside(state.draft, tab) ?? NO_STAVES),
  )
  const hidden = useMemo(() => [...hiddenStaves(staves), ...outside], [staves, outside])
  const words = useLayoutWords()
  const transposing = useStore(store, (state) => printsWritten(state.draft, tab))
  const chordsLaidOut = useStore(store, (state) => layoutOf(state.draft, tab).chords)
  const chordSymbols = chordsInView && chordsLaidOut
  const cues = useStore(
    store,
    useEqualSelection(
      (state) => notationLayoutOf(layoutOf(state.draft, tab), words).cues ?? NO_CUES,
    ),
  )
  useLayerInSight(store, chordSymbols, hidden)
  const close = useLatestCallback(useCloseTo(target))
  const title =
    useStore(store, (state) => state.draft.title) ??
    (target.kind === 'song' ? target.music.title : entryTitles(target.entry, locale).primary)

  const takes = useEditorTakes(target, store, title, () => setMenu(false))
  const recording = takes.stage !== 'idle'

  const away = menu || creditsFrom !== null || (takes.open && !recording)
  const playback = useEditorPlayback(store, target.id, staves)
  const edits = useHeardEdits(store, playback.sounding)
  const { dispatch } = edits
  const play = useLatestCallback((key: Midi) => {
    if (away || recording || ownsKeys(document.activeElement)) return
    store.dispatch({ type: 'key', key, time: performance.now(), together })
  })
  useMidiKeyDown(play)
  const letters = usePianoLetters(editorKeys.letters === 'piano', play)

  useMidiCommands({
    play: playback.togglePlay,
    next: () => dispatch({ type: 'move', by: 'bar', direction: 1, extend: false }),
    previous: () => dispatch({ type: 'move', by: 'bar', direction: -1, extend: false }),
    undo: () => dispatch({ type: 'undo' }),
  })
  const pageStarts = useRef<() => readonly number[]>(() => [])
  const onPage = useCallback((starts: () => readonly number[]) => {
    pageStarts.current = starts
  }, [])
  const exportBars = useBarsPicture(store, title, tab)
  const run = useEditorCommands(store, {
    edits,
    playback,
    page: { lasso, setLasso, setGoingTo, setDialog, openField, transposing, hidden },
    pageStarts,
    exportBars,
    letters,
    away,
    stopTake: recording ? takes.stop : null,
  })
  const { heard, transport, playing, togglePlay, replay } = playback
  const { keysType } = letters
  const actions = useMemo(
    () => ({
      dispatch,
      play,
      togglePlay,
      replay,
      goToStart: () => store.dispatch({ type: 'place', tick: 0, layer: store.getState().layer }),
      close,
      dismissUnsaved,
      goToBar,
      run,
      keysType,
    }),
    [store, dispatch, play, togglePlay, replay, close, dismissUnsaved, goToBar, run, keysType],
  )
  const notationsShown = useLatestCallback(openNotations)
  const view = useMemo(
    () => ({
      chordSymbols,
      lyrics,
      fingers,
      menu,
      setMenu,
      menuPlace,
      setMenuPlace,
      credits: creditsFrom,
      setCredits,
      layout,
      hidden,
      transposing,
      cues,
      field,
      openField,
      openNotations: notationsShown,
      onPage,
      goingTo,
      setGoingTo,
      lasso,
      setLasso,
      dialog,
      setDialog,
    }),
    [
      chordSymbols,
      lyrics,
      fingers,
      menu,
      menuPlace,
      creditsFrom,
      setCredits,
      layout,
      hidden,
      transposing,
      cues,
      field,
      openField,
      notationsShown,
      onPage,
      goingTo,
      lasso,
      dialog,
    ],
  )
  const ver = 'ver' in target ? target.ver : undefined
  const { id, kind } = target
  const meta = useMemo(
    () => ({ id, title, playing, kind, ...(ver ? { ver } : {}), unsaved }),
    [id, title, playing, kind, ver, unsaved],
  )
  return { store, takes, heard, transport, actions, view, meta }
}
