import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { FileText, GalleryHorizontalEnd, type LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn, SHEET_VIEWS, type SheetView } from '@/shared/lib'

const ICONS: Readonly<Record<SheetView, LucideIcon>> = {
  page: FileText,
  panorama: GalleryHorizontalEnd,
}

export function SheetLayoutPicker({
  value,
  onChange,
}: {
  value: SheetView
  onChange: (layout: SheetView) => void
}) {
  const { t } = useTranslation('music')
  return (
    <RadioGroup
      aria-label={t('sheet.layout.label')}
      data-setting="scoreView.layout"
      value={value}
      onValueChange={(next) => {
        const picked = SHEET_VIEWS.find((layout) => layout === next)
        if (picked) onChange(picked)
      }}
      className="flex items-center"
    >
      {SHEET_VIEWS.map((layout) => {
        const Icon = ICONS[layout]
        const chosen = layout === value
        return (
          <Radio.Root
            key={layout}
            value={layout}
            aria-label={t(`sheet.layout.${layout}`)}
            title={t('sheet.layout.described', {
              layout: t(`sheet.layout.${layout}`),
              description: t(`sheet.layout.describe.${layout}`),
            })}
            data-layout={layout}
            className={cn(
              'grid size-11 place-items-center rounded-pill transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted [&_svg]:size-5',
              chosen && 'bg-chosen',
            )}
          >
            <Icon aria-hidden />
          </Radio.Root>
        )
      })}
    </RadioGroup>
  )
}
