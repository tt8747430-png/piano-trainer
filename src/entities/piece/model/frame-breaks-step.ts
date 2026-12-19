import { isRecord } from '@/shared/lib'
import { DEFAULT_TEMPLATE, templateById } from '@/shared/lib/notation'
import { END_TOKENS, FRAME_BREAK_TOKEN, repeatTimes } from './bar-tokens'
import { isBarToken } from './change-marks'
import { isWordsToken, lineTokens, readSectionMark } from './section-mark'

type Body = Record<string, unknown>

export const WRITTEN_PAGE_BREAK = 'Page'

const BARS_PER_LINE = { min: 1, max: 8 } as const

export const writtenBarToken = (token: string): boolean =>
  token !== WRITTEN_PAGE_BREAK && isBarToken(token)

function barStarts(tokens: readonly string[]): number[] {
  const starts: number[] = []
  let opened = -1
  tokens.forEach((token, at) => {
    if (at === 0 && readSectionMark(token) !== null) return
    if (isWordsToken(token) || END_TOKENS[token] !== undefined || repeatTimes(token)) return
    if (writtenBarToken(token)) {
      starts.push(opened >= 0 ? opened : at)
      opened = -1
    } else if (opened < 0) opened = at
  })
  return starts
}

function evenSizes(count: number, most: number): number[] {
  const parts = Math.ceil(count / most)
  const least = Math.floor(count / parts)
  return Array.from({ length: parts }, (_, at) => least + (at < count % parts ? 1 : 0))
}

function lineCut(line: string, most: number | undefined): string[] {
  const tokens = lineTokens(line)
  const framed = tokens.includes(WRITTEN_PAGE_BREAK)
  const written = framed
    ? tokens.map((token) => (token === WRITTEN_PAGE_BREAK ? FRAME_BREAK_TOKEN : token))
    : tokens
  const starts = barStarts(tokens)
  if (most === undefined || starts.length <= most) return [framed ? written.join(' ') : line]
  const cuts: number[] = []
  let bar = 0
  for (const size of evenSizes(starts.length, most)) {
    cuts.push(bar === 0 ? 0 : (starts[bar] ?? tokens.length))
    bar += size
  }
  return cuts.map((from, at) => written.slice(from, cuts[at + 1] ?? written.length).join(' '))
}

const isText = (value: unknown): value is string => typeof value === 'string'

function linesCut(lines: unknown, most: number | undefined): readonly number[] | null {
  if (!Array.isArray(lines)) return null
  return lines.map((line) => (isText(line) ? lineCut(line, most).length : 1))
}

function cutLines(lines: unknown, most: number | undefined): unknown {
  if (!Array.isArray(lines)) return lines
  return lines.flatMap((line: unknown) => (isText(line) ? lineCut(line, most) : [line]))
}

function harmonyCut(harmony: unknown, counts: readonly number[], most: number | undefined) {
  if (!isRecord(harmony) || !isRecord(harmony.lines)) return harmony
  const firsts = counts.map((_, at) => counts.slice(0, at).reduce((sum, each) => sum + each, 0))
  const lines: Record<string, unknown> = {}
  for (const [index, line] of Object.entries(harmony.lines)) {
    const first = firsts[Number(index)]
    if (first === undefined || !isText(line)) {
      lines[index] = line
      continue
    }
    lineCut(line, most).forEach((part, at) => {
      lines[String(first + at)] = part
    })
  }
  return { ...harmony, lines }
}

const barsPerLineOf = (format: unknown): number | undefined => {
  if (!isRecord(format)) return undefined
  const most = format.barsPerLine
  return typeof most === 'number' &&
    Number.isInteger(most) &&
    most >= BARS_PER_LINE.min &&
    most <= BARS_PER_LINE.max
    ? most
    : undefined
}

function unnumberedDefault() {
  const standard = templateById(undefined, DEFAULT_TEMPLATE)
  return {
    ...standard,
    frames: standard.frames.filter((frame) => !frame.text?.includes('{@page@}')),
  }
}

export function layoutPaged(format: unknown): unknown {
  if (!isRecord(format) || !('barsPerLine' in format || 'pageNumbers' in format)) return format
  const { barsPerLine: _most, pageNumbers, ...rest } = format
  return pageNumbers === 'none' ? { ...rest, pages: { templates: [unnumberedDefault()] } } : rest
}

function layoutsPaged(layouts: unknown): unknown {
  if (!isRecord(layouts)) return layouts
  const { score, parts, custom } = layouts
  return {
    ...layouts,
    ...(score === undefined ? {} : { score: layoutPaged(score) }),
    ...(isRecord(parts)
      ? {
          parts: Object.fromEntries(
            Object.entries(parts).map(([id, format]) => [id, layoutPaged(format)]),
          ),
        }
      : {}),
    ...(Array.isArray(custom)
      ? {
          custom: custom.map((each: unknown) =>
            isRecord(each) && each.format !== undefined
              ? { ...each, format: layoutPaged(each.format) }
              : each,
          ),
        }
      : {}),
  }
}

export function framesOfPageBreaks(body: Body): Body {
  const { lines, harmonies, versions, layouts } = body
  const most = isRecord(layouts) ? barsPerLineOf(layouts.score) : undefined
  const counts = linesCut(lines, most)
  return {
    ...body,
    ...(lines === undefined ? {} : { lines: cutLines(lines, most) }),
    ...(Array.isArray(harmonies) && counts
      ? { harmonies: harmonies.map((harmony) => harmonyCut(harmony, counts, most)) }
      : {}),
    ...(layouts === undefined ? {} : { layouts: layoutsPaged(layouts) }),
    ...(Array.isArray(versions)
      ? {
          versions: versions.map((version: unknown) =>
            isRecord(version) && isRecord(version.music)
              ? { ...version, music: framesOfPageBreaks(version.music) }
              : version,
          ),
        }
      : {}),
  }
}
