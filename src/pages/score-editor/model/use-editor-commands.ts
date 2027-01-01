import {
  useCallback,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  type RefObject,
} from 'react'
import {
  commandDoes,
  commandOf,
  commandState,
  extraNotesIn,
  undoableEditOf,
  useEditorKeys,
  type CommandId,
  type CommandVia,
  type EditorAction,
  type EditSearch,
  type PageAct,
  type ScoreEditorValue,
  type FieldKind,
  type SheetField,
  writtenShift,
} from '@/features/edit-score'
import { useTranslation } from 'react-i18next'
import { useSetSearch } from '@/shared/lib'
import { inPopUp, isTyping, SLOT_HOOK, takesArrows, takesKey } from '@piano/ui/lib'
import { alignDynamics } from './align-dynamics'
import { keyHitOf, type KeyHit } from './keyboard'
import type { useEditorPlayback } from './use-editor-playback'
import type { useHeardEdits } from './use-heard-edits'
import type { usePianoLetters } from './use-piano-letters'

const fieldOf = (kind: FieldKind): SheetField => (kind === 'lyrics' ? { kind, verse: 0 } : { kind })

const MODAL_OPEN = `${SLOT_HOOK.is('dialog-content')}, ${SLOT_HOOK.is('alert-dialog-content')}`
const ARROWS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'])
const STOPS_A_TAKE = new Set([' ', 'Escape'])
const PRESSES = new Set([' ', 'Enter'])
const REPEATS: ReadonlySet<EditorAction['type'] | PageAct['type']> = new Set([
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

export const ownsKeys = (target: EventTarget | null) => isTyping(target) || inPopUp(target)
const HAIRPINS = new Set(['cresc', 'dim', 'messa', 'messaDown'])

export function useEditorCommands(
  store: ScoreEditorValue['store'],
  {
    edits: { dispatch, scrub },
    playback,
    page,
    pageStarts,
    exportBars,
    letters,
    away,
    stopTake,
  }: {
    edits: ReturnType<typeof useHeardEdits>
    playback: Pick<
      ReturnType<typeof useEditorPlayback>,
      'playing' | 'togglePlay' | 'replay' | 'playFromStart'
    >
    page: Pick<
      ScoreEditorValue['view'],
      'lasso' | 'setLasso' | 'setGoingTo' | 'setDialog' | 'openField' | 'transposing' | 'hidden'
    >
    pageStarts: RefObject<() => readonly number[]>
    exportBars: () => void
    letters: ReturnType<typeof usePianoLetters>
    away: boolean
    stopTake: (() => void) | null
  },
) {
  const { t } = useTranslation('editor')
  const editorKeys = useEditorKeys()
  const setSearch = useSetSearch<EditSearch>()
  const act = (does: PageAct): boolean => {
    switch (does.type) {
      case 'play':
        playback.togglePlay()
        return true
      case 'replay':
        if (playback.playing) playback.togglePlay()
        else playback.replay()
        return true
      case 'playFromStart':
        if (playback.playing) playback.togglePlay()
        else playback.playFromStart()
        return true
      case 'goTo':
        page.setGoingTo(true)
        return true
      case 'scrub':
        scrub(does.direction)
        return true
      case 'field':
        page.openField(fieldOf(does.field))
        return true
      case 'stop': {
        const { growing } = store.getState()
        const stops =
          growing !== null &&
          (does.what === 'slur' ? growing.line === 'slur' : HAIRPINS.has(growing.line))
        if (stops) dispatch({ type: 'line', line: growing.line })
        return true
      }
      case 'escape':
        if (page.lasso) {
          page.setLasso(false)
          return true
        }
        if (store.getState().caretShown) {
          dispatch({ type: 'noteInput', on: false })
          return true
        }
        return edit({ type: 'deselect' })
      case 'lasso':
        page.setLasso(!page.lasso)
        return true
      case 'properties':
        setSearch({ properties: true })
        return true
      case 'transformScale':
      case 'mapPitches':
        page.setDialog(does.type)
        return true
      case 'removeExtraStaff': {
        const count = extraNotesIn(store.getState())
        undoableEditOf(store, dispatch)(
          () => edit({ type: 'removeExtraStaff' }, 'score/extra-staff-remove'),
          count === 0 ? t('extraStaff.removed') : t('extraStaff.removedWithNotes', { count }),
        )
        return true
      }
      case 'alignDynamics':
        alignDynamics(store.getState(), dispatch)
        return true
      case 'barsPicture':
        exportBars()
        return true
      case 'stepSystem':
        return edit({ type: 'stepSystem', starts: pageStarts.current(), by: does.by })
      case 'lockSystems':
        return edit({ type: 'lockSystems', starts: pageStarts.current() }, 'score/lock-systems')
      case 'hand':
      case 'zoomIn':
      case 'zoomOut':
      case 'scoreMenu':
        return false
    }
  }
  const edit = (action: EditorAction, command?: CommandId): boolean => {
    if (action.type === 'deselect') {
      const { selection, chordNote, grace } = store.getState()
      if (selection === null && chordNote === null && !grace) return false
    }
    const { draft, layer } = store.getState()
    dispatch(
      action.type === 'pitch' ? { ...action, shift: writtenShift(draft, layer, page) } : action,
      command,
    )
    return true
  }
  const run = (id: CommandId, via: CommandVia = 'keys'): boolean => {
    const command = commandOf(id)
    const at = { recording: stopTake !== null, lasso: page.lasso }
    if (
      via === 'keys' &&
      command.keys === undefined &&
      !commandState(id, store.getState(), at).enabled
    )
      return true
    const does = commandDoes(command, via)
    return 'edit' in does ? edit(does.edit, id) : act(does.page)
  }
  const latestRun = useRef(run)
  useLayoutEffect(() => {
    latestRun.current = run
  })
  const runCommand = useCallback(
    (id: CommandId, via?: CommandVia) => latestRun.current(id, via),
    [],
  )
  const perform = (hit: KeyHit): boolean =>
    'command' in hit ? run(hit.command) : 'edit' in hit ? edit(hit.edit) : act(hit.page)
  const typeOf = (hit: KeyHit): EditorAction['type'] | PageAct['type'] => {
    const does = 'command' in hit ? commandDoes(commandOf(hit.command), 'keys') : hit
    return 'edit' in does ? does.edit.type : does.page.type
  }
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.isComposing || away) return
    if (stopTake) {
      if (ownsKeys(event.target)) return
      if (!STOPS_A_TAKE.has(event.key)) return
      event.preventDefault()
      stopTake()
      return
    }
    if (!(event.target instanceof Element)) return
    if (ownsKeys(event.target)) return
    if (document.querySelector(MODAL_OPEN)) return
    if (ARROWS.has(event.key) && takesArrows(event.target)) return
    if (PRESSES.has(event.key) && takesKey(event.target)) return
    if (letters.typed(event)) return
    const { layer, caretShown, selection } = store.getState()
    const plain = !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey
    const hit: KeyHit | null =
      event.key === ' ' && plain
        ? editorKeys.letters === 'dorico' && caretShown && layer !== 'chords'
          ? { edit: { type: 'advance' } }
          : { page: { type: 'play' } }
        : keyHitOf(event, { layer, caretShown, selecting: selection !== null }, editorKeys)
    if (!hit) return
    if (event.repeat && !REPEATS.has(typeOf(hit))) {
      event.preventDefault()
      return
    }
    if (perform(hit)) event.preventDefault()
  })
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])

  return runCommand
}
