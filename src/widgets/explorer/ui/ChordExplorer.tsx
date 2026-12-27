import { HandsPicture, usePlayKey } from '@piano/ui/music'
import { ChevronDown, Play, Square } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useProgressStoreApi } from '@/entities/progress'
import { recordKeyPractised } from '@/features/progress'
import { chordShown, useShownKeys } from '@/features/playback'
import { useVoicingName } from '@/shared/i18n'
import { LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { printedSymbol, writtenSymbol, VOICINGS, voicingBar, HANDS } from '@piano/music'
import { chordSounds, chordsInTurn, turnStarts } from '@/shared/lib/schedule'
import { usePlay, usePlayback } from '@/shared/lib/services'
import {
  ActionMenu,
  FloatingActions,
  type MenuAction,
  sayUndo,
  FloatingPiece,
  FloatingPieces,
  FloatingPlaySplit,
} from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import {
  addedChord,
  changedChord,
  changedView,
  chordSteps,
  chordViews,
  choseChord,
  MOST_CHORDS,
  removedChord,
  type ChordStep,
  takesTwoHands,
  chordKeys,
  viewChord,
  type ChordView,
} from '../model/chord-view'
import { ChordName } from './ChordName'
import { ChordPractice } from './ChordPractice'
import { ChordReach } from './ChordReach'
import { ChordSheet } from './ChordSheet'
import { ChordStage } from './ChordStage'
import { NextChordSheet } from './NextChordSheet'
import { staffKey } from '../model/next-chords'
import { VoicingPicture } from './VoicingPicture'

export function ChordExplorer({
  chord,
  onChange,
}: {
  chord: ChordView
  onChange: (view: ChordView) => void
}) {
  const { t } = useTranslation(['music', 'practice', 'common'])
  const laptop = useMediaQuery(LAPTOP)
  const voicingName = useVoicingName()
  const play = usePlay()
  const playback = usePlayback<string>()
  const { chord: built, placed, fingers } = useMemo(() => viewChord(chord), [chord])
  const at = Object.values(chord).join(' ')
  const [shown] = useShownKeys(at, chordShown([...placed.lh, ...placed.rh]))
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
  useEffect(() => {
    if (playback.playing !== null && chord.key) recordKeyPractised(progress, chord.key, new Date())
  }, [playback.playing, chord.key, progress])
  const change = (next: Partial<ChordView>) => {
    const view = changedView(chord, next)
    onChange(view)
    play(chordSounds(chordKeys(view), { arpeggio: false }))
    practised(view)
  }
  const [only, setOnly] = useState(false)
  const several = chordSteps(chord).length > 1
  const all = several && !only
  const [turnAt, setSounding] = useState<number | null>(null)
  const sounding = playback.playing === null ? null : turnAt
  const turns = useRef<ReturnType<typeof setTimeout>[]>([])
  const clearTurns = () => {
    turns.current.forEach(clearTimeout)
    turns.current = []
  }
  const stopTurns = () => {
    clearTurns()
    setSounding(null)
  }
  useEffect(() => {
    if (playback.playing === null) clearTurns()
  }, [playback.playing])
  useEffect(() => clearTurns, [])
  const sound = (id: 'chord' | 'arpeggio') => {
    const keys = chordViews(chord).map(chordKeys)
    const arpeggio = id === 'arpeggio'
    stopTurns()
    playback.toggle(id, () =>
      all ? chordsInTurn(keys, { arpeggio }) : chordSounds(chordKeys(chord), { arpeggio }),
    )
    if (all && playback.playing !== id)
      turns.current = turnStarts(keys, { arpeggio }).map((start, i) =>
        setTimeout(() => setSounding(i), start * 1000),
      )
  }
  const [playAs, setPlayAs] = useState<'chord' | 'arpeggio'>('chord')
  usePlayKey(() => sound(playAs))
  const handsChoice = chord.voicing === 'close' && !takesTwoHands(built.tones.length)
  const handsShown = handsChoice ? chord.hands : 'both'

  const voicings = VOICINGS.filter((voicing) => !voicingBar(built.tones, voicing)).map(
    (voicing) => ({
      key: voicing,
      label: voicingName(voicing),
      checked: chord.voicing === voicing,
      onSelect: () => change({ voicing }),
    }),
  )
  const playWays: readonly MenuAction[] = [
    ...(['chord', 'arpeggio'] as const).map((each) => ({
      key: each,
      label: t(`practice:chords.playAs.${each === 'chord' ? 'block' : 'arpeggio'}`),
      checked: playAs === each,
      onSelect: () => setPlayAs(each),
    })),
    ...(several
      ? [
          {
            key: 'all',
            group: 'order',
            unnamed: true,
            label: t('practice:chords.playAs.inOrder', {
              count: chordSteps(chord).length,
            }),
            checked: !only,
            onSelect: () => setOnly(false),
          },
          {
            key: 'one',
            group: 'order',
            unnamed: true,
            label: t('practice:chords.playAs.only', { chord: printedSymbol(symbol) }),
            checked: only,
            onSelect: () => setOnly(true),
          },
        ]
      : []),
  ]
  const handWays = HANDS.map((each) => ({
    key: each,
    label: t(`common:hands.${each}`),
    checked: handsShown === each,
    onSelect: () => change({ hands: each }),
  }))
  const playLabel = t(
    `practice:chords.playAs.${all ? 'playAll' : playAs === 'chord' ? 'playChord' : 'arpeggiate'}`,
  )
  const playing = playback.playing === playAs
  const tools = (
    <div
      role="group"
      aria-label={t('practice:transport')}
      className="flex flex-wrap items-center gap-2"
    >
      <ActionMenu
        label={t('practice:chords.voicing.label')}
        align="end"
        render={<Button variant="outline" />}
        trigger={
          <>
            <span className="text-muted-foreground max-xl:sr-only">
              {t('practice:chords.voicing.label')}
            </span>
            {voicingName(chord.voicing)}
            <ChevronDown aria-hidden />
          </>
        }
        actions={voicings}
      />
      {handsChoice ? (
        <ActionMenu
          label={t('practice:hands')}
          align="end"
          render={<Button variant="outline" />}
          trigger={
            <>
              {t(`common:hands.${handsShown}`)}
              <ChevronDown aria-hidden />
            </>
          }
          actions={handWays}
        />
      ) : null}
      <div className="flex">
        <Button
          aria-pressed={playing}
          onClick={() => sound(playAs)}
          className="rounded-r-none pe-3"
        >
          {playing ? (
            <Square aria-hidden className="fill-current" />
          ) : (
            <Play aria-hidden className="fill-current" />
          )}
          {playing ? t('common:stop') : playLabel}
        </Button>
        <ActionMenu
          label={t('practice:chords.playAs.label')}
          align="end"
          render={
            <Button
              size="icon"
              aria-label={t('practice:chords.playAs.label')}
              className="w-9 rounded-l-none border-s border-s-current/20"
            />
          }
          trigger={<ChevronDown aria-hidden />}
          actions={playWays}
        />
      </div>
    </div>
  )

  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      <ChordStage chord={chord} shown={shown} />
      <div className="flex flex-col gap-4 md:mx-auto md:w-full md:max-w-[55rem] lg:gap-6">
        <h2 className="sr-only">{printedSymbol(symbol)}</h2>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ChordName chord={chord} tones={built.tones} quality={quality} onChange={change} />
          {laptop ? tools : null}
        </div>
        <section className="card flex flex-col gap-3 px-3 py-4">
          <ChordSheet
            chords={sheet}
            at={sounding ?? chosenAt}
            onPick={pick}
            onName={(i) => setNext({ editing: i })}
            onAdd={
              chordSteps(chord).length < MOST_CHORDS ? () => setNext({ editing: null }) : undefined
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
        <FloatingActions>
          <FloatingPieces label={t('practice:transport')}>
            <ActionMenu
              label={t('practice:chords.voicing.label')}
              render={
                <FloatingPiece
                  label={t('practice:chords.voicing.labelled', {
                    voicing: voicingName(chord.voicing),
                  })}
                  caption={t('practice:chords.voicing.label')}
                >
                  <VoicingPicture placed={placed} />
                </FloatingPiece>
              }
              trigger={null}
              actions={voicings}
            />
            <FloatingPlaySplit
              label={playLabel}
              playing={playback.playing === playAs}
              onPlay={() => sound(playAs)}
              menuLabel={t('practice:chords.playAs.label')}
              menu={(trigger) => (
                <ActionMenu
                  label={t('practice:chords.playAs.label')}
                  align="end"
                  render={trigger}
                  trigger={null}
                  actions={playWays}
                />
              )}
            />
            <ActionMenu
              label={t('practice:hands')}
              align="end"
              render={
                <FloatingPiece
                  label={t('practice:handsAre', { hands: t(`common:hands.${handsShown}`) })}
                  caption={t('practice:hands')}
                  disabled={!handsChoice}
                >
                  <HandsPicture hands={handsShown} />
                </FloatingPiece>
              }
              trigger={null}
              actions={handWays}
            />
          </FloatingPieces>
        </FloatingActions>
      )}
    </div>
  )
}
