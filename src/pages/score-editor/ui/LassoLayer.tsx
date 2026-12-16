import { useState, type PointerEvent } from 'react'
import { noteRows } from '@/features/edit-score'
import { type Layer } from '@/entities/piece'
import { followPointer } from '@/shared/lib'
import { lassoHits, type LassoBox, type LassoHit } from '@/widgets/score-view'
import { useScoreEditorContext } from '../model/editor-context'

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
  const { view, actions, store } = useScoreEditorContext()
  const [box, setBox] = useState<LassoBox | null>(null)
  if (!view.lasso) return null
  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    event.preventDefault()
    const x = event.clientX
    const y = event.clientY
    let drawn: LassoBox = { left: x, top: y, right: x, bottom: y }
    setBox(drawn)
    followPointer(
      (moved) => {
        drawn = {
          left: Math.min(x, moved.clientX),
          top: Math.min(y, moved.clientY),
          right: Math.max(x, moved.clientX),
          bottom: Math.max(y, moved.clientY),
        }
        setBox(drawn)
      },
      () => {
        setBox(null)
        view.setLasso(false)
        const hits = lassoHits(drawn)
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
      className="absolute inset-0 z-30 cursor-crosshair touch-none"
    >
      {box ? (
        <div
          aria-hidden
          className="pointer-events-none fixed rounded-control border border-dashed border-ring bg-ring/10"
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
