import { Gauge, SlidersVertical } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Toolbar, Button, PlayButton, Sheet } from '@piano/ui'
import { LAPTOP, useMediaQuery } from '@piano/ui/lib'

export function RunControls({
  playing,
  tempo,
  onStart,
  onStop,
  setupOpen,
  onSetupOpen,
  children,
}: {
  playing: boolean
  tempo: number
  onStart: () => void
  onStop: () => void
  setupOpen: boolean
  onSetupOpen: (open: boolean) => void
  children: ReactNode
}) {
  const { t } = useTranslation(['player', 'music'])
  const laptop = useMediaQuery(LAPTOP)
  return (
    <>
      <Toolbar at="page" label={t('run.transport')}>
        <Button icon={SlidersVertical} onClick={() => onSetupOpen(!setupOpen)}>
          {t('setup')}
        </Button>
        <PlayButton label={t('run.play')} playing={playing} onPlay={playing ? onStop : onStart} />
        <Button icon={Gauge} onClick={() => onSetupOpen(true)} label={t('run.tempo')}>
          {t('music:bpm', { tempo })}
        </Button>
      </Toolbar>
      <Sheet
        laptop="side"
        open={setupOpen}
        onOpenChange={onSetupOpen}
        title={t('setup')}
        dismiss="close"
        footer={
          laptop ? null : (
            <PlayButton className="w-full" playing={false} onPlay={onStart} size="large">
              {t('run.start')}
            </PlayButton>
          )
        }
      >
        <div className="flex flex-col gap-6">{children}</div>
      </Sheet>
    </>
  )
}
