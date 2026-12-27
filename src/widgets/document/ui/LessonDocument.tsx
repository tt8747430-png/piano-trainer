import { Placeholder } from '@tiptap/extensions'
import { EditorContent, ReactNodeViewRenderer, useEditor } from '@tiptap/react'
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import type { About, Lesson } from '@/entities/lesson'
import { i18n, useFixedT, type Locale } from '@/shared/i18n'
import { cn, LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { useKeyboardTop } from '@/shared/lib'
import { fromEditorJson, toEditorJson } from '../model/doc-json'
import { docExtensions } from '../model/doc-schema'
import {
  aboutToDoc,
  DOC,
  docToAbout,
  docToLesson,
  lessonToDoc,
  type DocNode,
} from '../model/lesson-doc'
import { DocRibbon } from './DocRibbon'
import { DocToolbar } from './DocToolbar'
import { DocLocale } from './doc-locale'
import { ExampleView } from './ExampleView'
import { SlashMenu, type SlashKeys } from './SlashMenu'
import { StyleBlock } from './style-block'
import { BlockStyleSheet } from './BlockStyleSheet'
import './document.css'

type Words = ReturnType<typeof i18n.getFixedT<'learn'>>

function placeholderOf(type: string, parent: string, current: boolean, words: Words): string {
  if (parent === DOC.step) return words('edit.doc.placeholder.step')
  switch (type) {
    case DOC.title:
      return words('edit.doc.placeholder.title')
    case DOC.summary:
      return words('edit.doc.placeholder.summary')
    case DOC.heading:
      return words('edit.doc.placeholder.heading')
    case DOC.noteRule:
      return words('edit.doc.placeholder.noteRule')
    case DOC.noteText:
      return words('edit.doc.placeholder.noteText')
    case DOC.takeaway:
      return words('edit.doc.placeholder.takeaway')
    default:
      return current ? words('edit.doc.placeholder.paragraph') : ''
  }
}

export function LessonDocument({
  initial,
  locale,
  onChange,
}: {
  initial: Lesson
  locale: Locale
  onChange: (lesson: Lesson) => void
}) {
  const { t } = useTranslation('learn')
  const base = useRef(initial)
  return (
    <BlocksDocument
      content={lessonToDoc(initial, locale)}
      locale={locale}
      label={t('edit.doc.label')}
      onDoc={(doc) => {
        const next = docToLesson(doc, base.current, locale)
        base.current = next
        onChange(next)
      }}
    />
  )
}

export function AboutDocument({
  initial,
  locale,
  label,
  onChange,
}: {
  initial: About
  locale: Locale
  label: string
  onChange: (about: About) => void
}) {
  return (
    <BlocksDocument
      about
      content={aboutToDoc(initial, locale)}
      locale={locale}
      label={label}
      onDoc={(doc) => onChange(docToAbout(doc, locale))}
    />
  )
}

function BlocksDocument({
  content,
  locale,
  label,
  about = false,
  onDoc,
}: {
  content: DocNode
  locale: Locale
  label: string
  about?: boolean
  onDoc: (doc: DocNode) => void
}) {
  const words = useFixedT(locale, 'learn')
  const slashKeys = useRef<SlashKeys | null>(null)
  const frame = useRef<HTMLDivElement>(null)
  const [styling, setStyling] = useState<number | null>(null)
  const editor = useEditor({
    extensions: docExtensions({
      about,
      exampleView: ReactNodeViewRenderer(ExampleView),
      more: [
        Placeholder.configure({
          includeChildren: true,
          showOnlyCurrent: false,
          placeholder: ({ editor: each, node, pos, hasAnchor }) =>
            placeholderOf(
              node.type.name,
              pos <= each.state.doc.content.size
                ? each.state.doc.resolve(pos).parent.type.name
                : 'doc',
              hasAnchor || each.state.doc.childCount === 1,
              words,
            ),
        }),
      ],
    }),
    content: toEditorJson(content),
    immediatelyRender: true,
    shouldRerenderOnTransaction: false,
    editorProps: {
      attributes: { class: 'lesson-doc', 'aria-label': label, lang: locale },
      handleKeyDown: (_, event) => slashKeys.current?.(event) ?? false,
    },
    onUpdate: ({ editor: each }) => onDoc(fromEditorJson(each.getJSON())),
  })
  const laptop = useMediaQuery(LAPTOP)
  return (
    <DocLocale value={locale}>
      <StyleBlock value={setStyling}>
        {laptop ? (
          <DocRibbon editor={editor} locale={locale} frame={frame} />
        ) : (
          <ToolbarDock editorDom={frame}>
            <DocToolbar editor={editor} locale={locale} frame={frame} />
          </ToolbarDock>
        )}
        <div
          ref={frame}
          className="relative pb-28"
          style={{ '--takeaway-label': JSON.stringify(words('edit.doc.takeaway')) }}
        >
          <EditorContent editor={editor} />
          <SlashMenu editor={editor} locale={locale} frame={frame} keysRef={slashKeys} />
        </div>
        <BlockStyleSheet editor={editor} index={styling} onClose={() => setStyling(null)} />
      </StyleBlock>
    </DocLocale>
  )
}

function ToolbarDock({
  editorDom,
  children,
}: {
  editorDom: RefObject<HTMLDivElement | null>
  children: ReactNode
}) {
  const top = useKeyboardTop()
  const [inField, setInField] = useState(false)
  useEffect(() => {
    const signal = new AbortController()
    const heard = () => {
      const focused = document.activeElement
      setInField(
        focused instanceof HTMLElement &&
          focused.matches('input, textarea, select') &&
          !!editorDom.current?.contains(focused),
      )
    }
    document.addEventListener('focusin', heard, { signal: signal.signal })
    document.addEventListener('focusout', heard, { signal: signal.signal })
    return () => signal.abort()
  }, [editorDom])
  if (top !== null && inField) return null
  if (top !== null)
    return (
      <div
        data-slot="keyboard-bar"
        style={{ top }}
        className="fixed inset-x-0 z-40 -translate-y-full border-t border-border bg-raised px-1 py-1 pr-[max(0.25rem,env(safe-area-inset-right))] pl-[max(0.25rem,env(safe-area-inset-left))]"
      >
        {children}
      </div>
    )
  return (
    <div
      className={cn(
        'pointer-events-none fixed inset-x-0 bottom-[calc(var(--nav-bar)+0.5rem)] z-30 flex justify-center px-2',
        'lg:bottom-6 lg:left-sidebar lg:group-data-[sidebar=collapsed]/main:left-sidebar-collapsed lg:group-data-[sidebar=focus]/main:left-0',
      )}
    >
      <div className="pointer-events-auto max-w-full rounded-control border border-border bg-raised p-1 elevation-float">
        {children}
      </div>
    </div>
  )
}
