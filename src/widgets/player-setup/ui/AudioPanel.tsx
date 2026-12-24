import { AudioLines, AudioWaveform, Gauge, Pointer, Volume1, Volume2, VolumeX } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { TAP_POINTS } from '@/entities/piece'
import { selectSound, TUNING, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { useFold, setSound, setStaffPan, setStaffVolume } from '@/features/preferences'
import {
  type LiveTempoControls,
  isSolo,
  soundOf,
  withNextSound,
  withSolo,
  type PlayerStaves,
  type TrackId,
  type TrackSound,
  type ScoreTrack,
  voiceTrack,
} from '@/features/playback'
import { ROOMS } from '@/shared/api/audio'
import { cn, LAPTOP, useMediaQuery } from '@/shared/lib'
import {
  Group,
  PageSection,
  PanSlider,
  Row,
  Choice,
  SoloIcon,
  Stepper,
  VolumeSlider,
} from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { Slider, SliderLabel } from '@/shared/ui/primitives/slider'
import { LiveTempoGraph } from './LiveTempoGraph'
import { isStaffId, type StaffId } from '@/shared/lib/notation'
import { PartGlyph, PartTest, PartToggle } from './PartControls'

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
    <Group surface="bare" ruled icon={icon} title={title} fold={fold}>
      {children}
    </Group>
  ) : (
    <PageSection title={title}>{children}</PageSection>
  )
}

const MUTE_LABEL: Readonly<Record<TrackSound, 'audio.halfMute' | 'audio.mute' | 'audio.unmute'>> = {
  full: 'audio.halfMute',
  half: 'audio.mute',
  muted: 'audio.unmute',
}

function MuteToggle({
  part,
  sound,
  onPress,
}: {
  part: string
  sound: TrackSound
  onPress: () => void
}) {
  const { t } = useTranslation('player')
  const Icon = sound === 'half' ? Volume1 : VolumeX
  return (
    <PartToggle
      label={t(MUTE_LABEL[sound], { part })}
      on={sound === 'half' ? 'mixed' : sound === 'muted'}
      onPress={onPress}
    >
      <Icon aria-hidden className="size-5" />
    </PartToggle>
  )
}

const SENSITIVITY_MAX = 100
const SENSITIVITY_STEP = 10

