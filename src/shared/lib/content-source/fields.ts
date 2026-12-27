import type { LocalText } from '@piano/ui/lib'
import { isLocalText } from '@/shared/i18n'
import { key, parseWith, spelledNote, type Parsed } from '@/shared/lib/schema'
import { keyOf, keyText, noteOf, noteText } from './music-values'
import {
  isDataValue,
  type DataHash,
  type DataValue,
  type SourceBlock,
  type SourceTag,
  type Texts,
} from './source-tree'

const NOTE_FIELDS: readonly string[] = ['root', 'melody']
const KEY_FIELD = 'key'

interface Fields {
  readonly data: DataHash
  readonly texts: Texts
}

function dataOf(name: string, value: unknown): DataValue | undefined {
  if (NOTE_FIELDS.includes(name)) {
    const spelled = parseWith(spelledNote, value)
    if (spelled.ok) return noteText(spelled.value)
  }
  if (name === KEY_FIELD) {
    const read = parseWith(key, value)
    if (read.ok) return keyText(read.value)
  }
  return isDataValue(value) ? value : undefined
}

export function fieldsOf(fields: object): Fields {
  const data: Record<string, DataValue> = {}
  const texts: Record<string, LocalText> = {}
  for (const [name, value] of Object.entries(fields)) {
    if (isLocalText(value)) texts[name] = value
    else {
      const written = dataOf(name, value)
      if (written !== undefined) data[name] = written
    }
  }
  return { data, texts }
}

export const tagOf = (
  name: string,
  fields: object,
  body: readonly SourceBlock[] = [],
): SourceTag => ({ kind: 'tag', name, ...fieldsOf(fields), body })

function valueOf(name: string, value: DataValue): Parsed<unknown> {
  const coded = NOTE_FIELDS.includes(name) ? noteOf : name === KEY_FIELD ? keyOf : null
  if (!coded) return { ok: true, value }
  const read = typeof value === 'string' ? coded(value) : null
  return read
    ? { ok: true, value: read }
    : { ok: false, field: name, problem: `"${String(value)}" is not a ${name}` }
}

export function fieldsFrom(
  { data, texts }: Fields,
  leave: readonly string[] = [],
): Parsed<Record<string, unknown>> {
  const fields: Record<string, unknown> = { ...texts }
  for (const [name, value] of Object.entries(data)) {
    if (leave.includes(name)) continue
    const read = valueOf(name, value)
    if (!read.ok) return read
    fields[name] = read.value
  }
  return { ok: true, value: fields }
}
