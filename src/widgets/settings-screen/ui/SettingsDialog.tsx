import { useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { AdaptiveDialog } from '@piano/ui'
import { SettingsDialogContext, type AdminCounts } from '../model/dialog-context'
import { settingsPageAt, settingsPlaceOf } from '../model/sections'
import { SettingsNav } from './SettingsNav'

export function SettingsDialog({
  path,
  onClose,
  children,
}: {
  path: string
  onClose: () => void
  children: ReactNode
}) {
  const { t } = useTranslation('settings')
  const place = settingsPlaceOf(settingsPageAt(path))
  const [counts, setCounts] = useState<AdminCounts>({})
  const dialog = useMemo(() => ({ path, showCounts: setCounts }), [path])
  return (
    <AdaptiveDialog
      open
      onOpenChange={(open) => (open ? undefined : onClose())}
      title={t('title')}
      size="tall"
      nav={{ label: t('title'), content: <SettingsNav place={place} counts={counts} /> }}
    >
      <SettingsDialogContext value={dialog}>
        <div className="flex flex-col">{children}</div>
      </SettingsDialogContext>
    </AdaptiveDialog>
  )
}
