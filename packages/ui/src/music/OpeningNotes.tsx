import type { Score } from '@piano/music/notation'
import { useEffect, useReducer, useRef } from 'react'
import { useElementSize } from '../lib/use-element-size'
import { useReportError } from '../lib/report-error'
import { useNear } from '../lib/use-near'
import { EMPTY_STAFF, keptOpening, prepareOpening } from './opening-pictures'
import type { OpeningShown } from './score/opening-picture'

const ASPECT_STEPS = 4

function Picture({ score, shown, aspect }: { score: Score; shown: OpeningShown; aspect: number }) {
  const place = useRef<HTMLSpanElement>(null)
  const kept = keptOpening(score, shown, aspect)
  const near = useNear(place, kept !== undefined)
  const report = useReportError()
  const [, drawn] = useReducer((times: number) => times + 1, 0)
  useEffect(() => {
    if (!near || kept !== undefined) return
    let left = false
    prepareOpening(score, shown, aspect).then(
      () => {
        if (!left) drawn()
      },
      (error: unknown) => report(error, window.location.pathname),
    )
    return () => {
      left = true
    }
  }, [near, kept, score, shown, aspect, report])
  return (
    <span
      ref={place}
      aria-hidden
      data-slot="opening-notes"
      data-drawn={kept === undefined ? undefined : ''}
      className="block size-full mask-no-repeat mask-size-[100%_100%] forced-color-adjust-none data-drawn:bg-current forced-colors:data-drawn:bg-[CanvasText]"
      style={kept === undefined ? undefined : { maskImage: `url("${kept}")` }}
    />
  )
}

function Bars({ score }: { score: Score }) {
  const box = useRef<HTMLSpanElement>(null)
  const { width, height } = useElementSize(box)
  const aspect = Math.max(1, Math.round((width / height) * ASPECT_STEPS) / ASPECT_STEPS)
  return (
    <span ref={box} className="block size-full">
      {width > 0 && height > 0 ? <Picture score={score} shown="bars" aspect={aspect} /> : null}
    </span>
  )
}

export function OpeningNotes({ score, shows }: { score: Score | null; shows: OpeningShown }) {
  const written = score ?? EMPTY_STAFF
  return shows === 'bars' ? (
    <Bars score={written} />
  ) : (
    <Picture score={written} shown="notes" aspect={1} />
  )
}
