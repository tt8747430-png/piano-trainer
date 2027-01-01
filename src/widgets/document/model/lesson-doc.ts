import type { Locale, LocalText } from '@piano/ui/lib'
import type { About, Lesson, LessonBlock, LessonSection } from '@/entities/lesson'
import { isLocalText } from '@/shared/i18n'
import { inlineParts, inlineText, isSafeHref, type InlinePart } from '@/shared/lib/inline-markup'
import type { BlockStyle } from '@/shared/lib/style'
import { carriedBlockOf, carriedStyleOf, inStyle } from './carried'

interface DocMark {
  readonly type: string
  readonly attrs?: Readonly<Record<string, unknown>>
}

export interface DocNode {
  readonly type: string
  readonly attrs?: Readonly<Record<string, unknown>>
  readonly content?: readonly DocNode[]
  readonly text?: string
  readonly marks?: readonly DocMark[]
}

export const DOC = {
  title: 'lessonTitle',
  summary: 'lessonSummary',
  heading: 'heading',
  takeaway: 'takeaway',
  paragraph: 'paragraph',
  steps: 'orderedList',
  bullets: 'bulletList',
  step: 'listItem',
  note: 'note',
  noteRule: 'noteRule',
  noteText: 'noteText',
  example: 'lessonExample',
} as const

const BLANK: LocalText = { en: '', ru: '' }

const run = (text: string, bold = false): DocNode[] =>
  text === '' ? [] : [{ type: 'text', text, ...(bold ? { marks: [{ type: 'bold' }] } : {}) }]

const markedRuns = (text: string): DocNode[] =>
  inlineParts(text).map((part) => {
    const marks: DocMark[] = [
      ...(part.bold ? [{ type: 'bold' }] : []),
      ...(part.italic ? [{ type: 'italic' }] : []),
      ...(part.href ? [{ type: 'link', attrs: { href: part.href } }] : []),
    ]
    return { type: 'text', text: part.text, ...(marks.length > 0 ? { marks } : {}) }
  })

const itemNodes = (items: readonly LocalText[], locale: Locale): DocNode[] =>
  items.map((item) => ({
    type: DOC.step,
    attrs: { text: item },
    content: [{ type: DOC.paragraph, content: markedRuns(item[locale]) }],
  }))

export function blockNode(block: LessonBlock, locale: Locale): DocNode {
  const node = blockNodeOf(block, locale)
  return block.style ? { ...node, attrs: { ...node.attrs, style: block.style } } : node
}

function blockNodeOf(block: LessonBlock, locale: Locale): DocNode {
  switch (block.kind) {
    case 'text': {
      const lead = block.lead?.[locale] ?? ''
      const text = block.text[locale]
      return {
        type: DOC.paragraph,
        attrs: { block },
        content: [...run(lead, true), ...(lead && text ? run(' ') : []), ...markedRuns(text)],
      }
    }
    case 'subheading':
      return {
        type: DOC.heading,
        attrs: { level: 3, text: block.text },
        content: run(block.text[locale]),
      }
    case 'steps':
      return { type: DOC.steps, attrs: { block }, content: itemNodes(block.steps, locale) }
    case 'bullets':
      return { type: DOC.bullets, attrs: { block }, content: itemNodes(block.bullets, locale) }
    case 'note':
      return {
        type: DOC.note,
        attrs: { block },
        content: [
          ...(block.rule ? [{ type: DOC.noteRule, content: run(block.rule[locale]) }] : []),
          { type: DOC.noteText, content: markedRuns(block.text[locale]) },
        ],
      }
    default:
      return { type: DOC.example, attrs: { block } }
  }
}

export function lessonToDoc(lesson: Lesson, locale: Locale): DocNode {
  return {
    type: 'doc',
    content: [
      { type: DOC.title, content: run(lesson.title[locale]) },
      { type: DOC.summary, content: run(lesson.summary[locale]) },
      ...sectionNodes(lesson.sections, locale),
    ],
  }
}

export function aboutToDoc(about: About, locale: Locale): DocNode {
  const written = sectionNodes(about, locale, true)
  return { type: 'doc', content: written.length > 0 ? written : [{ type: DOC.paragraph }] }
}

function sectionNodes(
  sections: readonly LessonSection[],
  locale: Locale,
  headless = false,
): DocNode[] {
  return sections.flatMap((section, at) => [
    ...(headless && at === 0 && !section.heading.en && !section.heading.ru && !section.style
      ? []
      : [headingNode(section, locale)]),
    ...section.blocks.map((block) => blockNode(block, locale)),
    ...(section.takeaway
      ? [
          {
            type: DOC.takeaway,
            attrs: {
              text: section.takeaway,
              ...(section.takeawayStyle ? { style: section.takeawayStyle } : {}),
            },
            content: markedRuns(section.takeaway[locale]),
          },
        ]
      : []),
  ])
}

const headingNode = (section: LessonSection, locale: Locale): DocNode => ({
  type: DOC.heading,
  attrs: {
    level: 2,
    text: section.heading,
    ...(section.style ? { style: section.style } : {}),
  },
  content: run(section.heading[locale]),
})

const textOf = (node: DocNode | undefined): string =>
  node?.text ?? (node?.content ?? []).map(textOf).join('')

const partOf = (node: DocNode): InlinePart => {
  const has = (type: string) => node.marks?.some((mark) => mark.type === type) === true
  const href = node.marks?.find((mark) => mark.type === 'link')?.attrs?.['href']
  return {
    text: textOf(node),
    ...(has('bold') ? { bold: true as const } : {}),
    ...(has('italic') ? { italic: true as const } : {}),
    ...(typeof href === 'string' && isSafeHref(href) ? { href } : {}),
  }
}

