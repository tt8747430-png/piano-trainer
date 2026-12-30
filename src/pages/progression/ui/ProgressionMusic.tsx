import { type ShownKeys, usePlayKey } from '@piano/ui/music'
import { Repeat } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  ProgressionFunctions,
  ProgressionStaff,
  type RowChord,
  useProgression,
} from '@/features/playback'
import type { Key, RowPosition } from '@piano/music'
import { Button, type MenuItem, PlayButton, Toolbar } from '@piano/ui'

export function ProgressionMusic({
  chords,
  musicKey,
  position,
  onShow,
  menu,
}: {
  chords: readonly RowChord[]
  musicKey: Key
  position: RowPosition
  onShow: (shown: ShownKeys) => void
  menu: { label: string; actions: readonly MenuItem[] }
}) {
  const { t } = useTranslation(['music', 'player', 'practice'])
  const progression = useProgression({ chords, position, onShow, chooses: true })
  const { playing, looping, onPlay, onLoop } = progression
  usePlayKey(onPlay, true)
  return (
    <div className="flex flex-col gap-3">
      <ProgressionFunctions progression={progression} />
      <div className="staff-card">
        <ProgressionStaff progression={progression} musicKey={musicKey} size="subject" />
      </div>
      <Toolbar at="page" label={t('practice:transport')}>
        <Button icon={Repeat} pressed={looping} onClick={onLoop}>
          {t('player:loop')}
        </Button>
        <PlayButton label={t('play')} playing={playing === 'row'} onPlay={onPlay} menu={menu} />
      </Toolbar>
    </div>
  )
}
