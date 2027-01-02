import { Placeholder } from '@tiptap/extensions'
import { EditorContent, ReactNodeViewRenderer, useEditor } from '@tiptap/react'
import { NodeSelection } from '@tiptap/pm/state'
import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import type { About, Lesson } from '@/entities/lesson'
import { i18n, useFixedT } from '@/shared/i18n'
import { ScreenFooter } from '@piano/ui'
import { cn, LAPTOP, useMediaQuery, type Locale } from '@piano/ui/lib'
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
import { pasteBelowChosenBlock, writeBelowChosenBlock } from './commands'
import { SlashMenu, type SlashKeys } from './SlashMenu'
import { BlockSettings } from './BlockSettings'
import { OpenSettings } from './open-settings'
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

export function LessonTextEditor({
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
    <TextEditorFrame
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

export function RichTextEditor({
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
    <TextEditorFrame
      about
      content={aboutToDoc(initial, locale)}
      locale={locale}
      label={label}
      onDoc={(doc) => onChange(docToAbout(doc, locale))}
    />
  )
}

const TYPED_IN = 'input, textarea, button, a'

const UNDER_THE_RIBBON = {
  scrollThreshold: { top: 180, bottom: 40, left: 0, right: 0 },
  scrollMargin: { top: 190, bottom: 80, left: 0, right: 0 },
}

function TextEditorFrame({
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
  const [settings, setSettings] = useState(false)
  const laptop = useMediaQuery(LAPTOP)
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
      ...(laptop ? UNDER_THE_RIBBON : {}),
      attributes: { class: 'lesson-doc', 'aria-label': label, lang: locale },
      handleClickOn: (view, _, node, pos, event) => {
        if (!node.isAtom || !node.isBlock) return false
        if (!(event.target instanceof Element) || event.target.closest(TYPED_IN)) return false
        view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, pos)))
        return true
      },
      handlePaste: (view, _, slice) => pasteBelowChosenBlock(view, slice),
      handleTextInput: (view, _from, _to, text) => writeBelowChosenBlock(view, text),
      handleDOMEvents: {
        beforeinput: (view, event) => {
          if (event.inputType !== 'insertText' || !event.data) return false
          if (event.target instanceof Element && event.target.closest(TYPED_IN)) return false
          if (!writeBelowChosenBlock(view, event.data)) return false
          event.preventDefault()
          return true
        },
      },
      handleKeyDown: (_, event) => slashKeys.current?.(event) ?? false,
    },
    onUpdate: ({ editor: each }) => onDoc(fromEditorJson(each.getJSON())),
  })
  const openSettings = useCallback(() => setSettings(true), [])
  return (
    <DocLocale value={locale}>
      <OpenSettings value={openSettings}>
        {laptop ? (
          <DocRibbon
            editor={editor}
            locale={locale}
            frame={frame}
            attached={!about}
            settings={settings}
            onSettings={() => setSettings(!settings)}
          />
        ) : (
          <ToolbarDock editorDom={frame}>
            <DocToolbar editor={editor} locale={locale} frame={frame} onSettings={openSettings} />
          </ToolbarDock>
        )}
        <div
          ref={frame}
          className={cn(
            'relative isolate',
            about ? 'pb-6 lg:pt-1 lg:pb-0' : 'w-full pb-6 lg:mx-auto lg:max-w-190 lg:pt-8 lg:pb-28',
          )}
          style={{
            '--takeaway-label': JSON.stringify(words('takeaway')),
            '--note-label': JSON.stringify(words('example.note')),
          }}
        >
          <EditorContent editor={editor} />
          <SlashMenu editor={editor} locale={locale} frame={frame} keysRef={slashKeys} />
        </div>
        <BlockSettings editor={editor} open={settings} onOpenChange={setSettings} />
      </OpenSettings>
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
        className="fixed inset-x-0 z-cover -translate-y-full line-t bg-background py-1 pr-[max(0.25rem,env(safe-area-inset-right))] pl-[max(0.25rem,env(safe-area-inset-left))]"
      >
        {children}
      </div>
    )
  return (
    <ScreenFooter
      bleed
      className="line-t py-1 pr-[max(0.25rem,env(safe-area-inset-right))] pl-[max(0.25rem,env(safe-area-inset-left))]"
    >
      {children}
    </ScreenFooter>
  )
}
