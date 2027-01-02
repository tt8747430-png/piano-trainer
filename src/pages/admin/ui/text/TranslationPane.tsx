import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { TextEditor } from '@/features/edit-text'
import { catalogCounts, extractSegments } from '@/shared/lib/content-source'
import { Choice, Group, StatusMessage } from '@piano/ui'
import { translationRows, type TranslationFilter } from '../../model/translation-rows'
import { TranslationRow } from './TranslationRow'

export function TranslationPane({
  editor,
  phone,
  refused,
  onRefused,
}: {
  editor: TextEditor
  phone: boolean
  refused: ReadonlyMap<string, string>
  onRefused: (hash: string, text: string | null) => void
}) {
  const { t } = useTranslation('admin')
  const [filter, setFilter] = useState<TranslationFilter>('all')
  const [open, setOpen] = useState<string | null>(null)
  const { source, catalogs } = editor
  const segments = useMemo(
    () => catalogs.ok && extractSegments(source, catalogs.value),
    [source, catalogs],
  )
  if (!catalogs.ok || !segments || !segments.ok)
    return <StatusMessage look="line" title={t('texts.sourceBrokenAnywhere')} />
  const catalog = catalogs.value.ru
  const counts = catalogCounts(catalog)
  const all = translationRows(segments.value, catalog, { filter: 'all', open, refused })
  const rows = translationRows(segments.value, catalog, { filter, open, refused })
  const choose = (next: TranslationFilter) => {
    setOpen(null)
    setFilter(next)
  }
  return (
    <div className="flex flex-col gap-3">
      <Choice
        look="chips"
        label={t('texts.filters')}
        value={filter}
        onChange={choose}
        options={[
          { value: 'all', label: t('texts.all'), count: all.length },
          { value: 'untranslated', label: t('texts.untranslated'), count: counts.untranslated },
          { value: 'fuzzy', label: t('texts.fuzzy'), count: counts.fuzzy },
        ]}
      />
      {rows.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">
          {filter === 'fuzzy' ? t('texts.noneFuzzy') : t('texts.noneUntranslated')}
        </p>
      ) : (
        <Group>
          {rows.map(({ segment, entry }) => (
            <TranslationRow
              key={segment.hash}
              segment={segment}
              entry={entry}
              text={refused.get(segment.hash) ?? entry.tgt}
              memory={editor.memory}
              open={open === segment.hash}
              phone={phone}
              onOpen={() => setOpen(segment.hash)}
              onCommit={(tgt) => editor.translate('ru', segment.hash, tgt)}
              onKeep={() => editor.keep('ru', segment.hash)}
              onRefused={(text) => onRefused(segment.hash, text)}
            />
          ))}
        </Group>
      )}
    </div>
  )
}
