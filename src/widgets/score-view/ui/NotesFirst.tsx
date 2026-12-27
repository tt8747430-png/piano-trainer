import { useRef, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { followDrag, zoomOf } from '@/shared/lib'
import { spaceOf, type ScoreLayout } from '@/shared/ui/score'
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

const NOTE_GRIP = '[data-slot=note-grip]'

const covers = (target: EventTarget) => target instanceof Element && target.closest(COVERS) !== null

function onHead({ heads = [], graces = [], ...layout }: ScoreLayout, x: number, y: number) {
  const reach = spaceOf(layout) / 2
  return [...heads, ...graces].some(
    (head) =>
      x >= head.left - reach &&
      x <= head.right + reach &&
      y >= head.top - reach &&
      y <= head.bottom + reach,
  )
}

export function NotesFirst({ layout, children }: { layout: ScoreLayout; children: ReactNode }) {
  const passed = useRef(false)
  const start = (event: PointerEvent<HTMLDivElement>) => {
    passed.current = false
    const sheet = event.currentTarget.parentElement
    if (event.pointerType === 'mouse' || !sheet || !covers(event.target)) return
    const box = sheet.getBoundingClientRect()
    const zoom = zoomOf(sheet, box)
    const { clientX, clientY } = event
    if (!onHead(layout, (clientX - box.left) / zoom, (clientY - box.top) / zoom)) return
    event.stopPropagation()
    passed.current = true
    const grip = document
      .elementsFromPoint(clientX, clientY)
      .find((element) => element.matches(NOTE_GRIP))
    if (grip) {
      grip.dispatchEvent(new globalThis.PointerEvent('pointerdown', event.nativeEvent))
      return
    }
    followDrag(
      () => undefined,
      (ended) => {
        if (isTap({ clientX, clientY }, ended)) tapThrough(ended)
      },
    )
  }
  const drop = (event: MouseEvent) => {
    if (passed.current && covers(event.target)) event.stopPropagation()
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
