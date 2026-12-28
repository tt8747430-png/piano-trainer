import { MixerSlider, SoloIcon } from '@piano/ui/music'
import { ChevronDown, Volume2, VolumeX } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { TAP_POINTS } from '@/entities/piece'
import { selectSound, TUNING, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setSound, setStaffPan, setStaffVolume } from '@/features/preferences'
import {
  type LiveTempoControls,
  isSolo,
  trackOf,
  withMute,
  withSolo,
  type PlayerStaves,
  type TrackId,
  type ScoreTrack,
  voiceTrack,
} from '@/features/playback'
import { ROOMS } from '@/shared/api/audio'
import { cn } from '@piano/ui/lib'
import { Group, Picker, Row, Choice, Stepper } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { Slider, SliderLabel } from '@piano/ui/primitives/slider'
import { KeyboardCards } from './KeyboardCards'
import { LiveTempoGraph } from './LiveTempoGraph'
import { isStaffId, type StaffId } from '@piano/music/notation'
import { PartTest, PartToggle } from './PartControls'

function MuteToggle({
  part,
  muted,
  onMuted,
}: {
  part: string
  muted: boolean
  onMuted: (muted: boolean) => void
}) {
  const { t } = useTranslation('player')
  const Icon = muted ? VolumeX : Volume2
  return (
    <PartToggle
      label={t(muted ? 'audio.unmute' : 'audio.mute', { part })}
      on={muted}
      onPress={() => onMuted(!muted)}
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
  return (
    <div className="flex flex-col gap-6 pt-1">
      <PanelSection title={t('audio.keyboard')}>
        <KeyboardCards />
      </PanelSection>
      <PanelSection title={t('audio.volume')}>
        <Group surface="panel">
          <div className="px-3 py-1">
            <span className="flex min-h-9 items-end text-base">{t('audio.master')}</span>
            <MixerSlider
              kind="volume"
              look="row"
              label={t('audio.master')}
              setting="sound.master"
              value={sound.master}
              onChange={(percent) => setSound(settings, { master: percent })}
            />
          </div>
          {tracks.map((track) => (
            <Channel
              key={track.id}
              track={track}
              soloed={soloed(track.id)}
              muted={!trackOf(staves, track.id).play}
              onSolo={() => solo(track.id)}
              onMuted={(muted) => onStaves(withMute(staves, track.id, muted))}
              level={level(track.id)}
              onLevel={(percent) => setLevel(track.id, percent)}
            >
              {voicesOf(track).map((id, at) => {
                const voice = track.voices?.[at] ?? 1
                const part = t('audio.voiceOf', { part: track.label, n: voice })
                return (
                  <div
                    key={id}
                    role="group"
                    aria-label={part}
                    className="flex min-h-11 items-center gap-1"
                  >
                    <span className="min-w-0 flex-1 truncate">
                      {t('audio.voice', { n: voice })}
                    </span>
                    <PartToggle
                      label={t('audio.solo', { part })}
                      on={soloed(id)}
                      onPress={() => solo(id)}
                    >
                      <SoloIcon aria-hidden className="size-5" strokeWidth={1.8} />
                    </PartToggle>
                    <MuteToggle
                      part={part}
                      muted={!trackOf(staves, id).play}
                      onMuted={(muted) => onStaves(withMute(staves, id, muted))}
                    />
                  </div>
                )
              })}
            </Channel>
          ))}
        </Group>
      </PanelSection>
      <PanelSection title={t('audio.sound')}>
        <Group surface="panel">
          <Row
            as="static"
            title={t('audio.room')}
            control={
              <Picker
                look="quiet"
                align="end"
                label={t('audio.room')}
                value={sound.room}
                options={ROOMS.map((each) => ({ value: each, label: t(`audio.rooms.${each}`) }))}
                onChange={(chosen) => setSound(settings, { room: chosen })}
              />
            }
          />
          <Row
            as="static"
            title={t('audio.concertPitch')}
            control={
              <Stepper
                label={t('audio.concertPitch')}
                value={sound.tuning}
                min={TUNING.min}
                max={TUNING.max}
                format={(hz) => t('audio.pitchA', { hz })}
                onChange={(hz) => setSound(settings, { tuning: hz })}
                decrease={t('audio.lower')}
                increase={t('audio.higher')}
              />
            }
          />
        </Group>
      </PanelSection>
      {recordings ? (
        <PanelSection title={t('audio.recordings.title')}>{recordings}</PanelSection>
      ) : null}
      {live && (
        <PanelSection title={t('audio.live.title')} info={t('audio.live.info')}>
          <div className="flex gap-2">
            <Button
              variant="quiet"
              className="flex-1"
              aria-pressed={live.recording}
              onClick={live.recording ? live.stop : live.record}
            >
              {t(live.recording ? 'audio.live.stop' : 'audio.live.record')}
            </Button>
            {live.kept ? (
              <Button variant="quiet" className="flex-1" onClick={live.clear}>
                {t('audio.live.clear')}
              </Button>
            ) : null}
          </div>
          {live.kept || live.graph ? (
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
          ) : null}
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
        </PanelSection>
      )}
    </div>
  )
}

function PanelSection({
  title,
  info,
  children,
}: {
  title: string
  info?: string
  children: ReactNode
}) {
  return (
    <Group surface="bare" title={title} info={info}>
      {children}
    </Group>
  )
}

function Channel({
  track,
  soloed,
  muted,
  onSolo,
  onMuted,
  level,
  onLevel,
  children,
}: {
  track: ScoreTrack
  soloed: boolean
  muted: boolean
  onSolo: () => void
  onMuted: (muted: boolean) => void
  level: number
  onLevel: (percent: number) => void
  children: ReactNode
}) {
  const { t } = useTranslation('player')
  const [open, setOpen] = useState(false)
  const more = useId()
  const staff = isStaffId(track.id) ? track.id : null
  return (
    <div role="group" aria-label={track.label} className="px-3 py-1">
      <div className="flex min-h-11 items-center gap-1">
        <span className="line-clamp-2 min-w-0 flex-1 leading-snug text-pretty">{track.label}</span>
        <PartToggle label={t('audio.solo', { part: track.label })} on={soloed} onPress={onSolo}>
          <SoloIcon aria-hidden className="size-5" strokeWidth={1.8} />
        </PartToggle>
        <MuteToggle part={track.label} muted={muted} onMuted={onMuted} />
        {staff ? (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={more}
            aria-label={t('audio.more', { part: track.label })}
            title={t('audio.more', { part: track.label })}
            onClick={() => setOpen(!open)}
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-control text-muted-foreground hover:bg-muted"
          >
            <ChevronDown aria-hidden className={cn('size-5', open && 'rotate-180')} />
          </button>
        ) : null}
      </div>
      <MixerSlider
        kind="volume"
        look="row"
        label={t('audio.level', { part: track.label })}
        setting={track.id === 'recording' ? 'sound.recording' : 'sound.staves'}
        value={level}
        onChange={onLevel}
      />
      {staff && open ? (
        <div id={more} className="pb-1">
          <div className="flex items-center gap-1">
            <div className="min-w-0 flex-1">
              <StaffPan staff={staff} part={track.label} />
            </div>
            <PartTest id={staff} part={track.label} />
          </div>
          {children}
        </div>
      ) : null}
    </div>
  )
}

function StaffPan({ staff, part }: { staff: StaffId; part: string }) {
  const { t } = useTranslation('player')
  const settings = useSettingsStoreApi()
  const pan = useSettings((state) => selectSound(state).pans[staff] ?? 0)
  return (
    <MixerSlider
      kind="pan"
      look="row"
      label={t('audio.pan', { part })}
      setting="sound.pans"
      value={pan}
      onChange={(next) => setStaffPan(settings, staff, next)}
    />
  )
}
