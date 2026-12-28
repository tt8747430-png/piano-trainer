import { Settings } from 'lucide-react'
import { useState, type ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { progressionStyles, type CatalogProgression } from '@/entities/progression-library'
import { useProgressionDraft } from '@/features/edit-score'
import { useFixedT, localText } from '@/shared/i18n'
import { parseNumerals } from '@piano/music'
import { useLocale, type Locale } from '@piano/ui/lib'
import { useSettingsWindow } from '@/shared/lib'
import { Choice, Group, Field, Button, type WayBack } from '@piano/ui'
import { DraftScreen } from '@/widgets/document'
import { ProgressionSettingsWindow } from './ProgressionSettingsWindow'

const lineOf = (text: string): string | undefined => (text.trim() === '' ? undefined : text)

function ProgressionDocument({
  initial,
  locale,
  onChange,
}: {
  initial: CatalogProgression
  locale: Locale
  onChange: (progression: CatalogProgression) => void
}) {
  const { t } = useTranslation(['practice', 'music'])
  const shown = useLocale()
  const words = useFixedT(locale, 'practice')
  const [progression, setProgression] = useState(initial)
  const change = (next: CatalogProgression) => {
    setProgression(next)
    onChange(next)
  }
  const setLines = (major: string, minor: string) => {
    const { major: _major, minor: _minor, ...rest } = progression
    const minorReads = lineOf(minor) !== undefined
    if (!minorReads) change({ ...rest, major })
    else if (lineOf(major) === undefined) change({ ...rest, minor })
    else change({ ...rest, major, minor })
  }
  const unread = (line: string) => line.trim() !== '' && !parseNumerals(line)
  const major = progression.major ?? ''
  const minor = progression.minor ?? ''
  return (
    <div className="flex flex-col gap-6">
      <Field
        holds="name"
        label={t('progressions.edit.name')}
        value={progression.name[locale]}
        placeholder={words('progressions.edit.name')}
        aria-invalid={progression.name[locale].trim() === '' || undefined}
        onChange={(value) =>
          change({ ...progression, name: { ...progression.name, [locale]: value } })
        }
      />
      <Field
        label={t('progressions.edit.character')}
        value={progression.character[locale]}
        placeholder={words('progressions.edit.character')}
        aria-invalid={progression.character[locale].trim() === '' || undefined}
        onChange={(value) =>
          change({
            ...progression,
            character: { ...progression.character, [locale]: value },
          })
        }
      />
      <Choice
        field
        look="chips"
        label={t('progressions.edit.style')}
        value={progression.style}
        options={progressionStyles().map(({ key, name }) => ({
          value: key,
          label: localText(name, shown),
        }))}
        onChange={(style) => change({ ...progression, style })}
      />
      <Group
        surface="bare"
        title={t('progressions.edit.lines')}
        info={t('progressions.edit.linesInfo')}
      >
        <div className="flex flex-col gap-4">
          <Field
            holds="code"
            enterKeyHint="done"
            label={t('progressions.edit.major')}
            value={major}
            error={unread(major) ? t('music:progression.unread') : undefined}
            onChange={(line) => setLines(line, minor)}
          />
          <Field
            holds="code"
            enterKeyHint="done"
            label={t('progressions.edit.minor')}
            value={minor}
            error={unread(minor) ? t('music:progression.unread') : undefined}
            onChange={(line) => setLines(major, line)}
          />
        </div>
      </Group>
    </div>
  )
}

export function ProgressionEditor({
  progression,
  back,
  toProgressions,
}: {
  progression: CatalogProgression
  back: WayBack
  toProgressions: ReactElement
}) {
  const { t } = useTranslation(['practice', 'common'])
  const shown = useLocale()
  const [locale, setLocale] = useState<Locale>(shown)
  const draft = useProgressionDraft(progression)
  const settingsWindow = useSettingsWindow()
  const openPublish = () => void draft.flush().then(() => settingsWindow.openAt('publish'))
  const opened = draft.load.state === 'ready' ? draft.load.value : progression
  const title = localText(opened.name, shown) || opened.id
  return (
    <>
      <DraftScreen
        draft={draft}
        heading={t('progressions.edit.bar')}
        layout="form"
        title={title}
        back={back}
        backTo={{ link: toProgressions, label: t('progressions.edit.back') }}
        editorsOnly={t('progressions.edit.editorsOnly')}
        editorsWhy={t('progressions.edit.editorsWhy')}
        unreadable={t('progressions.edit.unreadable')}
        language={{ value: locale, onChange: setLocale }}
        toPublish={{
          link: <button type="button" onClick={openPublish} />,
          open: openPublish,
        }}
        settings={
          <Button
            icon={Settings}
            label={t('common:nav.settings')}
            onClick={() => settingsWindow.openAt('settings')}
            aria-haspopup="dialog"
          />
        }
      >
        {(initial) => (
          <ProgressionDocument
            key={locale}
            initial={initial}
            locale={locale}
            onChange={draft.save}
          />
        )}
      </DraftScreen>
      <ProgressionSettingsWindow progression={opened} draft={draft} {...settingsWindow} />
    </>
  )
}
