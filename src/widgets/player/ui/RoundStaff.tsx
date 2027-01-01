import { ScoreView } from '@piano/ui/music'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { StaffQuestion } from './staff-question'
import { C_MAJOR, placeChord, TICKS_PER_BEAT, writtenName } from '@piano/music'
import {
  notate,
  singleStaff,
  systemLead,
  type StaffId,
  type TimedMusic,
} from '@piano/music/notation'
import { chordBars, noteLine } from '@/shared/lib/schedule'
import { cn, LANDSCAPE_PHONE, LAPTOP, SHORT_WINDOW, useMediaQuery } from '@piano/ui/lib'

const WHOLE_BAR = 4 * TICKS_PER_BEAT
const LAPTOP_SCALE = 1.5
const GRAND_SCALE = 0.8
const LAPTOP_GRAND_SCALE = 0.9
const LOW_GRAND_SCALE = 0.6
const NOTE_BAR = 51
const GRAND_NOTE_BAR = 86

function staffOf(question: StaffQuestion): { clef: StaffId | undefined; music: TimedMusic } {
  switch (question.mode) {
    case 'name-cadence':
    case 'cadence-card':
      return {
        clef: undefined,
        music: {
          key: question.key,
          meter: '4/4',
          bars: question.voicing.chords.map((_, i) => ({ startTick: i * WHOLE_BAR, beats: 4 })),
          chords: [],
          notes: question.voicing.chords.flatMap((chord, i) =>
            chord.keys.map((key, voice) => ({
              midi: key.midi,
              spelled: key.note,
              hand: voice === 0 ? ('lh' as const) : ('rh' as const),
              startTick: i * WHOLE_BAR,
              durationTicks: WHOLE_BAR,
            })),
          ),
        },
      }
    case 'read-note': {
      const written = `${writtenName(question.key, question.spelled)}/1`
      const hand = question.clef === 'treble' ? 'rh' : 'lh'
      return {
        clef: question.clef,
        music: noteLine(written, { hand, meter: '4/4', key: C_MAJOR }),
      }
    }
    case 'key-signature':
      return {
        clef: 'treble',
        music: {
          key: question.key,
          meter: '4/4',
          bars: [{ startTick: 0, beats: 4 }],
          notes: [],
          rests: [
            { hand: 'rh', startTick: 0, durationTicks: WHOLE_BAR, marks: { hidden: ['rest'] } },
          ],
          chords: [],
        },
      }
    case 'name-chord':
    case 'chord-card': {
      const { rh } = placeChord(question.tones, {
        inversion: question.inversion ?? 0,
        bothHands: false,
      })
      return { clef: singleStaff(0), music: chordBars([{ placed: { lh: [], rh } }]) }
    }
    case 'name-interval':
    case 'interval-card':
      return {
        clef: 'treble',
        music: {
          key: C_MAJOR,
          meter: '4/4',
          bars: [{ startTick: 0, beats: 4 }],
          notes: [
            {
              midi: question.low,
              spelled: question.lowNote,
              hand: 'rh',
              startTick: 0,
              durationTicks: WHOLE_BAR,
            },
            {
              midi: question.high,
              spelled: question.highNote,
              hand: 'rh',
              startTick: 0,
              durationTicks: WHOLE_BAR,
            },
          ],
          chords: [],
        },
      }
  }
}

const unpainted = ({ role: _, ...note }: TimedMusic['notes'][number]) => note

export function RoundStaff({
  question,
  told,
  hidden = false,
  onTap,
}: {
  question: StaffQuestion
  told: boolean
  hidden?: boolean
  onTap?: (() => void) | undefined
}) {
  const { t } = useTranslation('music')
  const laptop = useMediaQuery(LAPTOP)
  const short = useMediaQuery(SHORT_WINDOW)
  const sideways = useMediaQuery(LANDSCAPE_PHONE)
  const { clef, score } = useMemo(() => {
    const { clef, music } = staffOf(question)
    const notes = told ? music.notes : music.notes.map(unpainted)
    return { clef, score: notate({ ...music, notes, timeHidden: true }) }
  }, [question, told])
  const large = laptop && !short
  const grandScale =
    sideways || (laptop && short) ? LOW_GRAND_SCALE : laptop ? LAPTOP_GRAND_SCALE : GRAND_SCALE
  const scale = clef ? (large ? LAPTOP_SCALE : 1) : grandScale
  const natural = systemLead(score) + score.measures.length * (clef ? NOTE_BAR : GRAND_NOTE_BAR)
  return (
    <figure
      aria-label={hidden ? undefined : t('sheet.label')}
      className="relative card self-stretch px-4 py-2 sm:self-center landscape-phone:py-1 short-window:py-1"
    >
      <div aria-hidden={hidden} className={cn('flex justify-center', hidden && 'invisible')}>
        <ScoreView score={score} staff={clef} scale={scale} waitingWidth={natural * scale} />
      </div>
      {hidden ? (
        <span
          aria-hidden
          className="absolute inset-0 grid place-items-center rounded-card bg-muted font-score text-4xl font-semibold text-muted-foreground"
        >
          ?
        </span>
      ) : null}
      {onTap ? (
        <button
          type="button"
          aria-hidden
          tabIndex={-1}
          className="absolute inset-0 cursor-pointer rounded-card"
          onClick={({ detail }) => {
            if (detail < 2) onTap()
          }}
        />
      ) : null}
    </figure>
  )
}
