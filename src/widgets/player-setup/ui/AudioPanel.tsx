import { AudioWaveform, Mic, MicVocal, Volume2, VolumeX } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { selectSound, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { useFold } from '@/features/fold-section'
import { trackOf, withTrack, type PlayerStaves, type TrackId } from '@/features/practice'
import { setSound, setStaffVolume } from '@/features/set-preference'
import { ROOMS } from '@/shared/api/audio'
import { cn } from '@/shared/lib'
import { isSingleStaff } from '@/shared/lib/notation'
import { KeysIcon, PanelFold, Segmented, SoloIcon, VolumeSlider } from '@/shared/ui'
import type { ScoreTrack } from '@/widgets/practice-player'

/** A part's glyph, as the board's Audio panel: the voice's microphone, the piano's keys, the recording's. */
function PartGlyph({ id }: { id: TrackId }) {
  const Glyph = id === 'recording' ? MicVocal : isSingleStaff(id) ? Mic : KeysIcon
  return <Glyph aria-hidden className="me-2 size-5 shrink-0 text-muted-foreground" />
}

/** A part's Solo or Mute: a 40 circle, filled in ink while on (the board's `ib`). */
function PartToggle({
  label,
  on,
  onPress,
  children,
}: {
  label: string
  on: boolean
  onPress: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={on}
      onClick={onPress}
      className={cn(
        'grid size-10 shrink-0 cursor-pointer place-items-center rounded-pill',
        on ? 'bg-foreground text-background' : 'text-foreground hover:bg-muted',
      )}
    >
      {children}
    </button>
  )
}

/** A card of the Audio panel (the board's `_ACARD`): 14 round on the card's paper, its ring, 16 in at the start. */
const CARD = 'flex flex-col card py-1 ps-4 pe-2'

/**
 * The laptop's Audio panel, as the board's (`AUDPANEL`; Flat's Audio panel in the owner's 26.11
 * screenshots): Room, the space everything is heard in (Off, Studio, Hall, Cathedral), then Volume,
 * the Master volume and a card per part with Solo, Mute and its level. Mute is the part's Play (the
 * URL's staves, A35); Solo hears it alone, every other part muted, pressed again all heard. Each a
 * fold of the panel, folded as the learner left it.
 */
export function AudioPanel({
  tracks,
  staves,
  onStaves,
}: {
  tracks: readonly ScoreTrack[]
  staves: PlayerStaves
  onStaves: (next: PlayerStaves) => void
}) {
  const { t } = useTranslation('player')
  const settings = useSettingsStoreApi()
  const sound = useSettings(selectSound)
  const room = useFold('player.audio.room')
  const volume = useFold('player.audio.volume')
  const level = (id: TrackId) => (id === 'recording' ? sound.recording : (sound.staves[id] ?? 100))
  const setLevel = (id: TrackId, percent: number) =>
    id === 'recording'
      ? setSound(settings, { recording: percent })
      : setStaffVolume(settings, id, percent)
  const plays = (id: TrackId) => trackOf(staves, id).play
  const soloed = (id: TrackId) =>
    tracks.length > 1 && plays(id) && tracks.every((each) => each.id === id || !plays(each.id))
  const solo = (id: TrackId) =>
    onStaves(
      tracks.reduce(
        (next, each) => withTrack(next, each.id, { play: soloed(id) || each.id === id }),
        staves,
      ),
    )
  return (
    <div className="flex flex-col">
      <PanelFold icon={AudioWaveform} title={t('audio.room')} fold={room}>
        <Segmented
          label={t('audio.room')}
          value={sound.room}
          options={ROOMS.map((each) => ({ value: each, label: t(`audio.rooms.${each}`) }))}
          onChange={(chosen) => setSound(settings, { room: chosen })}
        />
      </PanelFold>
      <PanelFold icon={Volume2} title={t('audio.volume')} fold={volume}>
        <div className={CARD}>
          <div className="flex min-h-11 items-center">
            <span className="flex-1 text-[0.9375rem] font-semibold">{t('audio.master')}</span>
          </div>
          <VolumeSlider
            bare
            label={t('audio.master')}
            setting="sound.master"
            value={sound.master}
            onChange={(percent) => setSound(settings, { master: percent })}
          />
        </div>
        {tracks.map((track) => (
          <div key={track.id} role="group" aria-label={track.label} className={CARD}>
            <div className="flex min-h-11 items-center gap-1">
              <PartGlyph id={track.id} />
              <span className="min-w-0 flex-1 truncate text-[0.9375rem] font-semibold">
                {track.label}
              </span>
              <PartToggle
                label={t('audio.solo', { part: track.label })}
                on={soloed(track.id)}
                onPress={() => solo(track.id)}
              >
                <SoloIcon aria-hidden className="size-5" strokeWidth={1.8} />
              </PartToggle>
              <PartToggle
                label={t('audio.mute', { part: track.label })}
                on={!plays(track.id)}
                onPress={() => onStaves(withTrack(staves, track.id, { play: !plays(track.id) }))}
              >
                <VolumeX aria-hidden className="size-5" />
              </PartToggle>
            </div>
            <VolumeSlider
              bare
              label={t('audio.level', { part: track.label })}
              setting={track.id === 'recording' ? 'sound.recording' : 'sound.staves'}
              value={level(track.id)}
              onChange={(percent) => setLevel(track.id, percent)}
            />
          </div>
        ))}
      </PanelFold>
    </div>
  )
}