export function AudioPanel({
  tracks,
  staves,
  onStaves,
  live,
  recordings,
}: {
  tracks: readonly ScoreTrack[]
  staves: PlayerStaves
  onStaves: (next: PlayerStaves) => void
  live?: LiveTempoControls | undefined
  recordings?: ReactNode
}) {
  const { t } = useTranslation('player')
  const settings = useSettingsStoreApi()
  const sound = useSettings(selectSound)
  const room = useFold('player.audio.room')
  const tuning = useFold('player.audio.tuning')
  const recordingsFold = useFold('player.audio.recordings')
  const volume = useFold('player.audio.volume')
  const liveFold = useFold('player.audio.live')
  const laptop = useMediaQuery(LAPTOP)
  const level = (id: TrackId) =>
    id === 'recording' ? sound.recording : isStaffId(id) ? (sound.staves[id] ?? 100) : 100
  const setLevel = (id: TrackId, percent: number) => {
    if (id === 'recording') setSound(settings, { recording: percent })
    else if (isStaffId(id)) setStaffVolume(settings, id, percent)
  }
  const voicesOf = (track: ScoreTrack): TrackId[] => {
    const staff = track.id
    return isStaffId(staff) ? (track.voices ?? []).map((voice) => voiceTrack(staff, voice)) : []
  }
  const ids = tracks.flatMap((track) => [track.id, ...voicesOf(track)])
  const group = (id: TrackId): TrackId[] => {
    const own = tracks.find((track) => track.id === id)
    if (own) return [id, ...voicesOf(own)]
    const staff = tracks.find((track) => voicesOf(track).includes(id))
    return staff ? [staff.id, id] : [id]
  }
  const soloed = (id: TrackId) => ids.length > 1 && isSolo(staves, group(id), ids)
  const solo = (id: TrackId) => onStaves(withSolo(staves, group(id), ids))
  const head = cn('flex items-center', laptop ? 'min-h-11' : 'min-h-12')
  const name = cn('font-semibold', laptop ? 'text-subhead' : 'text-base leading-5')
  return (
    <div className={laptop ? 'flex flex-col' : 'flex flex-col gap-6 pt-1'}>
      <AudioSection laptop={laptop} icon={AudioWaveform} title={t('audio.room')} fold={room}>
        <Choice
          label={t('audio.room')}
          value={sound.room}
          options={ROOMS.map((each) => ({ value: each, label: t(`audio.rooms.${each}`) }))}
          onChange={(chosen) => setSound(settings, { room: chosen })}
        />
      </AudioSection>
      <AudioSection laptop={laptop} icon={Gauge} title={t('audio.tuning')} fold={tuning}>
        <div className="flex min-h-12 items-center gap-3">
          <span className="min-w-0 flex-1">{t('audio.concertPitch')}</span>
          <Stepper
            label={t('audio.concertPitch')}
            value={sound.tuning}
            min={TUNING.min}
            max={TUNING.max}
            wide
            format={(hz) => t('audio.pitchA', { hz })}
            onChange={(hz) => setSound(settings, { tuning: hz })}
            decrease={t('audio.lower')}
            increase={t('audio.higher')}
          />
        </div>
      </AudioSection>
      {recordings ? (
        <AudioSection
          laptop={laptop}
          icon={AudioLines}
          title={t('audio.recordings.title')}
          fold={recordingsFold}
        >
          {recordings}
        </AudioSection>
      ) : null}
      {live && (
        <AudioSection laptop={laptop} icon={Pointer} title={t('audio.live.title')} fold={liveFold}>
          <Group surface="panel">
            <Row
              as="switch"
              title={t('audio.live.play')}
              checked={live.on}
              disabled={!live.kept}
              onCheckedChange={live.switchOn}
            />
            {live.graph && <LiveTempoGraph graph={live.graph} />}
          </Group>
          <Group surface="panel">
            <Row
              as="switch"
              title={t('audio.live.countIn')}
              checked={live.options.countIn}
              onCheckedChange={(countIn) => live.setOptions({ ...live.options, countIn })}
            />
            <div className="flex flex-col gap-2 px-3 pt-2 pb-3">
              <div aria-hidden className="text-subhead">
                {t('audio.live.points')}
              </div>
              <Choice
                label={t('audio.live.points')}
                value={live.options.points}
                options={TAP_POINTS.map((each) => ({
                  value: each,
                  label: t(`audio.live.pointsOf.${each}`),
                }))}
                onChange={(points) => live.setOptions({ ...live.options, points })}
              />
            </div>
            <Row
              as="switch"
              title={t('audio.live.multiples')}
              checked={live.options.multiples}
              onCheckedChange={(multiples) => live.setOptions({ ...live.options, multiples })}
            />
            <div className="px-3 pt-2 pb-1">
              <div aria-hidden className="text-subhead">
                {t('audio.live.sensitivity')}
              </div>
              <Slider
                min={0}
                max={SENSITIVITY_MAX}
                step={SENSITIVITY_STEP}
                value={live.options.sensitivity}
                onValueChange={(sensitivity) => live.setOptions({ ...live.options, sensitivity })}
                className="flex min-h-10 items-center gap-3"
              >
                <SliderLabel className="sr-only">{t('audio.live.sensitivity')}</SliderLabel>
                <span aria-hidden className="order-first text-footnote text-muted-foreground">
                  {t('audio.live.smooth')}
                </span>
                <span aria-hidden className="order-1 text-footnote text-muted-foreground">
                  {t('audio.live.follow')}
                </span>
              </Slider>
            </div>
          </Group>
          <div className="flex gap-2">
            <Button
              variant="quiet"
              className="flex-1"
              aria-pressed={live.recording}
              onClick={live.recording ? live.stop : live.record}
            >
              {t(live.recording ? 'audio.live.stop' : 'audio.live.record')}
            </Button>
            <Button variant="quiet" className="flex-1" disabled={!live.kept} onClick={live.clear}>
              {t('audio.live.clear')}
            </Button>
          </div>
        </AudioSection>
      )}
      <AudioSection laptop={laptop} icon={Volume2} title={t('audio.volume')} fold={volume}>
        <div className={CARD}>
          <div className={head}>
            <span className={cn('flex-1', name)}>{t('audio.master')}</span>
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
            <div className={cn(head, 'gap-1')}>
              <PartGlyph id={track.id} />
              <span className={cn('min-w-0 flex-1 truncate', name)}>{track.label}</span>
              {isStaffId(track.id) ? <PartTest id={track.id} part={track.label} /> : null}
              <PartToggle
                label={t('audio.solo', { part: track.label })}
                on={soloed(track.id)}
                onPress={() => solo(track.id)}
              >
                <SoloIcon aria-hidden className="size-5" strokeWidth={1.8} />
              </PartToggle>
              <MuteToggle
                part={track.label}
                sound={soundOf(staves, track.id)}
                onPress={() => onStaves(withNextSound(staves, track.id))}
              />
            </div>
            <VolumeSlider
              bare
              label={t('audio.level', { part: track.label })}
              setting={track.id === 'recording' ? 'sound.recording' : 'sound.staves'}
              value={level(track.id)}
              onChange={(percent) => setLevel(track.id, percent)}
            />
            {isStaffId(track.id) ? <StaffPan staff={track.id} part={track.label} /> : null}
            {voicesOf(track).map((id, at) => {
              const voice = track.voices?.[at] ?? 1
              const part = t('audio.voiceOf', { part: track.label, n: voice })
              return (
                <div key={id} role="group" aria-label={part} className={cn(head, 'gap-1 ps-7')}>
                  <span className="min-w-0 flex-1 truncate">{t('audio.voice', { n: voice })}</span>
                  <PartToggle
                    label={t('audio.solo', { part })}
                    on={soloed(id)}
                    onPress={() => solo(id)}
                  >
                    <SoloIcon aria-hidden className="size-5" strokeWidth={1.8} />
                  </PartToggle>
                  <MuteToggle
                    part={part}
                    sound={soundOf(staves, id)}
                    onPress={() => onStaves(withNextSound(staves, id))}
                  />
                </div>
              )
            })}
          </div>
        ))}
      </AudioSection>
    </div>
  )
}

function StaffPan({ staff, part }: { staff: StaffId; part: string }) {
  const { t } = useTranslation('player')
  const settings = useSettingsStoreApi()
  const pan = useSettings((state) => selectSound(state).pans[staff] ?? 0)
  return (
    <PanSlider
      label={t('audio.pan', { part })}
      setting="sound.pans"
      value={pan}
      onChange={(next) => setStaffPan(settings, staff, next)}
    />
  )
}
