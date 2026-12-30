import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Group } from '@piano/ui'
import { documentOf } from '@/entities/document'
import { SettingsScreen } from '@/widgets/settings-screen'
import { GuideSection } from './GuideSection'

export function HowToUsePage() {
  const { t } = useTranslation('settings')
  const sections = documentOf('guide').sections
  const [open, setOpen] = useState<string | null>(sections[0]?.id ?? null)
  return (
    <SettingsScreen title={t('howToUse.title')}>
      <Group label={t('howToUse.title')}>
        {sections.map((section) => (
          <GuideSection
            key={section.id}
            section={section}
            open={open === section.id}
            onToggle={() => setOpen(open === section.id ? null : section.id)}
          />
        ))}
      </Group>
    </SettingsScreen>
  )
}
