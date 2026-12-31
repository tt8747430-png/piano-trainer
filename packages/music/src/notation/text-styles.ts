import type { TextRun } from '@piano/music'
import { isRecordLike, oneOf } from './saved'
import paragraphRows from './data/paragraph-styles.json'
import characterRows from './data/character-styles.json'

export const TEXT_FONTS = ['serif', 'sans'] as const
export type TextFont = (typeof TEXT_FONTS)[number]
export const TEXT_SIZINGS = ['absolute', 'staff'] as const
type TextSizing = (typeof TEXT_SIZINGS)[number]
export const TEXT_ALIGNS = ['left', 'centre', 'right', 'outside'] as const
export type TextAlign = (typeof TEXT_ALIGNS)[number]
export const CHARACTER_FLAGS = ['bold', 'italic', 'underline', 'strikethrough'] as const
export type CharacterFlag = (typeof CHARACTER_FLAGS)[number]

export interface ParagraphStyle {
  readonly id: string
  readonly name?: string
  readonly parent?: string
  readonly font?: TextFont
  readonly size?: number
  readonly sizing?: TextSizing
  readonly align?: TextAlign
  readonly bold?: boolean
  readonly italic?: boolean
  readonly underline?: boolean
  readonly strikethrough?: boolean
  readonly border?: boolean
}

export interface CharacterStyle {
  readonly id: string
  readonly name?: string
  readonly font?: TextFont
  readonly size?: number
  readonly bold?: boolean
  readonly italic?: boolean
  readonly underline?: boolean
  readonly strikethrough?: boolean
}

export interface TextStyles {
  readonly paragraph?: readonly ParagraphStyle[]
  readonly character?: readonly CharacterStyle[]
}

export type StyleLayers = readonly (TextStyles | undefined)[]

export interface TextLook {
  readonly font: TextFont
  readonly size: number
  readonly sizing: TextSizing
  readonly align: TextAlign
  readonly bold: boolean
  readonly italic: boolean
  readonly underline: boolean
  readonly strikethrough: boolean
  readonly border: boolean
}

export const DEFAULT_TEXT = 'paragraph.defaulttext'
export const STAFF_TEXT_POINTS = 12

const ROOT_LOOK: TextLook = {
  font: 'serif',
  size: STAFF_TEXT_POINTS,
  sizing: 'staff',
  align: 'left',
  bold: false,
  italic: false,
  underline: false,
  strikethrough: false,
  border: false,
}

const STYLE_ID = /^(?:paragraph|character)\.[a-z0-9][a-z0-9.-]{0,47}$/
const isStyleId = (value: unknown): value is string =>
  typeof value === 'string' && STYLE_ID.test(value)
export const isParagraphId = (value: unknown): value is string =>
  isStyleId(value) && value.startsWith('paragraph.')
export const isCharacterId = (value: unknown): value is string =>
  isStyleId(value) && value.startsWith('character.')

export const STYLE_POINTS = { min: 4, max: 96 } as const
const STYLE_NAME_MAX = 60

const points = (value: unknown): number | undefined =>
  typeof value === 'number' &&
  Number.isFinite(value) &&
  value >= STYLE_POINTS.min &&
  value <= STYLE_POINTS.max
    ? Math.round(value * 100) / 100
    : undefined

const flag = (value: unknown): boolean | undefined =>
  typeof value === 'boolean' ? value : undefined

const named = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() !== ''
    ? value.trim().slice(0, STYLE_NAME_MAX)
    : undefined

function defined<T extends object>(fields: T): Partial<T> {
  const kept: Partial<T> = { ...fields }
  for (const key in kept) if (kept[key] === undefined) delete kept[key]
  return kept
}

function characterFields(saved: Readonly<Record<string, unknown>>) {
  return {
    font: oneOf(TEXT_FONTS, saved.font),
    size: points(saved.size),
    bold: flag(saved.bold),
    italic: flag(saved.italic),
    underline: flag(saved.underline),
    strikethrough: flag(saved.strikethrough),
  }
}

