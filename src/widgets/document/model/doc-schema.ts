import { Extension, Node, type AnyExtension, type NodeViewRenderer } from '@tiptap/core'
import { Heading } from '@tiptap/extension-heading'
import { StarterKit } from '@tiptap/starter-kit'
import { isSafeHref } from '@/shared/lib/inline-markup'
import { sanitiseStyle, styleVars } from '@/shared/lib/style'
import { isLocalText } from '@/shared/i18n'
import { carriedBlockOf, carriedStyleOf } from './carried'
import { CarriedWords } from './carried-words'
import { moveBlock } from './doc-blocks'
import { FixedLines } from './fixed-lines'
import { DOC } from './lesson-doc'
import { BLOCK_STYLE_HOOK, CARRIED_HOOK, LESSON_EXAMPLE_HOOK, NOTE_HOOK } from './dom-hooks'
import { dataHook, type DataHook } from '@piano/ui/lib'

const readJson = (written: string | null): unknown => {
  try {
    return JSON.parse(written ?? 'null')
  } catch {
    return null
  }
}

const carried = (name: 'block' | 'text') => ({
  default: null,
  keepOnSplit: false,
  parseHTML: (element: HTMLElement) => {
    const value = readJson(CARRIED_HOOK.read(element))
    return name === 'block' ? carriedBlockOf(value) : isLocalText(value) ? value : null
  },
  renderHTML: (attributes: Record<string, unknown>) =>
    attributes[name] ? CARRIED_HOOK.on(JSON.stringify(attributes[name])) : {},
})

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
  parseHTML: (element: HTMLElement) => carriedStyleOf(readJson(BLOCK_STYLE_HOOK.read(element))),
  renderHTML: ({ style }: Record<string, unknown>) =>
    style ? { ...BLOCK_STYLE_HOOK.on(JSON.stringify(style)), style: styleCss(style) } : {},
}

const line = (name: string, tag: string, data: DataHook<string>, group?: string, marks = '') =>
  Node.create({
    name,
    ...(group ? { group } : {}),
    content: 'text*',
    marks,
    defining: true,
    parseHTML: () => [{ tag: `${tag}${data.any}`, priority: 60 }],
    renderHTML: ({ HTMLAttributes }) => [tag, { ...data.on(), ...HTMLAttributes }, 0],
  })

const LessonTitle = line(DOC.title, 'p', dataHook('lesson-title'))
const LessonSummary = line(DOC.summary, 'p', dataHook('lesson-summary'))
const NoteRule = line(DOC.noteRule, 'p', dataHook('note-rule'))
const NoteText = line(DOC.noteText, 'p', dataHook('note-text'), undefined, '_')

const Takeaway = line(DOC.takeaway, 'aside', dataHook('takeaway'), 'block', '_').extend({
  addAttributes: () => ({ text: carried('text') }),
  addKeyboardShortcuts() {
    return {
      Enter: () =>
        this.editor.isActive(this.name) &&
        this.editor.commands.command(({ state, tr }) => {
          const paragraph = state.schema.nodes[DOC.paragraph]
          if (!paragraph) return false
          tr.deleteSelection()
            .split(tr.selection.from, 1, [{ type: paragraph }])
            .scrollIntoView()
          return true
        }),
    }
  },
})

const Step = Node.create({
  name: DOC.step,
  content: DOC.paragraph,
  defining: true,
  addAttributes: () => ({ text: carried('text') }),
  parseHTML: () => [{ tag: 'li' }],
  renderHTML: ({ HTMLAttributes }) => ['li', HTMLAttributes, 0],
  addKeyboardShortcuts() {
    return {
      Enter: () => this.editor.commands.splitListItem(this.name),
      'Shift-Tab': () => this.editor.commands.liftListItem(this.name),
    }
  },
})

const LessonHeading = Heading.extend({ marks: '' })

const Note = Node.create({
  name: DOC.note,
  group: 'block',
  content: `${DOC.noteRule}? ${DOC.noteText}`,
  defining: true,
  addAttributes: () => ({ block: carried('block') }),
  parseHTML: () => [{ tag: `div${NOTE_HOOK.any}` }],
  renderHTML: ({ HTMLAttributes }) => ['div', { ...NOTE_HOOK.on(), ...HTMLAttributes }, 0],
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
      parseHTML: (element: HTMLElement) =>
        carriedBlockOf(readJson(LESSON_EXAMPLE_HOOK.read(element))),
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
    { types: [DOC.paragraph], attributes: { block: carried('block') } },
    { types: [DOC.heading], attributes: { text: carried('text') } },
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
        HTMLAttributes: { class: 'inline-link' },
        autolink: false,
        linkOnPaste: true,
        isAllowedUri: (href) => isSafeHref(href),
      },
      strike: false,
      underline: false,
      heading: false,
      listItem: false,
      dropcursor: { width: 3, class: 'doc-drop-cursor' },
    }),
    about ? AboutDoc : LessonDoc,
    LessonTitle,
    LessonSummary,
    Takeaway,
    LessonHeading.configure({ levels: [2, 3] }),
    Step,
    Note,
    NoteRule,
    NoteText,
    LessonExample.configure({ view: exampleView }),
    Carried,
    CarriedWords,
    FixedLines,
    MoveBlocks,
    ...more,
  ]
}
