import { isRecord } from '@/shared/lib'
import { isSectionKind } from '@/shared/lib/arrangement'
import { isMeter } from '@/shared/lib/music'
import { isKeyText } from './key-text'
import { barMarkOfToken, NO_CHORD } from './bar-tokens'
import { sectionToken, wordsToken, type SectionMark } from './section-mark'

type Body = Record<string, unknown>

const isText = (value: unknown): value is string => typeof value === 'string'

const chordCount = (bar: string): number =>
  bar.split('-').some((chord) => chord.split(':')[0]?.split('@')[0] === NO_CHORD)
    ? 0
    : bar.split('-').length

function wordedLine(line: string, words: unknown): string {
  if (!Array.isArray(words)) return line
  const sung = words.map((each) => (isText(each) ? each : ''))
  let at = 0
  return line
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((token) => {
      if (barMarkOfToken(token)) return [token]
      const count = chordCount(token)
      const own = sung.slice(at, at + count)
      at += count
      const last = own.findLastIndex((each) => each !== '')
      return [token, ...own.slice(0, last + 1).map(wordsToken)]
    })
    .join(' ')
}

function markOf(section: Body): SectionMark | null {
  const { kind, n, label, last, detail, key, meter, pattern } = section
  if (!isSectionKind(kind)) return null
  const en = isRecord(detail) ? detail.en : undefined
  const ru = isRecord(detail) ? detail.ru : undefined
  return {
    kind,
    ...(typeof n === 'number' && Number.isInteger(n) && n > 0 ? { n } : {}),
    ...(isText(label) && label !== '' ? { label } : {}),
    ...(last === true ? { last } : {}),
    ...(isText(en) && isText(ru) ? { detail: { en, ru } } : {}),
    ...(isKeyText(key) ? { key } : {}),
    ...(isMeter(meter) ? { meter } : {}),
    ...(isText(pattern) && pattern !== '' ? { pattern } : {}),
  }
}

function linesOf(sections: readonly unknown[]): string[] {
  return sections.flatMap((section) => {
    if (!isRecord(section) || !Array.isArray(section.lines)) return []
    const mark = markOf(section)
    const lines = section.lines.filter(isText)
    if (mark === null || lines.length === 0) return []
    const words = Array.isArray(section.words) ? section.words : []
    return lines.map((line, l) => {
      const written = wordedLine(line, words[l])
      return l === 0 ? `${sectionToken(mark)} ${written}` : written
    })
  })
}

function harmonyLines(harmony: unknown, sections: readonly unknown[]): unknown {
  if (!isRecord(harmony) || !isRecord(harmony.sections)) return harmony
  const { sections: changed, ...rest } = harmony
  const starts = sections.map((section) =>
    isRecord(section) && Array.isArray(section.lines) ? section.lines.length : 0,
  )
  const firstLine = (s: number) => starts.slice(0, s).reduce((sum, count) => sum + count, 0)
  const lines = Object.fromEntries(
    Object.entries(changed).flatMap(([s, written]) =>
      Array.isArray(written)
        ? written.filter(isText).map((line, l) => [String(firstLine(Number(s)) + l), line])
        : [],
    ),
  )
  return { ...rest, lines }
}

export function sectionsIntoLines(body: Body): Body {
  const { sections, harmonies, versions, progression, ...rest } = body
  return {
    ...rest,
    ...(Array.isArray(sections)
      ? { lines: linesOf(sections) }
      : sections === undefined
        ? {}
        : { sections }),
    ...(Array.isArray(harmonies) && Array.isArray(sections)
      ? { harmonies: harmonies.map((harmony) => harmonyLines(harmony, sections)) }
      : harmonies === undefined
        ? {}
        : { harmonies }),
    ...(Array.isArray(versions)
      ? {
          versions: versions.map((version: unknown) =>
            isRecord(version) && isRecord(version.music)
              ? { ...version, music: sectionsIntoLines(version.music) }
              : version,
          ),
        }
      : versions === undefined
        ? {}
        : { versions }),
    ...(Array.isArray(progression) && progression.some(isRecord)
      ? { progression: linesOf(progression) }
      : progression === undefined
        ? {}
        : { progression }),
  }
}

export const sharedSectionsIntoLines = (music: unknown): unknown =>
  isRecord(music) ? sectionsIntoLines(music) : music
