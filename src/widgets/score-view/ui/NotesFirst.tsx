import { useRef, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { followDrag, zoomOf } from '@/shared/lib'
import { spaceOf, type Extent, type ScoreLayout } from '@/shared/ui/score'
import { distanceTo } from '../model/nearest-mark'
import { isTap, tapThrough } from '../model/tap-through'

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
const NOTE_GRIP = '[data-slot=note-grip]'
const MARK_HANDLES = '[data-slot=mark-end], [data-slot=mark-arch]'

const within = (target: EventTarget, slots: string) =>
  target instanceof Element && target.closest(slots) !== null

const covers = (target: EventTarget) => within(target, COVERS)

const overlaps = (target: EventTarget, mouse: boolean) =>
  mouse ? within(target, MARK) : covers(target)

function onHead(
  { heads = [], graces = [], marks = [], ...layout }: ScoreLayout,
  x: number,
  y: number,
) {
  const head = Math.min(...[...heads, ...graces].map((each) => distanceTo(each, x, y)))
  if (head > spaceOf(layout) / 2) return false
  return !marks.some((mark) => !mark.arc && distanceTo(mark, x, y) < head)
}

function underMouse({ heads = [], graces = [], marks = [] }: ScoreLayout, x: number, y: number) {
  const on = (box: Extent) => distanceTo(box, x, y) === 0
  return [...heads, ...graces].some(on) && !marks.some(on)
}

export function NotesFirst({ layout, children }: { layout: ScoreLayout; children: ReactNode }) {
  const passed = useRef(false)
  const start = (event: PointerEvent<HTMLDivElement>) => {
    passed.current = false
    const sheet = event.currentTarget.parentElement
    const handle = within(event.target, MARK_HANDLES)
    const mouse = event.pointerType === 'mouse'
    if (!sheet || (mouse && event.button !== 0)) return
    if (!overlaps(event.target, mouse) && (mouse || !handle)) return
    const box = sheet.getBoundingClientRect()
    const zoom = zoomOf(sheet, box)
    const { clientX, clientY } = event
    const aims = mouse ? underMouse : onHead
    if (!aims(layout, (clientX - box.left) / zoom, (clientY - box.top) / zoom)) return
    const passTap = () =>
      followDrag(
        () => undefined,
        (ended) => {
          if (isTap({ clientX, clientY }, ended)) tapThrough(ended)
        },
      )
    if (handle) return passTap()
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
