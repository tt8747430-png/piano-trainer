import type { Editor } from '@tiptap/core'
import { Plus } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useEveryLocale } from '@/shared/i18n'
import { keepFocus, LAPTOP, matchesQuery, useMediaQuery, type Locale } from '@piano/ui/lib'
import {
  Button,
  Group,
  ReservedHeight,
  Row,
  SearchBox,
  Sheet,
  type MenuAction,
  StatusMessage,
} from '@piano/ui'
import { insertActions } from './menus'

export function InsertSheet({ editor, locale }: { editor: Editor; locale: Locale }) {
  const { t } = useTranslation(['learn', 'common'])
  const everyLocale = useEveryLocale('learn')
  const versionName = (n: number) => everyLocale((words) => words('edit.doc.version', { n }))
  const laptop = useMediaQuery(LAPTOP)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const search = useRef<HTMLDivElement>(null)
  const groups: { name: string; actions: MenuAction[] }[] = []
  for (const action of insertActions(editor, locale, t, versionName)) {
    if (!matchesQuery([action.label], query)) continue
    const name = action.heading ?? ''
    const last = groups.at(-1)
    if (last?.name === name) last.actions.push(action)
    else groups.push({ name, actions: [action] })
  }
  return (
    <>
      <Button
        tone="outline"
        icon={Plus}
        className="shrink-0"
        onMouseDown={keepFocus}
        onClick={() => setOpen(true)}
      >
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
        title={t('edit.doc.insert')}
        {...(laptop ? { initialFocus: () => search.current?.querySelector('input') ?? true } : {})}
      >
        <div className="flex flex-col gap-4">
          <div ref={search}>
            <SearchBox label={t('edit.doc.insertSearch')} value={query} onChange={setQuery} />
          </div>
          <ReservedHeight held={query.trim() !== ''} className="flex flex-col gap-4">
            {groups.length === 0 ? (
              <StatusMessage
                kind="no-match"
                title={t('edit.doc.noInsert', { query: query.trim() })}
                action={
                  <Button tone="outline" onClick={() => setQuery('')} size="large">
                    {t('common:clearSearch')}
                  </Button>
                }
              />
            ) : (
              groups.map((group) => (
                <Group key={group.name} tag="h3" title={group.name}>
                  {group.actions.map((action) => (
                    <Row
                      key={action.key}
                      icon={action.icon ?? Plus}
                      title={action.label}
                      onClick={() => {
                        setOpen(false)
                        setQuery('')
                        action.onSelect()
                      }}
                    />
                  ))}
                </Group>
              ))
            )}
          </ReservedHeight>
        </div>
      </Sheet>
    </>
  )
}
