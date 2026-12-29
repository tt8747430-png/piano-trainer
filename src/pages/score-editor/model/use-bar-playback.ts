import { useTranslation } from 'react-i18next'
import { useScoreEditorContext } from '@/features/edit-score'

export function useBarPlayback() {
  const { t } = useTranslation('player')
  const { actions, meta, transport } = useScoreEditorContext()
  return {
    playing: meta.playing,
    resumes: false,
    onStart: actions.goToStart,
    onPlay: actions.togglePlay,
    speed: transport.speed,
    onSpeed: transport.setSpeed,
    click: transport.click,
    onClick: transport.setClick,
    loop: transport.looping,
    loopLabel: t(transport.looping ? 'playerBar.stopLoop' : 'playerBar.loop'),
    onLoop: transport.toggleLoop,
    keys: { start: { key: 'Home' }, play: { key: ' ' } },
  }
}
