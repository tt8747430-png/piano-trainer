import { BackButton, ScreenHeader, SettingsButton } from '@piano/ui'
import { useSearch } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSetSearch } from '@/shared/lib'
import { ScaleExplorer, type ScaleView } from '@/widgets/explorer'
import { KeyboardSettingsButton } from '@/widgets/collection'
import { LearningStepHeader } from '@/widgets/document'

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
            <SettingsButton
              label={t('scales.settings')}
              open={settingsOpen}
              onClick={() => setSettingsOpen(!settingsOpen)}
            />
            <KeyboardSettingsButton />
          </>
        }
      />
      {step ? <LearningStepHeader step={step} /> : null}
      <ScaleExplorer
        scale={scale}
        onChange={onChange}
        settings={{ open: settingsOpen, onOpenChange: setSettingsOpen }}
      />
    </div>
  )
}
