import { isRecord } from '@/shared/lib'
import type { Offset } from '@/shared/lib/music'
import {
  BAR_MARK_KINDS,
  barRef,
  CHORD_ROW_REF,
  chordRef,
  CREDITS_REF,
  isStaffId,
  LABEL,
  MOVE_REACH,
  noteRef,
  REST,
  ROW,
  sectionRef,
  SYMBOL,
  TEXT,
  TITLE_REF,
  verseRef,
} from '@/shared/lib/notation'
import { staffLayer } from './layers'

const OLD_PART = /^([a-z][a-z0-9-]*)=(-?\d{1,2})$/
const MARKED = /\[[^\]]*\b[vh]o:[a-z]/

function oldParts(text: string): [string, number][] | null {
  const parts: [string, number][] = []
  for (const part of text.split('+')) {
    const [, kind, by] = OLD_PART.exec(part) ?? []
    if (kind === undefined || by === undefined) return null
    parts.push([kind, Number(by)])
  }
  return parts
}

function marksMoved(marks: string): string {
  const words = marks.split(',')
  const at = words.findIndex((word) => /^\s*[vh]o:/.test(word))
  if (at < 0) return marks
  const offset = new Map<string, { x: number; y: number }>()
  const kept: string[] = []
  for (const word of words) {
    const trimmed = word.trim()
    const axis = trimmed.startsWith('vo:') ? 'y' : trimmed.startsWith('ho:') ? 'x' : null
    const parts = axis ? oldParts(trimmed.slice(3)) : null
    if (!axis || !parts) {
      kept.push(word)
      continue
    }
    for (const [kind, by] of parts)
      offset.set(kind, { x: 0, y: 0, ...offset.get(kind), [axis]: by })
  }
  const moved = [...offset]
    .filter(([, { x, y }]) => x !== 0 || y !== 0)
    .map(([kind, { x, y }]) => `${kind}=${x};${y}`)
  return [
    ...kept.slice(0, at),
    ...(moved.length > 0 ? [`off:${moved.join('+')}`] : []),
    ...kept.slice(at),
  ].join(',')
}

export const notesMoved = (notes: string): string =>
  MARKED.test(notes)
    ? notes.replace(/\[([^\]]*)\]/g, (_, marks: string) => `[${marksMoved(marks)}]`)
    : notes

const SPAN_KINDS = new Set(['slur', 'hairpin'])

const numbers = (value: unknown): Readonly<Record<string, number>> =>
  isRecord(value)
    ? Object.fromEntries(
        Object.entries(value).flatMap(([part, by]) =>
          typeof by === 'number' && Number.isInteger(by) ? [[part, by]] : [],
        ),
      )
    : {}

function spanMoved(span: Record<string, unknown>): Record<string, unknown> {
  const { offsets, shifts, ...rest } = span
  const ys = numbers(offsets)
  const xs = numbers(shifts)
  const parts = [...new Set([...Object.keys(ys), ...Object.keys(xs)])].flatMap((part) => {
    const at = { x: xs[part] ?? 0, y: ys[part] ?? 0 }
    return at.x !== 0 || at.y !== 0 ? [[part, at] as const] : []
  })
  return parts.length > 0 ? { ...rest, offset: Object.fromEntries(parts) } : rest
}

const BAR_MARK = new RegExp(`^(${BAR_MARK_KINDS.join('|')})(\\d{1,4})$`)

export function moveOfLabelKey(
  key: string,
): { readonly ref: string; readonly part: string } | null {
  if (key === 'title') return { ref: TITLE_REF, part: TEXT }
  if (key === 'credits') return { ref: CREDITS_REF, part: TEXT }
  if (key === 'chords') return { ref: CHORD_ROW_REF, part: ROW }
  const chord = /^chord(\d{1,8})$/.exec(key)?.[1]
  if (chord !== undefined) return { ref: chordRef(Number(chord)), part: SYMBOL }
  const verse = /^verse(\d{1,4})$/.exec(key)?.[1]
  if (verse !== undefined) return { ref: verseRef(Number(verse)), part: TEXT }
  const [, staff, tick] = /^rest-(\w{1,12})-(\d{1,8})$/.exec(key) ?? []
  if (staff !== undefined && tick !== undefined)
    return isStaffId(staff) ? { ref: noteRef(staffLayer(staff), Number(tick)), part: REST } : null
  const [, letter, bar] = /^([bs])(\d{1,4})$/.exec(key) ?? []
  if (letter !== undefined && bar !== undefined)
    return { ref: letter === 'b' ? barRef(Number(bar)) : sectionRef(Number(bar)), part: LABEL }
  const [, kind, at] = BAR_MARK.exec(key) ?? []
  return kind !== undefined && at !== undefined ? { ref: barRef(Number(at)), part: kind } : null
}

const fits = (by: unknown): by is number =>
  typeof by === 'number' && Number.isInteger(by) && Math.abs(by) <= MOVE_REACH

export function movesOfLabelShifts(shifts: unknown): Record<string, Record<string, Offset>> {
  const moves: Record<string, Record<string, Offset>> = {}
  if (!isRecord(shifts)) return moves
  for (const [key, value] of Object.entries(shifts)) {
    const target = moveOfLabelKey(key)
    if (!target || !isRecord(value) || !fits(value.x) || !fits(value.y)) continue
    if (value.x === 0 && value.y === 0) continue
    moves[target.ref] = {
      ...moves[target.ref],
      [target.part]: { x: value.x, y: value.y === 0 ? 0 : -value.y },
    }
  }
  return moves
}

function layoutMoved(format: Record<string, unknown>): Record<string, unknown> {
  const { labelShifts, ...rest } = format
  const moves = movesOfLabelShifts(labelShifts)
  return Object.keys(moves).length > 0 ? { ...rest, moves } : rest
}

export function movesUnified(value: unknown): unknown {
  if (typeof value === 'string') return notesMoved(value)
  if (Array.isArray(value)) return value.map(movesUnified)
  if (!isRecord(value)) return value
  const walked = Object.fromEntries(
    Object.entries(value).map(([key, inner]) => [key, movesUnified(inner)]),
  )
  const spanned =
    typeof walked.kind === 'string' &&
    SPAN_KINDS.has(walked.kind) &&
    ('offsets' in walked || 'shifts' in walked)
      ? spanMoved(walked)
      : walked
  return 'labelShifts' in spanned ? layoutMoved(spanned) : spanned
}

export const movesOfMusic = (music: Record<string, unknown>): Record<string, unknown> => {
  const moved = movesUnified(music)
  return isRecord(moved) ? moved : music
}
