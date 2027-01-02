import type { LocalText } from '@piano/ui/lib'
import {
  everyRead,
  fieldsFrom,
  fieldsOf,
  readSource,
  tagOf,
  writeSource,
  type Catalogs,
  type SourceBlock,
  type SourceDocument,
  type SourceTag,
  type Written,
} from '@/shared/lib/content-source'
import { refused, type Parsed } from '@/shared/lib/schema'
import { parseLesson } from './lesson-schema'
import type { Lesson, LessonBlock, LessonSection } from './types'

const KIND_OF_TAG: Readonly<Record<string, LessonBlock['kind']>> = {
  staff: 'notes',
  chord: 'chords',
  callout: 'note',
  grid: 'grid',
  scale: 'scale',
  interval: 'interval',
  pattern: 'pattern',
  progression: 'progression',
  image: 'image',
  steps: 'steps',
  bullets: 'bullets',
  'grid-table': 'table',
  voicings: 'voicings',
  variants: 'variants',
  question: 'question',
  link: 'link',
}

const TAG_OF_KIND: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(KIND_OF_TAG).map(([tag, kind]) => [kind, tag]),
)

const paragraph = (text: LocalText, lead?: LocalText, style?: object): SourceBlock => ({
  kind: 'paragraph',
  ...(lead ? { lead } : {}),
  text,
  data: fieldsOf({ style }).data,
})

function blockSource(block: LessonBlock): SourceBlock {
  switch (block.kind) {
    case 'text':
      return paragraph(block.text, block.lead, block.style)
    case 'subheading':
      return { kind: 'subheading', text: block.text, data: fieldsOf({ style: block.style }).data }
    case 'steps':
      return tagOf('steps', { style: block.style }, [{ kind: 'list', items: block.steps }])
    case 'bullets':
      return tagOf('bullets', { style: block.style }, [{ kind: 'list', items: block.bullets }])
    case 'table':
      return tagOf(
        'grid-table',
        { style: block.style },
        block.rows.map((row) => tagOf('row', {}, [{ kind: 'list', items: row }])),
      )
    case 'note': {
      const { kind: _, text, ...rest } = block
      return tagOf('callout', rest, [paragraph(text)])
    }
    case 'voicings': {
      const { kind: _, voicings, ...rest } = block
      return tagOf(
        'voicings',
        rest,
        voicings.map((voicing) => tagOf('voicing', voicing)),
      )
    }
    case 'variants':
      return tagOf(
        'variants',
        { style: block.style },
        block.variants.map(({ example, ...variant }) =>
          tagOf('variant', variant, [blockSource(example)]),
        ),
      )
    case 'question':
      return tagOf('question', { style: block.style }, [
        paragraph(block.ask),
        tagOf('answer', block.answer),
      ])
    case 'link':
      return tagOf('link', { title: block.title, ...block.target, style: block.style })
    default: {
      const { kind, ...rest } = block
      return tagOf(TAG_OF_KIND[kind] ?? kind, rest)
    }
  }
}

export function sectionsSource(sections: readonly LessonSection[]): SourceBlock[] {
  return sections.flatMap(({ heading, blocks, takeaway, style, takeawayStyle }) => [
    { kind: 'heading', text: heading, data: fieldsOf({ style }).data },
    ...blocks.map(blockSource),
    ...(takeaway || takeawayStyle
      ? [tagOf('takeaway', { style: takeawayStyle }, takeaway ? [paragraph(takeaway)] : [])]
      : []),
  ])
}

const tagsIn = (blocks: readonly SourceBlock[], name: string): SourceTag[] =>
  blocks.flatMap((block) => (block.kind === 'tag' && block.name === name ? [block] : []))

const paragraphIn = (blocks: readonly SourceBlock[]) =>
  blocks.find((block) => block.kind === 'paragraph')

function withFields(
  tag: SourceTag,
  kind: string,
  more: Record<string, unknown>,
  leave: readonly string[] = [],
): Parsed<unknown> {
  const fields = fieldsFrom(tag, leave)
  return fields.ok ? { ok: true, value: { kind, ...fields.value, ...more } } : fields
}

interface Body {
  readonly one?: readonly string[]
  readonly many?: string
}

const BODIES: Readonly<Record<string, Body>> = {
  callout: { one: ['paragraph'] },
  takeaway: { one: ['paragraph'] },
  steps: { one: ['list'] },
  bullets: { one: ['list'] },
  row: { one: ['list'] },
  'grid-table': { many: 'row' },
  voicings: { many: 'voicing' },
  variants: { many: 'variant' },
  question: { one: ['paragraph', 'answer'] },
}

function unplaced({ name, body }: SourceTag): Parsed<unknown> | null {
  const { one = [], many } = BODIES[name] ?? {}
  const held = body.map((block) => (block.kind === 'tag' ? block.name : block.kind))
  const spare = held.find(
    (each, at) => each !== many && (!one.includes(each) || held.indexOf(each) !== at),
  )
  if (spare === undefined) return null
  return refused(
    name,
    one.includes(spare) ? `'${name}' holds one ${spare}` : `'${name}' holds no ${spare}`,
  )
}

