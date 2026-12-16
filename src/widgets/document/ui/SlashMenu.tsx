import type { Editor } from '@tiptap/core'
import { useEditorState } from '@tiptap/react'
import { useEffect, useId, useState, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import { useEveryLocale, type Locale } from '@/shared/i18n'
import { cn, matchesQuery } from '@/shared/lib'
import { DOC } from '../model/lesson-doc'
import { insertActions } from './menus'

export type SlashKeys = (event: KeyboardEvent) => boolean

function slashQuery(editor: Editor): { query: string; from: number } | null {
  const { selection } = editor.state
  const { $from, empty } = selection
  if (!empty || $from.depth !== 1 || $from.parent.type.name !== DOC.paragraph) return null
  const before = $from.parent.textBetween(0, $from.parentOffset)
  const match = /(?:^|\s)\/([^\s/]*)$/.exec(before)
  if (!match) return null
  const query = match[1] ?? ''
  return { query, from: $from.start() + $from.parentOffset - query.length - 1 }
}

function caretBox(editor: Editor, at: number): { bottom: number; left: number } | null {
  try {
    return editor.view.coordsAtPos(at)
  } catch {
    return null
  }
}

export function SlashMenu({
  editor,
  locale,
  frame,
  keysRef,
}: {
  editor: Editor
  locale: Locale
  frame: RefObject<HTMLDivElement | null>
  keysRef: RefObject<SlashKeys | null>
}) {
  const { t } = useTranslation('learn')
  const everyLocale = useEveryLocale('learn')
  const versionName = (n: number) => everyLocale((words) => words('edit.doc.version', { n }))
  const id = useId()
  const open = useEditorState({ editor, selector: ({ editor: each }) => slashQuery(each) })
  const [active, setActive] = useState({ query: '', at: 0 })
  const [closedAt, setClosedAt] = useState<number | null>(null)
  const query = open?.query.toLowerCase() ?? ''
  const shown = open !== null && closedAt !== open.from
  const clear = () => {
    const at = slashQuery(editor)
    if (!at) return
    const { state } = editor
    const space =
      at.from > state.selection.$from.start() && state.doc.textBetween(at.from - 1, at.from) === ' '
    editor.view.dispatch(
      state.tr.delete(space ? at.from - 1 : at.from, at.from + at.query.length + 1),
    )
  }
  const actions = insertActions(editor, locale, t, versionName, clear).filter((action) =>
    matchesQuery([action.label], query),
  )
  const chosen = Math.min(active.query === query ? active.at : 0, Math.max(actions.length - 1, 0))
  useEffect(() => {
    keysRef.current = (event) => {
      if (!shown) return false
      if (event.key === 'Escape') {
        setClosedAt(open.from)
        return true
      }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        const by = event.key === 'ArrowDown' ? 1 : -1
        setActive({ query, at: (chosen + by + actions.length) % Math.max(actions.length, 1) })
        return true
      }
      if (event.key === 'Enter' && actions[chosen]) {
        actions[chosen].onSelect()
        return true
      }
      return false
    }
    return () => {
      keysRef.current = null
    }
  })
  const activeId = shown && actions[chosen] ? `${id}-${chosen}` : null
  // The text box keeps focus, so it names the menu it drives and the option the arrows reach.
  useEffect(() => {
    const field = editor.view.dom
    if (activeId === null) {
      field.removeAttribute('aria-controls')
      field.removeAttribute('aria-activedescendant')
      return
    }
    field.setAttribute('aria-controls', id)
    field.setAttribute('aria-activedescendant', activeId)
  }, [editor, id, activeId])
  if (!shown || !frame.current) return null
  const box = frame.current.getBoundingClientRect()
  const caret = caretBox(editor, open.from) ?? { bottom: box.top, left: box.left }
  return (
    <div
      role="listbox"
      id={id}
      aria-label={t('edit.doc.slash')}
      className="absolute z-40 flex max-h-80 w-72 flex-col gap-0.5 overflow-y-auto overscroll-contain rounded-control border border-hairline bg-popover p-1.5 text-popover-foreground shadow-lg"
      style={{ top: caret.bottom - box.top + 6, left: Math.max(0, caret.left - box.left) }}
    >
      {actions.length === 0 ? (
        <p className="px-3 py-2.5 text-sm text-muted-foreground">{t('edit.doc.noMatch')}</p>
      ) : (
        actions.map((action, at) => {
          const Icon = action.icon
          return (
            <button
              key={action.key}
              id={`${id}-${at}`}
              type="button"
              role="option"
              aria-selected={at === chosen}
              className={cn(
                'flex min-h-11 items-center gap-3 rounded-control px-3 text-left text-sm transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted',
                at === chosen && 'bg-muted',
              )}
              onMouseDown={(event) => event.preventDefault()}
              onClick={action.onSelect}
            >
              {Icon ? <Icon aria-hidden className="size-4 text-muted-foreground" /> : null}
              {action.label}
            </button>
          )
        })
      )}
    </div>
  )
}
