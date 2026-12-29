import { useTranslation } from 'react-i18next'
import { useScoreEditorContext } from '@/features/edit-score'
import { Button } from '@piano/ui'
import { LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { PlayerBar } from '@piano/ui/music'
import { useBarPlayback } from '../model/use-bar-playback'

export function ExampleBar() {
  const { t } = useTranslation(['editor', 'player', 'common'])
  const laptop = useMediaQuery(LAPTOP)
  const { actions, meta, takes } = useScoreEditorContext()
  const playback = useBarPlayback()
  const recording = takes.stage !== 'idle'
  return (
    <PlayerBar
      label={meta.title}
      form={laptop ? 'laptop' : 'phone'}
      onLeave={actions.close}
      before={
        laptop ? (
          <h1 className="max-w-80 truncate px-3 text-lg font-semibold">{meta.title}</h1>
        ) : null
      }
      transport={{
        playback: {
          ...playback,
          playLabel: t('playFromHere'),
          reason: recording ? t('reason.whileRecording') : undefined,
        },
        options: null,
        ...(laptop
          ? {
              metronome: {
                on: playback.click,
                label: t('player:playerBar.metronome'),
                onToggle: () => playback.onClick(!playback.click),
              },
            }
          : {}),
      }}
    >
      <Button className="ms-auto" onClick={actions.close}>
        {t('common:editMode.done')}
      </Button>
    </PlayerBar>
  )
}
