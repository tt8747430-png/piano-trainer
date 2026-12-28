import { Settings } from 'lucide-react'
import { KeyboardSettings } from '@/features/playback'
import { BackButton, ScreenHeader, Button } from '@piano/ui'
import { useSearch } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSetSearch } from '@/shared/lib'
import { ScaleExplorer, type ScaleView } from '@/widgets/explorer'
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
            <Button
              icon={Settings}
              label={t('scales.settings')}
              aria-expanded={settingsOpen}
              onClick={() => setSettingsOpen(!settingsOpen)}
              aria-haspopup="dialog"
            />
            <KeyboardSettings />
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
