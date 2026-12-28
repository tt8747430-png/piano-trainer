import { Repeat } from 'lucide-react'
import { use, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../Button'
import { cn } from '../lib/cn'
import { keyHint, type Combo } from '../lib/shortcuts/combo'
import { useShortcutsPlatform } from '../lib/shortcuts/use-shortcuts'
import { PlayButton } from '../PlayButton'
import { Toolbar } from '../Toolbar'
import { MetronomeIcon } from './icons/MetronomeIcon'
import { PlayerBarFormContext } from './player-bar-form'
import { GoToStartGlyph } from './transport-glyphs'

export interface TransportKeys {
  readonly start?: Combo
  readonly play?: Combo
  readonly loop?: Combo
}

export interface TransportPlayback {
  readonly playing: boolean
  readonly resumes?: boolean
  readonly canPlay?: boolean
  readonly playLabel: string
  readonly startLabel?: string | undefined
  readonly loop: boolean
  readonly loopLabel: string
  readonly keys?: TransportKeys
  onStart(): void
  onPlay(): void
  onLoop(): void
}

const FORMS = {
  laptop: { row: 'shrink-0 gap-2', small: 'size-4.5' },
  phone: { row: 'min-w-0', small: 'size-5.5' },
} as const

export function PlayerTransport({
  playback: {
    playing,
    resumes = false,
    canPlay = true,
    playLabel,
    startLabel,
    loop,
    loopLabel,
    keys = {},
    onStart,
    onPlay,
    onLoop,
  },
  metronome,
  options,
  more,
}: {
  playback: TransportPlayback
  metronome?: { readonly on: boolean; readonly label: string; onToggle(): void }
  options: ReactNode
  more?: ReactNode
}) {
  const { t } = useTranslation('common')
  const mac = useShortcutsPlatform()
  const form = FORMS[use(PlayerBarFormContext)]
  const back = startLabel ?? t('goToStart')
  const tip = (label: string, combo: Combo | undefined) =>
    combo ? keyHint(label, combo, mac) : label
  return (
    <Toolbar label={t('transport')} className={cn('flex items-center', form.row)}>
      <Button
        label={back}
        title={tip(back, keys.start)}
        icon={<GoToStartGlyph className={form.small} />}
        disabled={!canPlay}
        onClick={onStart}
      />
      <PlayButton
        label={playLabel}
        title={tip(playing ? t(resumes ? 'pause' : 'stop') : playLabel, keys.play)}
        playing={playing}
        resumes={resumes}
        disabled={!canPlay}
        onPlay={onPlay}
      />
      {metronome ? (
        <Button
          label={metronome.label}
          icon={<MetronomeIcon className={form.small} />}
          pressed={metronome.on}
          onClick={metronome.onToggle}
        />
      ) : null}
      <Button
        label={loopLabel}
        title={tip(loopLabel, keys.loop)}
        icon={Repeat}
        pressed={loop}
        disabled={!canPlay}
        onClick={onLoop}
      />
      {options}
      {more}
    </Toolbar>
  )
}
