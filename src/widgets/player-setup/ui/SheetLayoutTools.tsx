import { FileText, GalleryHorizontalEnd, type LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { SHEET_VIEWS, type SheetView } from '@/shared/lib'
import { Choice } from '@/shared/ui'
import { useSheetLayout } from '../model/use-sheet-layout'

const ICONS: Readonly<Record<SheetView, LucideIcon>> = {
  page: FileText,
  panorama: GalleryHorizontalEnd,
}

export function SheetLayoutTools({ written = false }: { written?: boolean }) {
  const { t } = useTranslation('music')
  const { layout, onLayout } = useSheetLayout()
  return (
    <Choice
      look={written ? 'segmented' : 'icons'}
      size="dense"
      {...(written ? { className: 'w-auto shrink-0' } : {})}
      label={t('sheet.layout.label')}
      setting="scoreView.layout"
      value={layout}
      options={SHEET_VIEWS.map((each) => {
        const Icon = ICONS[each]
        return {
          value: each,
          label: t(`sheet.layout.${each}`),
          ...(written
            ? {}
            : {
                detail: t('sheet.layout.described', {
                  layout: t(`sheet.layout.${each}`),
                  description: t(`sheet.layout.describe.${each}`),
                }),
                icon: <Icon aria-hidden />,
              }),
        }
      })}
      onChange={onLayout}
    />
  )
}
