import { ScoreView } from '@piano/ui/music'
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  HOME_CLEF,
  letterIndex,
  printedSymbol,
  topLineStep,
  writtenOctave,
  type ChordFingers,
  type Hand,
  type PlacedChord,
} from '@piano/music'
import { notate } from '@piano/music/notation'
import { chordBars } from '@/shared/lib/schedule'
import { Button, OWN_TIP_HOOK } from '@piano/ui'
import { cn, elementIn, elementsIn, LAPTOP, useMediaQuery, useScrollMotion } from '@piano/ui/lib'

const HANDS: readonly Hand[] = ['rh', 'lh']
const LAPTOP_UNIT = 1.75
const PHONE_UNIT = 1.5
const LEAST_UNIT = 1.3
const INSET = 14
const PHONE_END = 2
const CLEF = 54
const SLOT = 86
const BRACE = 20
const NUMBER_ROOM = 1.9
const ADD_AT = 28
const NAME_INSET = 3
const ADD_ROOM = 46
const END_ROOM = 20
const VEROVIO_FOOT = 6
const VEROVIO_HEAD = 12
const VEROVIO_LINE = 29.5
const HALF_SPACE = 5
const NAMES_ROW = 40

interface EmptyBar {
  readonly left: number
  readonly staves: readonly (readonly number[])[]
  readonly paint: string
  readonly thickness: number
}

export interface SheetChord {
  readonly placed: PlacedChord
  readonly fingers: ChordFingers
  readonly symbol: string
}

interface HeadMark {
  readonly key: string
  readonly text: string
  readonly left: number
  readonly top: number
  readonly size: number
}

interface BarPlace {
  readonly left: number
  readonly right: number
  readonly middle: number
}

