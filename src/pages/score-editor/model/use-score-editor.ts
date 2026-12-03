import { useStore } from 'zustand'
import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import { entryTitles, sameMusic, useHistoryStoreApi, usePiecesStoreApi } from '@/entities/piece'
import {
  selectEditorMode,
  selectPlayback,
  selectPractice,
  selectScoreView,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { useMidiKeyDown } from '@/features/connect-midi'
import { saveMusic } from '@/features/edit-piece'
import { setEditorMode } from '@/features/set-preference'
import { hiddenStaves } from '@/features/practice'
import {
  barAt,
  barsOf,
  createEditorStore,
  readDraft,
  musicToSave,
  shownRows,
  type EditorAction,
  recordMoment,
} from '@/features/score-editor'
import { useLocale } from '@/shared/i18n'
import {
  PHONE_UPRIGHT,
  useMediaQuery,
  useSetSearch,
  useUp,
  useWakeLock,
  type SheetView,
} from '@/shared/lib'
import type { Midi } from '@/shared/lib/music'
import { audibleHands, chordSounds, schedule, type Scheduled } from '@/shared/lib/schedule'
import { usePlay, usePlayback, useServices } from '@/shared/lib/services'
import { inPopUp, isTyping } from '@/shared/lib/shortcuts'
import { arrangeDraft } from './arrange-draft'
import type { ScoreEditorValue } from './editor-context'
import type { EditSearch } from './edit-search'
import { savedMusic, savingTo, type EditorTarget } from './editor-target'
import { layerInSight, rowsInSight } from './rows-in-sight'
import { shortcutOf } from './shortcuts'
import { fieldOf } from './fields'
import type { CreditsFrom } from './editor-context'
import { heardEdit } from './heard-edit'
import { useEditorTakes } from './use-editor-takes'
import { useEditorStaves } from './use-editor-staves'
import { heardSounds } from './heard-staves'
import { useOpenField } from './use-open-field'
import type { PlayHandle } from '@/shared/api/audio'

/** Where every key press is the field's or the open popup's own, not the editor's. */
const OWN_KEYS =
  'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="dialog"], [role="listbox"], [role="menu"]'
/** Where the arrows, Home and End move the control's own choice or focus (the segments, a slider, the keys). */
const OWN_ARROWS = '[role="radiogroup"], [role="slider"], [data-slot="keys-scroller"]'
const ARROWS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'])
/** The keys that stop a take: everything else waits until it has stopped. */
const STOPS_A_TAKE = new Set([' ', 'Escape'])

/** Close: up to the piece's page on its shelf (rule 26); an example back into its lesson's draft. */
function useCloseTo(target: EditorTarget): () => void {
  const up = useUp()
  return target.kind === 'example' ? target.close : up
}

/**
 * The score editor's visit: its store over the target's draft, saving each change; keys from
 * the keyboard, the computer keyboard and MIDI written at the caret; the shortcuts; Play; and the
 * takes (ADR 0028): while one records, its keys write nothing and Space or Escape stops it.
 * Opened at `bar` (as printed), the caret starts there.
 */
export function useScoreEditor(
  target: EditorTarget,
  bar?: number,
  credits = false,
): ScoreEditorValue {
  // The screen stays on while this screen is open: a phone on the stand does not lock mid-song.
  useWakeLock()
  const pieces = usePiecesStoreApi()
  const moments = useHistoryStoreApi()
  const locale = useLocale()
  // How the score is shown is the View's, the Player's too (ADR 0115, 0114): its layout (the music
  // stands still between Practise and Edit), its words (ADR 0097), staves, chord symbols and fingers.
  const shown = useSettings(selectScoreView)
  // A phone held upright opens on Panorama, its own layout while the editor is open (the Editor board).
  const upright = useMediaQuery(PHONE_UPRIGHT)
  const [phoneLayout, setPhoneLayout] = useState<SheetView>('panorama')
  const own = useMemo(
    () => (upright ? { layout: phoneLayout, onLayout: setPhoneLayout } : null),
    [upright, phoneLayout],
  )
  const fingers = useSettings((state) => selectPractice(state).fingerNumbers)
  /** The music last saved here, or read: what the store holds unless another tab saved since. */
  const [saved] = useState(() => ({ music: target.music }))
  // A change the song's music cannot be written with: said so, the music last saved kept, until a
  // change saves or the notice is closed.
  const [unsaved, setUnsaved] = useState(false)
  // The mode the editor writes in, as it was left (R31-E): the palette's Input mode switches it.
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
          // The learner's own music keeps its Version history (the boards' HISTVIEW).
          recordMoment(moments, target.id, target.music, music, Date.now())
        }
      },
      startMode,
    ),
  )
  // The mode kept as it is left (R31-E): Chord is chosen for a moment, never a way to open.
  useEffect(
    () =>
      store.subscribe(({ mode }, was) => {
        if (mode !== was.mode && mode !== 'chord') setEditorMode(settings, mode)
      }),
    [store, settings],
  )
  // The same music changed in another tab: the editor opens on it, so its next change does not
  // write over what was written there.
  useEffect(
    () =>
      pieces.subscribe((state) => {
        const now = savedMusic(state, target)
        if (!now || sameMusic(now, saved.music)) return
        saved.music = now
        store.replace(readDraft(now))
      }),
    [pieces, store, target, saved],
  )
  // Opened at a bar (Edit from the Player's cursor, ADR 0115): the caret goes to its start, once,
  // and the URL forgets it.
  const setSearch = useSetSearch<EditSearch>()
  // The caret to a bar's first beat by its printed number, on the row it is on (Go to bar, ⌘G).
  const goToBar = useCallback(
    (printed: number) => {
      const placed = barsOf(store.getState().draft)[printed - 1]
      if (placed)
        store.dispatch({ type: 'place', tick: placed.start, layer: store.getState().layer })
    },
    [store],
  )
  const [goingTo, setGoingTo] = useState(false)
  const openAt = useEffectEvent((printed: number) => {
    goToBar(printed)
    setSearch({ bar: undefined })
  })
  useEffect(() => {
    if (bar !== undefined) openAt(bar)
  }, [bar])
  const playback = usePlayback<'piece'>()
  const { audio } = useServices()
  // The staves heard and in sight (A40): the Instruments' All, S and eye, the Player's `staves`.
  const [staves] = useEditorStaves()
  const hidden = useMemo(() => hiddenStaves(staves), [staves])
  // ☰ on a phone (R74, the Editor board's PHMENU), open or shut: Credits' Back reopens it.
  const [menu, setMenu] = useState(false)
  // Credits open over the score (item 23, Flat's Edit Score Credits): where the song's page's pencil
  // opened the editor too, and the URL forgets it.
  const [creditsFrom, setCredits] = useState<CreditsFrom | null>(credits ? 'score' : null)
  useEffect(() => {
    if (credits) setSearch({ credits: undefined })
  }, [credits, setSearch])
  // The field open over the sheet, typing a chord symbol, a syllable or fingers where they print
  // (ADR 0096), each where the View shows it.
  const fieldsShown = useMemo(
    () => ({ chordNames: shown.chordNames, lyrics: shown.lyrics, fingers }),
    [shown.chordNames, shown.lyrics, fingers],
  )
  const { field, openField } = useOpenField(store, fieldsShown)
  const close = useCloseTo(target)
  // The learner's own title, saved with the music (ADR 0114); else the catalog's, in their language.
  const title =
    useStore(store, (state) => state.draft.title) ??
    (target.kind === 'song' ? target.music.title : entryTitles(target.entry, locale).primary)

  const takes = useEditorTakes(target.id, store, title)
  const recording = takes.stage !== 'idle'

  // ☰ or Credits open: their rows and fields have the keys, and nothing is written at a caret under them.
  const away = menu || creditsFrom !== null
  // A note heard as it is chosen or its pitch moved (round 28), the editor's preference; never over
  // Play, which it would cut off.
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
      if (hearing.current.playing) return
      const keys = heardEdit(action, before, store.getState())
      if (keys.length > 0) sound(chordSounds(keys, { arpeggio: false }))
    },
    [store, sound],
  )
  const play = useCallback(
    (key: Midi) => {
      // A MIDI key writes only where the computer's keys would: never into the music behind an open
      // sheet, or while a field (a chord typed, a name) has the focus.
      const focus = document.activeElement
      if (away || recording || isTyping(focus) || inPopUp(focus)) return
      store.dispatch({ type: 'key', key, time: performance.now() })
    },
    [store, recording, away],
  )
  useMidiKeyDown(play)

  // What Play plays, kept while it sounds: the playhead follows it, apart from the caret (ADR 0096).
  const [pass, setPass] = useState<Scheduled | null>(null)
  // The band's transport in Edit (R74, EditorLaptop): Playback speed, the click, and Loop, which repeats
  // the notes chosen or else the caret's bar (the editor loops its selection, the feedback log).
  const [speed, setSpeed] = useState(1)
  const [click, setClick] = useState(false)
  const [looping, setLooping] = useState(false)
  const { countdown } = useSettings(selectPlayback)
  const sounds = () => {
    const { draft, caret, selection } = store.getState()
    const bar = barAt(draft, caret)
    const span = selection
      ? {
          from: Math.min(selection.anchor.from, selection.head.from),
          to: Math.max(selection.anchor.to, selection.head.to),
        }
      : { from: bar.start, to: barsOf(draft)[bar.index + 1]?.start ?? Number.MAX_SAFE_INTEGER }
    const played = schedule(arrangeDraft(draft), {
      tempo: draft.tempo * speed,
      hands: audibleHands('both'),
      fromTick: looping ? span.from : bar.start,
      ...(looping ? { toTick: span.to } : {}),
      countIn: countdown !== 'none',
      metronome: click,
    })
    setPass(played)
    return heardSounds(played.sounds, staves)
  }
  // Played on purpose: a loop starts again as its pass ends, until Stop.
  const wanted = useRef(false)
  const togglePlay = () => {
    wanted.current = playback.playing !== 'piece'
    playback.toggle('piece', sounds)
  }
  // The pass's end is the audio port's to tell: a loop starts again from its signal, never from a render.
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
  const heard = useMemo(() => (handle && pass ? { handle, pass } : null), [handle, pass])

  // The editor reads its keys layer by layer (`shortcutOf`), and lists them for the sheet
  // (`useEditorShortcutList`); a key another listener took, or one an IME is composing, is not its.
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.isComposing || away) return
    if (recording) {
      // The recording strip's settings keep their own keys: Escape closes them, Space turns a switch.
      if (event.target instanceof Element && event.target.closest(OWN_KEYS)) return
      if (!STOPS_A_TAKE.has(event.key)) return
      event.preventDefault()
      takes.stop()
      return
    }
    if (!(event.target instanceof Element)) return
    if (event.target.closest(OWN_KEYS)) return
    if (ARROWS.has(event.key) && event.target.closest(OWN_ARROWS)) return
    // Space plays from the caret and stops, as the Player's and Flat's and Dorico's (F3); on a
    // control it is that control's.
    if (
      event.key === ' ' &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey &&
      !event.shiftKey &&
      !event.target.closest(
        'button,input,textarea,select,[role=switch],[role=radio],[contenteditable]',
      )
    ) {
      event.preventDefault()
      togglePlay()
      return
    }
    const shortcut = shortcutOf(event, store.getState().layer)
    if (!shortcut) return
    if (shortcut.type === 'goTo') {
      event.preventDefault()
      setGoingTo(true)
      return
    }
    if (shortcut.type === 'field') {
      event.preventDefault()
      openField(fieldOf(shortcut.field))
      return
    }
    // Escape with nothing chosen is the screen's (a sheet's, a menu's), not the editor's.
    if (shortcut.type === 'deselect') {
      const { selection, chordNote, grace } = store.getState()
      if (selection === null && chordNote === null && !grace) return
    }
    event.preventDefault()
    dispatch(shortcut)
  })
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])

  // The caret writes only in a row in sight (ADR 0114, 0097): a row the View hides (the chord
  // symbols, a staff) is stepped over the way the caret was going, else it stays; a row put out of
  // sight under it sends it to the staff under it. Now, and whenever a step, an Undo or a Redo would
  // bring it back there.
  useEffect(() => {
    let from = store.getState().layer
    const keepInSight = () => {
      const { layer, draft } = store.getState()
      const to = layerInSight(
        shownRows(draft),
        rowsInSight(draft, { chordNames: shown.chordNames, hidden }),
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
      goToStart: () => store.dispatch({ type: 'place', tick: 0, layer: store.getState().layer }),
      close,
      dismissUnsaved: () => setUnsaved(false),
      goToBar,
    },
    view: {
      // The chord symbols shown or not are the View's (ADR 0114).
      chordNames: shown.chordNames,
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
    },
    meta: {
      id: target.id,
      title,
      playing: playback.playing === 'piece',
      kind: target.kind,
      unsaved,
    },
  }
}