const runsIn = (node: DocNode | undefined): readonly DocNode[] =>
  (node?.content ?? []).flatMap((each) => (each.text === undefined ? runsIn(each) : [each]))

const markedText = (runs: readonly DocNode[]): string => inlineText(runs.map(partOf))

const written = (carried: unknown, locale: Locale, text: string): LocalText => ({
  ...(isLocalText(carried) ? carried : BLANK),
  [locale]: text,
})

const styleOf = (node: DocNode): BlockStyle | undefined =>
  carriedStyleOf(node.attrs?.['style']) ?? undefined

const withStyle = (block: LessonBlock, node: DocNode): LessonBlock =>
  inStyle(block, carriedStyleOf(node.attrs?.['style']))

const carriedBlock = (node: DocNode): LessonBlock | null => carriedBlockOf(node.attrs?.['block'])

function paragraphBlock(node: DocNode, locale: Locale): LessonBlock | null {
  const carried = carriedBlock(node)
  const runs = node.content ?? []
  const parts = runs.map(partOf)
  const after = parts.findIndex((part) => !part.bold)
  const leading = after === -1 ? parts : parts.slice(0, after)
  const following = parts[leading.length]?.text
  const leads =
    leading.every((part) => !part.italic && part.href === undefined) &&
    (following === undefined || following.startsWith(' '))
  const lead = leads ? leading.map((part) => part.text).join('') : ''
  const text = leads ? inlineText(parts.slice(leading.length)).replace(/^ /, '') : inlineText(parts)
  const was = carried?.kind === 'text' ? carried : undefined
  const leadText = written(was?.lead, locale, lead)
  const words = written(was?.text, locale, text)
  const hasLead = leadText.en !== '' || leadText.ru !== ''
  if (!hasLead && words.en === '' && words.ru === '') return null
  return { kind: 'text', ...(hasLead ? { lead: leadText } : {}), text: words }
}

const itemsOf = (node: DocNode, locale: Locale): LocalText[] =>
  (node.content ?? []).map((item) =>
    written(item.attrs?.['text'], locale, markedText(runsIn(item))),
  )

function blockOf(node: DocNode, locale: Locale): LessonBlock | null {
  const block = unstyledBlockOf(node, locale)
  return block ? withStyle(block, node) : null
}

function unstyledBlockOf(node: DocNode, locale: Locale): LessonBlock | null {
  switch (node.type) {
    case DOC.paragraph:
      return paragraphBlock(node, locale)
    case DOC.heading:
      return { kind: 'subheading', text: written(node.attrs?.['text'], locale, textOf(node)) }
    case DOC.steps:
      return { kind: 'steps', steps: itemsOf(node, locale) }
    case DOC.bullets:
      return { kind: 'bullets', bullets: itemsOf(node, locale) }
    case DOC.note: {
      const was = carriedBlock(node)
      const note = was?.kind === 'note' ? was : undefined
      const rule = node.content?.find((each) => each.type === DOC.noteRule)
      const text = node.content?.find((each) => each.type === DOC.noteText)
      return {
        kind: 'note',
        text: written(note?.text, locale, markedText(runsIn(text))),
        ...(rule ? { rule: written(note?.rule, locale, textOf(rule)) } : {}),
      }
    }
    case DOC.example:
      return carriedBlock(node)
    default:
      return null
  }
}

export function docToLesson(doc: DocNode, lesson: Lesson, locale: Locale): Lesson {
  const nodes = doc.content ?? []
  const title = nodes.find((node) => node.type === DOC.title)
  const summary = nodes.find((node) => node.type === DOC.summary)
  return {
    ...lesson,
    title: written(lesson.title, locale, textOf(title)),
    summary: written(lesson.summary, locale, textOf(summary)),
    sections: nodeSections(nodes, locale),
  }
}

export const docToAbout = (doc: DocNode, locale: Locale): About =>
  nodeSections(doc.content ?? [], locale)

function nodeSections(nodes: readonly DocNode[], locale: Locale): LessonSection[] {
  interface Writing {
    heading: LocalText
    style?: BlockStyle
    blocks: LessonBlock[]
    takeaway?: LocalText
    takeawayStyle?: BlockStyle
  }
  const sections: Writing[] = []
  const current = (): Writing => {
    const last = sections.at(-1)
    if (last) return last
    const opened: Writing = { heading: BLANK, blocks: [] }
    sections.push(opened)
    return opened
  }
  for (const node of nodes) {
    if (node.type === DOC.title || node.type === DOC.summary) continue
    if (node.type === DOC.heading && node.attrs?.['level'] !== 3) {
      const style = styleOf(node)
      sections.push({
        heading: written(node.attrs?.['text'], locale, textOf(node)),
        ...(style ? { style } : {}),
        blocks: [],
      })
      continue
    }
    if (node.type === DOC.takeaway) {
      const section = current()
      section.takeaway = written(node.attrs?.['text'], locale, markedText(runsIn(node)))
      const style = styleOf(node)
      if (style) section.takeawayStyle = style
      continue
    }
    const block = blockOf(node, locale)
    if (block) current().blocks.push(block)
  }
  return sections.map(({ heading, style, blocks, takeaway, takeawayStyle }): LessonSection => ({
    heading,
    blocks,
    ...(takeaway ? { takeaway } : {}),
    ...(style ? { style } : {}),
    ...(takeawayStyle ? { takeawayStyle } : {}),
  }))
}

export const inBothLanguages = (lesson: Lesson, locale: Locale): Lesson =>
  docToLesson(lessonToDoc(lesson, locale), lesson, locale === 'en' ? 'ru' : 'en')
