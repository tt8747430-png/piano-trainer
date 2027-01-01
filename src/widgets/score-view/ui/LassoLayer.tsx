import { useState, type PointerEvent } from 'react'
import {
  noteRows,
  lassoHits,
  type LassoBox,
  useEditorActions,
  useEditorStore,
  useScoreEditorContext,
} from '@/features/edit-score'
import { followDrag } from '@piano/ui/lib'
import { lassoBox, type LassoPoint } from '../model/lasso-box'

export function LassoLayer() {
  const actions = useEditorActions()
  const store = useEditorStore()
  const { view } = useScoreEditorContext()
  const [box, setBox] = useState<LassoBox | null>(null)
  if (!view.lasso) return null
  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || box) return
    event.preventDefault()
    const path: [LassoPoint, ...LassoPoint[]] = [{ x: event.clientX, y: event.clientY }]
    setBox(lassoBox(path))
    followDrag(
      event,
      (moved) => {
        path.push({ x: moved.clientX, y: moved.clientY })
        setBox(lassoBox(path))
      },
      () => {
        view.setLasso(false)
        const hits = lassoHits(lassoBox(path))
        const staves = noteRows(store.getState().draft).filter((row) =>
          hits.some((hit) => hit.layer === row),
        )
        const [top] = staves
        const bottom = staves.at(-1)
        if (top === undefined || bottom === undefined) return
        const ticks = hits.map((hit) => hit.tick)
        actions.dispatch({ type: 'place', tick: Math.min(...ticks), layer: top, extend: false })
        actions.dispatch({ type: 'place', tick: Math.max(...ticks), layer: top, extend: true })
        if (bottom !== top) actions.dispatch({ type: 'spanStaves', to: bottom })
      },
      () => setBox(null),
    )
  }
  return (
    <div
      data-slot="lasso-layer"
      onPointerDown={down}
      className="absolute inset-0 z-score-target cursor-crosshair touch-none"
    >
      {box ? (
        <div
          aria-hidden
          className="pointer-events-none fixed rounded-control border border-dashed border-chosen-edge bg-chosen-edge/10"
          style={{
            left: box.left,
            top: box.top,
            width: box.right - box.left,
            height: box.bottom - box.top,
          }}
        />
      ) : null}
    </div>
  )
}
