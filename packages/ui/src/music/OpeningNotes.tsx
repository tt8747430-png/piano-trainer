import { useEffect, useReducer, useRef } from 'react'
import { useElementSize } from '../lib/use-element-size'
import { useReportError } from '../lib/report-error'
import { useNear } from '../lib/use-near'
import { EMPTY_STAFF, keptOpening, prepareOpening, type Opening } from './opening-pictures'
import type { OpeningShown } from './score/opening-picture'

const ASPECT_STEPS = 4

function Picture({
  opening,
  shown,
  aspect,
}: {
  opening: Opening
  shown: OpeningShown
  aspect: number
}) {
  const place = useRef<HTMLSpanElement>(null)
  const kept = keptOpening(opening, shown, aspect)
  const near = useNear(place, kept !== undefined)
  const report = useReportError()
  const [, drawn] = useReducer((times: number) => times + 1, 0)
  useEffect(() => {
    if (!near || kept !== undefined) return
    let left = false
    prepareOpening(opening, shown, aspect).then(
      () => {
        if (!left) drawn()
      },
      (error: unknown) => report(error, window.location.pathname),
    )
    return () => {
      left = true
    }
  }, [near, kept, opening, shown, aspect, report])
  return (
    <span
      ref={place}
      aria-hidden
      data-slot="opening-notes"
      data-drawn={kept === undefined ? undefined : ''}
      className="block size-full mask-no-repeat mask-size-[100%_100%] forced-color-adjust-none data-drawn:bg-current forced-colors:data-drawn:bg-[CanvasText] print:bg-(image:--drawing) print:bg-size-[100%_100%] print:bg-no-repeat print:data-drawn:bg-transparent print:mask-none!"
      style={
        kept === undefined
          ? undefined
          : { maskImage: `url("${kept}")`, '--drawing': `url("${kept}")` }
      }
    />
  )
}

function Bars({ opening }: { opening: Opening }) {
  const box = useRef<HTMLSpanElement>(null)
  const { width, height } = useElementSize(box)
  const aspect = Math.max(1, Math.round((width / height) * ASPECT_STEPS) / ASPECT_STEPS)
  return (
    <span ref={box} className="block size-full">
      {width > 0 && height > 0 ? <Picture opening={opening} shown="bars" aspect={aspect} /> : null}
    </span>
  )
}

export function OpeningNotes({ opening, shows }: { opening: Opening | null; shows: OpeningShown }) {
  const written = opening ?? EMPTY_STAFF
  return shows === 'bars' ? (
    <Bars opening={written} />
  ) : (
    <Picture opening={written} shown="notes" aspect={1} />
  )
}
