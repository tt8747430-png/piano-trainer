import { AudioWaveform, Volume2, VolumeX } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { selectSound, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { useFold } from '@/features/fold-section'
import { trackOf, withTrack, type PlayerStaves, type TrackId } from '@/features/practice'
import { setSound, setStaffVolume } from '@/features/set-preference'
import { ROOMS } from '@/shared/api/audio'
import { LAPTOP, useMediaQuery } from '@/shared/lib'
import { PanelFold, Segmented, SoloIcon, VolumeSlider } from '@/shared/ui'
import type { ScoreTrack } from '@/widgets/practice-player'
import { PartGlyph, PartToggle } from './PartControls'

const CARD = 'flex flex-col card py-1 ps-4 pe-2'

function AudioSection({
  laptop,
  icon,
  title,
  fold,
  children,
}: {
  laptop: boolean
  icon: LucideIcon
  title: string
  fold: ReturnType<typeof useFold>
  children: ReactNode
}) {
  return laptop ? (
    <PanelFold icon={icon} title={title} fold={fold}>
      {children}
    </PanelFold>
  ) : (
    <section aria-label={title} className="flex flex-col gap-2">
      <h3 className="font-sans text-[0.9375rem] font-semibold">{title}</h3>
      {children}
    </section>
  )
}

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
  const laptop = useMediaQuery(LAPTOP)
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
    <div className={laptop ? 'flex flex-col' : 'flex flex-col gap-6 pt-1'}>
      <AudioSection laptop={laptop} icon={AudioWaveform} title={t('audio.room')} fold={room}>
        <Segmented
          label={t('audio.room')}
          value={sound.room}
          options={ROOMS.map((each) => ({ value: each, label: t(`audio.rooms.${each}`) }))}
          onChange={(chosen) => setSound(settings, { room: chosen })}
        />
      </AudioSection>
      <AudioSection laptop={laptop} icon={Volume2} title={t('audio.volume')} fold={volume}>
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
      </AudioSection>
    </div>
  )
}
