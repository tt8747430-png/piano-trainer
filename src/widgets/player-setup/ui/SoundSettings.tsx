import { Volume2, VolumeX } from 'lucide-react'
import { useEffect, useEffectEvent, useId, useState, type ReactNode } from 'react'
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
import {
  Chevron,
  Field,
  Group,
  Picker,
  useCompactRows,
  Row,
  Choice,
  Slider,
  Stepper,
  Button,
  SoloIcon,
} from '@piano/ui'
import { cn, formatPercent, useLocale } from '@piano/ui/lib'
import { KeyboardCards } from './KeyboardCards'
import { LiveTempoGraph } from './LiveTempoGraph'
import { isStaffId, type StaffId } from '@piano/music/notation'
import { TapButton } from './TapButton'
import { PartTest } from './PartTest'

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
  return (
    <Button
      tone="ghost"
      icon={muted ? VolumeX : Volume2}
      label={t(muted ? 'audio.unmute' : 'audio.mute', { part })}
      pressed={muted}
      onClick={() => onMuted(!muted)}
    />
  )
}

const SENSITIVITY_MAX = 100
const SENSITIVITY_STEP = 10
const VOLUME_STEP = 5
const PAN = { min: -100, max: 100, step: 10 }

export function SoundSettings({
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
  const finishRecording = useEffectEvent(() => {
    if (live?.recording) live.stop()
  })
  useEffect(() => () => finishRecording(), [])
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
    <>
      <PanelSection title={t('audio.keyboard')}>
        <KeyboardCards />
      </PanelSection>
      <PanelSection title={t('audio.volume')}>
        <Group>
          <Field label={t('audio.master')}>
            <Volume
              label={t('audio.master')}
              setting="sound.master"
              value={sound.master}
              onChange={(percent) => setSound(settings, { master: percent })}
            />
          </Field>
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
                    <Button
                      tone="ghost"
                      icon={SoloIcon}
                      label={t('audio.solo', { part })}
                      pressed={soloed(id)}
                      onClick={() => solo(id)}
                    />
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
        <Group>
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
              tone="quiet"
              className="flex-1"
              pressed={live.recording}
              onClick={live.recording ? live.stop : live.record}
            >
              {t(live.recording ? 'audio.live.stop' : 'audio.live.record')}
            </Button>
            {live.kept ? (
              <Button tone="quiet" className="flex-1" onClick={live.clear}>
                {t('audio.live.clear')}
              </Button>
            ) : null}
          </div>
          {live.recording ? (
            <TapButton onTap={live.tap} className="h-28 w-full">
              <span className="flex flex-col items-center gap-1">
                <span className="text-lg">{t('audio.live.tap')}</span>
                <span className="text-sm font-normal text-balance whitespace-normal text-muted-foreground">
                  {t(live.options.countIn ? 'audio.live.tappingCount' : 'audio.live.tapping')}
                </span>
              </span>
            </TapButton>
          ) : null}
          {live.kept ? (
            <Group>
              <Row
                as="switch"
                title={t('audio.live.play')}
                checked={live.on}
                onCheckedChange={live.switchOn}
              />
              {live.graph && <LiveTempoGraph graph={live.graph} />}
            </Group>
          ) : null}
          <Group>
            <Row
              as="switch"
              title={t('audio.live.countIn')}
              checked={live.options.countIn}
              onCheckedChange={(countIn) => live.setOptions({ ...live.options, countIn })}
            />
            <Choice
              field
              label={t('audio.live.points')}
              value={live.options.points}
              options={TAP_POINTS.map((each) => ({
                value: each,
                label: t(`audio.live.pointsOf.${each}`),
              }))}
              onChange={(points) => live.setOptions({ ...live.options, points })}
            />
            <Row
              as="switch"
              title={t('audio.live.multiples')}
              checked={live.options.multiples}
              onCheckedChange={(multiples) => live.setOptions({ ...live.options, multiples })}
            />
            <Field label={t('audio.live.sensitivity')}>
              <Slider
                layout="beside"
                label={t('audio.live.sensitivity')}
                start={t('audio.live.smooth')}
                end={t('audio.live.follow')}
                max={SENSITIVITY_MAX}
                step={SENSITIVITY_STEP}
                value={live.options.sensitivity}
                onChange={(sensitivity) => live.setOptions({ ...live.options, sensitivity })}
              />
            </Field>
          </Group>
        </PanelSection>
      )}
    </>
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
  const compact = useCompactRows()
  const staff = isStaffId(track.id) ? track.id : null
  return (
    <div role="group" aria-label={track.label} className="px-(--line-inset) py-1">
      <div className="flex min-h-11 items-center gap-1">
        <span
          className={cn(
            'line-clamp-3 min-w-0 flex-1 leading-tight text-pretty',
            compact && 'text-sm',
          )}
        >
          {track.label}
        </span>
        <Button
          tone="ghost"
          icon={SoloIcon}
          label={t('audio.solo', { part: track.label })}
          pressed={soloed}
          onClick={onSolo}
        />
        <MuteToggle part={track.label} muted={muted} onMuted={onMuted} />
        {staff ? (
          <Button
            tone="ghost"
            icon={<Chevron opens="down" />}
            label={t('audio.more', { part: track.label })}
            aria-expanded={open}
            aria-controls={more}
            onClick={() => setOpen(!open)}
          />
        ) : null}
      </div>
      <Volume
        label={t('audio.level', { part: track.label })}
        setting={track.id === 'recording' ? 'sound.recording' : 'sound.staves'}
        value={level}
        onChange={onLevel}
      />
      {staff && open ? (
        <div id={more} className="pb-1">
          <div className="flex items-center gap-1">
            <div className="min-w-0 flex-1">
              <StaffPan staff={staff} />
            </div>
            <PartTest id={staff} part={track.label} />
          </div>
          {children}
        </div>
      ) : null}
    </div>
  )
}

function Volume(props: {
  label: string
  setting: string
  value: number
  onChange: (percent: number) => void
}) {
  const locale = useLocale()
  return (
    <Slider
      layout="beside"
      labelHidden
      step={VOLUME_STEP}
      said={(percent) => formatPercent(locale, percent)}
      {...props}
    />
  )
}

function StaffPan({ staff }: { staff: StaffId }) {
  const { t } = useTranslation('common')
  const settings = useSettingsStoreApi()
  const pan = useSettings((state) => selectSound(state).pans[staff] ?? 0)
  return (
    <Slider
      {...PAN}
      layout="beside"
      label={t('pan.label')}
      said={(amount) =>
        amount === 0
          ? t('pan.centre')
          : t(amount < 0 ? 'pan.left' : 'pan.right', { amount: Math.abs(amount) })
      }
      setting="sound.pans"
      value={pan}
      onChange={(next) => setStaffPan(settings, staff, next)}
    />
  )
}