function tagBlock(tag: SourceTag): Parsed<unknown> {
  const kind = KIND_OF_TAG[tag.name]
  if (!kind) return refused(tag.name, `'${tag.name}' is not a block of a lesson`)
  const spare = unplaced(tag)
  if (spare) return spare
  const text = paragraphIn(tag.body)?.text
  switch (kind) {
    case 'steps': {
      const list = tag.body.find((block) => block.kind === 'list')
      return withFields(tag, kind, { steps: list?.items })
    }
    case 'bullets': {
      const list = tag.body.find((block) => block.kind === 'list')
      return withFields(tag, kind, { bullets: list?.items })
    }
    case 'table': {
      const rows = everyRead(
        tagsIn(tag.body, 'row').map(
          (row): Parsed<unknown> =>
            unplaced(row) ?? {
              ok: true,
              value: row.body.find((block) => block.kind === 'list')?.items ?? [],
            },
        ),
      )
      return rows.ok ? withFields(tag, kind, { rows: rows.value }) : rows
    }
    case 'note':
      return withFields(tag, kind, { text })
    case 'voicings': {
      const voicings = everyRead(tagsIn(tag.body, 'voicing').map((each) => fieldsFrom(each)))
      return voicings.ok ? withFields(tag, kind, { voicings: voicings.value }) : voicings
    }
    case 'variants': {
      const variants = everyRead(
        tagsIn(tag.body, 'variant').map((variant): Parsed<unknown> => {
          const [example, ...more] = variant.body
          if (example?.kind !== 'tag' || more.length > 0)
            return refused('variant', 'A variant holds one example')
          const read = tagBlock(example)
          if (!read.ok) return read
          const fields = fieldsFrom(variant)
          return fields.ok ? { ok: true, value: { ...fields.value, example: read.value } } : fields
        }),
      )
      return variants.ok ? withFields(tag, kind, { variants: variants.value }) : variants
    }
    case 'question': {
      const [answer] = tagsIn(tag.body, 'answer')
      const read = answer ? fieldsFrom(answer) : refused('question', 'A question has its answer')
      return read.ok ? withFields(tag, kind, { ask: text, answer: read.value }) : read
    }
    case 'link': {
      const target = fieldsFrom({ data: tag.data, texts: {} }, ['style'])
      if (!target.ok) return target
      const { style } = tag.data
      return {
        ok: true,
        value: { kind, title: tag.texts.title, target: target.value, ...(style ? { style } : {}) },
      }
    }
    default:
      return withFields(tag, kind, {})
  }
}

function blockOf(block: SourceBlock): Parsed<unknown> {
  if (block.kind === 'paragraph') {
    const style = block.data.style
    return {
      ok: true,
      value: {
        kind: 'text',
        ...(block.lead ? { lead: block.lead } : {}),
        text: block.text,
        ...(style ? { style } : {}),
      },
    }
  }
  if (block.kind === 'tag') return tagBlock(block)
  if (block.kind === 'subheading') {
    const { style } = block.data
    return {
      ok: true,
      value: { kind: 'subheading', text: block.text, ...(style ? { style } : {}) },
    }
  }
  return refused(block.kind, 'A list is written inside steps or bullets')
}

interface Gathered {
  readonly heading: Extract<SourceBlock, { kind: 'heading' }>
  readonly rest: SourceBlock[]
}

function sectionOf({ heading, rest }: Gathered): Parsed<unknown> {
  const takeaway = tagsIn(rest, 'takeaway')[0]
  const spare = takeaway && unplaced(takeaway)
  if (spare) return spare
  const blocks = everyRead(
    rest.filter((block) => block !== takeaway).map((block) => blockOf(block)),
  )
  if (!blocks.ok) return blocks
  const { style } = heading.data
  const takeawayText = takeaway ? paragraphIn(takeaway.body)?.text : undefined
  const takeawayStyle = takeaway?.data.style
  return {
    ok: true,
    value: {
      heading: heading.text,
      blocks: blocks.value,
      ...(takeawayText ? { takeaway: takeawayText } : {}),
      ...(style ? { style } : {}),
      ...(takeawayStyle ? { takeawayStyle } : {}),
    },
  }
}

export function sectionsOf(body: readonly SourceBlock[]): Parsed<readonly unknown[]> {
  const gathered: Gathered[] = []
  for (const block of body) {
    const current = gathered.at(-1)
    if (block.kind === 'heading') gathered.push({ heading: block, rest: [] })
    else if (current) current.rest.push(block)
    else return refused('section', 'The text starts with a section heading (##)')
  }
  return everyRead(gathered.map(sectionOf))
}

const lessonDocument = ({ id, title, summary, sections, after }: Lesson): SourceDocument => ({
  front: { id, ...(after ? { after } : {}) },
  texts: { title, summary },
  body: sectionsSource(sections),
})

export const decompileLesson = (lesson: Lesson): Written => writeSource(lessonDocument(lesson))

export function compileLesson(source: string, catalogs: Catalogs): Parsed<Lesson> {
  const read = readSource(source, catalogs)
  if (!read.ok) return read
  const { front, texts, body } = read.value
  const sections = sectionsOf(body)
  if (!sections.ok) return sections
  const id = typeof front.id === 'string' ? front.id : ''
  return parseLesson(id, { ...front, ...texts, sections: sections.value })
}
