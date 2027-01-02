import type { LocalText } from '@piano/ui/lib'
import {
  boldOpening,
  inlineParts,
  literalInline,
  writtenInline,
  type InlinePart,
} from '@/shared/lib/inline-markup'
import { parseNoteName, readChordSymbol } from '@piano/music'
import { SIGN_PLACES, withMarkdownSigns } from './markdown-signs'
import { segmentsInOrder, type Catalog, type CatalogEntry } from './catalog'
import {
  isDataHash,
  type DataHash,
  type DataValue,
  type SourceBlock,
  type SourceDocument,
  type Texts,
} from './source-tree'
import { FRONT_TEXTS } from './tags'

export interface Written {
  readonly source: string
  readonly catalog: Catalog
}

const CHORD_WORD = /(?<![\p{L}\p{N}])[A-G][^\s,.;:!?()«»“”"'’–—]*/gu

const PITCH_WORD = /^[A-G](?:♭|♯|b|#|𝄫|𝄪)*-?[0-5]$/

const tagFor = (word: string): string => (PITCH_WORD.test(word) ? 'note' : 'chord')

const chordWords = (text: string): RegExpMatchArray[] =>
  [...text.matchAll(CHORD_WORD)].filter(
    ([word]) => parseNoteName(word) === null && readChordSymbol(word) !== null,
  )

const sameWords = (a: readonly RegExpMatchArray[], b: readonly RegExpMatchArray[]): boolean =>
  a.length === b.length &&
  a
    .map(([word]) => word)
    .sort()
    .join(' ') ===
    b
      .map(([word]) => word)
      .sort()
      .join(' ')

const isOneChord = (text: string): boolean =>
  chordWords(text).some(([word]) => word === text.trim())

const MARKDOWN_SIGNS = /[\\`*_[\]<>{}&|~#]/g

const escaped = (text: string): string =>
  text
    .replace(MARKDOWN_SIGNS, '\\$&')
    .replace(/^([+=-])/, '\\$1')
    .replace(/^(\d+)([.)])/, '$1\\$2')

interface Run {
  readonly text: string
  readonly chord: string | null
}

function runsOf(text: string, words: readonly RegExpMatchArray[]): Run[] {
  const runs: Run[] = []
  let from = 0
  for (const match of words) {
    const [word] = match
    const at = match.index ?? 0
    runs.push({ text: text.slice(from, at), chord: null }, { text: word, chord: word })
    from = at + word.length
  }
  runs.push({ text: text.slice(from), chord: null })
  return runs
}

function placeholdersOf(runs: readonly Run[], numbers: Map<string, number[]>): string {
  return runs
    .map(({ text, chord }) => {
      if (chord === null) return text
      const n = numbers.get(chord)?.shift()
      return n === undefined ? text : `<${n}/>`
    })
    .join('')
}

const stringValue = (text: string): string => JSON.stringify(text)

function dataValue(value: DataValue): string {
  if (typeof value === 'string') return stringValue(value)
  if (typeof value !== 'object') return String(value)
  if (!isDataHash(value)) return `[${value.map(dataValue).join(', ')}]`
  const entries = Object.entries(value).map(
    ([key, each]) => `${/^[\w-]+$/.test(key) ? key : stringValue(key)}: ${dataValue(each)}`,
  )
  return `{${entries.join(', ')}}`
}

const attributes = (values: Readonly<Record<string, DataValue>>): string =>
  Object.entries(values)
    .map(([key, value]) => `${key}=${dataValue(value)}`)
    .join(' ')

const annotation = (data: DataHash): string => {
  const written = attributes(data)
  return written ? ` {% ${written} %}` : ''
}

const DASHED: ReadonlySet<string> = new Set(['bullets', 'row'])

class Writer {
  readonly entries = new Map<string, CatalogEntry>()
  private readonly next = segmentsInOrder()

  private add(at: string, src: string, tgt: string) {
    const { hash, context } = this.next(
      at,
      src,
      (first) => this.entries.get(first.hash)?.tgt !== tgt,
    )
    this.entries.set(hash, { context, src, tgt, state: 'translated' })
  }

  inline(text: LocalText, context: string, marked: boolean): string {
    const parts = (words: string) => (marked ? inlineParts(words) : [{ text: words }])
    const en = parts(text.en)
    const ru = parts(text.ru)
    const chords = (each: readonly InlinePart[]) => each.flatMap((part) => chordWords(part.text))
    const wrapped = !isOneChord(text.en) && sameWords(chords(en), chords(ru))
    const runs = (words: string) => runsOf(words, wrapped ? chordWords(words) : [])
    const numbers = new Map<string, number[]>()
    let n = 0
    const tagged = (words: string) =>
      runs(words)
        .map(({ text: run, chord }) => {
          if (chord === null) return escaped(run)
          n += 1
          numbers.set(chord, [...(numbers.get(chord) ?? []), n])
          return `{% ${tagFor(chord)} ${stringValue(chord)} /%}`
        })
        .join('')
    const markdown = withMarkdownSigns(writtenInline(en, tagged, SIGN_PLACES))
    const written = (each: readonly InlinePart[]) => {
      const left = new Map([...numbers].map(([chord, places]) => [chord, [...places]]))
      const literal = (run: Run): Run =>
        run.chord === null && marked ? { ...run, text: literalInline(run.text) } : run
      return writtenInline(each, (words) => placeholdersOf(runs(words).map(literal), left))
    }
    this.add(context, written(en), written(ru))
    return markdown
  }

  attribute(text: LocalText, context: string): string {
    this.add(context, text.en, text.ru)
    return stringValue(text.en)
  }

  block(block: SourceBlock, parent: string | null): string {
    switch (block.kind) {
      case 'heading':
        return `## ${this.inline(block.text, 'heading', false)}${annotation(block.data)}`
      case 'subheading':
        return `### ${this.inline(block.text, 'subheading', false)}${annotation(block.data)}`
      case 'paragraph': {
        const lead = block.lead ? `**${this.inline(block.lead, 'lead', false)}** ` : ''
        const readsAsLead = !block.lead && parent === null && boldOpening(block.text.en) !== null
        const data = readsAsLead ? { lead: false, ...block.data } : block.data
        return `${lead}${this.inline(block.text, parent ?? 'text', true)}${annotation(data)}`
      }
      case 'list':
        return block.items
          .map(
            (item, at) =>
              `${DASHED.has(parent ?? '') ? '-' : `${at + 1}.`} ${this.inline(item, parent ?? 'list', true)}`,
          )
          .join('\n')
      case 'tag': {
        const texts = Object.entries(block.texts).map(
          ([key, text]) => `${key}=${this.attribute(text, `${block.name}.${key}`)}`,
        )
        const head = [block.name, ...texts, attributes(block.data)].filter(Boolean).join(' ')
        if (block.body.length === 0) return `{% ${head} /%}`
        const listed = block.body.every((each) => each.kind === 'tag' && each.body.length === 0)
        const body = this.blocks(block.body, block.name, listed ? '\n' : '\n\n')
        return `{% ${head} %}\n${body}\n{% /${block.name} %}`
      }
    }
  }

  blocks(blocks: readonly SourceBlock[], parent: string | null, between = '\n\n'): string {
    return blocks.map((block) => this.block(block, parent)).join(between)
  }

  front(front: DataHash, texts: Texts): string {
    const { id, ...rest } = front
    const lines = [
      ...(id === undefined ? [] : [`id: ${JSON.stringify(id)}`]),
      ...FRONT_TEXTS.flatMap((key) => {
        const text = texts[key]
        return text ? [`${key}: ${this.attribute(text, key)}`] : []
      }),
      ...Object.entries(rest).map(([key, value]) => `${key}: ${JSON.stringify(value)}`),
    ]
    return `---\n${lines.join('\n')}\n---\n`
  }
}

export function writeSource({ front, texts, body }: SourceDocument): Written {
  const writer = new Writer()
  const head = writer.front(front, texts)
  const rest = writer.blocks(body, null)
  return {
    source: rest ? `${head}\n${rest}\n` : head,
    catalog: Object.fromEntries(writer.entries),
  }
}
