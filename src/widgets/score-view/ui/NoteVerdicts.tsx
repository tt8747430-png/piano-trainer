import { VERDICT_INK, type VerdictMark } from '@piano/ui/music'
import { useMemo } from 'react'
import { noteIds, type Score } from '@piano/music/notation'
import { SLOT_HOOK } from '@piano/ui/lib'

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
