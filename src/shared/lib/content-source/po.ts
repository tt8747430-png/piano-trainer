import { refused, type Parsed } from '@/shared/lib/schema'
import type { Catalog, CatalogEntry, EntryState } from './catalog'
import { placeholderProblem, segmentHash } from './segment'

const ESCAPES: Readonly<Record<string, string>> = {
  '\\': '\\\\',
  '"': '\\"',
  '\n': '\\n',
  '\t': '\\t',
}
const UNESCAPES: Readonly<Record<string, string>> = { '\\': '\\', '"': '"', n: '\n', t: '\t' }

const quoted = (text: string): string =>
  `"${text.replace(/[\\"\n\t]/g, (sign) => ESCAPES[sign] ?? sign)}"`

const unquoted = (text: string): string | null => {
  const match = /^"((?:[^"\\]|\\.)*)"$/.exec(text.trim())
  if (!match) return null
  return (match[1] ?? '').replace(/\\(.)/g, (whole, sign: string) => UNESCAPES[sign] ?? whole)
}

function writeEntry(hash: string, { context, src, tgt, state, prev_src }: CatalogEntry): string {
  const old = state === 'obsolete' ? '#~ ' : ''
  return [
    `#. ${context}`,
    ...(state === 'fuzzy' ? ['#, fuzzy'] : []),
    ...(prev_src === undefined
      ? []
      : [`#${state === 'obsolete' ? '~' : ''}| msgid ${quoted(prev_src)}`]),
    `${old}msgctxt ${quoted(hash)}`,
    `${old}msgid ${quoted(src)}`,
    `${old}msgstr ${quoted(tgt)}`,
  ].join('\n')
}

export function writePo(catalog: Catalog, language: string): string {
  const header = [
    'msgid ""',
    'msgstr ""',
    quoted(`Language: ${language}\n`),
    quoted('MIME-Version: 1.0\n'),
    quoted('Content-Type: text/plain; charset=UTF-8\n'),
    quoted('Content-Transfer-Encoding: 8bit\n'),
  ].join('\n')
  const entries = Object.entries(catalog).map(([hash, entry]) => writeEntry(hash, entry))
  return `${[header, ...entries].join('\n\n')}\n`
}

interface Draft {
  context: string
  fuzzy: boolean
  obsolete: boolean
  prev_src?: string
  msgctxt?: string
  msgid?: string
  msgstr?: string
}

type Field = 'msgctxt' | 'msgid' | 'msgstr' | 'prev_src'

const FIELD_LINE = /^(msgctxt|msgid|msgstr)\s+(".*")$/

function readDraft(lines: readonly string[]): Parsed<Draft> {
  const draft: Draft = { context: '', fuzzy: false, obsolete: false }
  let last: Field | null = null
  for (const line of lines) {
    if (line.startsWith('#.')) {
      draft.context = line.slice(2).trim()
      continue
    }
    if (line.startsWith('#,')) {
      draft.fuzzy = line
        .slice(2)
        .split(',')
        .some((flag) => flag.trim() === 'fuzzy')
      continue
    }
    const previous = /^#~?\|\s*msgid\s+(".*")$/.exec(line)
    if (previous) {
      const text = unquoted(previous[1] ?? '')
      if (text === null) return refused(line, 'A string in quotes')
      draft.prev_src = text
      last = 'prev_src'
      continue
    }
    const wrapped = /^#~?\|\s*(".*")$/.exec(line)
    if (wrapped && last === 'prev_src') {
      const text = unquoted(wrapped[1] ?? '')
      if (text === null) return refused(line, 'A string in quotes')
      draft.prev_src = (draft.prev_src ?? '') + text
      continue
    }
    const body = line.startsWith('#~') ? line.slice(2).trim() : line
    if (body !== line) draft.obsolete = true
    else if (line.startsWith('#')) continue
    const field = FIELD_LINE.exec(body)
    if (field) {
      const [, name, value] = field
      const text = unquoted(value ?? '')
      if (text === null || (name !== 'msgctxt' && name !== 'msgid' && name !== 'msgstr'))
        return refused(line, 'A string in quotes')
      draft[name] = text
      last = name
      continue
    }
    const more = unquoted(body)
    if (more === null || last === null) return refused(line, 'Not a line of a PO file')
    draft[last] = (draft[last] ?? '') + more
  }
  return { ok: true, value: draft }
}

const stateOf = ({ obsolete, fuzzy, msgstr }: Draft): EntryState =>
  obsolete ? 'obsolete' : fuzzy ? 'fuzzy' : msgstr ? 'translated' : 'untranslated'

export function readPo(text: string): Parsed<Catalog> {
  const catalog: Record<string, CatalogEntry> = {}
  const unmarked = text.replace(/^\uFEFF/, '').replaceAll('\r\n', '\n')
  const blocks = unmarked.split(/\n\s*\n/).map((block) => block.split('\n').filter(Boolean))
  for (const lines of blocks) {
    if (lines.length === 0) continue
    const read = readDraft(lines)
    if (!read.ok) return read
    const draft = read.value
    const { msgctxt: hash, msgid: src, msgstr: tgt, context, prev_src } = draft
    if (src === '' && hash === undefined) continue
    if (hash === undefined || src === undefined || tgt === undefined)
      return refused(lines.join(' '), 'An entry has msgctxt, msgid and msgstr')
    if (segmentHash(context, src) !== hash)
      return refused(hash, 'The English text or its context was changed in the PO file')
    const problem = tgt === '' ? null : placeholderProblem(src, tgt)
    if (problem) return refused(hash, problem)
    catalog[hash] = {
      context,
      src,
      tgt,
      state: stateOf(draft),
      ...(prev_src === undefined ? {} : { prev_src }),
    }
  }
  return { ok: true, value: catalog }
}
