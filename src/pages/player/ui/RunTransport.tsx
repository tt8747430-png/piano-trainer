import { Gauge, SlidersVertical } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ActionBar, ActionBarButton, ActionBarPlay } from '@piano/ui'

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
      <ActionBarButton
        label={t('setup')}
        icon={SlidersVertical}
        onClick={() => onSetupOpen(!setupOpen)}
      />
      <ActionBarPlay label={t('run.play')} playing={playing} onPlay={onPlay} />
      <ActionBarButton
        label={t('run.tempo')}
        caption={t('music:bpm', { tempo })}
        icon={Gauge}
        onClick={() => onSetupOpen(true)}
      />
    </ActionBar>
  )
}
