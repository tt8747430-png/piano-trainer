import { Link, useParams, useSearch } from '@tanstack/react-router'
import { ChevronsRight } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { selectVoicing, useVoicings, type SavedVoicing } from '@/entities/voicing-library'
import { shapeMarks, useVoicingWords } from '@/features/manage-voicings'
import { ScreenKeyboard } from '@/features/playback'
import { cn } from '@piano/ui/lib'
import { useSetSearch } from '@/shared/lib'
import {
  DRILL_WAYS,
  keysAround,
  printedNote,
  shapeNotes,
  shapeRoot,
  type DrillWay,
} from '@/shared/lib/music'
import { chordSounds } from '@/shared/lib/schedule'
import { usePlayback } from '@/shared/lib/services'
import { FloatingPiece, NotFound, usePlayKey } from '@/shared/ui'
import { Choice } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { ToolPage } from '@/widgets/tool-page'
import { useVoicingDrill, type KeyState } from '../model/use-voicing-drill'
import type { VoicingView } from '../model/voicing-view'

const DRILL_KEYS = keysAround(60, [12, 12], [24, 24])

const TILE: Readonly<Record<KeyState, string>> = {
  done: 'bg-paint-grass font-bold text-foreground',
  missed: 'bg-paint-yellow font-bold text-foreground',
  now: 'bg-foreground font-bold text-background',
  todo: 'font-medium text-muted-foreground ring-1 ring-border ring-inset',
}

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

export function VoicingPage() {
  const { t } = useTranslation('common')
  const { voicingId } = useParams({ from: '/shell/practice/chords/voicings/$voicingId' })
  const { way } = useSearch({ from: '/shell/practice/chords/voicings/$voicingId' })
  const voicing = useVoicings(selectVoicing(voicingId))
  const [round, setRound] = useState(0)
  if (!voicing)
    return (
      <NotFound>
        <Link to="/practice/chords/voicings" className="font-semibold text-link">
          {t('back')}
        </Link>
      </NotFound>
    )
  return (
    <Drill
      key={`${way}-${round}-${voicing.keys.join('-')}-${voicing.root}`}
      voicing={voicing}
      way={way}
      onAgain={() => setRound((now) => now + 1)}
    />
  )
}

function Drill({
  voicing,
  way,
  onAgain,
}: {
  voicing: SavedVoicing
  way: DrillWay
  onAgain: () => void
}) {
  const { t } = useTranslation(['practice', 'music'])
  const setView = useSetSearch<VoicingView>()
  const words = useVoicingWords()
  const drill = useVoicingDrill(voicing, way)
  const playback = usePlayback<'shape'>()
  const shape = drill.shape
  const keys = shape?.keys ?? []
  const play = () => playback.toggle('shape', () => chordSounds(keys, { arpeggio: false }))
  usePlayKey(play, !drill.done)
  const wrong = drill.wrong
  const wrongName =
    wrong === null || !shape
      ? ''
      : printedNote(
          shapeNotes({ keys: [...shape.keys, wrong], root: shape.root }).find(
            (each) => each.key === wrong,
          )?.note ?? shapeRoot(shape),
        )
  return (
    <ToolPage
      title={voicing.name}
      start
      column={880}
      keys={
        <ScreenKeyboard
          place="page"
          className="mt-2"
          least={DRILL_KEYS}
          screen="playing"
          shown={{ keys, marks: shape ? shapeMarks(shape) : new Map() }}
          wrong={wrong === null ? undefined : new Set([wrong])}
          onKeyPress={drill.play}
        />
      }
      play={
        drill.done
          ? undefined
          : { label: t('music:play'), playing: playback.playing === 'shape', onToggle: play }
      }
      bar={
        drill.done ? undefined : (
          <FloatingPiece
            label={t('voicings.drill.skip')}
            caption={t('voicings.drill.skipShort')}
            onClick={drill.skip}
          >
            <ChevronsRight aria-hidden />
          </FloatingPiece>
        )
      }
    >
      <div aria-live="polite" className="flex flex-col gap-1">
        <h2 className="font-display text-[2.75rem] leading-[1.05] font-bold tracking-title">
          {drill.done || !shape ? t('voicings.drill.done') : words.chord(shape)}
        </h2>
        <p className="ms-0.5 text-subhead leading-natural text-muted-foreground">
          {drill.done
            ? t('voicings.drill.doneLine', { count: drill.firstTry, time: clock(drill.seconds) })
            : t('voicings.drill.keyOf', { name: voicing.name, at: drill.at + 1 })}
        </p>
      </div>
      {drill.done ? null : (
        <p
          role="status"
          className={cn(
            'font-semibold',
            wrong === null ? 'text-muted-foreground' : 'text-destructive',
          )}
        >
          {wrong === null
            ? t('voicings.drill.play')
            : t('voicings.drill.wrong', { note: wrongName })}
        </p>
      )}
      <ol aria-label={t('voicings.drill.keys')} className="grid grid-cols-12 gap-1">
        {drill.shapes.map((each, index) => (
          <li
            key={index}
            className={cn(
              'flex h-9 items-center justify-center rounded-[10px] text-footnote whitespace-nowrap',
              TILE[drill.states[index] ?? 'todo'],
            )}
          >
            {printedNote(shapeRoot(each))}
          </li>
        ))}
      </ol>
      {drill.done ? (
        <div className="flex flex-wrap items-center gap-3">
          <Button className="h-12.5 rounded-pill px-5 font-bold" onClick={onAgain}>
            {t('voicings.drill.again')}
          </Button>
          <Link
            to="/practice/chords/voicings"
            className="inline-flex min-h-11 items-center px-2 font-semibold text-link"
          >
            {t('voicings.drill.back')}
          </Link>
        </div>
      ) : null}
      <div className="lg:w-90">
        <Choice<DrillWay>
          label={t('voicings.drill.ways')}
          value={way}
          options={DRILL_WAYS.map((each) => ({
            value: each,
            label: t(`voicings.drill.${each}`),
          }))}
          onChange={(next) => setView({ way: next })}
        />
      </div>
    </ToolPage>
  )
}
