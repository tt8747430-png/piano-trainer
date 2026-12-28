import { Gauge, SlidersVertical } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ActionBar, Button, PlayButton } from '@piano/ui'

export function RunTransport({
  playing,
  tempo,
  onPlay,
  setupOpen,
  onSetupOpen,
}: {
  playing: boolean
  tempo: number
  onPlay: () => void
  setupOpen: boolean
  onSetupOpen: (open: boolean) => void
}) {
  const { t } = useTranslation(['player', 'music'])
  return (
    <ActionBar label={t('run.transport')}>
      <Button icon={SlidersVertical} onClick={() => onSetupOpen(!setupOpen)}>
        {t('setup')}
      </Button>
      <PlayButton label={t('run.play')} playing={playing} onPlay={onPlay} />
      <Button icon={Gauge} onClick={() => onSetupOpen(true)} label={t('run.tempo')}>
        {t('music:bpm', { tempo })}
      </Button>
    </ActionBar>
  )
}
