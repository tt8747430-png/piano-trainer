import { useStore } from 'zustand'
import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import {
  entryTitles,
  sameMusic,
  useHistoryStoreApi,
  usePiecesStoreApi,
  useSongsRepository,
  barAt,
  barsOf,
  readDraft,
  musicToSave,
} from '@/entities/piece'
import {
  selectEditorMode,
  selectPlayback,
  selectPractice,
  selectScoreView,
  useSettings,
  useSettingsStoreApi,
  CHORD_WINDOW_MS,
  selectMidi,
} from '@/entities/settings'
import { useMidiCommands, useMidiKeyDown, hiddenStaves } from '@/features/playback'
import {
  saveMusic,
  createEditorStore,
  shownRows,
  type EditorAction,
  recordMoment,
} from '@/features/edit-score'
import { setEditorMode } from '@/features/preferences'
import { useLocale } from '@/shared/i18n'
import {
  LANDSCAPE_PHONE,
  PHONE_UPRIGHT,
  type SheetView,
  SLOT_HOOK,
  useMediaQuery,
  useSetSearch,
  useUp,
  useWakeLock,
} from '@/shared/lib'
import type { Midi, Tick } from '@/shared/lib/music'
import {
  audibleHands,
  beatGroupSounds,
  chordSounds,
  schedule,
  type Scheduled,
} from '@/shared/lib/schedule'
import { usePlay, usePlayback, useServices } from '@/shared/lib/services'
import { inPopUp, isTyping, takesKey } from '@/shared/lib/shortcuts'
import { arrangeDraft } from './arrange-draft'
import { printedBarStart } from './caret-said'
import { playedFrom, writtenTicks } from './written-ticks'
import type { ScoreEditorValue } from './editor-context'
import type { EditSearch } from './edit-search'
import { savedMusic, savingTo, type EditorTarget } from './editor-target'
import { layerInSight, rowsInSight } from './rows-in-sight'
import { shortcutOf, TOOL_SHORTCUTS, type EditorShortcut, type Tool } from './shortcuts'
import { fieldOf } from './fields'
import { useEditorKeys } from './use-editor-keys'
import type { CreditsFrom } from './editor-context'
import { heardEdit, heardLevel } from './heard-edit'
import { useEditorTakes } from './use-editor-takes'
import { useEditorStaves } from './use-editor-staves'
import { heardSounds } from './heard-staves'
import { useOpenField } from './use-open-field'
import { usePianoLetters } from './use-piano-letters'
import type { PlayHandle } from '@/shared/api/audio'

const MODAL_OPEN = `${SLOT_HOOK.is('dialog-content')}, ${SLOT_HOOK.is('alert-dialog-content')}`
const OWN_ARROWS = '[role="radiogroup"], [role="slider"], [data-slot="keys-scroller"]'
const ARROWS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'])
const STOPS_A_TAKE = new Set([' ', 'Escape'])
const PRESSES = new Set([' ', 'Enter'])
const REPEATS: ReadonlySet<EditorShortcut['type']> = new Set([
  'pitch',
  'move',
  'chordNote',
  'staff',
  'voiceStep',
  'step',
  'shift',
  'lengthen',
  'markStep',
  'swap',
  'delete',
  'scrub',
  'advance',
  'undo',
  'redo',
])

const ownsKeys = (target: EventTarget | null) => isTyping(target) || inPopUp(target)
const HAIRPINS = new Set(['cresc', 'dim', 'messa', 'messaDown'])

function useCloseTo(target: EditorTarget): () => void {
  const up = useUp()
  return target.kind === 'example' ? target.close : up
}

