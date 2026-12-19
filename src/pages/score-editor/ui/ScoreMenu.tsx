import { useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useListFormat } from '@/shared/i18n'
import { useShallow } from 'zustand/react/shallow'
import {
  barNumber,
  copyTarget,
  notesOf,
  whyNoPaste,
  canPasteArticulations,
  canPasteIntoVoice,
  canPasteScaled,
  canSwapClip,
  canRemoveTime,
  undoSteps,
  spellNotes,
  VOICE_PAIRS,
  canDivide,
  DIVISIONS_MOST,
  type EditorAction,
  type MarkRef,
  type EditorState,
} from '@/features/edit-score'
import { layerStaff } from '@/entities/piece'
import { cn, SLOT_HOOK, useLongPress, useSetSearch } from '@/shared/lib'
import { NOTE_VOICES } from '@/shared/lib/music'
import { isSingleStaff, knownParagraphs, markIdsAt } from '@/shared/lib/notation'
import { modifierCaps, useShortcuts, useShortcutsPlatform } from '@/shared/lib/shortcuts'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from '@/shared/ui/primitives/dropdown-menu'
import type { EditSearch } from '../model/edit-search'
import { fieldOf } from '../model/fields'
import { toolCaps, type Tool } from '../model/shortcuts'
import { useEditorKeys } from '../model/use-editor-keys'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { MapPitchesDialog } from './MapPitchesDialog'
import { TransformScaleDialog } from './TransformScaleDialog'
import { useParagraphName } from './paragraph-names'

interface Point {
  readonly x: number
  readonly y: number
}

const HALF_SPACE = 90

const choosesThing = (state: EditorState) =>
  state.selection !== null ||
  state.chordNote !== null ||
  state.mark !== null ||
  (state.layer !== 'chords' &&
    notesOf(state.draft, state.layer).some((note) => note.startTick === state.caret))

function inside(chosen: string, { x, y }: Point) {
  return [...document.querySelectorAll(chosen)].some((element) => {
    const box = element.getBoundingClientRect()
    return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom
  })
}

function chooseUnder(target: Element, { x, y }: Point) {
  const at = { bubbles: true, cancelable: true, clientX: x, clientY: y, view: window }
  const pointer = {
    ...at,
    button: 0,
    buttons: 1,
    pointerId: 1,
    pointerType: 'mouse',
    isPrimary: true,
  }
  target.dispatchEvent(new PointerEvent('pointerdown', pointer))
  window.dispatchEvent(new PointerEvent('pointerup', { ...pointer, buttons: 0 }))
  target.dispatchEvent(new MouseEvent('click', { ...at, button: 0, detail: 1 }))
}

const UNDO_SHOWN = 12

