import { Repeat } from 'lucide-react'
import { use, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn'
import { keyHint, type Combo } from '../lib/shortcuts/combo'
import { useShortcutsPlatform } from '../lib/shortcuts/use-shortcuts'
import { Toolbar } from '../Toolbar'
import { MetronomeIcon } from './icons/MetronomeIcon'
import { PlayerBarFormContext } from './player-bar-form'
import { PlayerBarControl } from './PlayerBarButton'
import { GoToStartGlyph, PlayGlyph } from './transport-glyphs'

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
  readonly loop: boolean
  readonly loopLabel: string
  readonly keys?: TransportKeys
  onStart(): void
  onPlay(): void
  onLoop(): void
}

const FORMS = {
  laptop: { row: 'shrink-0 gap-2', tone: 'solid', small: 'size-4.5', play: 'size-5' },
  phone: {
    row: 'h-11.5 min-w-0 rounded-control px-px line-in',
    tone: 'plain',
    small: 'size-5.5',
    play: 'size-6',
  },
} as const

export function PlayerTransport({
  playback: {
    playing,
    resumes = false,
    canPlay = true,
    playLabel,
    loop,
    loopLabel,
    keys = {},
    onStart,
    onPlay,
    onLoop,
  },
  metronome,
  options,
  children,
}: {
  playback: TransportPlayback
  metronome?: { readonly on: boolean; readonly label: string; onToggle(): void }
  options: ReactNode
  children?: ReactNode
}) {
  const { t } = useTranslation('common')
  const mac = useShortcutsPlatform()
  const form = FORMS[use(PlayerBarFormContext)]
  const tip = (label: string, combo: Combo | undefined) =>
    combo ? keyHint(label, combo, mac) : label
  return (
    <Toolbar label={t('transport')} className={cn('flex items-center', form.row)}>
      <PlayerBarControl
        label={t('goToStart')}
        tip={tip(t('goToStart'), keys.start)}
        tone={form.tone}
        disabled={!canPlay}
        onClick={onStart}
      >
        <GoToStartGlyph className={form.small} />
      </PlayerBarControl>
      <PlayerBarControl
        label={playLabel}
        tip={tip(playLabel, keys.play)}
        tone="play"
        disabled={!canPlay}
        onClick={onPlay}
      >
        <PlayGlyph playing={playing} resumes={resumes} className={form.play} />
      </PlayerBarControl>
      {metronome ? (
        <PlayerBarControl
          label={metronome.label}
          tone={form.tone}
          on={metronome.on}
          aria-pressed={metronome.on}
          onClick={metronome.onToggle}
        >
          <MetronomeIcon aria-hidden className={form.small} />
        </PlayerBarControl>
      ) : null}
      <PlayerBarControl
        label={loopLabel}
        tip={tip(loopLabel, keys.loop)}
        tone={form.tone}
        on={loop}
        aria-pressed={loop}
        disabled={!canPlay}
        onClick={onLoop}
      >
        <Repeat aria-hidden className={form.small} strokeWidth={2} />
      </PlayerBarControl>
      {options}
      {children}
    </Toolbar>
  )
}
