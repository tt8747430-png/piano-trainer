import { useChordSizeOptions, MusicPicker } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import type { WalkChoice } from '@/features/playback'
import { noteParam } from '@piano/music'
import { Choice } from '@piano/ui'
import type { WalkChange } from '../model/walk-search'

export function WalkSetup({
  choice,
  onChange,
}: {
  choice: WalkChoice
  onChange: (change: WalkChange) => void
}) {
  const { t } = useTranslation(['player', 'music'])
  const chordSizes = useChordSizeOptions()
  return (
    <>
      <MusicPicker
        picks="note"
        label={t('root')}
        value={choice.root}
        onChange={(root) => onChange({ root: noteParam(root) })}
      />
      <Choice
        field
        label={t('music:chordSize.label')}
        options={chordSizes}
        value={choice.chordSize}
        onChange={(chordSize) => onChange({ chordSize })}
      />
    </>
  )
}
