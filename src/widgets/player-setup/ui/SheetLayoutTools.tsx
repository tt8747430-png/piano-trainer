import type { PhoneSheetView } from '@piano/ui/lib'
import { FileText, GalleryHorizontalEnd, Rows3, type LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ActionMenu, Choice, Button } from '@piano/ui'
import { useSheetLayout } from '../model/use-sheet-layout'

const ICONS: Readonly<Record<PhoneSheetView, LucideIcon>> = {
  page: FileText,
  reflow: Rows3,
  panorama: GalleryHorizontalEnd,
}

export function SheetLayoutTools() {
  const { t } = useTranslation('music')
  const { layout, views, onLayout } = useSheetLayout('beside-notes')
  return (
    <Choice
      className="w-auto shrink-0"
      label={t('sheet.layout.label')}
      setting="scoreView.layout"
      value={layout}
      options={views.map((each) => ({ value: each, label: t(`sheet.layout.${each}`) }))}
      onChange={onLayout}
    />
  )
}

export function SheetLayoutKey({ className }: { className: string }) {
  const { t } = useTranslation('music')
  const { layout, views, onLayout } = useSheetLayout('beside-notes')
  return (
    <ActionMenu
      label={t('sheet.layout.label')}
      button={
        <Button
          tone="ghost"
          icon={ICONS[layout]}
          label={t('sheet.layout.label')}
          className={className}
        />
      }
      align="end"
      actions={views.map((each) => ({
        key: each,
        label: t(`sheet.layout.${each}`),
        icon: ICONS[each],
        chosen: each === layout,
        onSelect: () => onLayout(each),
      }))}
    />
  )
}