export function ScoreMenu({ children }: { children: ReactNode }) {
  const { t } = useTranslation('editor')
  const list = useListFormat()
  const { store, actions, view, takes } = useScoreEditorContext()
  const [open, setOpen] = useState(false)
  const [byTouch, setByTouch] = useState(false)
  const setSearch = useSetSearch<EditSearch>()
  const [at, setAt] = useState<Point>({ x: 0, y: 0 })
  const [thing, setThing] = useState(false)
  const [scaling, setScaling] = useState(false)
  const [mapping, setMapping] = useState(false)
  const pointer = useRef('mouse')
  const copies = useEditorState(useShallow(copyTarget)) !== null
  const noPaste = useEditorState(whyNoPaste)
  const onDynamic = useEditorState((state) => state.mark?.kind === 'dynamic')
  const dynamics = useEditorState(
    useShallow((state) =>
      [state.mark, ...state.moreMarks].filter(
        (each): each is MarkRef => each !== null && each.kind === 'dynamic',
      ),
    ),
  )
  const align = () => {
    const drawn = dynamics.flatMap((mark) => {
      const element = document.querySelector(
        markIdsAt(layerStaff(mark.layer), mark.tick, 'dynamic')
          .map((id) => `[id="${id}"]`)
          .join(', '),
      )
      return element instanceof SVGGraphicsElement ? [{ mark, y: element.getBBox().y }] : []
    })
    const lowest = Math.max(...drawn.map(({ y }) => y))
    const moves = drawn
      .map(({ mark, y }) => ({ mark, by: Math.round((y - lowest) / HALF_SPACE) }))
      .filter(({ by }) => by !== 0)
    if (moves.length > 0) actions.dispatch({ type: 'offsets', moves })
  }
  const halves = useEditorState((state) => canPasteScaled(state, 'pasteHalf'))
  const pitched = useEditorState((state) => spellNotes(state).length > 0)
  const dividable = useEditorState(
    (state) =>
      state.layer !== 'chords' && isSingleStaff(state.layer) && canDivide(state.draft, state.layer),
  )
  const undoable = useEditorState((state) => state.past.length)
  const draft = useEditorState((state) => state.draft)
  const doubles = useEditorState((state) => canPasteScaled(state, 'pasteDouble'))
  const swaps = useEditorState(canSwapClip)
  const voices = useEditorState(canPasteIntoVoice)
  const articulations = useEditorState(canPasteArticulations)
  const removable = useEditorState(canRemoveTime)
  const caretLocked = useEditorState((state) => state.caretLocked)
  const bothStaves = useEditorState((state) => state.bothStaves)
  const mac = useShortcutsPlatform()
  const caps = modifierCaps(mac)
  const recording = takes.stage !== 'idle'
  const keys = (...parts: readonly string[]) => parts.join(mac ? '' : '+')
  const editorKeys = useEditorKeys()
  const toolKeys = (tool: Tool) => keys(...toolCaps(tool, editorKeys))
  const anchor = {
    getBoundingClientRect: () => DOMRect.fromRect({ x: at.x, y: at.y, width: 0, height: 0 }),
  }

  const openAt = (target: Element, point: Point) => {
    if (recording || target.closest('input, textarea, [role="dialog"]')) return false
    if (!inside(`${SLOT_HOOK.is('notes-chosen')}, .note-chosen`, point)) {
      chooseUnder(target, point)
      if (view.field === null) view.openField(null)
    }
    setAt(point)
    setThing(choosesThing(store.getState()))
    setByTouch(pointer.current === 'touch')
    setOpen(true)
    return true
  }

  const onContextMenu = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target
    if (!(target instanceof Element)) return
    if (pointer.current === 'touch') {
      if (!target.closest('input, textarea, [role="dialog"]')) event.preventDefault()
      return
    }
    if (openAt(target, { x: event.clientX, y: event.clientY })) event.preventDefault()
  }

  const touched = useRef<{ readonly target: Element; readonly point: Point } | null>(null)
  const held = useRef(false)
  const press = useLongPress({
    onLongPress: () => {
      const at = touched.current
      touched.current = null
      if (at) held.current = openAt(at.target, at.point)
    },
  })
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.nativeEvent.isTrusted) return
    pointer.current = event.pointerType
    held.current = false
    if (event.pointerType !== 'touch' || !event.isPrimary) return
    if (!(event.target instanceof Element)) return
    touched.current = { target: event.target, point: { x: event.clientX, y: event.clientY } }
    press.onPointerDown(event)
  }
  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    if (!held.current || !event.nativeEvent.isTrusted) return
    held.current = false
    event.preventDefault()
    event.stopPropagation()
  }

  const fromKeys = () => {
    if (recording) return
    const shown = [
      ...document.querySelectorAll(
        `${SLOT_HOOK.is('notes-chosen')}, .note-chosen, ${SLOT_HOOK.is('caret')}`,
      ),
    ].find((element) => element.getBoundingClientRect().width > 0)
    if (!shown) return
    const box = shown.getBoundingClientRect()
    setAt({ x: box.right, y: box.top })
    setThing(choosesThing(store.getState()))
    setOpen(true)
  }
  useShortcuts(t('scoreMenu.label'), [
    { label: t('scoreMenu.open'), combo: { code: 'F10', shift: true }, run: fromKeys },
    { label: t('scoreMenu.open'), combo: { code: 'ContextMenu' }, run: fromKeys, hidden: true },
  ])

  const item = (label: string, does: () => void, shortcut?: string, disabled = false) => (
    <DropdownMenuItem key={label} disabled={disabled} onClick={does}>
      {label}
      {shortcut ? <DropdownMenuShortcut>{shortcut}</DropdownMenuShortcut> : null}
    </DropdownMenuItem>
  )
  const act = (action: EditorAction) => () => actions.dispatch(action)
  const paragraphName = useParagraphName()
  const history = open && undoable > 0 ? undoSteps(store.getState(), UNDO_SHOWN) : []
  const stepName = ({ added, removed, bars }: (typeof history)[number]) => {
    const what = [
      ...(added > 0 ? [t('undoHistory.added', { count: added })] : []),
      ...(removed > 0 ? [t('undoHistory.removed', { count: removed })] : []),
    ]
    const said = what.length > 0 ? list(what) : t('undoHistory.changed')
    const bar = bars[0]
    return bar === undefined
      ? said
      : `${said} · ${t('undoHistory.bar', { bar: barNumber(draft, bar) })}`
  }
  const field = (kind: Parameters<typeof fieldOf>[0]) => () => view.openField(fieldOf(kind))
  const sub = (label: string, rows: ReactNode) => (
    <DropdownMenuSub key={label}>
      <DropdownMenuSubTrigger>{label}</DropdownMenuSubTrigger>
      <DropdownMenuSubContent className="w-auto min-w-65">{rows}</DropdownMenuSubContent>
    </DropdownMenuSub>
  )
  const paste = item(
    t('paste'),
    act({ type: 'clip', edit: 'paste' }),
    keys(caps.mod, 'V'),
    noPaste !== null,
  )
  const pasteScaled = [
    item(t('pasteHalf'), act({ type: 'clip', edit: 'pasteHalf' }), undefined, !halves),
    item(t('pasteDouble'), act({ type: 'clip', edit: 'pasteDouble' }), undefined, !doubles),
    item(t('pasteVoice1'), act({ type: 'clip', edit: 'pasteVoice1' }), undefined, !voices),
    item(t('pasteVoice2'), act({ type: 'clip', edit: 'pasteVoice2' }), undefined, !voices),
    item(t('pasteVoice3'), act({ type: 'clip', edit: 'pasteVoice3' }), undefined, !voices),
    item(t('pasteVoice4'), act({ type: 'clip', edit: 'pasteVoice4' }), undefined, !voices),
    item(t('pasteOssia'), act({ type: 'clip', edit: 'pasteOssia' }), undefined, !voices),
    item(
      t('pasteArticulations'),
      act({ type: 'clip', edit: 'pasteArticulations' }),
      undefined,
      !articulations,
    ),
  ]

  return (
    <div
      className="contents"
      onPointerDownCapture={onPointerDown}
      onPointerMoveCapture={press.onPointerMove}
      onPointerUpCapture={press.onPointerUp}
      onPointerCancelCapture={press.onPointerCancel}
      onClickCapture={onClick}
      onContextMenu={onContextMenu}
    >
      {children}
      <DropdownMenu
        open={open}
        onOpenChange={(next, details) => {
          if (!next && details.reason === 'outside-press' && held.current) return details.cancel()
          setOpen(next)
        }}
        modal={false}
      >
        <DropdownMenuContent
          anchor={anchor}
          side={byTouch ? 'bottom' : 'inline-end'}
          align="start"
          sideOffset={2}
          collisionAvoidance={{ side: 'flip', align: 'shift', fallbackAxisSide: 'none' }}
          aria-label={t('scoreMenu.label')}
          className={cn(
            'w-auto min-w-65',
            byTouch && '[&_[data-slot=dropdown-menu-shortcut]]:hidden',
          )}
        >
          {thing ? (
            <>
              <DropdownMenuGroup>
                {item(t('cut'), act({ type: 'clip', edit: 'cut' }), keys(caps.mod, 'X'), !copies)}
                {item(t('copy'), act({ type: 'clip', edit: 'copy' }), keys(caps.mod, 'C'), !copies)}
                {paste}
                {sub(t('scoreMenu.pasteSpecial'), [
                  ...pasteScaled,
                  item(t('swapClip'), act({ type: 'clip', edit: 'swap' }), undefined, !swaps),
                ])}
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                {sub(t('scoreMenu.notes'), [
                  item(
                    t('up'),
                    act({ type: 'shift', semitones: 1 }),
                    keys(caps.alt, caps.shift, '↑'),
                  ),
                  item(
                    t('down'),
                    act({ type: 'shift', semitones: -1 }),
                    keys(caps.alt, caps.shift, '↓'),
                  ),
                  item(
                    t('octaveUp'),
                    act({ type: 'shift', semitones: 12 }),
                    keys(caps.mod, caps.alt, '↑'),
                  ),
                  item(
                    t('octaveDown'),
                    act({ type: 'shift', semitones: -12 }),
                    keys(caps.mod, caps.alt, '↓'),
                  ),
                  item(t('shortcuts.tie'), act({ type: 'tie' }), toolKeys('tie')),
                  item(t('suppressPlayback'), act({ type: 'flag', flag: 'mute' })),
                  item(t('intoKey'), act({ type: 'intoKey' })),
                  item(t('crossUp'), act({ type: 'cross', to: 'above' }), toolKeys('crossUp')),
                  item(t('crossDown'), act({ type: 'cross', to: 'below' }), toolKeys('crossDown')),
                  item(t('cueSize'), act({ type: 'flag', flag: 'cue' })),
                  item(t('laissezVibrer'), act({ type: 'flag', flag: 'laissezVibrer' })),
                ])}
                {sub(t('scoreMenu.accidentals'), [
                  item(t('respell'), act({ type: 'respell' }), toolKeys('respell')),
                  item(t('courtesy'), act({ type: 'courtesy' }), toolKeys('courtesy')),
                  item(t('suppressCourtesy'), act({ type: 'flag', flag: 'uncautioned' })),
                  item(t('accidentals.doubleSharp'), act({ type: 'accidental', accidental: 2 })),
                  item(t('accidentals.doubleFlat'), act({ type: 'accidental', accidental: -2 })),
                  item(t('removeAccidentals'), act({ type: 'removeAccidentals' })),
                ])}
                {sub(t('scoreMenu.stemsBeams'), [
                  item(t('stemUp'), act({ type: 'stem', side: 'up' })),
                  item(t('stemDown'), act({ type: 'stem', side: 'down' })),
                  item(t('beams.join'), act({ type: 'beam', beam: 'join' })),
                  item(t('beams.break'), act({ type: 'beam', beam: 'break' })),
                  item(t('beams.start'), act({ type: 'beam', beam: 'start' })),
                  item(t('beams.secondary'), act({ type: 'beam', beam: 'secondary' })),
                  item(t('beams.featherAccel'), act({ type: 'flag', flag: 'featherAccel' })),
                  item(t('beams.featherRit'), act({ type: 'flag', flag: 'featherRit' })),
                  item(t('beams.centred'), act({ type: 'flag', flag: 'beamCentred' })),
                  item(t('beams.beamletLeft'), act({ type: 'flag', flag: 'beamletLeft' })),
                  item(t('beams.beamletRight'), act({ type: 'flag', flag: 'beamletRight' })),
                  item(t('beams.auto'), act({ type: 'beam', beam: null })),
                ])}
                {sub(t('scoreMenu.rhythm'), [
                  item(t('halve'), act({ type: 'scale', by: 0.5 })),
                  item(t('double'), act({ type: 'scale', by: 2 })),
                  item(t('regroup'), act({ type: 'regroup' })),
                  item(t('requantize'), act({ type: 'requantize' })),
                  item(t('forceDuration'), act({ type: 'flag', flag: 'forced' })),
                  item(t('extendToNext'), act({ type: 'meetNext', fit: 'extend' })),
                  item(t('shortenToNext'), act({ type: 'meetNext', fit: 'shorten' })),
                  item(
                    t('scissorsEvery'),
                    act({ type: 'scissors', every: true }),
                    toolKeys('scissorsEvery'),
                  ),
                  item(t('rhythmSlashes'), act({ type: 'rhythmSlash' })),
                ])}
                {sub(t('scoreMenu.transformations'), [
                  item(t('stepUp'), act({ type: 'step', steps: 1 })),
                  item(t('stepDown'), act({ type: 'step', steps: -1 })),
                  item(t('invert'), act({ type: 'invert' })),
                  item(t('retrograde'), act({ type: 'retrograde' })),
                  item(t('rotateLeft'), act({ type: 'rotate', by: 1 })),
                  item(t('rotateRight'), act({ type: 'rotate', by: -1 })),
                  item(t('transformScale.open'), () => setScaling(true), undefined, !pitched),
                  item(t('mapPitches.open'), () => setMapping(true), undefined, !pitched),
                  item(t('explode'), act({ type: 'explode' })),
                  item(t('implode'), act({ type: 'implode' })),
                ])}
                {sub(t('noteheads.label'), [
                  item(t('noteheads.normal'), act({ type: 'notehead', head: null })),
                  ...(['cross', 'slash', 'diamond', 'triangle', 'square'] as const).map((head) =>
                    item(t(`noteheads.${head}`), act({ type: 'notehead', head })),
                  ),
                ])}
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                {sub(t('scoreMenu.chordSymbols'), [
                  item(t('renameChord'), act({ type: 'renameChord' }), toolKeys('renameChord')),
                  item(t('chordBrackets'), act({ type: 'chordLook', look: 'bracketed' })),
                  item(t('hide'), act({ type: 'chordLook', look: 'hidden' })),
                  item(t('words.numeral'), act({ type: 'numeral' }), toolKeys('numeral')),
                  item(t('words.nashville'), act({ type: 'nashville' })),
                  item(t('realizeChords'), act({ type: 'realize' })),
                  item(t('nameChords'), act({ type: 'nameChords' })),
                  item(t('nameChordsEveryBar'), act({ type: 'nameChords', everyBar: true })),
                ])}
                {sub(t('scoreMenu.text'), [
                  item(t('words.text'), field('text'), toolKeys('annotation')),
                  item(t('words.boxed'), act({ type: 'textBox' })),
                  item(t('words.system'), act({ type: 'textSystem' }), toolKeys('textSystem')),
                  sub(
                    t('words.paragraphStyle'),
                    knownParagraphs([draft.styles]).map((style) =>
                      item(paragraphName(style), act({ type: 'paragraphStyle', style: style.id })),
                    ),
                  ),
                  item(t('words.bold'), act({ type: 'characterFlag', flag: 'bold' })),
                  item(t('words.italic'), act({ type: 'characterFlag', flag: 'italic' })),
                  item(t('words.underline'), act({ type: 'characterFlag', flag: 'underline' })),
                  item(t('words.strike'), act({ type: 'characterFlag', flag: 'strikethrough' })),
                  item(t('words.erase'), act({ type: 'textFlag', flag: 'textErase' })),
                  item(t('words.below'), act({ type: 'textFlag', flag: 'textBelow' })),
                  item(t('words.figures'), field('figures')),
                ])}
                {sub(t('scoreMenu.voices'), [
                  item(t('voice.next'), act({ type: 'voice' }), toolKeys('nextVoice')),
                  ...VOICE_PAIRS.map((pair) =>
                    item(
                      t('voice.exchangePair', { one: pair[0], two: pair[1] }),
                      act({ type: 'exchangeVoices', pair }),
                    ),
                  ),
                  ...NOTE_VOICES.map((to) =>
                    item(t('voice.moveTo', { n: to }), act({ type: 'changeVoice', to })),
                  ),
                  item(t('voice.swapStaves'), act({ type: 'swapHands' })),
                  item(t('voice.toStaffAbove'), act({ type: 'moveToStaff', by: -1 })),
                  item(t('voice.toStaffBelow'), act({ type: 'moveToStaff', by: 1 })),
                ])}
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                {item(t('flip'), act({ type: 'flip' }), toolKeys('flip'))}
                {item(t('hide'), act({ type: 'hide' }), toolKeys('hide'))}
                {onDynamic
                  ? sub(t('scoreMenu.dynamics'), [
                      item(t('intensity.up'), act({ type: 'intensity', direction: 1 })),
                      item(t('intensity.down'), act({ type: 'intensity', direction: -1 })),
                      ...(dynamics.length > 1 ? [item(t('intensity.align'), align)] : []),
                    ])
                  : null}
                {item(t('properties.label'), () => setSearch({ lower: 'properties' }))}
                {sub(t('scoreMenu.position'), [
                  item(t('moveMark.up'), act({ type: 'nudge', by: 1 })),
                  item(t('moveMark.down'), act({ type: 'nudge', by: -1 })),
                  item(
                    t('moveMark.reset'),
                    act({ type: 'resetPosition' }),
                    toolKeys('resetPosition'),
                  ),
                ])}
                {sub(t('bars.menu'), [
                  item(
                    t('bars.systemBreak'),
                    act({ type: 'bars', edit: 'systemBreak' }),
                    toolKeys('systemBreak'),
                  ),
                  item(t('barline.frameBreak'), act({ type: 'barMarks', choice: 'frameBreak' })),
                  item(t('bars.oneSystem'), act({ type: 'bars', edit: 'oneSystem' })),
                ])}
                {dividable
                  ? sub(t('divisi.menu'), [
                      ...Array.from({ length: DIVISIONS_MOST - 1 }, (_, at) =>
                        item(
                          t('divisi.divide', { count: at + 2 }),
                          act({ type: 'divisi', parts: at + 2 }),
                        ),
                      ),
                      item(t('divisi.unison'), act({ type: 'unison' })),
                    ])
                  : null}
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                disabled={!removable}
                onClick={act({ type: 'removeTime' })}
              >
                {t('removeTime')}
                <DropdownMenuShortcut>{toolKeys('removeTime')}</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onClick={act({ type: 'delete' })}>
                {t('deleteNotes')}
                <DropdownMenuShortcut>{mac ? '⌦' : 'Delete'}</DropdownMenuShortcut>
              </DropdownMenuItem>
            </>
          ) : (
            <>
              <DropdownMenuGroup>
                {paste}
                {pasteScaled}
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                {item(t('scoreMenu.chord'), field('chord'), toolKeys('chord'))}
                {item(t('lyrics.label'), field('lyrics'), toolKeys('lyrics'))}
                {sub(t('lyrics.verses'), [
                  item(t('lyrics.verseDown'), act({ type: 'lyricVerse', by: 1 })),
                  item(t('lyrics.verseUp'), act({ type: 'lyricVerse', by: -1 })),
                ])}
                {item(t('scoreMenu.dynamic'), field('dynamic'), toolKeys('dynamic'))}
                {item(t('words.text'), field('text'), toolKeys('annotation'))}
                {item(
                  t('barline.rehearsalMark'),
                  act({ type: 'barMarks', choice: 'rehearsalMark' }),
                  toolKeys('rehearsalMark'),
                )}
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                {item(
                  t('bars.insert'),
                  act({ type: 'bars', edit: 'insert' }),
                  toolKeys('barAfter'),
                )}
                {item(
                  t('shortcuts.barEnd'),
                  act({ type: 'bars', edit: 'insertEnd' }),
                  toolKeys('barEnd'),
                )}
                {item(
                  t('bars.systemBreak'),
                  act({ type: 'bars', edit: 'systemBreak' }),
                  toolKeys('systemBreak'),
                )}
                {item(t('barline.frameBreak'), act({ type: 'barMarks', choice: 'frameBreak' }))}
                {item(t('bars.oneSystem'), act({ type: 'bars', edit: 'oneSystem' }))}
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                {item(
                  t('barline.repeatStart'),
                  act({ type: 'barMarks', choice: 'repeatStart' }),
                  toolKeys('repeatStart'),
                )}
                {item(
                  t('barline.repeatEnd'),
                  act({ type: 'barMarks', choice: 'repeatEnd' }),
                  toolKeys('repeatEnd'),
                )}
              </DropdownMenuGroup>
            </>
          )}
          <DropdownMenuSeparator />
          {sub(t('scoreMenu.noteInput'), [
            <DropdownMenuCheckboxItem
              key="lockCaret"
              checked={caretLocked}
              onCheckedChange={act({ type: 'lockCaret' })}
            >
              {t('lockCaret')}
              <DropdownMenuShortcut>{toolKeys('lockCaret')}</DropdownMenuShortcut>
            </DropdownMenuCheckboxItem>,
            <DropdownMenuCheckboxItem
              key="bothStaves"
              checked={bothStaves}
              onCheckedChange={act({ type: 'bothStaves' })}
            >
              {t('bothStaves')}
              <DropdownMenuShortcut>{toolKeys('bothStaves')}</DropdownMenuShortcut>
            </DropdownMenuCheckboxItem>,
          ])}
          {history.length > 0 ? (
            <>
              <DropdownMenuSeparator />
              {sub(
                t('undoHistory.label'),
                history.map((step) => (
                  <DropdownMenuItem
                    key={step.steps}
                    onClick={act({ type: 'undoTo', steps: step.steps })}
                  >
                    {stepName(step)}
                  </DropdownMenuItem>
                )),
              )}
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
      {scaling ? <TransformScaleDialog onClose={() => setScaling(false)} /> : null}
      {mapping ? <MapPitchesDialog onClose={() => setMapping(false)} /> : null}
    </div>
  )
}
