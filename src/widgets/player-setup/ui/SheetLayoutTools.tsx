import { FileText, GalleryHorizontalEnd, type LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { selectScoreView, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setScoreView } from '@/features/preferences'
import { SHEET_VIEWS, type SheetView } from '@/shared/lib'
import { Choice } from '@/shared/ui'

const ICONS: Readonly<Record<SheetView, LucideIcon>> = {
  page: FileText,
  panorama: GalleryHorizontalEnd,
}

export function SheetLayoutTools() {
  const { t } = useTranslation('music')
  const store = useSettingsStoreApi()
  const layout = useSettings((state) => selectScoreView(state).layout)
  return (
    <Choice
      look="icons"
      label={t('sheet.layout.label')}
      setting="scoreView.layout"
      value={layout}
      options={SHEET_VIEWS.map((each) => {
        const Icon = ICONS[each]
        return {
          value: each,
          label: t(`sheet.layout.${each}`),
          detail: t('sheet.layout.described', {
            layout: t(`sheet.layout.${each}`),
            description: t(`sheet.layout.describe.${each}`),
          }),
          icon: <Icon aria-hidden />,
        }
      })}
      onChange={(chosen) => setScoreView(store, { layout: chosen })}
    />
  )
}
