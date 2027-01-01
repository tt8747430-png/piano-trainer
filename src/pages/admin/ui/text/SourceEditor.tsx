import {
  autocompletion,
  completionKeymap,
  type Completion,
  type CompletionContext,
  type CompletionResult,
} from '@codemirror/autocomplete'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import {
  defineLanguageFacet,
  HighlightStyle,
  Language,
  LanguageSupport,
  syntaxHighlighting,
} from '@codemirror/language'
import { lintKeymap, setDiagnostics, type Diagnostic } from '@codemirror/lint'
import { EditorSelection, EditorState } from '@codemirror/state'
import {
  Decoration,
  EditorView,
  highlightActiveLine,
  keymap,
  lineNumbers,
  MatchDecorator,
  ViewPlugin,
  type DecorationSet,
  type ViewUpdate,
} from '@codemirror/view'
import { tags } from '@lezer/highlight'
import { GFM, parser, type BlockContext, type Line, type MarkdownConfig } from '@lezer/markdown'
import { useEffect, useEffectEvent, useRef } from 'react'
import { TAG_SCHEMAS } from '@/shared/lib/content-source'

interface EditorProblem {
  readonly line: number
  readonly message: string
}

export interface LineGoal {
  readonly line: number
  readonly at: number
}

interface TagWords {
  readonly block: string
  readonly inline: string
}

const LOOK = HighlightStyle.define([
  { tag: tags.heading, fontWeight: '700' },
  { tag: tags.strong, fontWeight: '700' },
  { tag: tags.emphasis, fontStyle: 'italic' },
  {
    tag: [tags.processingInstruction, tags.contentSeparator, tags.meta],
    color: 'var(--color-muted-foreground)',
  },
  { tag: [tags.link, tags.url], color: 'var(--color-link)' },
  { tag: tags.monospace, color: 'var(--color-success)' },
])

const THEME = EditorView.theme({
  '&': { height: '100%', color: 'var(--color-foreground)', backgroundColor: 'transparent' },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.875rem',
    lineHeight: '1.375rem',
  },
  '.cm-content': { padding: '0.75rem 0', caretColor: 'var(--color-foreground)' },
  '.cm-line': { padding: '0 1rem 0 0' },
  '.cm-gutters': {
    backgroundColor: 'transparent',
    border: 'none',
    color: 'var(--color-muted-foreground)',
  },
  '.cm-lineNumbers .cm-gutterElement': { padding: '0 0.75rem 0 0.5rem', minWidth: '2.75rem' },
  '.cm-activeLine': { backgroundColor: 'color-mix(in oklab, var(--color-muted) 55%, transparent)' },
  '.cm-selectionBackground, &.cm-focused .cm-selectionBackground': {
    backgroundColor: 'var(--color-chosen)',
  },
  '.cm-markdoc-tag': { color: 'var(--color-link)' },
  '.cm-markdoc-value': { color: 'var(--color-success)' },
  '.cm-lintRange-error': {
    backgroundImage: 'none',
    textDecoration: 'underline wavy var(--color-destructive)',
    textUnderlineOffset: '3px',
  },
  '.cm-tooltip': {
    border: 'none',
    borderRadius: '0.75rem',
    backgroundColor: 'var(--color-popover)',
    color: 'var(--color-foreground)',
    boxShadow: '0 0 0 1px var(--color-border), 0 6px 14px -4px rgb(0 0 0 / 0.14)',
    overflow: 'hidden',
  },
  '.cm-tooltip.cm-tooltip-autocomplete > ul': {
    fontFamily: 'var(--font-mono)',
    maxHeight: '15rem',
    padding: '0.25rem',
  },
  '.cm-tooltip.cm-tooltip-autocomplete > ul > li': {
    minHeight: '2.5rem',
    display: 'flex',
    alignItems: 'center',
    borderRadius: '0.5rem',
    padding: '0 0.625rem',
  },
  '.cm-tooltip-autocomplete ul li[aria-selected]': {
    backgroundColor: 'var(--color-muted)',
    color: 'var(--color-foreground)',
  },
  '.cm-completionDetail': {
    marginLeft: 'auto',
    paddingLeft: '1rem',
    fontFamily: 'var(--font-sans)',
    fontStyle: 'normal',
    fontSize: '0.8125rem',
    color: 'var(--color-muted-foreground)',
  },
  '.cm-completionMatchedText': { textDecoration: 'underline' },
  '.cm-tooltip-lint': { padding: '0.5rem 0.75rem' },
})

const FRONT_MATTER: MarkdownConfig = {
  defineNodes: [{ name: 'FrontMatter', block: true, style: tags.meta }],
  parseBlock: [
    {
      name: 'FrontMatter',
      before: 'HorizontalRule',
      parse: (cx: BlockContext, line: Line) => {
        if (cx.lineStart !== 0 || line.text !== '---') return false
        const start = cx.lineStart
        while (cx.nextLine())
          if (line.text === '---') {
            cx.nextLine()
            break
          }
        cx.addElement(cx.elt('FrontMatter', start, cx.prevLineEnd()))
        return true
      },
    },
  ],
}

const MARKDOWN = new LanguageSupport(
  new Language(
    defineLanguageFacet({ commentTokens: { block: { open: '<!--', close: '-->' } } }),
    parser.configure([GFM, FRONT_MATTER]),
    [],
    'markdown',
  ),
)

const TAG_MARK = Decoration.mark({ class: 'cm-markdoc-tag' })
const VALUE_MARK = Decoration.mark({ class: 'cm-markdoc-value' })

