import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { TextEditor } from '@/features/edit-text'
import { catalogCounts, extractSegments } from '@/shared/lib/content-source'
import { Choice, Group } from '@/shared/ui'
import { TranslationRow } from './TranslationRow'

type Filter = 'all' | 'untranslated' | 'fuzzy'

export function TranslationPane({
  editor,
  phone,
  revision,
  onRefused,
}: {
  editor: TextEditor
  phone: boolean
  revision: number
  onRefused: (hash: string, refused: boolean) => void
}) {
  const { t } = useTranslation('admin')
  const [filter, setFilter] = useState<Filter>('all')
  const [open, setOpen] = useState<string | null>(null)
  const segments = useMemo(() => extractSegments(editor.source), [editor.source])
  const { catalogs } = editor
  if (!segments.ok || !catalogs.ok)
    return (
      <p role="alert" className="text-destructive">
        {t('texts.sourceBrokenAnywhere')}
      </p>
    )
  const catalog = catalogs.value.ru
  const counts = catalogCounts(catalog)
  const seen = new Set<string>()
  const rows = segments.value.flatMap((segment) => {
    const entry = catalog[segment.hash]
    if (!entry || seen.has(segment.hash)) return []
    seen.add(segment.hash)
    return filter === 'all' || entry.state === filter ? [{ segment, entry }] : []
  })
  return (
    <div className="flex flex-col gap-3">
      <Choice
        look="chips"
        label={t('texts.filters')}
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'all', label: t('texts.all'), count: seen.size },
          { value: 'untranslated', label: t('texts.untranslated'), count: counts.untranslated },
          { value: 'fuzzy', label: t('texts.fuzzy'), count: counts.fuzzy },
        ]}
      />
      {rows.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">
          {filter === 'fuzzy' ? t('texts.noneFuzzy') : t('texts.noneUntranslated')}
        </p>
      ) : (
        <Group key={revision}>
          {rows.map(({ segment, entry }) => (
            <TranslationRow
              key={segment.hash}
              segment={segment}
              entry={entry}
              memory={editor.memory}
              open={open === segment.hash}
              phone={phone}
              onOpen={() => setOpen(segment.hash)}
              onCommit={(tgt) => editor.translate('ru', segment.hash, tgt)}
              onKeep={() => editor.keep('ru', segment.hash)}
              onRefused={(refused) => onRefused(segment.hash, refused)}
            />
          ))}
        </Group>
      )}
    </div>
  )
}
