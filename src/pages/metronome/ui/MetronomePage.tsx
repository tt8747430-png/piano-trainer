import { Hand } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { BeatSquares, useMetronome } from '@/features/playback'
import { useShortcuts } from '@/shared/lib/shortcuts'
import { useLocale } from '@/shared/i18n'
import { tempoWord, tempoWordName } from '@/shared/lib/music'
import { BPM_RANGE } from '@/shared/lib/schedule'
import { FloatingPiece } from '@/shared/ui'
import { Slider, SliderLabel } from '@/shared/ui/primitives/slider'
import { ToolPage } from '@/widgets/tool-page'
import { MetronomeSettings } from './MetronomeSettings'
import { TempoSteps } from '@/shared/ui'

export function MetronomePage() {
  const { t } = useTranslation(['practice', 'music'])
  const locale = useLocale()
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
    <ToolPage
      title={name}
      play={{
        label: t('practice:metronome.start'),
        playing: metronome.playing,
        onToggle: metronome.toggle,
      }}
      bar={
        <FloatingPiece
          label={t('practice:metronome.tap')}
          caption={t('practice:metronome.tapShort')}
          onClick={metronome.tap}
        >
          <Hand aria-hidden />
        </FloatingPiece>
      }
      column={760}
      side={<MetronomeSettings metronome={metronome} />}
    >
      <TempoSteps
        bpm={metronome.tempoNow}
        mark={tempoWordName(tempoWord(metronome.tempoNow), locale)}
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
          className="beat-flash pointer-events-none fixed inset-0 z-40 bg-primary/25"
        />
      ) : null}
      <BeatSquares
        tall
        levels={metronome.beatLevels}
        sounding={metronome.beat}
        muted={metronome.muted}
        onTap={metronome.tapBeat}
      />
    </ToolPage>
  )
}
