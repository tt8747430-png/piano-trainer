import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useListFormat } from '@/shared/i18n'
import { selectScaleStaff, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setScaleStaff } from '@/features/preferences'
import { BackButton, GroupLink, GroupRows, GroupSwitch, Sheet, SheetContent } from '@/shared/ui'
import { useScaleSettingsSheet } from '../model/settings-sheet'

export function ScaleLayout({
  keyboard,
  heading,
  music,
  fields,
  bar,
  children,
}: {
  keyboard: ReactNode
  heading: ReactNode
  music?: ReactNode
  fields?: ReactNode
  bar?: ReactNode
  children: ReactNode
}) {
  const { t } = useTranslation('practice')
  const list = useListFormat()
  const sheet = useScaleSettingsSheet()
  const store = useSettingsStoreApi()
  const staff = useSettings(selectScaleStaff)
  const [onStaff, setOnStaff] = useState(false)
  const written = (['tonic', 'tetrachords'] as const).filter((layer) => staff[layer])
  return (
    <div className="flex flex-col gap-4 lg:gap-7">
      {keyboard}
      <div className="flex min-w-0 flex-col gap-4 lg:mx-auto lg:w-full lg:max-w-220 lg:gap-6">
        {heading}
        {music}
        {children}
      </div>
      {bar}
      <Sheet
        hung="header"
        open={sheet.open}
        onOpenChange={(open) => {
          if (!open) setOnStaff(false)
          sheet.onOpenChange(open)
        }}
      >
        {onStaff ? (
          <SheetContent
            title={t('scaleStaff.group')}
            back={<BackButton onClick={() => setOnStaff(false)} />}
          >
            <GroupRows>
              <GroupSwitch
                setting="scaleStaff.tonic"
                label={t('scaleStaff.tonic')}
                checked={staff.tonic}
                onCheckedChange={(tonic) => setScaleStaff(store, { tonic })}
              />
              <GroupSwitch
                setting="scaleStaff.tetrachords"
                label={t('scaleStaff.tetrachords')}
                info={t('scaleStaff.tetrachordsDetail')}
                checked={staff.tetrachords}
                onCheckedChange={(tetrachords) => setScaleStaff(store, { tetrachords })}
              />
            </GroupRows>
          </SheetContent>
        ) : (
          <SheetContent title={t('scales.settings')}>
            {fields}
            <GroupRows>
              <GroupLink
                label={t('scaleStaff.group')}
                aria-haspopup={undefined}
                value={
                  written.length
                    ? list(written.map((layer) => t(`scaleStaff.${layer}`)))
                    : t('scaleStaff.none')
                }
                onClick={() => setOnStaff(true)}
              />
            </GroupRows>
          </SheetContent>
        )}
      </Sheet>
    </div>
  )
}
