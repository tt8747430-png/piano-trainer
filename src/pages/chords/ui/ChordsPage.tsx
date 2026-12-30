import { CHORD_RANGES, LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { Link, useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { selectChords, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { selectVoicings, useVoicings } from '@/entities/voicing-library'
import { PianoButton } from '@/features/playback'
import { setChords } from '@/features/preferences'
import { useSetSearch } from '@/shared/lib'
import {
  ActionMenu,
  Button,
  Group,
  type MenuAction,
  PlayButton,
  Row,
  ScreenHeader,
  Toolbar,
  sayUndo,
} from '@piano/ui'
import { RANGE_WHITES, framedChord } from '../model/chord-range'
import {
  type ChordStep,
  type ChordView,
  MOST_CHORDS,
  addedChord,
  changedChord,
  changedView,
  chordKeys,
  chordSteps,
  chordViews,
  choseChord,
  removedChord,
  takesTwoHands,
  viewChord,
} from '../model/chord-view'
import { LearningStepHeader } from '@/widgets/document'
import { optionPicture } from '@piano/ui/music'
import { ChevronDown } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useProgressStoreApi } from '@/entities/progress'
import { recordKeyPractised } from '@/features/progress'
import { useVoicingName } from '@/shared/i18n'
import { HANDS, VOICINGS, printedSymbol, voicingBar, writtenSymbol } from '@piano/music'
import { chordSounds } from '@/shared/lib/schedule'
import { usePlay } from '@/shared/lib/services'
import { ChordName } from './ChordName'
import { ChordPractice } from './ChordPractice'
import { ChordReach } from './ChordReach'
import { ChordStaff } from './ChordStaff'
import { ChordStage } from './ChordStage'
import { NextChordSheet } from './NextChordSheet'
import { staffKey } from '../model/next-chords'
import { useChordPlayback } from '../model/use-chord-playback'

export function ChordsPage() {
  const { t } = useTranslation(['practice', 'player', 'music', 'common'])
  const chord = useSearch({ from: '/shell/practice/chords' })
  const onChange = useSetSearch<ChordView>()
  const { labels, range, rangeFrom } = useSettings(selectChords)
  const framed = framedChord(chord, range, rangeFrom)
  const settings = useSettingsStoreApi()
  const saved = useVoicings(selectVoicings)
  const laptop = useMediaQuery(LAPTOP)
  const voicingName = useVoicingName()
  const play = usePlay()
  const { chord: built, placed, fingers } = useMemo(() => viewChord(chord), [chord])
  const symbol = writtenSymbol(built)
  const chosenAt = chord.at ?? 0
  const sheet = useMemo(
    () =>
      chordViews(chord).map((view, i) => {
        if (i === chosenAt) return { placed, fingers, symbol }
        const each = viewChord(view)
        return { placed: each.placed, fingers: each.fingers, symbol: writtenSymbol(each.chord) }
      }),
    [chord, chosenAt, placed, fingers, symbol],
  )
  const staffChords = useMemo(
    () =>
      chordViews(chord).flatMap((view) => {
        const { root, quality } = viewChord(view).chord
        return quality ? [{ root, quality }] : []
      }),
    [chord],
  )
  const [next, setNext] = useState<{ readonly editing: number | null } | null>(null)
  const sounded = (view: ChordView) => {
    play(chordSounds(chordKeys(view), { arpeggio: false }))
    practised(view)
  }
  const nextPicked = (step: ChordStep) => {
    const view =
      next?.editing == null ? addedChord(chord, step) : changedChord(chord, next.editing, step)
    onChange(view)
    sounded(view)
  }
  const removed = () => {
    if (next?.editing == null) return
    const before = chord
    const gone = sheet[next.editing]?.symbol ?? ''
    setNext(null)
    onChange(removedChord(chord, next.editing))
    sayUndo(t('practice:chords.next.removed', { chord: printedSymbol(gone) }), () =>
      onChange(before),
    )
  }
  const pick = (i: number) => {
    const view = i === chosenAt ? chord : choseChord(chord, i)
    if (i !== chosenAt) onChange(view)
    play(chordSounds(chordKeys(view), { arpeggio: false }))
    practised(view)
  }
  const { quality } = built
  const progress = useProgressStoreApi()
  const practised = (view: ChordView) => {
    if (view.key) recordKeyPractised(progress, view.key, new Date())
  }
  const change = (next: Partial<ChordView>) => {
    const view = changedView(chord, next)
    onChange(view)
    play(chordSounds(chordKeys(view), { arpeggio: false }))
    practised(view)
  }
  const { playAs, setPlayAs, only, setOnly, several, all, playing, sounding, sound } =
    useChordPlayback(chord)
  const handsChoice = chord.voicing === 'close' && !takesTwoHands(built.tones.length)
  const handsShown = handsChoice ? chord.hands : 'both'

  const voicings = VOICINGS.filter((voicing) => !voicingBar(built.tones, voicing)).map(
    (voicing) => ({
      key: voicing,
      label: voicingName(voicing),
      chosen: chord.voicing === voicing,
      onSelect: () => change({ voicing }),
    }),
  )
  const playWays: readonly MenuAction[] = [
    ...(['chord', 'arpeggio'] as const).map((each) => ({
      key: each,
      label: t(`practice:chords.playAs.${each === 'chord' ? 'block' : 'arpeggio'}`),
      chosen: playAs === each,
      onSelect: () => setPlayAs(each),
    })),
    ...(several
      ? [
          {
            key: 'all',
            group: 'order',
            label: t('practice:chords.playAs.inOrder', {
              count: chordSteps(chord).length,
            }),
            chosen: !only,
            onSelect: () => setOnly(false),
          },
          {
            key: 'one',
            group: 'order',
            label: t('practice:chords.playAs.only', { chord: printedSymbol(symbol) }),
            chosen: only,
            onSelect: () => setOnly(true),
          },
        ]
      : []),
  ]
  const handWays = HANDS.map((each) => ({
    key: each,
    label: t(`common:hands.${each}`),
    chosen: handsShown === each,
    onSelect: () => change({ hands: each }),
  }))
  const playLabel = t(
    `practice:chords.playAs.${all ? 'playAll' : playAs === 'chord' ? 'playChord' : 'arpeggiate'}`,
  )
  const tools = (
    <div
      role="group"
      aria-label={t('practice:transport')}
      className="flex flex-wrap items-center gap-2"
    >
      <ActionMenu
        label={t('practice:chords.voicing.label')}
        button={
          <Button tone="outline">
            <span className="text-muted-foreground max-xl:sr-only">
              {t('practice:chords.voicing.label')}
            </span>
            {voicingName(chord.voicing)}
            <ChevronDown aria-hidden />
          </Button>
        }
        actions={voicings}
      />
      {handsChoice ? (
        <ActionMenu
          label={t('practice:hands')}
          button={
            <Button tone="outline">
              {t(`common:hands.${handsShown}`)}
              <ChevronDown aria-hidden />
            </Button>
          }
          actions={handWays}
        />
      ) : null}
      <PlayButton
        playing={playing}
        onPlay={sound}
        menu={{ label: t('practice:chords.playAs.label'), actions: playWays }}
      >
        {playLabel}
      </PlayButton>
    </div>
  )

  return (
    <div className="flex flex-col gap-4">
      <ScreenHeader
        title={t('pages.chords')}
        back
        tools={
          <PianoButton
            labels={{ value: labels, onChange: (next) => setChords(settings, { labels: next }) }}
            range={{
              value: range,
              options: CHORD_RANGES.map((each) => ({
                value: each,
                label: t(`player:pianoSheet.ranges.${each}`),
              })),
              low: framed.low,
              high: framed.high,
              onChange: (next) =>
                setChords(
                  settings,
                  next === 'chord' ? { range: next, rangeFrom: null } : { range: next },
                ),
              move: {
                whites: RANGE_WHITES[range === 'chord' ? 'two' : range],
                onMove: (from) =>
                  setChords(settings, {
                    range: range === 'chord' ? 'two' : range,
                    rangeFrom: from,
                  }),
              },
            }}
          />
        }
      />
      {chord.step ? <LearningStepHeader step={chord.step} /> : null}
      <div className="flex flex-col gap-4 lg:gap-6">
        <ChordStage chord={chord} />
        <div className="flex flex-col gap-4 md:mx-auto md:w-full md:max-w-[55rem] lg:gap-6">
          <h2 className="sr-only">{printedSymbol(symbol)}</h2>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <ChordName chord={chord} tones={built.tones} quality={quality} onChange={change} />
            {laptop ? tools : null}
          </div>
          <section className="staff-card">
            <ChordStaff
              chords={sheet}
              at={sounding ?? chosenAt}
              onPick={pick}
              onName={(i) => setNext({ editing: i })}
              onAdd={
                chordSteps(chord).length < MOST_CHORDS
                  ? () => setNext({ editing: null })
                  : undefined
              }
            />
            <ChordReach placed={placed} />
          </section>
          {quality ? (
            <ChordPractice
              chord={{ root: built.root, quality }}
              inversion={built.tones.length <= 4 ? chord.inversion : 0}
              chords={staffChords}
              staffKey={staffKey(chord)}
            />
          ) : null}
        </div>
        <NextChordSheet
          open={next !== null}
          onOpenChange={(open) => setNext(open ? (next ?? { editing: null }) : null)}
          view={chord}
          editing={next?.editing ?? null}
          onPick={nextPicked}
          onRemove={removed}
        />
        {laptop ? null : (
          <Toolbar at="page" label={t('practice:transport')}>
            <ActionMenu
              label={t('practice:chords.voicing.label')}
              button={
                <Button
                  label={t('practice:chords.voicing.labelled', {
                    voicing: voicingName(chord.voicing),
                  })}
                  icon={optionPicture({ voicing: placed })}
                >
                  {t('practice:chords.voicing.label')}
                </Button>
              }
              actions={voicings}
            />
            <PlayButton
              label={playLabel}
              playing={playing}
              onPlay={sound}
              menu={{ label: t('practice:chords.playAs.label'), actions: playWays }}
            />
            <ActionMenu
              label={t('practice:hands')}
              button={
                <Button
                  label={t('practice:handsAre', { hands: t(`common:hands.${handsShown}`) })}
                  icon={optionPicture(handsShown)}
                  reason={handsChoice ? undefined : t('practice:chords.bothHands')}
                >
                  {t('practice:hands')}
                </Button>
              }
              align="end"
              actions={handWays}
            />
          </Toolbar>
        )}
      </div>
      <div className="md:mx-auto md:w-full md:max-w-[55rem]">
        <Group>
          <Row
            as="link"
            title={t('voicings.open')}
            value={String(saved.length)}
            render={<Link to="/practice/chords/voicings" />}
          />
        </Group>
      </div>
    </div>
  )
}
