import { FileText, GalleryHorizontalEnd, Rows3, type LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { PhoneSheetView } from '@/shared/lib'
import { ActionMenu, Choice } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { useSheetLayout } from '../model/use-sheet-layout'

const ICONS: Readonly<Record<PhoneSheetView, LucideIcon>> = {
  page: FileText,
  reflow: Rows3,
  panorama: GalleryHorizontalEnd,
}

export function SheetLayoutTools({ written = false }: { written?: boolean }) {
  const { t } = useTranslation('music')
  const { layout, views, onLayout } = useSheetLayout()
  return (
    <Choice
      look={written ? 'segmented' : 'icons'}
      size="dense"
      {...(written ? { className: 'w-auto shrink-0' } : {})}
      label={t('sheet.layout.label')}
      setting="scoreView.layout"
      value={layout}
      options={views.map((each) => {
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

export function SheetLayoutKey({ className }: { className: string }) {
  const { t } = useTranslation('music')
  const { layout, views, onLayout } = useSheetLayout()
  const Icon = ICONS[layout]
  return (
    <ActionMenu
      label={t('sheet.layout.label')}
      align="end"
      trigger={<Icon aria-hidden />}
      render={<Button variant="ghost" aria-label={t('sheet.layout.label')} className={className} />}
      actions={views.map((each) => ({
        key: each,
        label: t(`sheet.layout.${each}`),
        icon: ICONS[each],
        checked: each === layout,
        onSelect: () => onLayout(each),
      }))}
    />
  )
}
