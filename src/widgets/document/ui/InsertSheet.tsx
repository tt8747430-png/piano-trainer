import type { Editor } from '@tiptap/core'
import { Plus } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useEveryLocale } from '@/shared/i18n'
import { LAPTOP, matchesQuery, useMediaQuery, type Locale } from '@piano/ui/lib'
import {
  ReservedHeight,
  SearchField,
  Sheet,
  SheetContent,
  type MenuAction,
  StatusMessage,
  IconTile,
} from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { insertActions } from './menus'

export function InsertSheet({ editor, locale }: { editor: Editor; locale: Locale }) {
  const { t } = useTranslation('learn')
  const everyLocale = useEveryLocale('learn')
  const versionName = (n: number) => everyLocale((words) => words('edit.doc.version', { n }))
  const laptop = useMediaQuery(LAPTOP)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const search = useRef<HTMLDivElement>(null)
  const groups: { name: string; actions: MenuAction[] }[] = []
  for (const action of insertActions(editor, locale, t, versionName)) {
    if (!matchesQuery([action.label], query)) continue
    const name = action.group ?? ''
    const last = groups.at(-1)
    if (last?.name === name) last.actions.push(action)
    else groups.push({ name, actions: [action] })
  }
  return (
    <>
      <Button
        className="shrink-0 bg-foreground px-4 text-subhead text-background hover:brightness-110"
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => setOpen(true)}
      >
        <Plus data-icon="inline-start" aria-hidden />
        {t('edit.doc.insert')}
      </Button>
      <Sheet
        laptop="popover"
        side="top"
        width="w-105"
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (!next) setQuery('')
        }}
      >
        <SheetContent
          title={t('edit.doc.insert')}
          {...(laptop
            ? { initialFocus: () => search.current?.querySelector('input') ?? true }
            : {})}
        >
          <div className="flex flex-col gap-4">
            <div ref={search}>
              <SearchField label={t('edit.doc.insertSearch')} value={query} onChange={setQuery} />
            </div>
            <ReservedHeight held={query.trim() !== ''} className="flex flex-col gap-4">
              {groups.length === 0 ? (
                <StatusMessage
                  kind="no-match"
                  title={t('edit.doc.noInsert', { query: query.trim() })}
                />
              ) : (
                groups.map((group) => (
                  <section key={group.name} aria-label={group.name} className="flex flex-col gap-2">
                    <h3 className="section-label ms-4">{group.name}</h3>
                    <ul className="overflow-hidden rounded-card bg-card">
                      {group.actions.map((action) => (
                        <li
                          key={action.key}
                          className="[&+&]:shadow-[inset_0_1px_0_var(--color-muted)]"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setOpen(false)
                              setQuery('')
                              action.onSelect()
                            }}
                            className="flex min-h-13 w-full items-center gap-3 px-4 py-1 text-left text-base transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted focus-visible:-outline-offset-3"
                          >
                            {action.icon ? <IconTile icon={action.icon} size="medium" /> : null}
                            <span className="min-w-0 flex-1">{action.label}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))
              )}
            </ReservedHeight>
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
