import { useState, type PointerEvent } from 'react'
import {
  noteRows,
  lassoHits,
  type LassoBox,
  type LassoHit,
  useEditorActions,
  useEditorStore,
  useScoreEditorContext,
} from '@/features/edit-score'
import type { Layer } from '@/entities/piece'
import { followPointer } from '@piano/ui/lib'
import { lassoBox, type LassoPoint } from '../model/lasso-box'

const mostOf = (hits: readonly LassoHit[]): Layer | undefined => {
  const counts = new Map<Layer, number>()
  for (const hit of hits) counts.set(hit.layer, (counts.get(hit.layer) ?? 0) + 1)
  let best: Layer | undefined
  let most = 0
  for (const [layer, count] of counts)
    if (count > most) {
      best = layer
      most = count
    }
  return best
}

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
    followPointer(
      event,
      (moved) => {
        path.push({ x: moved.clientX, y: moved.clientY })
        setBox(lassoBox(path))
      },
      () => {
        setBox(null)
        view.setLasso(false)
        const hits = lassoHits(lassoBox(path))
        const rows = noteRows(store.getState().draft)
        const staves = rows.filter((row) => hits.some((hit) => hit.layer === row))
        const [top] = staves
        const bottom = staves.at(-1)
        const layer = top ?? mostOf(hits)
        if (layer === undefined) return
        const ticks = (top === undefined ? hits.filter((hit) => hit.layer === layer) : hits).map(
          (hit) => hit.tick,
        )
        actions.dispatch({ type: 'place', tick: Math.min(...ticks), layer, extend: false })
        actions.dispatch({ type: 'place', tick: Math.max(...ticks), layer, extend: true })
        if (bottom !== undefined && bottom !== layer)
          actions.dispatch({ type: 'spanStaves', to: bottom })
      },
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
