import { createContext } from 'react'
import { layerNumber, markId, markIdsAt, type Score } from '@/shared/lib/notation'

export const HiddenMarksShown = createContext(false)

export function markHidden(svg: Element, score: Score, shown: boolean): () => void {
  const ids = score.measures.flatMap((measure) =>
    score.staves.flatMap((staff) =>
      (measure.staves[staff] ?? []).flatMap((voice, v) =>
        voice.events.flatMap((event) =>
          event.kind === 'notes'
            ? (event.marks?.hidden ?? []).map((kind) =>
                markId(staff, event.tick, layerNumber(voice, v), kind),
              )
            : [],
        ),
      ),
    ),
  )
  const spanned = (score.spans ?? []).flatMap((span) =>
    span.hidden ? markIdsAt(span.staff, span.from, span.kind) : [],
  )
  const marked = [...ids, ...spanned].flatMap((id) => {
    const element = svg.querySelector(`[id="${id}"]`)
    return element ? [element] : []
  })
  const name = shown ? 'hidden-mark' : 'mark-not-printed'
  for (const element of marked) element.classList.add(name)
  return () => {
    for (const element of marked) element.classList.remove(name)
  }
}
