import { GearButton } from '@piano/ui'
import { BackButton, ScreenHeader } from '@piano/ui'
import { useSearch } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSetSearch } from '@/shared/lib'
import { ScaleExplorer, type ScaleView } from '@/widgets/explorer'
import { PianoButton } from '@/widgets/collection'
import { StepPanel } from '@/widgets/document'

export function ScalesPage() {
  const { t } = useTranslation('practice')
  const { step, ...scale } = useSearch({ from: '/shell/practice/scales' })
  const onChange = useSetSearch<ScaleView>()
  const [settingsOpen, setSettingsOpen] = useState(false)
  return (
    <div className="flex flex-col gap-4">
      <ScreenHeader
        title={t('pages.scales')}
        back={<BackButton />}
        settings={
          <>
            <GearButton
              title={t('scales.settings')}
              open={settingsOpen}
              onToggle={() => setSettingsOpen(!settingsOpen)}
            />
            <PianoButton />
          </>
        }
      />
      {step ? <StepPanel step={step} /> : null}
      <ScaleExplorer
        scale={scale}
        onChange={onChange}
        settings={{ open: settingsOpen, onOpenChange: setSettingsOpen }}
      />
    </div>
  )
}
