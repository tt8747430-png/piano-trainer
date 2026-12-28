import { usePlayKey, type ShownKeys } from '@piano/ui/music'
import { Repeat } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePlayback } from '@/shared/lib/services'
import { type MenuItem, ActionBar, ActionBarButton, ActionBarPlay } from '@piano/ui'
import { type PatternSample } from '@/features/playback'

export function PatternBar({
  sample,
  onShow,
  menu,
}: {
  sample: PatternSample
  onShow: (shown: ShownKeys) => void
  menu: { label: string; actions: readonly MenuItem[] }
}) {
  const { t } = useTranslation(['music', 'player', 'practice'])
  const playback = usePlayback<'sample'>()
  const [looping, setLooping] = useState(false)
  const ended = useRef({ played: false, stopped: false })
  const { playing, start } = playback
  useEffect(() => {
    const was = ended.current
    if (playing === 'sample') was.played = true
    else if (playing === null && was.played && looping && !was.stopped)
      start('sample', sample.sounds)
    else was.played = false
  }, [playing, looping, start, sample.sounds])
  const play = () => {
    ended.current.stopped = playing === 'sample'
    playback.toggle('sample', () => {
      onShow(sample.shown)
      return sample.sounds
    })
  }
  usePlayKey(play)
  return (
    <ActionBar label={t('practice:transport')}>
      <ActionBarButton
        label={t('player:loop')}
        icon={Repeat}
        pressed={looping}
        onClick={() => setLooping((was) => !was)}
      />
      <ActionBarPlay
        label={t('music:play')}
        playing={playing === 'sample'}
        onPlay={play}
        menu={menu}
      />
    </ActionBar>
  )
}
