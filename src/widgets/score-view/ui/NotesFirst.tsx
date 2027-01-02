import { followDrag, zoomOf } from '@piano/ui/lib'
import { useRef, type MouseEvent, type PointerEvent, type ReactNode, type RefObject } from 'react'
import { spaceOf, type ScoreLayout } from '@piano/ui/score'
import { distanceTo } from '../model/nearest-mark'
import { isTap, SIGNS_BESIDE_NOTES, tapThrough } from '../model/tap-through'

const COVERS = [
  'mark-target',
  'chord-target',
  'bar-mark-target',
  'staff-gap',
  'line-end',
  'beam-grip',
]
  .map((slot) => `[data-slot=${slot}]:not([aria-pressed=true])`)
  .join(',')

const MARK = '[data-slot=mark-target]'
const MOUSE_COVERS = `${MARK}, [data-slot=staff-gap]`
const FREE_MARK = `${MARK}:not([aria-pressed=true])`
const NOTE_GRIP = '[data-slot=note-grip]'
const DRAWN_HANDLE = '[data-slot=drag-handle]'
const MARK_HANDLES = '[data-slot=mark-end], [data-slot=mark-arch]'

const within = (target: EventTarget, slots: string) =>
  target instanceof Element && target.closest(slots) !== null

const covers = (target: EventTarget) => within(target, COVERS)

const overlaps = (target: EventTarget, mouse: boolean) =>
  mouse ? within(target, MOUSE_COVERS) : covers(target)

function onHead(
  { heads = [], graces = [], marks = [], ...layout }: ScoreLayout,
  x: number,
  y: number,
) {
  const head = Math.min(...[...heads, ...graces].map((each) => distanceTo(each, x, y)))
  if (head > spaceOf(layout) / 2) return false
  return !marks.some((mark) => !mark.arc && distanceTo(mark, x, y) < head)
}

const onAnyHead = ({ heads = [], graces = [] }: ScoreLayout, x: number, y: number) =>
  [...heads, ...graces].some((box) => distanceTo(box, x, y) === 0)

const underMouse = (layout: ScoreLayout, x: number, y: number) =>
  onAnyHead(layout, x, y) && !(layout.marks ?? []).some((box) => distanceTo(box, x, y) === 0)

function onDrawnHandle(target: EventTarget, x: number, y: number) {
  const drawn =
    target instanceof Element && target.closest(MARK_HANDLES)?.querySelector(DRAWN_HANDLE)
  return drawn ? distanceTo(drawn.getBoundingClientRect(), x, y) === 0 : false
}

interface Point {
  readonly box: DOMRect
  readonly zoom: number
  readonly clientX: number
  readonly clientY: number
}

function besideMark(sheet: Element, { marks = [] }: ScoreLayout, at: Point, reach: number) {
  const { box, zoom, clientX, clientY } = at
  const toMark = Math.min(
    ...marks
      .filter((mark) => !mark.arc)
      .map((mark) => distanceTo(mark, (clientX - box.left) / zoom, (clientY - box.top) / zoom)),
  )
  let nearest: Element | undefined
  let least = Math.min(reach, toMark)
  for (const target of sheet.querySelectorAll(SIGNS_BESIDE_NOTES)) {
    const away = distanceTo(target.getBoundingClientRect(), clientX, clientY) / zoom
    if (away > least || away >= toMark) continue
    nearest = target
    least = away
  }
  return nearest
}

function passTo(target: Element, event: PointerEvent, passed: RefObject<boolean>) {
  const { clientX, clientY } = event
  target.dispatchEvent(new globalThis.PointerEvent('pointerdown', event.nativeEvent))
  passed.current = true
  followDrag(
    event,
    () => undefined,
    (ended) => {
      if (!isTap({ clientX, clientY }, ended)) return
      passed.current = false
      target.dispatchEvent(new globalThis.MouseEvent('click', ended))
      passed.current = true
    },
  )
}

export function NotesFirst({ layout, children }: { layout: ScoreLayout; children: ReactNode }) {
  const passed = useRef(false)
  const start = (event: PointerEvent<HTMLDivElement>) => {
    passed.current = false
    const sheet = event.currentTarget.parentElement
    const handle = within(event.target, MARK_HANDLES)
    const mouse = event.pointerType === 'mouse'
    if (!sheet || (mouse && event.button !== 0)) return
    if (!overlaps(event.target, mouse) && !handle) return
    const box = sheet.getBoundingClientRect()
    const zoom = zoomOf(sheet, box)
    const { clientX, clientY } = event
    if (mouse && handle && onDrawnHandle(event.target, clientX, clientY)) return
    const aims = mouse ? (handle ? onAnyHead : underMouse) : onHead
    if (!aims(layout, (clientX - box.left) / zoom, (clientY - box.top) / zoom)) {
      if (!within(event.target, mouse ? MARK : FREE_MARK)) return
      const reach = mouse ? 0 : spaceOf(layout) / 2
      const beside = besideMark(sheet, layout, { box, zoom, clientX, clientY }, reach)
      if (!beside) return
      event.stopPropagation()
      return passTo(beside, event, passed)
    }
    const passTap = () =>
      followDrag(
        event,
        () => undefined,
        (ended) => {
          if (isTap({ clientX, clientY }, ended)) tapThrough(ended)
        },
      )
    if (handle && !mouse) return passTap()
    event.stopPropagation()
    passed.current = true
    const grip = document
      .elementsFromPoint(clientX, clientY)
      .find((element) => element.matches(NOTE_GRIP))
    if (grip) {
      grip.dispatchEvent(new globalThis.PointerEvent('pointerdown', event.nativeEvent))
      return
    }
    passTap()
  }
  const drop = (event: MouseEvent) => {
    if (passed.current && (covers(event.target) || within(event.target, MARK)))
      event.stopPropagation()
  }
  return (
    <div
      role="presentation"
      className="contents"
      onPointerDownCapture={start}
      onMouseDownCapture={drop}
      onClickCapture={drop}
    >
      {children}
    </div>
  )
}
