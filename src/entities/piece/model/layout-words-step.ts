import { isRecord } from '@/shared/lib'

type Body = Record<string, unknown>

const FORMAT_FIELDS: Readonly<Record<string, string>> = {
  measureNumbers: 'barNumbers',
  lastLine: 'lastSystem',
}

export function formatInBarsAndSystems(format: unknown): unknown {
  if (!isRecord(format)) return format
  return Object.fromEntries(
    Object.entries(format).map(([field, value]) => [FORMAT_FIELDS[field] ?? field, value]),
  )
}

export const notationByTimeSignature = (notation: unknown): unknown =>
  isRecord(notation) && notation.beams === 'meter'
    ? { ...notation, beams: 'timeSignature' }
    : notation

function layoutsInBarsAndSystems(layouts: unknown): unknown {
  if (!isRecord(layouts)) return layouts
  const { score, parts, custom } = layouts
  return {
    ...layouts,
    ...(score === undefined ? {} : { score: formatInBarsAndSystems(score) }),
    ...(isRecord(parts)
      ? {
          parts: Object.fromEntries(
            Object.entries(parts).map(([id, format]) => [id, formatInBarsAndSystems(format)]),
          ),
        }
      : {}),
    ...(Array.isArray(custom)
      ? {
          custom: custom.map((each: unknown) =>
            isRecord(each) && each.format !== undefined
              ? { ...each, format: formatInBarsAndSystems(each.format) }
              : each,
          ),
        }
      : {}),
  }
}

export function layoutWordsOfMusic(body: Body): Body {
  const { layouts, notation, versions } = body
  return {
    ...body,
    ...(layouts === undefined ? {} : { layouts: layoutsInBarsAndSystems(layouts) }),
    ...(notation === undefined ? {} : { notation: notationByTimeSignature(notation) }),
    ...(Array.isArray(versions)
      ? {
          versions: versions.map((version: unknown) =>
            isRecord(version) && isRecord(version.music)
              ? { ...version, music: layoutWordsOfMusic(version.music) }
              : version,
          ),
        }
      : {}),
  }
}

export function newLayoutInBarsAndSystems(newLayout: unknown): unknown {
  if (!isRecord(newLayout)) return newLayout
  const { format, notation } = newLayout
  return {
    ...newLayout,
    ...(format === undefined ? {} : { format: formatInBarsAndSystems(format) }),
    ...(notation === undefined ? {} : { notation: notationByTimeSignature(notation) }),
  }
}
