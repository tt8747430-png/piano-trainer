import { Button, PlayButton, ScreenHeader, Toolbar } from '@piano/ui'
import { TempoPicker } from '@piano/ui/music'
import { Hand } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { BeatSquares, useMetronome, useMidiCommands } from '@/features/playback'
import { usePlayingAlong } from '@/features/progress'
import { keyHint, useShortcuts, useShortcutsPlatform, type Combo } from '@piano/ui/lib'
import { BPM_RANGE } from '@/shared/lib/schedule'
import { MetronomeSettings } from './MetronomeSettings'

const KEYS = { toggle: { key: ' ' }, tap: { code: 'KeyT' } } as const satisfies Record<
  string,
  Combo
>

export function MetronomePage() {
  const { t } = useTranslation(['practice', 'music'])
  const metronome = useMetronome()
  const mac = useShortcutsPlatform()
  const name = t('practice:pages.metronome')
  const toggleName = metronome.playing
    ? t('practice:metronome.stop')
    : t('practice:metronome.start')
  useShortcuts(name, [
    { label: toggleName, combo: KEYS.toggle, run: metronome.toggle },
    { label: t('practice:metronome.tap'), combo: KEYS.tap, run: metronome.tap },
    {
      label: t('music:tempoPicker.fasterBy', { step: 1 }),
      combo: { key: 'ArrowUp' },
      repeat: true,
      run: () => metronome.nudge(1),
    },
    {
      label: t('music:tempoPicker.slowerBy', { step: 1 }),
      combo: { key: 'ArrowDown' },
      repeat: true,
      run: () => metronome.nudge(-1),
    },
    {
      label: t('music:tempoPicker.fasterBy', { step: 10 }),
      combo: { key: 'ArrowUp', shift: true },
      repeat: true,
      run: () => metronome.nudge(10),
    },
    {
      label: t('music:tempoPicker.slowerBy', { step: 10 }),
      combo: { key: 'ArrowDown', shift: true },
      repeat: true,
      run: () => metronome.nudge(-10),
    },
  ])
  useMidiCommands({ play: metronome.toggle })
  usePlayingAlong(metronome.playing)
  return (
    <div className="flex min-h-screen-free flex-col">
      <ScreenHeader title={name} back />
      <div className="mx-auto flex w-full flex-1 flex-col items-center gap-4 pt-2 pb-8 text-center lg:max-w-190 lg:pt-4">
        <div className="w-full" data-setting="metronome.bpm">
          <TempoPicker
            size="large"
            value={{ mark: metronome.tempoNow }}
            low={BPM_RANGE.min}
            high={BPM_RANGE.max}
            onChange={({ mark }) => metronome.setBpm(mark)}
          />
        </div>
        {metronome.flash && metronome.playing && metronome.beat !== null ? (
          <span
            key={`${metronome.bar ?? 0}.${metronome.beat}`}
            aria-hidden
            className="beat-flash pointer-events-none fixed inset-0 z-cover bg-play/25"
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
        <Button
          icon={Hand}
          onClick={metronome.tap}
          label={t('practice:metronome.tap')}
          title={keyHint(t('practice:metronome.tap'), KEYS.tap, mac)}
        >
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
