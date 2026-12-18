import { isRecord } from '@/shared/lib'
import {
  characterStyleWith,
  PART_STYLES,
  STAFF_TEXT_POINTS,
  TEXT_FONTS,
  TEXT_POINTS,
  type CharacterFlag,
  type ParagraphStyle,
  type TextFont,
  type TextPart,
} from '@/shared/lib/notation'

type Body = Record<string, unknown>

const FLAG_WORDS: Readonly<Record<string, CharacterFlag>> = {
  tbold: 'bold',
  titalic: 'italic',
  tunder: 'underline',
  tstrike: 'strikethrough',
}

function marksStyled(marks: string): string {
  const words = marks.split(',')
  const flags = new Set(words.flatMap((word) => FLAG_WORDS[word.trim()] ?? []))
  const style = characterStyleWith(flags)
  if (style === undefined) return marks
  const kept = words.filter((word) => FLAG_WORDS[word.trim()] === undefined)
  const at = words.findIndex((word) => FLAG_WORDS[word.trim()] !== undefined)
  return [...kept.slice(0, at), `tchar:${style}`, ...kept.slice(at)].join(',')
}

const FLAGGED = /\[[^\]]*\b(?:tbold|titalic|tunder|tstrike)\b/

export const notesStyled = (notes: string): string =>
  FLAGGED.test(notes)
    ? notes.replace(/\[([^\]]*)\]/g, (_, marks: string) => `[${marksStyled(marks)}]`)
    : notes

const isText = (value: unknown): value is string => typeof value === 'string'

function handsStyled(hands: unknown): unknown {
  if (!isRecord(hands)) return hands
  return Object.fromEntries(
    Object.entries(hands).map(([hand, notes]) => [
      hand,
      isText(notes) ? notesStyled(notes) : notes,
    ]),
  )
}

const OLD_PARTS = [
  'title',
  'credits',
  'words',
  'chords',
  'tempo',
] as const satisfies readonly TextPart[]

const oneFont = (value: unknown): TextFont | undefined => TEXT_FONTS.find((font) => font === value)

function sized(value: unknown, part: TextPart): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value)) return undefined
  const range = TEXT_POINTS[part]
  const stepped = Math.round(value / range.step) * range.step
  return Math.round(Math.min(range.max, Math.max(range.min, stepped)) * 100) / 100
}

function partOf(
  saved: unknown,
  part: TextPart,
  font: TextFont | undefined,
): { readonly font?: TextFont; readonly size?: number } {
  const standard = TEXT_POINTS[part].standard
  const read = isRecord(saved)
    ? { font: oneFont(saved.font) ?? font, size: sized(saved.size, part) }
    : { font, size: sized(saved, part) }
  return {
    ...(read.font !== undefined && read.font !== 'serif' ? { font: read.font } : {}),
    ...(read.size !== undefined && read.size !== standard ? { size: read.size } : {}),
  }
}

export function textBecomesStyles(text: Readonly<Record<string, unknown>>): ParagraphStyle[] {
  const font = oneFont(text.font)
  return OLD_PARTS.flatMap((part) => {
    const change = partOf(text[part], part, font)
    if (Object.keys(change).length === 0) return []
    const own = { id: PART_STYLES[part], ...change }
    if (part !== 'tempo') return [own]
    const size =
      change.size === undefined
        ? {}
        : {
            size:
              Math.round(((STAFF_TEXT_POINTS * change.size) / TEXT_POINTS.tempo.standard) * 100) /
              100,
          }
    return [own, { id: PART_STYLES.text, ...(change.font ? { font: change.font } : {}), ...size }]
  })
}

export function layoutStyled(format: unknown): unknown {
  if (!isRecord(format) || !('text' in format)) return format
  const { text, ...rest } = format
  const paragraph = isRecord(text) ? textBecomesStyles(text) : []
  return paragraph.length > 0 ? { ...rest, styles: { paragraph } } : rest
}

function layoutsStyled(layouts: unknown): unknown {
  if (!isRecord(layouts)) return layouts
  const { score, parts, custom } = layouts
  return {
    ...layouts,
    ...(score === undefined ? {} : { score: layoutStyled(score) }),
    ...(isRecord(parts)
      ? {
          parts: Object.fromEntries(
            Object.entries(parts).map(([id, format]) => [id, layoutStyled(format)]),
          ),
        }
      : {}),
    ...(Array.isArray(custom)
      ? {
          custom: custom.map((each: unknown) =>
            isRecord(each) && each.format !== undefined
              ? { ...each, format: layoutStyled(each.format) }
              : each,
          ),
        }
      : {}),
  }
}

export function textStylesOfFlags(body: Body): Body {
  const { staves, hands, ossia, versions, layouts } = body
  return {
    ...body,
    ...(Array.isArray(staves)
      ? {
          staves: staves.map((staff: unknown) =>
            isRecord(staff) && isText(staff.notes)
              ? { ...staff, notes: notesStyled(staff.notes) }
              : staff,
          ),
        }
      : {}),
    ...(hands === undefined ? {} : { hands: handsStyled(hands) }),
    ...(ossia === undefined ? {} : { ossia: handsStyled(ossia) }),
    ...(layouts === undefined ? {} : { layouts: layoutsStyled(layouts) }),
    ...(Array.isArray(versions)
      ? {
          versions: versions.map((version: unknown) =>
            isRecord(version) && isRecord(version.music)
              ? { ...version, music: textStylesOfFlags(version.music) }
              : version,
          ),
        }
      : {}),
  }
}