function savedParagraphStyle(saved: unknown): ParagraphStyle | undefined {
  if (!isRecordLike(saved) || !isParagraphId(saved.id)) return undefined
  return {
    id: saved.id,
    ...defined({
      name: named(saved.name),
      parent: isParagraphId(saved.parent) && saved.parent !== saved.id ? saved.parent : undefined,
      ...characterFields(saved),
      sizing: oneOf(TEXT_SIZINGS, saved.sizing),
      align: oneOf(TEXT_ALIGNS, saved.align),
      border: flag(saved.border),
    }),
  }
}

function savedCharacterStyle(saved: unknown): CharacterStyle | undefined {
  if (!isRecordLike(saved) || !isCharacterId(saved.id)) return undefined
  return { id: saved.id, ...defined({ name: named(saved.name), ...characterFields(saved) }) }
}

const STYLES_MAX = 200

function savedList<T extends { readonly id: string }>(
  saved: unknown,
  read: (each: unknown) => T | undefined,
): T[] {
  if (!Array.isArray(saved)) return []
  const seen = new Set<string>()
  return saved.slice(0, STYLES_MAX).flatMap((each: unknown) => {
    const style = read(each)
    if (!style || seen.has(style.id) || Object.keys(style).length === 1) return []
    seen.add(style.id)
    return [style]
  })
}

export function savedTextStyles(saved: unknown): TextStyles | undefined {
  if (!isRecordLike(saved)) return undefined
  const paragraph = savedList(saved.paragraph, savedParagraphStyle)
  const character = savedList(saved.character, savedCharacterStyle)
  return paragraph.length > 0 || character.length > 0
    ? {
        ...(paragraph.length > 0 ? { paragraph } : {}),
        ...(character.length > 0 ? { character } : {}),
      }
    : undefined
}

const BUILT_IN_PARAGRAPHS: readonly ParagraphStyle[] = paragraphRows.flatMap((row) => {
  const style = savedParagraphStyle(row)
  return style ? [style] : []
})

const BUILT_IN_CHARACTERS: readonly CharacterStyle[] = characterRows.flatMap((row) => {
  const style = savedCharacterStyle(row)
  return style ? [style] : []
})

export const PARAGRAPH_STYLE_IDS: readonly string[] = BUILT_IN_PARAGRAPHS.map((style) => style.id)

const builtInParagraph = (id: string): ParagraphStyle | undefined =>
  BUILT_IN_PARAGRAPHS.find((style) => style.id === id)

function merged<T extends { readonly id: string }>(
  id: string,
  builtIn: readonly T[],
  changes: readonly (readonly T[] | undefined)[],
): T | undefined {
  return [builtIn, ...changes].reduce<T | undefined>((now, list) => {
    const change = list?.find((style) => style.id === id)
    return change ? { ...now, ...change } : now
  }, undefined)
}

const paragraphOf = (id: string, layers: StyleLayers): ParagraphStyle | undefined =>
  merged(
    id,
    BUILT_IN_PARAGRAPHS,
    layers.map((layer) => layer?.paragraph),
  )

const characterOf = (id: string, layers: StyleLayers): CharacterStyle | undefined =>
  merged(
    id,
    BUILT_IN_CHARACTERS,
    layers.map((layer) => layer?.character),
  )

function lookOf(id: string, layers: StyleLayers, seen: ReadonlySet<string>): TextLook {
  const own = paragraphOf(id, layers)
  if (!own) return id === DEFAULT_TEXT ? ROOT_LOOK : lookOf(DEFAULT_TEXT, layers, seen)
  const parent =
    own.parent !== undefined && !seen.has(own.parent)
      ? lookOf(own.parent, layers, new Set([...seen, id]))
      : ROOT_LOOK
  const { id: _id, name: _name, parent: _parent, ...fields } = own
  return { ...parent, ...defined(fields) }
}

export const paragraphLook = (id: string | undefined, layers: StyleLayers): TextLook =>
  lookOf(id ?? DEFAULT_TEXT, layers, new Set())

export function runLook(look: TextLook, style: string, layers: StyleLayers): TextLook {
  const own = characterOf(style, layers)
  if (!own) return look
  const { id: _id, name: _name, ...fields } = own
  return { ...look, ...defined(fields) }
}

