import type { EditorAction, EditorState, MarkRef } from '@/features/edit-score'
import { layerStaff } from '@/entities/piece'
import { markIdsAt } from '@/shared/lib/notation'

const HALF_SPACE = 90

export function alignDynamics(state: EditorState, dispatch: (action: EditorAction) => void): void {
  const dynamics = [state.mark, ...state.moreMarks].filter(
    (each): each is MarkRef => each !== null && each.kind === 'dynamic',
  )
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
  if (moves.length > 0) dispatch({ type: 'offsets', moves })
}
