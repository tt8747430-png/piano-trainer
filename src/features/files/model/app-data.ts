import { isPatternId, type PatternId } from '@/entities/pattern'
import { HAND_IDS, type HandId, barsOf, type Draft, type SectionMark } from '@/entities/piece'
import type { Tick } from '@piano/music'
import { isSectionKind, type PlacedNote } from '@piano/music/arrangement'
import { isRecord, isCount } from '@/shared/lib'

const VERSION = 1

interface SongFileData {
  readonly pattern: PatternId
  readonly sections: readonly {
    readonly heading: SectionMark
    readonly lines: readonly number[]
  }[]
  readonly methods: readonly (readonly [number, number, string])[]
  readonly drawnApart?: Readonly<Record<HandId, readonly number[]>>
}

function isDrawnApart(notes: readonly PlacedNote[], from: Tick, to: Tick): boolean {
  const sounding = notes
    .filter((n) => n.startTick < to && n.startTick + n.durationTicks > from)
    .map((n) => ({
      voice: n.voice,
      start: Math.max(n.startTick, from),
      end: Math.min(n.startTick + n.durationTicks, to),
    }))
  return (
    sounding.every(({ voice }) => voice === undefined) &&
    sounding.some((a) =>
      sounding.some(
        (b) => a.start < b.end && b.start < a.end && (a.start !== b.start || a.end !== b.end),
      ),
    )
  )
}

export function songFileData(draft: Draft): SongFileData {
  let index = 0
  const methods: [number, number, string][] = []
  const sections = draft.sections.map((section) => ({
    heading: section.mark,
    lines: section.systems.map((system) => {
      for (const bar of system) {
        bar.chords.forEach((chord, place) => {
          if (chord.method) methods.push([index, place, chord.method])
        })
        index += 1
      }
      return system.length
    }),
  }))
  const bars = barsOf(draft)
  const barsDrawnApart = (hand: HandId) =>
    bars.flatMap(({ start, bar }, at) =>
      isDrawnApart(draft.hands[hand], start, start + bar.ticks) ? [at] : [],
    )
  return {
    pattern: draft.pattern,
    sections,
    methods,
    drawnApart: { rh: barsDrawnApart('rh'), lh: barsDrawnApart('lh') },
  }
}

export const writeSongFileData = (data: SongFileData): string =>
  JSON.stringify({ version: VERSION, ...data })

const isPositive = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value > 0

function barsOfHands(saved: unknown): Record<HandId, number[]> | null {
  if (!isRecord(saved)) return null
  const hands = HAND_IDS.map((hand) => {
    const bars = saved[hand]
    return Array.isArray(bars) && bars.every(isCount) ? bars.filter(isCount) : null
  })
  const [rh, lh] = hands
  return rh && lh ? { rh, lh } : null
}

function headingOf(saved: unknown): SectionMark | null {
  if (!isRecord(saved) || !isSectionKind(saved.kind)) return null
  const { kind, n, label, last, unnamed, detail } = saved
  const en = isRecord(detail) ? detail.en : undefined
  const ru = isRecord(detail) ? detail.ru : undefined
  return {
    kind,
    ...(isPositive(n) ? { n } : {}),
    ...(typeof label === 'string' && label !== '' ? { label } : {}),
    ...(last === true ? { last } : {}),
    ...(unnamed === true ? { unnamed } : {}),
    ...(typeof en === 'string' && typeof ru === 'string' ? { detail: { en, ru } } : {}),
  }
}

export function readSongFileData(text: string | undefined): SongFileData | undefined {
  if (text === undefined) return undefined
  let saved: unknown
  try {
    saved = JSON.parse(text)
  } catch {
    return undefined
  }
  if (!isRecord(saved) || saved.version !== VERSION || !isPatternId(saved.pattern)) return undefined
  if (!Array.isArray(saved.sections) || !Array.isArray(saved.methods)) return undefined
  const sections = saved.sections.map((section: unknown) => {
    if (!isRecord(section) || !Array.isArray(section.lines) || !section.lines.every(isPositive))
      return null
    const heading = headingOf(section.heading)
    return heading ? { heading, lines: section.lines.filter(isPositive) } : null
  })
  if (sections.length === 0 || !sections.every((section) => section !== null)) return undefined
  const methods = saved.methods.filter(
    (method: unknown): method is [number, number, string] =>
      Array.isArray(method) &&
      Number.isInteger(method[0]) &&
      Number.isInteger(method[1]) &&
      typeof method[2] === 'string',
  )
  const drawnApart = barsOfHands(saved.drawnApart)
  return { pattern: saved.pattern, sections, methods, ...(drawnApart ? { drawnApart } : {}) }
}
