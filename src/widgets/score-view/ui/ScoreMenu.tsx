import { useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  barNumber,
  undoSteps,
  commandOf,
  type EditorState,
  type UndoStep,
  boundShortcuts,
  commandLabel,
  sayText,
  useEditorKeys,
  useEditorState,
  useEditorActions,
  useEditorStore,
  useScoreEditorContext,
  useCommandView,
  useParagraphName,
} from '@/features/edit-score'
import { SLOT_HOOK, useListFormat } from '@piano/ui/lib'
import { useLongPress } from '@/shared/lib'
import { knownParagraphs } from '@piano/music/notation'
import { keysSaid, useShortcuts } from '@piano/ui/lib'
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
} from '@piano/ui/primitives/dropdown-menu'
import { choosesThing, CHOSEN_MENU, PLACE_MENU, type MenuEntry } from '@/features/edit-score'
import { LongPressOver } from '../model/long-press-over'

interface Point {
  readonly x: number
  readonly y: number
}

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
  const { t } = useTranslation(['editor', 'music'])
  const list = useListFormat()
  const store = useEditorStore()
  const actions = useEditorActions()
  const { view, takes } = useScoreEditorContext()
  const [open, setOpen] = useState(false)
  const [byTouch, setByTouch] = useState(false)
  const [at, setAt] = useState<Point>({ x: 0, y: 0 })
  const [thing, setThing] = useState(false)
  const pointer = useRef('mouse')
  const editorKeys = useEditorKeys()
  const views = useCommandView()
  const editor = useEditorState((state) => (open ? state : null))
  const withoutKeys = byTouch ? { className: '[&_[data-slot=dropdown-menu-shortcut]]:hidden' } : {}
  const recording = takes.stage !== 'idle'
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
    if (!(event.target instanceof Element) || !event.currentTarget.contains(event.target)) return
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
  useShortcuts(t('scoreMenu.label'), boundShortcuts(t, 'score/score-menu', editorKeys, fromKeys))

  const stepName = ({ added, removed, bars, command }: UndoStep) => {
    const what = [
      ...(added > 0 ? [t('undoHistory.added', { count: added })] : []),
      ...(removed > 0 ? [t('undoHistory.removed', { count: removed })] : []),
    ]
    const said =
      command !== null
        ? commandLabel(t, commandOf(command))
        : what.length > 0
          ? list(what)
          : t('undoHistory.changed')
    const bar = bars[0]
    return bar === undefined || editor === null
      ? said
      : `${said} · ${t('undoHistory.bar', { bar: barNumber(editor.draft, bar) })}`
  }
  const paragraphName = useParagraphName()
  const applies = (each: MenuEntry, state: EditorState): boolean => {
    if ('list' in each) return false
    if ('sub' in each) return each.entries.some((inner) => applies(inner, state))
    const { shown, enabled } = views(each.command, state).state
    return shown && enabled
  }
  const entry = (each: MenuEntry, state: EditorState): ReactNode => {
    if ('list' in each)
      return sub(
        'words.paragraphStyle',
        'paragraphStyle',
        knownParagraphs([state.draft.styles]).map((style) => (
          <DropdownMenuItem
            key={style.id}
            onClick={() => actions.dispatch({ type: 'paragraphStyle', style: style.id })}
          >
            {paragraphName(style)}
          </DropdownMenuItem>
        )),
      )
    if ('sub' in each) {
      if (!each.entries.some((inner) => applies(inner, state))) return null
      const live = each.entries.filter((inner) => applies(inner, state))
      const [only] = live
      if (only && live.length === 1 && 'sub' in only) return entry(only, state)
      const rows = each.entries.map((inner) => entry(inner, state)).filter((row) => row !== null)
      return sub(each.sub, each.sub, rows)
    }
    const { label, caps, state: now, run } = views(each.command, state)
    if (!now.shown) return null
    const keys = caps.length > 0 ? keysSaid(caps, editorKeys.mac) : null
    const shortcut = keys ? <DropdownMenuShortcut>{keys}</DropdownMenuShortcut> : null
    if (each.check)
      return (
        <DropdownMenuCheckboxItem
          key={each.command}
          checked={now.checked ?? false}
          disabled={!now.enabled}
          onCheckedChange={() => run('pointer')}
        >
          {label}
          {shortcut}
        </DropdownMenuCheckboxItem>
      )
    return (
      <DropdownMenuItem
        key={each.command}
        {...(each.destructive ? { variant: 'destructive' as const } : {})}
        disabled={!now.enabled}
        onClick={() => run('pointer')}
      >
        {label}
        {shortcut}
      </DropdownMenuItem>
    )
  }
  const sub = (label: Parameters<typeof sayText>[1], key: string, rows: ReactNode) => (
    <DropdownMenuSub key={key}>
      <DropdownMenuSubTrigger>{sayText(t, label)}</DropdownMenuSubTrigger>
      <DropdownMenuSubContent {...withoutKeys}>{rows}</DropdownMenuSubContent>
    </DropdownMenuSub>
  )
  const groups = (state: EditorState) =>
    (thing ? CHOSEN_MENU : PLACE_MENU)
      .map((group) => group.map((each) => entry(each, state)).filter((row) => row !== null))
      .filter((rows) => rows.length > 0)
  const history = editor !== null && editor.past.length > 0 ? undoSteps(editor, UNDO_SHOWN) : []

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
      <LongPressOver value={press.onPointerCancel}>{children}</LongPressOver>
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
          {...withoutKeys}
        >
          {editor === null
            ? null
            : groups(editor).map((rows, index) => (
                <DropdownMenuGroup key={index}>
                  {index > 0 ? <DropdownMenuSeparator /> : null}
                  {rows}
                </DropdownMenuGroup>
              ))}
          {history.length > 0 ? (
            <>
              <DropdownMenuSeparator />
              {sub(
                'undoHistory.label',
                'undoHistory',
                history.map((step) => (
                  <DropdownMenuItem
                    key={step.steps}
                    onClick={() => actions.dispatch({ type: 'undoTo', steps: step.steps })}
                  >
                    {stepName(step)}
                  </DropdownMenuItem>
                )),
              )}
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
