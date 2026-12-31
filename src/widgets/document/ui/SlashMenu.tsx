import type { Editor } from '@tiptap/core'
import { useEditorState } from '@tiptap/react'
import { useEffect, useId, useState, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import { useEveryLocale } from '@/shared/i18n'
import {
  foldText,
  keepFocus,
  cn,
  matchesQuery,
  MENU_LABEL,
  MENU_ROW,
  type Locale,
} from '@piano/ui/lib'
import { DOC } from '../model/lesson-doc'
import { insertActions, insertGroups } from './menus'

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
  const { t } = useTranslation(['learn', 'common'])
  const everyLocale = useEveryLocale('learn')
  const versionName = (n: number) => everyLocale((words) => words('edit.doc.version', { n }))
  const id = useId()
  const open = useEditorState({ editor, selector: ({ editor: each }) => slashQuery(each) })
  const [active, setActive] = useState<{ query: string; at: number } | null>(null)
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
  const named = actions.findIndex((action) => foldText(action.label) === foldText(query))
  const chosen = Math.min(
    active?.query === query ? active.at : Math.max(named, 0),
    Math.max(actions.length - 1, 0),
  )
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
  useEffect(() => {
    if (editor.isDestroyed) return
    const field = editor.view.dom
    if (activeId === null) {
      field.removeAttribute('aria-controls')
      field.removeAttribute('aria-activedescendant')
      return
    }
    field.setAttribute('aria-controls', id)
    field.setAttribute('aria-activedescendant', activeId)
    document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' })
  }, [editor, id, activeId])
  if (!shown || !frame.current) return null
  const box = frame.current.getBoundingClientRect()
  const caret = caretBox(editor, open.from) ?? { bottom: box.top, left: box.left }
  return (
    <div
      role="listbox"
      id={id}
      aria-label={t('edit.doc.slash')}
      className="absolute z-layer flex max-h-80 w-72 flex-col gap-1 overflow-y-auto overscroll-contain layer scroll-edges-y p-1"
      style={{ top: caret.bottom - box.top + 6, left: Math.max(0, caret.left - box.left) }}
    >
      {actions.length === 0 ? (
        <p className="px-3 py-3 text-sm text-muted-foreground">
          {t('common:picker.none', { query })}
        </p>
      ) : (
        insertGroups(actions).map((group, g) => (
          <div
            key={group.name}
            role="group"
            aria-labelledby={`${id}-group-${g}`}
            className="flex flex-col gap-1"
          >
            <p id={`${id}-group-${g}`} className={MENU_LABEL}>
              {group.name}
            </p>
            {group.actions.map((action) => {
              const at = actions.indexOf(action)
              const Icon = action.icon
              return (
                <button
                  key={action.key}
                  id={`${id}-${at}`}
                  type="button"
                  role="option"
                  aria-selected={at === chosen}
                  className={cn(MENU_ROW, at === chosen ? 'reacts-hover' : 'reacts-not')}
                  onMouseMove={() => {
                    if (at !== chosen) setActive({ query, at })
                  }}
                  onMouseDown={keepFocus}
                  onClick={action.onSelect}
                >
                  {Icon ? (
                    <Icon aria-hidden className="size-5 shrink-0 text-muted-foreground" />
                  ) : null}
                  {action.label}
                </button>
              )
            })}
          </div>
        ))
      )}
    </div>
  )
}
