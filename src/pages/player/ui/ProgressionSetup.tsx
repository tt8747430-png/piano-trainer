import { useChordSizeOptions } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import type { ProgressionChoice } from '@/features/playback'
import { KEY_WALKS, type KeyWalk } from '@piano/music'
import { Choice, Picker } from '@piano/ui'
import type { ProgressionChange } from '../model/progression-search'

const ONE_KEY = 'one'

export function ProgressionSetup({
  choice,
  onChange,
}: {
  choice: ProgressionChoice
  onChange: (change: ProgressionChange) => void
}) {
  const { t } = useTranslation(['player', 'music'])
  const chordSizes = useChordSizeOptions()
  return (
    <>
      <Choice
        field
        label={t('music:chordSize.label')}
        options={chordSizes}
        value={choice.chordSize}
        onChange={(chordSize) => onChange({ chordSize })}
      />
      <Picker<KeyWalk | typeof ONE_KEY>
        label={t('player:keyWalk.label')}
        value={choice.walk ?? ONE_KEY}
        options={[
          { value: ONE_KEY, label: t('player:keyWalk.one') },
          ...KEY_WALKS.map((walk) => ({ value: walk, label: t(`player:keyWalk.${walk}`) })),
        ]}
        onChange={(next) => onChange({ walk: next === ONE_KEY ? undefined : next })}
      />
    </>
  )
}
