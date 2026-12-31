import { Button, Choice, PlayButton, ScreenHeader, StatusMessage, Toolbar } from '@piano/ui'
import { RunSummary, usePlayKey, VERDICT_INK, VERDICT_SHAPE } from '@piano/ui/music'
import { Link, useParams, useSearch } from '@tanstack/react-router'
import { ChevronsRight } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { selectVoicing, useVoicings, type SavedVoicing } from '@/entities/voicing-library'
import { shapeMarks, useVoicingWords } from '@/features/manage-voicings'
import { Piano } from '@/features/playback'
import { cn, useNoteSpelling } from '@piano/ui/lib'
import { useSetSearch } from '@/shared/lib'
import {
  DRILL_WAYS,
  keysAround,
  printedNote,
  shapeNotes,
  shapeRoot,
  type DrillWay,
} from '@piano/music'
import { chordSounds } from '@/shared/lib/schedule'
import { usePlayback } from '@/shared/lib/services'
import { useVoicingDrill, type KeyState } from '../model/use-voicing-drill'
import type { VoicingView } from '../model/voicing-view'

const DRILL_KEYS = keysAround(60, [12, 12], [24, 24])

const TRIED = { done: 'right', missed: 'wrong' } as const

const SEGMENT: Readonly<Record<KeyState, string>> = {
  done: 'border-success text-foreground',
  missed: 'border-destructive text-foreground',
  now: 'border-primary font-semibold text-foreground',
  todo: 'border-border text-muted-foreground',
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
      <StatusMessage
        look="screen"
        kind="missing"
        action={
          <Button tone="outline" size="large" render={<Link to="/practice/chords/voicings" />}>
            {t('notFound.toVoicings')}
          </Button>
        }
      />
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
  const { t } = useTranslation(['practice', 'music', 'common'])
  const setView = useSetSearch<VoicingView>()
  const words = useVoicingWords()
  const spell = useNoteSpelling()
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
      : spell(
          shapeNotes({ keys: [...shape.keys, wrong], root: shape.root }).find(
            (each) => each.key === wrong,
          )?.note ?? shapeRoot(shape),
        )
  const order = (
    <>
      <ol
        aria-label={t('voicings.drill.keys')}
        className="grid grid-cols-12 gap-1 large-text:grid-cols-6"
      >
        {drill.shapes.map((each, index) => {
          const state = drill.states[index] ?? 'todo'
          const verdict = state === 'done' || state === 'missed' ? TRIED[state] : null
          return (
            <li
              key={index}
              aria-current={state === 'now' ? 'step' : undefined}
              className={cn(
                'flex flex-col border-b-4 pb-1 text-center text-sm whitespace-nowrap',
                SEGMENT[state],
              )}
            >
              {printedNote(shapeRoot(each))}
              <span
                aria-hidden
                className="h-4 leading-4 font-semibold"
                style={verdict ? { color: VERDICT_INK[verdict] } : undefined}
              >
                {verdict ? VERDICT_SHAPE[verdict] : null}
              </span>
              {verdict ? (
                <span className="sr-only">
                  {t(
                    verdict === 'right' ? 'voicings.drill.firstTry' : 'voicings.drill.notFirstTry',
                  )}
                </span>
              ) : null}
            </li>
          )
        })}
      </ol>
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
    </>
  )
  if (drill.done)
    return (
      <div className="flex min-h-screen-free flex-col">
        <ScreenHeader title={voicing.name} back />
        <RunSummary
          title={t('voicings.drill.done')}
          tag="h2"
          accuracy={Math.round((100 * drill.firstTry) / drill.shapes.length)}
          figures={[
            {
              figure: t('voicings.drill.tried', { count: drill.firstTry }),
              label: t('voicings.drill.firstTry'),
            },
            { figure: clock(drill.seconds), label: t('voicings.drill.time') },
          ]}
          actions={
            <>
              <PlayButton size="large" playing={false} onPlay={onAgain}>
                {t('music:run.retry')}
              </PlayButton>
              <Button tone="outline" size="large" render={<Link to="/practice/chords/voicings" />}>
                {t('common:done')}
              </Button>
            </>
          }
        >
          {order}
        </RunSummary>
      </div>
    )
  return (
    <div className="flex min-h-screen-free flex-col">
      <ScreenHeader title={voicing.name} back />
      <Piano
        place="page"
        className="mt-2"
        range={DRILL_KEYS}
        keys={keys}
        marks={shape ? shapeMarks(shape) : new Map()}
        wrong={wrong === null ? undefined : new Set([wrong])}
        onKeyPress={drill.play}
      />
      <div className="mx-auto flex w-full flex-1 flex-col gap-4 pt-4 pb-8 lg:max-w-220">
        <div aria-live="polite" className="flex flex-col gap-1">
          <h2 className="text-5xl font-semibold tracking-title">
            {shape ? words.chord(shape) : null}
          </h2>
          <p className="text-sm leading-tight text-muted-foreground">
            {t('voicings.drill.keyOf', { name: voicing.name, at: drill.at + 1 })}
          </p>
        </div>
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
        {order}
      </div>
      <Toolbar at="page" label={voicing.name}>
        <Button icon={ChevronsRight} onClick={drill.skip} label={t('voicings.drill.skip')}>
          {t('voicings.drill.skipShort')}
        </Button>
        <PlayButton label={t('music:play')} playing={playback.playing === 'shape'} onPlay={play} />
      </Toolbar>
    </div>
  )
}