export function ChordStaff({
  chords,
  at,
  onPick,
  onName,
  onAdd,
}: {
  chords: readonly SheetChord[]
  at: number
  onPick: (at: number) => void
  onName: (at: number) => void
  onAdd: (() => void) | undefined
}) {
  const { t } = useTranslation(['music', 'practice'])
  const score = useMemo(
    () => notate(chordBars(chords.map(({ placed, fingers }) => ({ placed, fingers })))),
    [chords],
  )
  const several = chords.length > 1
  const laptop = useMediaQuery(LAPTOP)
  const section = useRef<HTMLElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const [across, setAcross] = useState(0)
  const [longestName, setLongestName] = useState(0)
  const [marks, setMarks] = useState<readonly HeadMark[]>([])
  const [bars, setBars] = useState<readonly BarPlace[]>([])
  const [empty, setEmpty] = useState<EmptyBar | null>(null)
  const braced = HANDS.every((hand) => chords.some(({ placed }) => placed[hand].length > 0))
  const opening = (braced ? BRACE : 0) + CLEF
  const after = onAdd ? ADD_ROOM : END_ROOM
  const before = braced && !laptop ? 0 : INSET
  const end = laptop ? INSET : PHONE_END
  const oneChord = before + opening + SLOT + after + end
  const unit = laptop
    ? LAPTOP_UNIT
    : Math.max(LEAST_UNIT, Math.min(PHONE_UNIT, (across || Infinity) / oneChord))
  const slot = several ? Math.max(SLOT * unit, longestName + 2 * NAME_INSET * unit) : SLOT * unit
  const engraved = opening * unit + chords.length * slot
  const width = Math.max(across - (before + end) * unit, engraved + after * unit)
  useLayoutEffect(() => {
    const box = section.current
    const staff = scroller.current
    if (!box || !staff) return
    const place = () => {
      setAcross(box.clientWidth)
      const measures = elementsIn(staff, 'g.measure', SVGGElement)
      setLongestName(
        Math.max(
          0,
          ...elementsIn(staff, '[data-chord-name]', HTMLElement).map((name) => name.offsetWidth),
        ),
      )
      measures.forEach((measure, i) => {
        const { rh = [], lh = [] } = chords[i]?.fingers ?? {}
        const numbered = [...rh, ...lh].some((finger) => finger !== undefined)
        centred(measure, CLEF * unit, numbered ? NUMBER_ROOM : 0)
      })
      setEmpty(emptyBar(staff, measures[measures.length - 1]))
      setBars(measures.map((measure) => barPlace(staff, measure)))
      setMarks(
        measures.flatMap((measure, i) => {
          const chord = chords[i]
          if (!chord) return []
          return headMarks(
            staff,
            measure,
            `${i}`,
            braced
              ? [chord.fingers.rh, chord.fingers.lh]
              : [[...chord.fingers.rh, ...chord.fingers.lh]],
          )
        }),
      )
    }
    const watch = new MutationObserver(place)
    watch.observe(staff, { childList: true, subtree: true })
    const resize = new ResizeObserver(place)
    resize.observe(box)
    place()
    return () => {
      watch.disconnect()
      resize.disconnect()
    }
  }, [chords, unit, braced])
  const chosen = bars[at]
  const behavior = useScrollMotion()
  useLayoutEffect(() => {
    const staff = scroller.current
    if (!staff || !chosen || !several) return
    const left = chosen.middle - staff.clientWidth / 2
    staff.scrollTo({ left, behavior })
  }, [at, chosen, several, behavior])
  return (
    <section
      ref={section}
      aria-label={t('sheet.label')}
      data-chord-sheet
      className="relative w-full min-w-40 py-1"
    >
      <div
        ref={scroller}
        className="relative scroll-edges-x overflow-x-auto overflow-y-hidden overscroll-x-contain"
      >
        <div
          className="relative"
          style={{
            width: width + (before + end) * unit,
            paddingInline: `${before * unit}px ${end * unit}px`,
            paddingTop: NAMES_ROW + (ledgerRoom(chords) - VEROVIO_HEAD) * unit,
          }}
        >
          {across > 0 ? (
            <div style={{ marginBottom: -VEROVIO_FOOT * unit }}>
              <ScoreView score={score} scale={unit} fill={engraved} />
            </div>
          ) : null}
          {empty ? (
            <div
              className="absolute inset-y-0"
              style={{ left: empty.left, width: width + before * unit - empty.left }}
            >
              {empty.staves.map((lines, s) => (
                <span key={s}>
                  {lines.map((y, l) => (
                    <span
                      key={l}
                      className="absolute inset-x-0"
                      style={{
                        top: y - empty.thickness / 2,
                        height: empty.thickness,
                        background: empty.paint,
                      }}
                    />
                  ))}
                  <span
                    className="absolute right-0"
                    style={{
                      top: (lines[0] ?? 0) - empty.thickness / 2,
                      height: (lines[lines.length - 1] ?? 0) - (lines[0] ?? 0) + empty.thickness,
                      width: empty.thickness,
                      background: empty.paint,
                    }}
                  />
                </span>
              ))}
              {onAdd ? (
                <span
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{
                    left: ADD_AT * unit,
                    top: middleOf(empty.staves),
                  }}
                >
                  <Button
                    tone="outline"
                    icon={Plus}
                    label={t('practice:chords.next.add')}
                    onClick={onAdd}
                  />
                </span>
              ) : null}
            </div>
          ) : null}
          {marks.map((mark) => (
            <span
              key={mark.key}
              aria-hidden
              className="pointer-events-none absolute -translate-y-1/2 bg-card px-0.5 font-sans leading-none font-semibold text-foreground"
              style={{ left: mark.left, top: mark.top, fontSize: mark.size }}
            >
              {mark.text}
            </span>
          ))}
          {bars.map((bar, i) => {
            const chord = chords[i]
            if (!chord) return null
            const name = printedSymbol(chord.symbol)
            return (
              <div
                key={i}
                className="absolute inset-y-0"
                style={{ left: bar.left, width: bar.right - bar.left }}
              >
                <button
                  type="button"
                  aria-label={t('practice:chords.next.change', { chord: name })}
                  title={t('practice:chords.next.change', { chord: name })}
                  onClick={() => onName(i)}
                  className="group/name absolute top-0 flex h-11 items-center justify-center rounded-control font-score text-lg font-semibold whitespace-nowrap text-foreground focus-visible:-outline-offset-3"
                  style={{ insetInline: NAME_INSET * unit }}
                >
                  <span
                    data-chord-name
                    className={cn(
                      'shrink-0 reacts-surface rounded-control px-2 py-1 leading-6 group-hover/name:reacts-hover group-active/name:reacts-press',
                      several && i === at && 'chosen-look',
                    )}
                  >
                    {name}
                  </span>
                </button>
                {several ? (
                  <button
                    type="button"
                    {...OWN_TIP_HOOK.on()}
                    aria-pressed={i === at}
                    aria-label={t(i === at ? 'sheet.play' : 'sheet.pick', { chord: name })}
                    onClick={() => onPick(i)}
                    className="absolute inset-x-0 top-11 bottom-0 reacts rounded-inner focus-visible:-outline-offset-4"
                  />
                ) : null}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function ledgerRoom(chords: readonly SheetChord[]): number {
  const hand = chords.some(({ placed }) => placed.rh.length > 0) ? 'rh' : 'lh'
  const steps = chords.flatMap(({ placed }) =>
    placed[hand].map(
      ({ midi, tone }) => 7 * writtenOctave(midi, tone.note) + letterIndex(tone.note.letter),
    ),
  )
  const above = Math.max(...steps) - topLineStep(HOME_CLEF[hand])
  const headTop = Math.max(0, VEROVIO_LINE - HALF_SPACE * (above + 1))
  return Math.max(0, VEROVIO_HEAD - headTop)
}

function centred(measure: SVGGElement, clef: number, numberRoom: number): void {
  const moved = elementsIn(measure, 'g.layer, g.ledgerLines', SVGGElement)
  moved.forEach((part) => (part.style.transform = ''))
  const line = elementIn(measure, 'g.staff > path', SVGPathElement)
  const heads = [...measure.querySelectorAll('g.note .notehead, g.note g.accid')].map((part) =>
    part.getBoundingClientRect(),
  )
  if (!line || heads.length === 0) return
  const span = line.getBoundingClientRect()
  const signs = [...measure.querySelectorAll('g.clef, g.keySig, g.meterSig')].map(
    (part) => part.getBoundingClientRect().right,
  )
  const start = signs.length ? Math.max(span.left + clef, ...signs) : span.left
  const space = measure.querySelector('g.note .notehead')?.getBoundingClientRect().height ?? 0
  const left = Math.min(...heads.map((h) => h.left))
  const right = Math.max(...heads.map((h) => h.right)) + numberRoom * space
  const units = line.getBBox().width / Math.max(1, span.width)
  const toCentre = (start + span.right - left - right) / 2
  const toBarline = span.right - space - right
  const shift = Math.min(toCentre, toBarline) * units
  moved.forEach((part) => (part.style.transform = `translateX(${shift}px)`))
}

function emptyBar(staff: HTMLElement, last: SVGGElement | undefined): EmptyBar | null {
  if (!last) return null
  const box = staff.getBoundingClientRect()
  const staves = elementsIn(last, 'g.staff', SVGGElement).map((each) =>
    elementsIn(each, ':scope > path', SVGPathElement).map((line) => {
      const at = line.getBoundingClientRect()
      return at.top + at.height / 2 - box.top
    }),
  )
  const line = elementIn(last, 'g.staff > path', SVGPathElement)
  if (!line) return null
  const span = line.getBoundingClientRect()
  const style = getComputedStyle(line)
  const thickness = (parseFloat(style.strokeWidth) * span.width) / Math.max(1, line.getBBox().width)
  return {
    left: span.right - box.left + staff.scrollLeft,
    staves,
    paint: style.stroke,
    thickness: Math.max(1, thickness),
  }
}

function middleOf(staves: readonly (readonly number[])[]): number {
  const all = staves.flat()
  return all.length ? (Math.min(...all) + Math.max(...all)) / 2 : 0
}

function barPlace(staff: HTMLElement, measure: SVGGElement): BarPlace {
  const origin = staff.getBoundingClientRect().left - staff.scrollLeft
  const lines =
    measure.querySelector('g.staff')?.getBoundingClientRect() ?? measure.getBoundingClientRect()
  const heads = [...measure.querySelectorAll('g.note .notehead')].map((head) =>
    head.getBoundingClientRect(),
  )
  const middle =
    heads.length > 0
      ? (Math.min(...heads.map((head) => head.left)) +
          Math.max(...heads.map((head) => head.right))) /
        2
      : (lines.left + lines.right) / 2
  return { left: lines.left - origin, right: lines.right - origin, middle: middle - origin }
}

function headMarks(
  staff: HTMLElement,
  measure: SVGGElement,
  bar: string,
  fingers: readonly (readonly (number | undefined)[])[],
): HeadMark[] {
  const box = staff.getBoundingClientRect()
  const origin = { left: box.left - staff.scrollLeft, top: box.top }
  return elementsIn(measure, 'g.staff', SVGGElement).flatMap((lines, s) => {
    const heads = elementsIn(lines, 'g.note .notehead', SVGGElement)
      .map((head) => head.getBoundingClientRect())
      .sort((a, b) => b.top - a.top)
    const [first] = heads
    if (!first) return []
    const space = first.height
    const fingerAt = Math.max(...heads.map((h) => h.right)) - origin.left + space
    let fingerAbove = Infinity
    return heads.flatMap((head, i) => {
      const level = head.top + head.height / 2 - origin.top
      const out: HeadMark[] = []
      const finger = fingers[s]?.[i]
      if (finger !== undefined) {
        const fingerTop = Math.min(level, fingerAbove - space)
        fingerAbove = fingerTop
        out.push({
          key: `f${bar}-${s}-${i}`,
          text: String(finger),
          left: fingerAt,
          top: fingerTop,
          size: space,
        })
      }
      return out
    })
  })
}
