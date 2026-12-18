import { isRecord } from '@/shared/lib'
import { isSectionKind } from '@/shared/lib/arrangement'
import { fieldsOf, isSectionToken, lineTokens, valueText } from './section-mark'

type Body = Record<string, unknown>

const MOVED = ['key', 'meter'] as const

interface Opened {
  readonly token: string
  readonly key?: string
  readonly meter?: string
}

function openedSection(token: string): Opened | null {
  if (!isSectionToken(token)) return null
  const fields = fieldsOf(token.slice(1, -1))
  const [kind] = fields?.keys() ?? []
  if (!fields || kind === undefined || fields.get(kind) !== null || !isSectionKind(kind))
    return null
  const kept = [...fields].filter(([name]) => !MOVED.some((moved) => moved === name))
  const key = fields.get('key')
  const meter = fields.get('meter')
  return {
    token: `{${kept.map(([name, value]) => (value === null ? name : `${name}=${valueText(value)}`)).join(' ')}}`,
    ...(typeof key === 'string' ? { key } : {}),
    ...(typeof meter === 'string' ? { meter } : {}),
  }
}

const isText = (value: unknown): value is string => typeof value === 'string'

const SYMBOLS: Readonly<Record<string, string>> = { '4/4': 'common', '2/2': 'cut' }

export const meterChangeText = (meter: string, timeSymbol: unknown): string => {
  const symbol = timeSymbol === true ? SYMBOLS[meter] : undefined
  return symbol ? `{meter=${meter} symbol=${symbol}}` : `{meter=${meter}}`
}

const holdsChanges = (lines: readonly unknown[]): boolean =>
  lines.some((line) => {
    if (!isText(line)) return false
    const [first] = lineTokens(line)
    const opened = first === undefined ? null : openedSection(first)
    return opened !== null && (opened.key !== undefined || opened.meter !== undefined)
  })

function linesWithChanges(
  lines: readonly unknown[],
  key: string,
  meter: string,
  timeSymbol: unknown,
): unknown[] {
  if (!holdsChanges(lines)) return [...lines]
  const now = { key, meter }
  return lines.map((line) => {
    if (!isText(line)) return line
    const [first, ...rest] = lineTokens(line)
    const opened = first === undefined ? null : openedSection(first)
    if (!opened) return line
    const own = { key: opened.key ?? key, meter: opened.meter ?? meter }
    const changes = [
      ...(own.key === now.key ? [] : [`{key=${own.key}}`]),
      ...(own.meter === now.meter ? [] : [meterChangeText(own.meter, timeSymbol)]),
    ]
    now.key = own.key
    now.meter = own.meter
    return [opened.token, ...changes, ...rest].join(' ')
  })
}

export function changesOntoBars(body: Body): Body {
  const { lines, progression, versions, key, meter, timeSymbol } = body
  if (!isText(key) || !isText(meter)) return body
  return {
    ...body,
    ...(Array.isArray(lines) ? { lines: linesWithChanges(lines, key, meter, timeSymbol) } : {}),
    ...(Array.isArray(progression)
      ? { progression: linesWithChanges(progression, key, meter, timeSymbol) }
      : {}),
    ...(Array.isArray(versions)
      ? {
          versions: versions.map((version: unknown) =>
            isRecord(version) && isRecord(version.music)
              ? { ...version, music: changesOntoBars(version.music) }
              : version,
          ),
        }
      : {}),
  }
}
