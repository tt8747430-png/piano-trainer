import { useListFormat } from '@piano/ui/lib'
import { type ReactNode, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { selectScaleStaff, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setScaleStaff } from '@/features/preferences'
import { Group, Row, Sheet } from '@piano/ui'

export function ScaleSettings({
  open,
  onOpenChange,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: ReactNode
}) {
  const { t } = useTranslation('practice')
  const list = useListFormat()
  const store = useSettingsStoreApi()
  const staff = useSettings(selectScaleStaff)
  const [onStaff, setOnStaff] = useState(false)
  const written = (['tonic', 'tetrachords'] as const).filter((layer) => staff[layer])
  return (
    <Sheet
      laptop="side"
      open={open}
      onOpenChange={(next) => {
        if (!next) setOnStaff(false)
        onOpenChange(next)
      }}
      title={t(onStaff ? 'scaleStaff.group' : 'scales.settings')}
      back={onStaff ? { onClick: () => setOnStaff(false) } : undefined}
    >
      {onStaff ? (
        <Group>
          <Row
            as="switch"
            setting="scaleStaff.tonic"
            title={t('scaleStaff.tonic')}
            checked={staff.tonic}
            onCheckedChange={(tonic) => setScaleStaff(store, { tonic })}
          />
          <Row
            as="switch"
            setting="scaleStaff.tetrachords"
            title={t('scaleStaff.tetrachords')}
            info={t('scaleStaff.tetrachordsDetail')}
            checked={staff.tetrachords}
            onCheckedChange={(tetrachords) => setScaleStaff(store, { tetrachords })}
          />
        </Group>
      ) : (
        <>
          {children}
          <Group>
            <Row
              as="select"
              title={t('scaleStaff.group')}
              value={
                written.length
                  ? list(written.map((layer) => t(`scaleStaff.${layer}`)))
                  : t('scaleStaff.none')
              }
              onClick={() => setOnStaff(true)}
              aria-haspopup={undefined}
            />
          </Group>
        </>
      )}
    </Sheet>
  )
}