export const knownParagraphs = (layers: StyleLayers): readonly ParagraphStyle[] => [
  ...BUILT_IN_PARAGRAPHS,
  ...layers.flatMap((layer) =>
    (layer?.paragraph ?? []).filter((style) => builtInParagraph(style.id) === undefined),
  ),
]

export const characterStyleWith = (flags: ReadonlySet<CharacterFlag>): string | undefined =>
  flags.size === 0
    ? undefined
    : `character.${CHARACTER_FLAGS.filter((each) => flags.has(each)).join('-')}`

export function characterFlags(style: string | undefined, layers: StyleLayers): Set<CharacterFlag> {
  const own = style === undefined ? undefined : characterOf(style, layers)
  return new Set(CHARACTER_FLAGS.filter((each) => own?.[each] === true))
}

interface TextSegment {
  readonly text: string
  readonly style?: string
}

export function textSegments(text: string, runs: readonly TextRun[] | undefined): TextSegment[] {
  if (!runs || runs.length === 0) return [{ text }]
  const cuts = [
    ...new Set([0, text.length, ...runs.flatMap((run) => [run.from ?? 0, run.to ?? text.length])]),
  ]
    .filter((at) => at >= 0 && at <= text.length)
    .sort((a, b) => a - b)
  return cuts.slice(0, -1).flatMap((from, at) => {
    const to = cuts[at + 1] ?? text.length
    if (to <= from) return []
    const run = runs.findLast((each) => (each.from ?? 0) <= from && (each.to ?? text.length) >= to)
    return [{ text: text.slice(from, to), ...(run ? { style: run.style } : {}) }]
  })
}

export interface Letters {
  readonly from: number
  readonly to: number
}

function lettersIn(text: string, runs: readonly TextRun[] | undefined, letters: Letters) {
  let at = 0
  return textSegments(text, [...(runs ?? [])]).flatMap((segment) => {
    const from = at
    at += segment.text.length
    const cuts = [from, letters.from, letters.to, at].filter((cut) => cut >= from && cut <= at)
    return cuts
      .toSorted((a, b) => a - b)
      .flatMap((start, k, all) => {
        const end = all[k + 1] ?? start
        const chosen = start >= letters.from && end <= letters.to
        return end > start ? [{ from: start, to: end, style: segment.style, chosen }] : []
      })
  })
}

export function flagsOfLetters(
  text: string,
  runs: readonly TextRun[] | undefined,
  letters: Letters,
  layers: StyleLayers,
): ReadonlySet<CharacterFlag> {
  const chosen = lettersIn(text, runs, letters).filter((piece) => piece.chosen)
  return new Set(
    CHARACTER_FLAGS.filter(
      (flag) =>
        chosen.length > 0 && chosen.every(({ style }) => characterFlags(style, layers).has(flag)),
    ),
  )
}

export function withLetterFlag(
  text: string,
  runs: readonly TextRun[] | undefined,
  letters: Letters,
  flag: CharacterFlag,
  layers: StyleLayers,
): readonly TextRun[] | undefined {
  const on = !flagsOfLetters(text, runs, letters, layers).has(flag)
  const next: { style: string; from: number; to: number }[] = []
  for (const { from, to, style, chosen } of lettersIn(text, runs, letters)) {
    const flags = characterFlags(style, layers)
    if (on) flags.add(flag)
    else flags.delete(flag)
    const kept = chosen ? characterStyleWith(flags) : style
    if (kept === undefined) continue
    const before = next.at(-1)
    if (before?.style === kept && before.to === from) before.to = to
    else next.push({ style: kept, from, to })
  }
  const [only] = next
  if (!only) return undefined
  return only.from === 0 && only.to === text.length ? [{ style: only.style }] : next
}

export function runsAfterTyping(
  before: string,
  after: string,
  runs: readonly TextRun[] | undefined,
): readonly TextRun[] | undefined {
  if (!runs || before === after) return runs
  const most = Math.min(before.length, after.length)
  let start = 0
  while (start < most && before[start] === after[start]) start += 1
  let same = 0
  while (same < most - start && before.at(-1 - same) === after.at(-1 - same)) same += 1
  const end = before.length - same
  const grown = after.length - before.length
  const moved = (at: number) => (at >= end ? at + grown : Math.min(at, start))
  const next = runs.flatMap((run): TextRun[] => {
    if (run.from === undefined || run.to === undefined) return [run]
    const [from, to] = [moved(run.from), moved(run.to)]
    const replaced = run.from >= start && run.to <= end && end > start
    return to > from && !replaced ? [{ ...run, from, to }] : []
  })
  return next.length > 0 ? next : undefined
}