export function useScoreEditor(
  target: EditorTarget,
  bar?: number,
  credits = false,
): ScoreEditorValue {
  useWakeLock()
  const pieces = usePiecesStoreApi()
  const songs = useSongsRepository()
  const moments = useHistoryStoreApi()
  const locale = useLocale()
  const editorKeys = useEditorKeys()
  const shown = useSettings(selectScoreView)
  const upright = useMediaQuery(PHONE_UPRIGHT)
  const sideways = useMediaQuery(LANDSCAPE_PHONE)
  const phone = upright || sideways
  const [phoneLayout, setPhoneLayout] = useState<SheetView>('panorama')
  const own = useMemo(
    () => (phone ? { layout: phoneLayout, onLayout: setPhoneLayout } : null),
    [phone, phoneLayout],
  )
  const fingers = useSettings((state) => selectPractice(state).fingerNumbers)
  const together = useSettings((state) => CHORD_WINDOW_MS[selectMidi(state).chordWindow])
  const [saved] = useState(() => ({ music: target.music }))
  const [unsaved, setUnsaved] = useState(false)
  const settings = useSettingsStoreApi()
  const [startMode] = useState(() => selectEditorMode(settings.getState()))
  const [store] = useState(() =>
    createEditorStore(
      readDraft(target.music),
      (draft) => {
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
        if (!now || sameMusic(now, saved.music)) return
        saved.music = now
        store.replace(readDraft(now))
      }),
    [pieces, songs, store, target, saved],
  )
  const setSearch = useSetSearch<EditSearch>()
  const goToBar = useCallback(
    (printed: number) => {
      const tick = printedBarStart(store.getState().draft, printed)
      if (tick !== null) store.dispatch({ type: 'place', tick, layer: store.getState().layer })
    },
    [store],
  )
  const [goingTo, setGoingTo] = useState(false)
  const [lasso, setLasso] = useState(false)
  const openAt = useEffectEvent((printed: number) => {
    goToBar(printed)
    setSearch({ bar: undefined })
  })
  useEffect(() => {
    if (bar !== undefined) openAt(bar)
  }, [bar])
  const playback = usePlayback<'piece'>()
  const { audio } = useServices()
  const [staves] = useEditorStaves()
  const hidden = useMemo(() => hiddenStaves(staves), [staves])
  const [menu, setMenu] = useState(false)
  const [creditsFrom, setCredits] = useState<CreditsFrom | null>(credits ? 'score' : null)
  useEffect(() => {
    if (credits) setSearch({ credits: undefined })
  }, [credits, setSearch])
  const fieldsShown = useMemo(
    () => ({ chordSymbols: shown.chordSymbols, lyrics: shown.lyrics, fingers }),
    [shown.chordSymbols, shown.lyrics, fingers],
  )
  const { field, openField } = useOpenField(store, fieldsShown)
  const close = useCloseTo(target)
  const title =
    useStore(store, (state) => state.draft.title) ??
    (target.kind === 'song' ? target.music.title : entryTitles(target.entry, locale).primary)

  const takes = useEditorTakes(target, store, title)
  const recording = takes.stage !== 'idle'

  const away = menu || creditsFrom !== null || (takes.open && !recording)
  const sound = usePlay()
  const hearing = useRef({ playing: false })
  const playingNow = playback.playing !== null
  useEffect(() => {
    hearing.current = { playing: playingNow }
  }, [playingNow])
  const dispatch = useCallback(
    (action: EditorAction) => {
      const before = store.getState()
      store.dispatch(action)
      const { hearNotes, hearChord, hearFixed } = settings.getState().scoreView
      if (hearing.current.playing || !hearNotes) return
      const after = store.getState()
      const keys = heardEdit(action, before, after, hearChord)
      if (keys.length > 0)
        sound(chordSounds(keys, { arpeggio: false, level: hearFixed ? 1 : heardLevel(after) }))
    },
    [store, sound, settings],
  )
  const play = useCallback(
    (key: Midi) => {
      const focus = document.activeElement
      if (away || recording || ownsKeys(focus)) return
      store.dispatch({ type: 'key', key, time: performance.now(), together })
    },
    [store, recording, away, together],
  )
  useMidiKeyDown(play)
  const letters = usePianoLetters(editorKeys.letters === 'piano', play)

  const scrub = (direction: -1 | 1) => {
    const { draft, caret, layer } = store.getState()
    const arranged = arrangeDraft(draft)
    const groups = arranged.beatGroups
    const index =
      direction > 0
        ? groups.findIndex((group) => group.tick > caret)
        : groups.findLastIndex((group) => group.tick < caret)
    const group = groups[index]
    if (!group) return
    store.dispatch({ type: 'place', tick: group.tick, layer })
    sound(beatGroupSounds(arranged, index, { tempo: draft.tempo, hands: audibleHands('both') }))
  }

  const [pass, setPass] = useState<Scheduled | null>(null)
  const [speed, setSpeed] = useState(1)
  const [click, setClick] = useState(false)
  const [looping, setLooping] = useState(false)
  const { countdown, repeats, repeatsAfterJump, espressivo, rubato, balance, finalGap } =
    useSettings(selectPlayback)
  const [written, setWritten] = useState<((tick: Tick) => Tick) | null>(null)
  const startedAt = useRef<Tick | null>(null)
  const sounds = () => {
    const { draft, caret, selection } = store.getState()
    if (musicToSave(draft) === null) return []
    const bar = barAt(draft, caret)
    startedAt.current = caret
    const span = selection
      ? {
          from: Math.min(selection.anchor.from, selection.head.from),
          to: Math.max(selection.anchor.to, selection.head.to),
        }
      : { from: bar.start, to: barsOf(draft)[bar.index + 1]?.start ?? Number.MAX_SAFE_INTEGER }
    const unfold = repeats && !looping
    const arranged = arrangeDraft(draft, { unfold, again: repeatsAfterJump })
    const live = pieces.getState().liveTempo?.[target.id]
    const performance = live?.on ? { ...arranged, liveTempo: live.beats } : arranged
    const played = schedule(performance, {
      tempo: draft.tempo * speed,
      hands: audibleHands('both'),
      fromTick: looping
        ? span.from
        : unfold
          ? playedFrom(performance, bar.index, bar.start)
          : bar.start,
      ...(looping ? { toTick: span.to } : {}),
      countIn: countdown !== 'none',
      metronome: click,
      espressivo,
      rubato,
      balance,
      finalGap,
    })
    setPass(played)
    setWritten(() =>
      unfold
        ? writtenTicks(
            performance,
            barsOf(draft).map((each) => each.start),
          )
        : null,
    )
    return heardSounds(played.sounds, staves)
  }
  const wanted = useRef(false)
  const togglePlay = () => {
    wanted.current = playback.playing !== 'piece'
    playback.toggle('piece', sounds)
  }
  const replay = () => {
    const from = startedAt.current
    if (from === null) return togglePlay()
    store.dispatch({ type: 'place', tick: from, layer: store.getState().layer })
    wanted.current = true
    playback.start('piece', sounds())
  }
  const playFromStart = () => {
    store.dispatch({ type: 'place', tick: 0, layer: store.getState().layer })
    wanted.current = true
    playback.start('piece', sounds())
  }
  useMidiCommands({
    play: togglePlay,
    next: () => dispatch({ type: 'move', by: 'bar', direction: 1, extend: false }),
    previous: () => dispatch({ type: 'move', by: 'bar', direction: -1, extend: false }),
    undo: () => dispatch({ type: 'undo' }),
  })
  const { handle } = playback
  const lastPass = useRef<PlayHandle | null>(null)
  useEffect(() => {
    if (handle) lastPass.current = handle
  }, [handle])
  const onSounding = useEffectEvent(() => {
    const ended = lastPass.current !== null && !audio.isPlaying(lastPass.current)
    if (!ended || !wanted.current) return
    lastPass.current = null
    if (looping) playback.start('piece', sounds())
    else wanted.current = false
  })
  useEffect(() => audio.onSounding(onSounding), [audio])
  const heard = useMemo(
    () => (handle && pass ? { handle, pass, ...(written ? { written } : {}) } : null),
    [handle, pass, written],
  )

  const perform = (shortcut: EditorShortcut): boolean => {
    if (shortcut.type === 'play') {
      togglePlay()
      return true
    }
    if (shortcut.type === 'replay') {
      if (playback.playing === 'piece') togglePlay()
      else replay()
      return true
    }
    if (shortcut.type === 'playFromStart') {
      if (playback.playing === 'piece') togglePlay()
      else playFromStart()
      return true
    }
    if (shortcut.type === 'goTo') {
      setGoingTo(true)
      return true
    }
    if (shortcut.type === 'scrub') {
      if (!hearing.current.playing) scrub(shortcut.direction)
      return true
    }
    if (shortcut.type === 'field') {
      openField(fieldOf(shortcut.field))
      return true
    }
    if (shortcut.type === 'stop') {
      const { growing } = store.getState()
      const stops =
        growing !== null &&
        (shortcut.what === 'slur' ? growing.line === 'slur' : HAIRPINS.has(growing.line))
      if (stops) dispatch({ type: 'line', line: growing.line })
      return true
    }
    if (shortcut.type === 'escape') {
      if (lasso) {
        setLasso(false)
        return true
      }
      if (store.getState().caretShown) {
        dispatch({ type: 'noteInput', on: false })
        return true
      }
      return perform({ type: 'deselect' })
    }
    if (shortcut.type === 'deselect') {
      const { selection, chordNote, grace } = store.getState()
      if (selection === null && chordNote === null && !grace) return false
    }
    dispatch(shortcut)
    return true
  }
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.isComposing || away) return
    if (recording) {
      if (ownsKeys(event.target)) return
      if (!STOPS_A_TAKE.has(event.key)) return
      event.preventDefault()
      takes.stop()
      return
    }
    if (!(event.target instanceof Element)) return
    if (ownsKeys(event.target)) return
    if (document.querySelector(MODAL_OPEN)) return
    if (ARROWS.has(event.key) && event.target.closest(OWN_ARROWS)) return
    if (PRESSES.has(event.key) && takesKey(event.target)) return
    if (letters.typed(event)) return
    const { layer, caretShown, selection } = store.getState()
    const plain = !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey
    const shortcut: EditorShortcut | null =
      event.key === ' ' && plain
        ? editorKeys.letters === 'dorico' && caretShown && layer !== 'chords'
          ? { type: 'advance' }
          : { type: 'play' }
        : shortcutOf(event, { layer, caretShown, selecting: selection !== null }, editorKeys)
    if (!shortcut) return
    if (event.repeat && !REPEATS.has(shortcut.type)) {
      event.preventDefault()
      return
    }
    if (perform(shortcut)) event.preventDefault()
  })
  const runTool = (tool: Tool) => {
    perform(TOOL_SHORTCUTS[tool].does)
  }
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])

  useEffect(() => {
    let from = store.getState().layer
    const keepInSight = () => {
      const { layer, draft } = store.getState()
      const to = layerInSight(
        shownRows(draft),
        rowsInSight(draft, { chordSymbols: shown.chordSymbols, hidden }),
        from,
        layer,
      )
      from = to
      if (to !== layer) store.dispatch({ type: 'layer', layer: to })
    }
    keepInSight()
    return store.subscribe(keepInSight)
  }, [store, shown, hidden])

  return {
    store,
    takes,
    heard,
    transport: {
      speed,
      setSpeed,
      click,
      setClick,
      looping,
      toggleLoop: () => setLooping((on) => !on),
    },
    actions: {
      dispatch,
      play,
      togglePlay,
      replay,
      goToStart: () => store.dispatch({ type: 'place', tick: 0, layer: store.getState().layer }),
      close,
      dismissUnsaved: () => setUnsaved(false),
      goToBar,
      runTool,
      keysType: letters.keysType,
    },
    view: {
      chordSymbols: shown.chordSymbols,
      lyrics: shown.lyrics,
      fingers,
      menu,
      setMenu,
      credits: creditsFrom,
      setCredits,
      layout: own?.layout ?? shown.layout,
      own,
      hidden,
      field,
      openField,
      goingTo,
      setGoingTo,
      lasso,
      setLasso,
    },
    meta: {
      id: target.id,
      title,
      playing: playback.playing === 'piece',
      kind: target.kind,
      ...('ver' in target && target.ver ? { ver: target.ver } : {}),
      unsaved,
    },
  }
}
