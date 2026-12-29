import { MicOff } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { selectTuner, useSettings } from '@/entities/settings'
import {
  openBrowserMicrophone,
  type MicrophoneProblem,
  type OpenMicrophone,
} from '@/shared/api/audio'
import { cn, formatDecimal, useLocale, useNoteSpelling } from '@piano/ui/lib'
import { centsOff, detectPitch, nearestNote, pitchClass, plainSpelling } from '@piano/music'
import { StatusMessage } from '@piano/ui'

const EVERY_MS = 100
const IN_TUNE = 5

type Heard =
  | { readonly kind: 'listening' }
  | { readonly kind: 'refused'; readonly problem: MicrophoneProblem }
  | {
      readonly kind: 'pitch'
      readonly frequency: number
      readonly key: number
      readonly cents: number
    }

const TICKS = Array.from({ length: 21 }, (_, place) => {
  const cents = -50 + place * 5
  const angle = (cents / 50) * 60 * (Math.PI / 180)
  const from = cents % 25 === 0 ? 110 : 120
  const at = (radius: number) =>
    `${(160 + Math.sin(angle) * radius).toFixed(1)} ${(170 - Math.cos(angle) * radius).toFixed(1)}`
  return `M${at(from)}L${at(134)}`
})

export function TunerReadout({
  microphone = openBrowserMicrophone,
}: {
  microphone?: OpenMicrophone
}) {
  const { t } = useTranslation('player')
  const locale = useLocale()
  const spell = useNoteSpelling()
  const { a4 } = useSettings(selectTuner)
  const [heard, setHeard] = useState<Heard>({ kind: 'listening' })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let closed = false
    let release = () => {}
    let timer: ReturnType<typeof setInterval> | undefined
    void microphone().then((opened) => {
      if (!opened.ok) {
        if (!closed) setHeard({ kind: 'refused', problem: opened.problem })
        return
      }
      const mic = opened.microphone
      if (closed) return mic.close()
      release = () => mic.close()
      const buffer = new Float32Array(4096)
      timer = setInterval(() => {
        mic.read(buffer)
        const frequency = detectPitch(buffer, mic.sampleRate)
        if (frequency === null) return
        const key = nearestNote(frequency, a4)
        setHeard({ kind: 'pitch', frequency, key, cents: centsOff(frequency, key, a4) })
      }, EVERY_MS)
    })
    return () => {
      closed = true
      clearInterval(timer)
      release()
      setHeard({ kind: 'listening' })
    }
  }, [microphone, a4, attempt])
  const pitch = heard.kind === 'pitch' ? heard : null
  const cents = pitch ? Math.max(-50, Math.min(50, pitch.cents)) : 0
  const off = pitch ? Math.round(pitch.cents) : 0
  const tuned = pitch !== null && Math.abs(pitch.cents) <= IN_TUNE
  const name = pitch ? spell(plainSpelling(pitchClass(pitch.key), true)) : '–'
  const octave = pitch ? Math.floor(pitch.key / 12) - 1 : 4
  const refused = heard.kind === 'refused' ? heard.problem : null
  return (
    <div className="grid w-full">
      <div
        className={cn(
          'flex w-full flex-col items-center gap-3 landscape-phone:grid landscape-phone:grid-cols-[1fr_minmax(0,21.25rem)] landscape-phone:gap-x-8 landscape-phone:gap-y-1 short-window:grid short-window:grid-cols-[1fr_minmax(0,21.25rem)] short-window:gap-y-1',
          'col-start-1 row-start-1',
          refused && 'invisible',
        )}
      >
        <div className="flex flex-col items-center gap-1">
          <output
            aria-live="polite"
            aria-label={t('tuner.note')}
            className={cn(
              'font-semibold',
              pitch === null && 'text-border',
              'text-[6rem]/none lg:text-[10.5rem]/none short-window:text-[6rem]/none',
            )}
          >
            {name}
            <sub
              className={cn(
                'static align-sub text-[0.333em] leading-none font-semibold',
                !pitch && 'invisible inline-block w-0',
              )}
            >
              {octave}
            </sub>
          </output>
          <p
            className={cn(
              'text-lg/natural font-semibold',
              pitch === null ? 'text-muted-foreground' : tuned ? 'text-success' : 'text-warning',
            )}
          >
            {pitch === null
              ? t('tuner.waiting')
              : tuned
                ? t('tuner.inTune')
                : off < 0
                  ? t('tuner.flat', { count: -off })
                  : t('tuner.sharp', { count: off })}
          </p>
          <p
            className={cn(
              'text-sm/[normal] text-muted-foreground tabular-nums',
              !pitch && 'invisible',
            )}
          >
            {t('tuner.hz', { hz: formatDecimal(locale, pitch ? pitch.frequency : a4) })}
          </p>
        </div>
        <svg
          role="meter"
          aria-label={t('tuner.cents')}
          aria-valuemin={-50}
          aria-valuemax={50}
          aria-valuenow={Math.round(cents)}
          viewBox="0 0 320 188"
          className="block w-full max-w-85 lg:max-w-[clamp(21.25rem,136dvh-40rem,45rem)]"
        >
          <path
            d="M43.9 104A134 134 0 0 1 276.1 104"
            fill="none"
            className="stroke-muted"
            strokeWidth={22}
          />
          <path
            d="M149.5 36.4A134 134 0 0 1 170.5 36.4"
            fill="none"
            className="stroke-tint-green-solid"
            strokeWidth={22}
          />
          {TICKS.map((tick) => (
            <path key={tick} d={tick} className="stroke-muted-foreground" strokeWidth={1.6} />
          ))}
          <g
            className="transition-transform duration-quick"
            style={{ transform: `rotate(${(cents / 50) * 60}deg)`, transformOrigin: '160px 170px' }}
          >
            <path
              d="M160 170L160 44"
              strokeWidth={4}
              strokeLinecap="round"
              className={
                pitch === null ? 'stroke-border' : tuned ? 'stroke-success' : 'stroke-warning'
              }
            />
          </g>
          <circle cx={160} cy={170} r={8} className="fill-foreground" />
          <text x={46} y={178} fontSize={12} textAnchor="middle" className="fill-muted-foreground">
            −50
          </text>
          <text x={274} y={178} fontSize={12} textAnchor="middle" className="fill-muted-foreground">
            +50
          </text>
        </svg>
        <p
          className={cn(
            'text-sm/[normal] text-muted-foreground landscape-phone:col-start-2 landscape-phone:text-center short-window:col-start-2 short-window:text-center',
            pitch && 'invisible',
          )}
        >
          {t('tuner.listening')}
        </p>
      </div>
      {refused ? (
        <div role="alert" className="col-start-1 row-start-1 self-center">
          <StatusMessage
            kind="failed"
            icon={MicOff}
            title={t('tuner.noMicrophone')}
            description={t(`tuner.${refused}`)}
            onRetry={() => setAttempt((count) => count + 1)}
          />
        </div>
      ) : null}
    </div>
  )
}
