import type { PhoneSheetView } from '@piano/ui/lib'
import { FileText, GalleryHorizontalEnd, Rows3, type LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ActionMenu, Choice } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { useSheetLayout } from '../model/use-sheet-layout'

const ICONS: Readonly<Record<PhoneSheetView, LucideIcon>> = {
  page: FileText,
  reflow: Rows3,
  panorama: GalleryHorizontalEnd,
}

export function SheetLayoutTools({ face = 'icons' }: { face?: 'icons' | 'names' }) {
  const { t } = useTranslation('music')
  const { layout, views, onLayout } = useSheetLayout()
  return (
    <Choice
      size="dense"
      className="w-auto shrink-0"
      label={t('sheet.layout.label')}
      setting="scoreView.layout"
      value={layout}
      options={views.map((each) => {
        const Icon = ICONS[each]
        const label = t(`sheet.layout.${each}`)
        if (face === 'names') return { value: each, label }
        return {
          value: each,
          label,
          detail: t('sheet.layout.described', {
            layout: label,
            description: t(`sheet.layout.describe.${each}`),
          }),
          face: <Icon aria-hidden className="size-5" />,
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
      button={
        <Button variant="ghost" aria-label={t('sheet.layout.label')} className={className}>
          <Icon aria-hidden />
        </Button>
      }
      align="end"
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