const MARKDOC_TAGS = new MatchDecorator({
  regexp: /\{%[^%]*%\}/g,
  decorate: (add, from, _to, match) => {
    const [text] = match
    let at = 0
    for (const value of text.matchAll(/"[^"]*"/g)) {
      const start = value.index
      if (start > at) add(from + at, from + start, TAG_MARK)
      add(from + start, from + start + value[0].length, VALUE_MARK)
      at = start + value[0].length
    }
    if (at < text.length) add(from + at, from + text.length, TAG_MARK)
  },
})

const markdocTags = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet
    constructor(view: EditorView) {
      this.decorations = MARKDOC_TAGS.createDeco(view)
    }
    update(update: ViewUpdate) {
      this.decorations = MARKDOC_TAGS.updateDeco(update, this.decorations)
    }
  },
  { decorations: (plugin) => plugin.decorations },
)

function tagCompletions(words: TagWords) {
  return (context: CompletionContext): CompletionResult | null => {
    const opened = context.matchBefore(/\{%\s*\/?[\w-]*$/)
    if (opened) {
      const typed = /[\w-]*$/.exec(opened.text)?.[0] ?? ''
      return {
        from: context.pos - typed.length,
        validFor: /^[\w-]*$/,
        options: TAG_SCHEMAS.map(({ name, block }): Completion => ({
          label: name,
          type: 'keyword',
          detail: block.length > 0 ? words.block : words.inline,
        })),
      }
    }
    const inside = context.matchBefore(/\{%\s*([\w-]+)\s[^%]*$/)
    if (!inside) return null
    const name = /\{%\s*([\w-]+)/.exec(inside.text)?.[1]
    const schema = TAG_SCHEMAS.find((each) => each.name === name)
    if (!schema) return null
    const tail = inside.text.slice(inside.text.indexOf(name ?? '') + (name?.length ?? 0))
    if ((tail.split('"').length - 1) % 2 === 1) return null
    const typed = /[\w-]*$/.exec(tail)?.[0] ?? ''
    const written = new Set([...tail.matchAll(/([\w-]+)=/g)].map(([, attribute]) => attribute))
    const attributes = [...new Set([...schema.block, ...schema.inline])]
    return {
      from: context.pos - typed.length,
      validFor: /^[\w-]*$/,
      options: attributes
        .filter((attribute) => !written.has(attribute))
        .map((attribute): Completion => ({
          label: attribute,
          type: 'property',
          boost: schema.required.includes(attribute) ? 1 : 0,
          apply: (view, _completion, from, to) =>
            view.dispatch({
              changes: { from, to, insert: `${attribute}=""` },
              selection: EditorSelection.cursor(from + attribute.length + 2),
            }),
        })),
    }
  }
}

function diagnosticsOf(state: EditorState, problems: readonly EditorProblem[]): Diagnostic[] {
  return problems.flatMap(({ line, message }) => {
    if (line < 1 || line > state.doc.lines) return []
    const { from, to } = state.doc.line(line)
    return [{ from, to: Math.max(from, to), severity: 'error', message }]
  })
}

export function SourceEditor({
  value,
  label,
  words,
  problems,
  goal,
  onChange,
}: {
  value: string
  label: string
  words: TagWords
  problems: readonly EditorProblem[]
  goal: LineGoal | null
  onChange: (value: string) => void
}) {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView | null>(null)
  const unanswered = useRef<readonly string[]>([])
  const changed = useEffectEvent((text: string) => onChange(text))
  const first = useEffectEvent(() => ({ value, words, label }))

  useEffect(() => {
    const parent = host.current
    if (!parent) return
    const start = first()
    const editor = new EditorView({
      parent,
      state: EditorState.create({
        doc: start.value,
        extensions: [
          lineNumbers(),
          highlightActiveLine(),
          history(),
          MARKDOWN,
          syntaxHighlighting(LOOK),
          markdocTags,
          EditorView.lineWrapping,
          autocompletion({ override: [tagCompletions(start.words)], icons: false }),
          keymap.of([
            ...completionKeymap,
            ...defaultKeymap,
            ...historyKeymap,
            ...lintKeymap,
            indentWithTab,
          ]),
          EditorView.contentAttributes.of({ 'aria-label': start.label }),
          EditorView.updateListener.of((update) => {
            if (!update.docChanged) return
            const text = update.state.doc.toString()
            unanswered.current = [...unanswered.current, text]
            changed(text)
          }),
          THEME,
        ],
      }),
    })
    view.current = editor
    return () => {
      editor.destroy()
      view.current = null
    }
  }, [])

  useEffect(() => {
    const editor = view.current
    if (!editor) return
    const answered = unanswered.current.lastIndexOf(value)
    unanswered.current = unanswered.current.slice(answered + 1)
    if (answered >= 0 || editor.state.doc.toString() === value) return
    editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: value } })
    unanswered.current = []
  }, [value])

  useEffect(() => {
    const editor = view.current
    if (!editor) return
    editor.dispatch(setDiagnostics(editor.state, diagnosticsOf(editor.state, problems)))
  }, [problems, value])

  useEffect(() => {
    const editor = view.current
    if (!editor || !goal || goal.line > editor.state.doc.lines) return
    const { from } = editor.state.doc.line(goal.line)
    editor.dispatch({ selection: { anchor: from }, scrollIntoView: true })
    editor.focus()
  }, [goal])

  return <div ref={host} className="h-full min-h-0" />
}
