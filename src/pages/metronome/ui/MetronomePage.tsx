import { Button, PlayButton, ScreenHeader, Toolbar } from '@piano/ui'
import { TempoStepper } from '@piano/ui/music'
import { Hand } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { BeatSquares, useMetronome } from '@/features/playback'
import { useShortcuts } from '@piano/ui/lib'
import { tempoWord, tempoWordText } from '@piano/music'
import { BPM_RANGE } from '@/shared/lib/schedule'
import { Slider, SliderLabel } from '@piano/ui/primitives/slider'
import { MetronomeSettings } from './MetronomeSettings'

export function MetronomePage() {
  const { t } = useTranslation(['practice', 'music'])
  const metronome = useMetronome()
  const name = t('practice:pages.metronome')
  const toggleName = metronome.playing
    ? t('practice:metronome.stop')
    : t('practice:metronome.start')
  useShortcuts(name, [
    { label: toggleName, combo: { key: ' ' }, run: metronome.toggle },
    {
      label: t('practice:metronome.faster', { step: 1 }),
      combo: { key: 'ArrowUp' },
      repeat: true,
      run: () => metronome.nudge(1),
    },
    {
      label: t('practice:metronome.slower', { step: 1 }),
      combo: { key: 'ArrowDown' },
      repeat: true,
      run: () => metronome.nudge(-1),
    },
    {
      label: t('practice:metronome.faster', { step: 10 }),
      combo: { key: 'ArrowUp', shift: true },
      repeat: true,
      run: () => metronome.nudge(10),
    },
    {
      label: t('practice:metronome.slower', { step: 10 }),
      combo: { key: 'ArrowDown', shift: true },
      repeat: true,
      run: () => metronome.nudge(-10),
    },
  ])
  return (
    <div className="flex min-h-screen-free flex-col">
      <ScreenHeader title={name} back />
      <div className="mx-auto flex w-full flex-1 flex-col items-center gap-4 pt-2 pb-8 text-center lg:max-w-190 lg:pt-4">
        <TempoStepper
          bpm={metronome.tempoNow}
          mark={tempoWordText(tempoWord(metronome.tempoNow))}
          onStep={metronome.nudge}
        />
        <div
          className="my-1 flex h-7 w-full items-center gap-3 text-xs text-muted-foreground tabular-nums"
          data-setting="metronome.bpm"
        >
          <span aria-hidden>{BPM_RANGE.min}</span>
          <Slider
            value={metronome.tempoNow}
            min={BPM_RANGE.min}
            max={BPM_RANGE.max}
            onValueChange={(bpm) => metronome.setBpm(bpm)}
            className="min-w-24 flex-1"
          >
            <SliderLabel className="sr-only">{t('practice:metronome.slider')}</SliderLabel>
          </Slider>
          <span aria-hidden>{BPM_RANGE.max}</span>
        </div>
        {metronome.flash && metronome.playing && metronome.beat !== null ? (
          <span
            key={`${metronome.bar ?? 0}.${metronome.beat}`}
            aria-hidden
            className="beat-flash pointer-events-none fixed inset-0 z-40 bg-play/25"
          />
        ) : null}
        <BeatSquares
          levels={metronome.beatLevels}
          sounding={metronome.beat}
          muted={metronome.muted}
          onTap={metronome.tapBeat}
        />
        <div className="w-full text-start lg:mt-2">
          <MetronomeSettings metronome={metronome} />
        </div>
      </div>
      <Toolbar at="page" label={name}>
        <Button icon={Hand} onClick={metronome.tap} label={t('practice:metronome.tap')}>
          {t('practice:metronome.tapShort')}
        </Button>
        <PlayButton
          label={t('practice:metronome.start')}
          playing={metronome.playing}
          onPlay={metronome.toggle}
        />
      </Toolbar>
    </div>
  )
}