export function wholeRun(runs: readonly TextRun[] | undefined): string | undefined {
  const [only, ...rest] = runs ?? []
  return only && rest.length === 0 && only.from === undefined && only.to === undefined
    ? only.style
    : undefined
}

export function withParagraphChange(
  styles: TextStyles | undefined,
  id: string,
  change: Omit<ParagraphStyle, 'id'>,
): TextStyles {
  const list = styles?.paragraph ?? []
  const now = list.find((style) => style.id === id)
  const next = { ...now, ...change, id }
  return {
    ...styles,
    paragraph: now ? list.map((style) => (style.id === id ? next : style)) : [...list, next],
  }
}

const OWN_STYLE = 'paragraph.own-'
export const isOwnStyle = (style: ParagraphStyle): boolean => style.id.startsWith(OWN_STYLE)

export function withNewStyle(styles: TextStyles | undefined, name: string): TextStyles {
  const ids = new Set(styles?.paragraph?.map((style) => style.id))
  let number = 1
  while (ids.has(`${OWN_STYLE}${number}`)) number += 1
  return withParagraphChange(styles, `${OWN_STYLE}${number}`, { name, parent: DEFAULT_TEXT })
}

export const withoutStyle = (styles: TextStyles | undefined, id: string): TextStyles => ({
  ...styles,
  paragraph: (styles?.paragraph ?? []).filter((style) => style.id !== id),
})

export const TEXT_PARTS = ['title', 'credits', 'words', 'chords', 'tempo', 'text'] as const
export type TextPart = (typeof TEXT_PARTS)[number]

export const PART_STYLES: Readonly<Record<TextPart, string>> = {
  title: 'paragraph.title',
  credits: 'paragraph.composer',
  words: 'paragraph.lyrics',
  chords: 'paragraph.chordsymbols',
  tempo: 'paragraph.tempo',
  text: DEFAULT_TEXT,
}

export interface PointRange {
  readonly min: number
  readonly max: number
  readonly step: number
  readonly standard: number
}

const standardSize = (part: TextPart): number => paragraphLook(PART_STYLES[part], []).size

const pointRange = (part: TextPart, min: number, max: number, step: number): PointRange => ({
  min,
  max,
  step,
  standard: standardSize(part),
})

export const TEXT_POINTS: Readonly<Record<TextPart, PointRange>> = {
  title: pointRange('title', 18, 48, 1),
  credits: pointRange('credits', 8, 20, 0.5),
  words: pointRange('words', 8, 20, 0.5),
  chords: pointRange('chords', 8, 24, 0.5),
  tempo: pointRange('tempo', 8, 20, 0.5),
  text: pointRange('text', 8, 20, 0.5),
}

export type PageText = Readonly<Record<TextPart, TextLook>>

export const pageTextOf = (layers: StyleLayers): PageText => ({
  title: paragraphLook(PART_STYLES.title, layers),
  credits: paragraphLook(PART_STYLES.credits, layers),
  words: paragraphLook(PART_STYLES.words, layers),
  chords: paragraphLook(PART_STYLES.chords, layers),
  tempo: paragraphLook(PART_STYLES.tempo, layers),
  text: paragraphLook(PART_STYLES.text, layers),
})

export const textScale = (text: PageText, part: TextPart): number =>
  text[part].size / TEXT_POINTS[part].standard

export const TEXT_FONT_NAMES: Readonly<Record<TextFont, string>> = {
  serif: 'Iowan Old Style',
  sans: 'Geist',
}

const FONT_FAMILIES: Readonly<Record<TextFont, string>> = {
  serif: 'var(--font-score)',
  sans: 'var(--font-sans)',
}

export const fontFamily = (font: TextFont): string => FONT_FAMILIES[font]
export const textFamily = (text: PageText, part: TextPart): string => fontFamily(text[part].font)
