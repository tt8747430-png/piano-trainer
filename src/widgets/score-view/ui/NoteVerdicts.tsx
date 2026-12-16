import { useMemo } from 'react'
import { noteIds, type Score, type ScoreAnnotation } from '@/shared/lib/notation'
import { VERDICT_INK, type VerdictMark } from '@/shared/ui'
import { SLOT_HOOK } from '@/shared/lib'

export function NoteVerdicts({
  score,
  verdicts,
}: {
  score: Score
  verdicts: ReadonlyMap<string, VerdictMark>
}) {
  const ids = useMemo(() => noteIds(score), [score])
  const css = useMemo(
    () =>
      [...verdicts]
        .flatMap(([place, verdict]) =>
          (ids.get(place) ?? []).map(
            (id) =>
              `${SLOT_HOOK.is('score')} [id="${id}"]{color:${VERDICT_INK[verdict]};fill:${VERDICT_INK[verdict]}}`,
          ),
        )
        .join(''),
    [ids, verdicts],
  )
  return css ? <style data-slot="note-verdicts">{css}</style> : null
}

export function CircledNotes({
  score,
  marks,
}: {
  score: Score
  marks: readonly ScoreAnnotation[]
}) {
  const ids = useMemo(() => noteIds(score), [score])
  const css = useMemo(() => {
    const circled = marks.filter((mark) => mark.kind === 'circle')
    return [...ids]
      .flatMap(([place, named]) => {
        const tick = Number(place.split(':')[0])
        return named.filter((id) =>
          circled.some((mark) => mark.at === tick && id.startsWith(`n-${mark.staff}-${tick}-`)),
        )
      })
      .map(
        (id) =>
          `${SLOT_HOOK.is('score')} [id="${id}"] .notehead{filter:drop-shadow(0 0 1.5px var(--primary)) drop-shadow(0 0 1.5px var(--primary))}`,
      )
      .join('')
  }, [ids, marks])
  return css ? <style data-slot="circled-notes">{css}</style> : null
}
