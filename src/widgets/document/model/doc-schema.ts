import { Extension, Node, type AnyExtension, type NodeViewRenderer } from '@tiptap/core'
import { StarterKit } from '@tiptap/starter-kit'
import { sanitiseStyle, styleVars } from '@/shared/lib/style'
import { carriedBlockOf } from './carried'
import { moveBlock } from './doc-blocks'
import { DOC } from './lesson-doc'

const carried = { default: null, keepOnSplit: false, rendered: false }

const LessonDoc = Node.create({
  name: 'doc',
  topNode: true,
  content: `${DOC.title} ${DOC.summary} block*`,
})

const AboutDoc = LessonDoc.extend({ content: 'block*' })

const styleCss = (style: unknown): string =>
  Object.entries(styleVars(sanitiseStyle(style)))
    .map(([name, value]) => `${name}: ${value}`)
    .join('; ')

const blockStyle = {
  default: null,
  keepOnSplit: false,
  parseHTML: () => null,
  renderHTML: (attributes: Record<string, unknown>) =>
    attributes['style'] ? { 'data-block-style': '', style: styleCss(attributes['style']) } : {},
}

const plainLine = (name: string, tag: string, data: string, group?: string) =>
  Node.create({
    name,
    ...(group ? { group } : {}),
    content: 'text*',
    marks: '',
    defining: true,
    parseHTML: () => [{ tag: `${tag}[data-${data}]` }],
    renderHTML: () => [tag, { [`data-${data}`]: '' }, 0],
  })

const LessonTitle = plainLine(DOC.title, 'p', 'lesson-title')
const LessonSummary = plainLine(DOC.summary, 'p', 'lesson-summary')
const NoteRule = plainLine(DOC.noteRule, 'p', 'note-rule')
const NoteText = plainLine(DOC.noteText, 'p', 'note-text')

const Takeaway = plainLine(DOC.takeaway, 'aside', 'takeaway', 'block').extend({
  addAttributes: () => ({ text: carried }),
})

const Note = Node.create({
  name: DOC.note,
  group: 'block',
  content: `${DOC.noteRule}? ${DOC.noteText}`,
  defining: true,
  addAttributes: () => ({ block: carried }),
  parseHTML: () => [{ tag: 'div[data-note]' }],
  renderHTML: () => ['div', { 'data-note': '' }, 0],
})

const LessonExample = Node.create<{ view: NodeViewRenderer | null }>({
  name: DOC.example,
  group: 'block',
  atom: true,
  selectable: true,
  draggable: false,
  addOptions: () => ({ view: null }),
  addAttributes: () => ({
    block: {
      default: null,
      parseHTML: (element: HTMLElement) => {
        try {
          return carriedBlockOf(JSON.parse(element.getAttribute('data-lesson-example') ?? ''))
        } catch {
          return null
        }
      },
      renderHTML: (attributes: Record<string, unknown>) => ({
        'data-lesson-example': JSON.stringify(attributes['block']),
      }),
    },
  }),
  parseHTML: () => [{ tag: 'div[data-lesson-example]' }],
  renderHTML: ({ HTMLAttributes }) => ['div', HTMLAttributes],
  addNodeView() {
    return this.options.view
  },
})

const Carried = Extension.create({
  name: 'carried',
  addGlobalAttributes: () => [
    { types: [DOC.paragraph, DOC.steps], attributes: { block: carried } },
    { types: [DOC.heading, DOC.step], attributes: { text: carried } },
    {
      types: [DOC.paragraph, DOC.steps, DOC.note, DOC.takeaway, DOC.example, DOC.heading],
      attributes: { style: blockStyle },
    },
  ],
})

const MoveBlocks = Extension.create({
  name: 'moveBlocks',
  addKeyboardShortcuts() {
    const move = (by: -1 | 1) => () => {
      const tr = moveBlock(this.editor.state, by)
      if (tr) this.editor.view.dispatch(tr)
      return true
    }
    return { 'Alt-ArrowUp': move(-1), 'Alt-ArrowDown': move(1) }
  },
})

export function docExtensions({
  exampleView = null,
  more = [],
  about = false,
}: {
  exampleView?: NodeViewRenderer | null
  more?: readonly AnyExtension[]
  about?: boolean
} = {}): AnyExtension[] {
  return [
    StarterKit.configure({
      document: false,
      blockquote: false,
      bulletList: false,
      code: false,
      codeBlock: false,
      hardBreak: false,
      horizontalRule: false,
      italic: false,
      link: false,
      strike: false,
      underline: false,
      heading: { levels: [2] },
      dropcursor: { width: 3, class: 'doc-drop-cursor' },
    }),
    about ? AboutDoc : LessonDoc,
    LessonTitle,
    LessonSummary,
    Takeaway,
    Note,
    NoteRule,
    NoteText,
    LessonExample.configure({ view: exampleView }),
    Carried,
    MoveBlocks,
    ...more,
  ]
}
