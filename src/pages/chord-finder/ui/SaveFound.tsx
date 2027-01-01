import { SaveProgressionSheet } from '@/widgets/progression'
import { VoicingSheet, type ShapeStep } from '@/widgets/voicing'
import { canKeep, type Key, type Midi } from '@piano/music'
import { ActionMenu, Button } from '@piano/ui'
import { useNavigate } from '@tanstack/react-router'
import { AudioLines, BookmarkPlus, ListMusic } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { progressionPlayed } from '../model/played-chords'

export type Saving = 'voicing' | 'progression' | null

export function SaveFoundMenu({
  keys,
  played,
  musicKey,
  onSaving,
}: {
  keys: readonly Midi[]
  played: readonly (readonly Midi[])[]
  musicKey: Key
  onSaving: (saving: Saving) => void
}) {
  const { t } = useTranslation('practice')
  return (
    <ActionMenu
      label={t('chordFinder.save.label')}
      button={<Button icon={BookmarkPlus}>{t('chordFinder.save.short')}</Button>}
      actions={[
        {
          key: 'voicing',
          icon: AudioLines,
          label: t('chordFinder.save.voicing'),
          hidden: !canKeep(keys),
          onSelect: () => onSaving('voicing'),
        },
        {
          key: 'progression',
          icon: ListMusic,
          label: t('chordFinder.save.progression'),
          hidden: progressionPlayed(played, musicKey) === undefined,
          onSelect: () => onSaving('progression'),
        },
      ]}
    />
  )
}

export function SaveFoundWindow({
  saving,
  found,
  played,
  musicKey,
  onClose,
}: {
  saving: Saving
  found: ShapeStep
  played: readonly (readonly Midi[])[]
  musicKey: Key
  onClose: () => void
}) {
  const navigate = useNavigate()
  if (saving === 'voicing') return <VoicingSheet open played={found} onClose={onClose} />
  const progression = saving === 'progression' ? progressionPlayed(played, musicKey) : undefined
  if (!progression) return null
  return (
    <SaveProgressionSheet
      open
      onOpenChange={onClose}
      start={{ name: '', ...progression }}
      onKept={(progressionId, key) =>
        void navigate({
          to: '/practice/progressions/$progressionId',
          params: { progressionId },
          search: { key },
        })
      }
    />
  )
}
