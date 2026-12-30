import { usePlayKey, type ShownKeys } from '@piano/ui/music'
import { Repeat } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { usePlayback } from '@/shared/lib/services'
import { type MenuItem, Toolbar, Button, PlayButton } from '@piano/ui'
import { type PatternSample } from '@/features/playback'

export function PatternBar({
  sample,
  playback,
  onShow,
  menu,
}: {
  sample: PatternSample
  playback: ReturnType<typeof usePlayback<'sample'>>
  onShow: (shown: ShownKeys) => void
  menu: { label: string; actions: readonly MenuItem[] }
}) {
  const { t } = useTranslation(['music', 'player', 'practice'])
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
    <Toolbar at="page" label={t('practice:transport')}>
      <Button icon={Repeat} pressed={looping} onClick={() => setLooping((was) => !was)}>
        {t('player:loop')}
      </Button>
      <PlayButton
        label={t('music:play')}
        playing={playing === 'sample'}
        onPlay={play}
        menu={menu}
      />
    </Toolbar>
  )
}
