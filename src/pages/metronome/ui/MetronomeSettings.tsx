import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { METRONOME_VOLUMES } from '@/entities/settings'
import type { Metronome } from '@/features/playback'
import {
  METRONOME_METERS,
  METRONOME_SOUNDS,
  SUBDIVISIONS,
  type MetronomeSound,
  type Subdivision,
} from '@/shared/lib/schedule'
import { Choice, Group, Row, Sheet, SheetContent, Stepper } from '@piano/ui'
import { BarTrainerField } from './BarTrainerField'
import { SpeedTrainerField } from './SpeedTrainerField'

type Opened = 'subdivision' | 'sound' | 'speed' | 'trainer'

export function MetronomeSettings({ metronome }: { metronome: Metronome }) {
  const { t } = useTranslation('practice')
  const [opened, setOpened] = useState<Opened | null>(null)
  const meter = METRONOME_METERS.findIndex((each) => each === metronome.meter)
  const sheet = (which: Opened, title: string, body: ReactNode) => (
    <Sheet
      laptop="popover"
      open={opened === which}
      onOpenChange={(open) => setOpened(open ? which : null)}
    >
      <SheetContent title={title}>{body}</SheetContent>
    </Sheet>
  )
  const subdivisions = SUBDIVISIONS.map((subdivision) => ({
    value: subdivision,
    label: t(`metronome.subdivisions.${subdivision}`),
  }))
  const sounds = METRONOME_SOUNDS.map((sound) => ({
    value: sound,
    label: t(`metronome.sounds.${sound}`),
  }))
  const { speed, trainer } = metronome
  const volume = METRONOME_VOLUMES.findIndex((each) => each === metronome.volume)
  return (
    <>
      <Group label={t('metronome.group')}>
        <Row
          as="static"
          title={t('metronome.timeSignature')}
          setting="metronome.meter"
          control={
            <Stepper
              label={t('metronome.timeSignature')}
              value={meter}
              min={0}
              max={METRONOME_METERS.length - 1}
              format={(at) => METRONOME_METERS[at] ?? metronome.meter}
              onChange={(at) => {
                const next = METRONOME_METERS[at]
                if (next) metronome.setMeter(next)
              }}
            />
          }
        />
        <Row
          as="select"
          title={t('metronome.subdivision')}
          value={t(`metronome.subdivisions.${metronome.subdivision}`)}
          setting="metronome.subdivision"
          onClick={() => setOpened('subdivision')}
        />
        <Row
          as="select"
          title={t('metronome.sound')}
          value={t(`metronome.sounds.${metronome.sound}`)}
          setting="metronome.sound"
          onClick={() => setOpened('sound')}
        />
        <Row
          as="static"
          title={t('metronome.volume')}
          setting="metronome.volume"
          control={
            <Stepper
              label={t('metronome.volume')}
              value={volume}
              min={0}
              max={METRONOME_VOLUMES.length - 1}
              format={(at) => `${METRONOME_VOLUMES[at] ?? metronome.volume}%`}
              onChange={(at) => {
                const next = METRONOME_VOLUMES[at]
                if (next !== undefined) metronome.setVolume(next)
              }}
            />
          }
        />
        <Row
          as="switch"
          title={t('metronome.flash')}
          setting="metronome.flash"
          checked={metronome.flash}
          onCheckedChange={metronome.setFlash}
        />
        <Row
          as="select"
          title={t('metronome.speed.label')}
          value={
            speed.on
              ? t('metronome.speedValue', { from: speed.from, to: speed.to })
              : t('metronome.off')
          }
          setting="metronome.speed"
          onClick={() => setOpened('speed')}
        />
        <Row
          as="select"
          title={t('metronome.trainer')}
          value={
            trainer.on
              ? t('metronome.trainerValue', { play: trainer.play, count: trainer.mute })
              : t('metronome.off')
          }
          setting="metronome.trainer"
          onClick={() => setOpened('trainer')}
        />
      </Group>
      {metronome.playing && speed.on && metronome.bar !== null ? (
        <p role="status" className="text-center text-sm font-semibold tabular-nums">
          {t('metronome.speed.now', { bpm: metronome.tempoNow, bar: metronome.bar })}
        </p>
      ) : null}
      {sheet(
        'subdivision',
        t('metronome.subdivision'),
        <Choice<Subdivision>
          look="rows"
          label={t('metronome.subdivision')}
          value={metronome.subdivision}
          options={subdivisions}
          onChange={metronome.setSubdivision}
        />,
      )}
      {sheet(
        'sound',
        t('metronome.sound'),
        <Choice<MetronomeSound>
          look="rows"
          label={t('metronome.sound')}
          value={metronome.sound}
          options={sounds}
          onChange={metronome.setSound}
        />,
      )}
      {sheet(
        'speed',
        t('metronome.speed.label'),
        <SpeedTrainerField speed={speed} onChange={metronome.setSpeed} />,
      )}
      {sheet(
        'trainer',
        t('metronome.trainer'),
        <BarTrainerField trainer={trainer} onChange={metronome.setTrainer} />,
      )}
    </>
  )
}
