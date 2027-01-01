import { useTranslation } from 'react-i18next'
import { useEditorActions, useScoreEditorContext } from '@/features/edit-score'

export function useBarPlayback() {
  const { t } = useTranslation('player')
  const actions = useEditorActions()
  const { meta, takes, transport } = useScoreEditorContext()
  const recording = takes.stage !== 'idle'
  return {
    playing: meta.playing || recording,
    resumes: false,
    onStart: recording ? takes.stop : actions.goToStart,
    onPlay: recording ? takes.stop : actions.togglePlay,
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
