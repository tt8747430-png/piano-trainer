import { Extension, Node, type AnyExtension, type NodeViewRenderer } from '@tiptap/core'
import { StarterKit } from '@tiptap/starter-kit'
import { isSafeHref } from '@/shared/lib/inline-markup'
import { sanitiseStyle, styleVars } from '@/shared/lib/style'
import { carriedBlockOf } from './carried'
import { moveBlock } from './doc-blocks'
import { DOC } from './lesson-doc'
import { BLOCK_STYLE_HOOK, LESSON_EXAMPLE_HOOK, NOTE_HOOK } from './dom-hooks'
import { dataHook, type DataHook } from '@piano/ui/lib'
import { LINK_LOOK } from './link-look'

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
    attributes['style'] ? { ...BLOCK_STYLE_HOOK.on(), style: styleCss(attributes['style']) } : {},
}

const line = (name: string, tag: string, data: DataHook<string>, group?: string, marks = '') =>
  Node.create({
    name,
    ...(group ? { group } : {}),
    content: 'text*',
    marks,
    defining: true,
    parseHTML: () => [{ tag: `${tag}${data.any}` }],
    renderHTML: () => [tag, data.on(), 0],
  })

const LessonTitle = line(DOC.title, 'p', dataHook('lesson-title'))
const LessonSummary = line(DOC.summary, 'p', dataHook('lesson-summary'))
const NoteRule = line(DOC.noteRule, 'p', dataHook('note-rule'))
const NoteText = line(DOC.noteText, 'p', dataHook('note-text'), undefined, '_')

const Takeaway = line(DOC.takeaway, 'aside', dataHook('takeaway'), 'block', '_').extend({
  addAttributes: () => ({ text: carried }),
})

const Note = Node.create({
  name: DOC.note,
  group: 'block',
  content: `${DOC.noteRule}? ${DOC.noteText}`,
  defining: true,
  addAttributes: () => ({ block: carried }),
  parseHTML: () => [{ tag: `div${NOTE_HOOK.any}` }],
  renderHTML: () => ['div', NOTE_HOOK.on(), 0],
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
          return carriedBlockOf(JSON.parse(LESSON_EXAMPLE_HOOK.read(element) ?? ''))
        } catch {
          return null
        }
      },
      renderHTML: (attributes: Record<string, unknown>) =>
        LESSON_EXAMPLE_HOOK.on(JSON.stringify(attributes['block'])),
    },
  }),
  parseHTML: () => [{ tag: `div${LESSON_EXAMPLE_HOOK.any}` }],
  renderHTML: ({ HTMLAttributes }) => ['div', HTMLAttributes],
  addNodeView() {
    return this.options.view
  },
})

const Carried = Extension.create({
  name: 'carried',
  addGlobalAttributes: () => [
    { types: [DOC.paragraph, DOC.steps, DOC.bullets], attributes: { block: carried } },
    { types: [DOC.heading, DOC.step], attributes: { text: carried } },
    {
      types: [
        DOC.paragraph,
        DOC.steps,
        DOC.bullets,
        DOC.note,
        DOC.takeaway,
        DOC.example,
        DOC.heading,
      ],
      attributes: { style: blockStyle },
    },
  ],
})

const MoveBlocks = Extension.create({
  name: 'moveBlocks',
  priority: 200,
  addKeyboardShortcuts() {
    const move = (by: -1 | 1) => () => {
      const tr = moveBlock(this.editor.state, by)
      if (tr) this.editor.view.dispatch(tr)
      return true
    }
    return {
      'Alt-ArrowUp': move(-1),
      'Alt-ArrowDown': move(1),
      Tab: () => this.editor.isActive(DOC.step),
    }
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
      code: false,
      codeBlock: false,
      hardBreak: false,
      horizontalRule: false,
      link: {
        openOnClick: false,
        HTMLAttributes: { class: LINK_LOOK },
        autolink: false,
        linkOnPaste: true,
        isAllowedUri: (href) => isSafeHref(href),
      },
      strike: false,
      underline: false,
      heading: { levels: [2, 3] },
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
