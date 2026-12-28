import { useLocale } from '@piano/ui/lib'
import { AdaptiveDialog } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import type { BookPattern } from '@/entities/pattern'
import { PublicLibraryForm } from '@/features/share'
import { localText } from '@/shared/i18n'
import type { SettingsWindowOpen } from '@/shared/lib'
import { usePatternPublish } from '../model/use-pattern-publish'

export function PatternPublishWindow({
  pattern,
  open,
  onOpenChange,
}: SettingsWindowOpen & { pattern: BookPattern }) {
  const { t } = useTranslation(['editor', 'practice'])
  const locale = useLocale()
  const { item, publishing } = usePatternPublish(pattern, localText(pattern.name, locale))
  return (
    <AdaptiveDialog
      size="tall"
      open={open}
      onOpenChange={onOpenChange}
      title={t('editor:publishPage.title')}
    >
      {item ? (
        <PublicLibraryForm
          item={{
            id: item.sourceId,
            kind: item.kind,
            title: item.title,
            meta: item.meta,
            line: t('practice:patterns.personal'),
          }}
          publishing={publishing}
        />
      ) : null}
    </AdaptiveDialog>
  )
}
