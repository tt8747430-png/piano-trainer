import { StatusMessage, Button, sayUndo } from '@piano/ui'
import { useUp, useLocale } from '@piano/ui/lib'
import { Link, useParams, useRouter, useSearch } from '@tanstack/react-router'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  besideStillThere,
  entryTitles,
  layoutStillThere,
  isDegreePiece,
  isLeadSheet,
  writtenIn,
  isPiece,
  printedHeader,
  sheetHeader,
  pieceInVersion,
  selectVersionMusic,
  selectHasVersion,
  useCreditNames,
  usePieces,
  usePiecesStoreApi,
  useRepertoire,
  type ChartPiece,
  type Piece,
  pieceKey,
  isSingleStaff,
  flowCasts,
  type LaidOut,
  type LayoutRef,
  withTab,
  flowOf,
  focusPiece,
  noteStaff,
} from '@/entities/piece'
import { usePatternsRepository } from '@/entities/pattern'
import { clearAnnotations, setAnnotation } from '@/features/manage-items'
import {
  firstPlayedBar,
  stavesParam,
  useScoreTracks,
  voicesByStaff,
  writtenBarAt,
  writtenBarOf,
  loopParam,
  type PlayerStaves,
} from '@/features/playback'
import { PieceInversions, useLayoutTabs } from '@/features/preferences'
import { isStaffId, type StaffId, type ScoreAnnotation } from '@piano/music/notation'
import { useSetSearch, useShallowStable } from '@/shared/lib'
import { noteParam, opensOnPickup, printedBarNumber, transposition } from '@piano/music'
import {
  SoundSettings,
  AudioRecordings,
  ScoreLayoutRows,
  PartsFold,
  SongVersions,
} from '@/widgets/player-setup'
import { resolveChoice, type PlayerSearch } from '../model/player-search'
import { versionParams } from '../model/song-version-search'
import { grownLoop } from '../model/growing-loop'
import { turnsIn } from '../model/hands-in-turn'
import { handReach } from '../model/hand-reach'
import { useOpeningBar } from '../model/use-opening-bar'
import { movementName } from '../model/movement-name'
import { useMovements, useTimesThrough, type PlaysOn } from '../model/use-movements'
import { useOpenedVersion } from '../model/use-opened-version'
import { useSongActions } from '../model/use-song-actions'
import { useMyPart } from '../model/use-my-part'
import { useNextSong } from '../model/use-next-song'
import { usePlayer } from '../model/use-player'
import { usePlayerRecording } from '../model/use-player-recording'
import { useRecordedPlayer } from '../model/use-recorded-player'
import { PlayerLayout } from './PlayerLayout'
import { ClefChoice } from './ClefChoice'
import { recordedMovement } from '@/entities/recording'
import { NextSongButton } from './NextSongButton'
import { OtherMovements } from './OtherMovements'
import { AnnotateBar } from './AnnotateBar'
import { useSongHistory } from '@/widgets/score-view'

const NO_STAVES: LaidOut = {}
const NO_MARKS: readonly ScoreAnnotation[] = []

function PiecePlayer({ piece, playsOn }: { piece: Piece; playsOn: PlaysOn }) {
  const { t } = useTranslation('player')
  const said = useCreditNames()
  const locale = useLocale()
  const asked = useSearch({ from: '/full-screen/play/$pieceId' })
  const [recording, setRecording] = useState(false)
  const search = useMemo(
    () => (recording ? { ...asked, mode: 'listen' as const } : asked),
    [asked, recording],
  )
  const close = useUp()
  const setSearch = useSetSearch<PlayerSearch>()
  const timesThrough = useTimesThrough()
  const {
    choice,
    performance,
    player,
    headings,
    staves,
    changeSetup,
    movementKey,
    played,
    syncBars,
    bestBefore,
    loops,
    weak,
    live,
    mine,
  } = usePlayer(piece, search, setSearch, timesThrough.count)
  const shown = writtenIn(piece, choice.version)
  const chart = isDegreePiece(shown) ? null : shown
  const piano = !isLeadSheet(piece)
  const title = entryTitles(piece, locale).primary
  const pieces = usePiecesStoreApi()
  const annotations = usePieces((state) => state.annotations[movementKey]) ?? NO_MARKS
  const [annotating, setAnnotating] = useState(false)
  const [chosenStaff, setChosenStaff] = useState<StaffId | null>(null)
  const voices = useMemo(() => voicesByStaff(performance.notes), [performance.notes])
  const reach = useMemo(() => handReach(performance), [performance])
  const tracks = useScoreTracks({
    staves: (performance.staves ?? []).map(({ clef, extra }, place) => ({
      clef,
      ...(extra ? { extra } : {}),
      name: chart?.staves?.[place]?.name,
    })),
    piano,
    pianoAt: performance.pianoAt,
    recording: played !== undefined,
    notes: performance.notes,
  })
  const markedAt = performance.beatGroups[player.practice.state.beatGroup]?.tick ?? 0
  const markedStaves = tracks.flatMap(({ id, label, drawn }) =>
    drawn && isStaffId(id) ? [{ value: id, label }] : [],
  )
  const noteStarts = (staff: StaffId) =>
    performance.notes.some((note) => note.startTick === markedAt && noteStaff(note) === staff)
  const markedStaff = (
    markedStaves.find(({ value }) => value === chosenStaff) ??
    markedStaves.find(({ value }) => noteStarts(value)) ??
    markedStaves[0]
  )?.value
  const bar = writtenBarAt(performance, player.practice.state.beatGroup)
  useOpeningBar(performance, player.practice, search.bar, () => setSearch({ bar: undefined }))
  const { record, run } = usePlayerRecording(
    piece.id,
    live.performance,
    player.tempo,
    firstPlayedBar(live.performance, bar) ?? 0,
    player.practice.stop,
    mine,
  )
  if (record.on !== recording) setRecording(record.on)
  const shownPlayer = useRecordedPlayer(player, run, record.on, performance, live.performance)
  const pickup = opensOnPickup(performance.bars, performance.meter)
  const through = search.through === true
  const nextSong = useNextSong(piece.id, search)
  const movements = useMovements(piece, setSearch, {
    tempo: search.tempo,
    practice: player.practice,
    playsOn,
    timesThrough: timesThrough.times,
    recording: record.on,
    nextSong: through ? nextSong?.open : undefined,
  })
  const { several } = movements
  const onLastMovement = !several || flowCasts(several).at(-1)?.id === movements.shown
  const version = useOpenedVersion(piece, search, setSearch, choice)
  const movedTo = useShallowStable({ transpose: search.transpose, tonic: search.tonic })
  const patterns = usePatternsRepository()
  const inThisKey = useCallback(
    (movement: ChartPiece) => resolveChoice(movement, movedTo, patterns),
    [movedTo, patterns],
  )
  const actions = useSongActions(piece, title, {
    choice,
    movedTo,
    editAt: { bar, flow: movements.shown, ver: version.kept ? version.id : undefined },
    annotate: () => setAnnotating(true),
  })
  const history = useSongHistory(piece.id, title)
  const { views } = useRouter().options.context
  const tabs = useLayoutTabs(views, piece.id)
  const laidOut = chart ?? NO_STAVES
  const main = layoutStillThere(laidOut, search.layout ?? 'score')
  const beside = besideStillThere(laidOut, search.beside, main)
  const showLayout = (layout: LayoutRef) =>
    setSearch({
      layout: layout === 'score' ? undefined : layout,
      ...(search.beside === layout ? { beside: undefined } : {}),
    })
  const onBeside = (next: LayoutRef | undefined) => setSearch({ beside: next })
  const onStaves = (next: PlayerStaves) => setSearch({ staves: stavesParam(next) })
  const [changedShown, setChangedShown] = useState(false)
  const home = pieceKey(piece)
  const myPart = useMyPart(laidOut, search.part, (part) => setSearch({ part }))
  return (
    <PieceInversions pieceId={piece.id}>
      <PlayerLayout
        song={{
          title,
          performance,
          headings,
          staves: chart?.staves ?? [],
          piano,
          score: chart
            ? {
                piece: chart,
                choiceOf: inThisKey,
                credits: sheetHeader(chart, printedHeader(chart, said)),
                format: chart.layouts?.score,
                notation: chart.notation,
                styles: chart.styles,
                layouts: {
                  music: chart,
                  voices,
                  main,
                  tabs: {
                    saved: tabs.saved,
                    onChange: (open, shown) => {
                      tabs.save(open)
                      showLayout(shown)
                    },
                  },
                  beside,
                  onBeside,
                },
              }
            : undefined,
        }}
        version={
          several && movements.shown
            ? t('movement.shown', {
                movement: movementName(flowCasts(several), movements.shown, (n) =>
                  t('movement.untitled', { n }),
                ),
                version: version.name,
              })
            : version.name
        }
        transpose={{
          by: transposition(home.tonic, choice.tonic),
          landing: { ...home, tonic: choice.tonic },
          home,
          onBy: (by, chosen) =>
            changeSetup({ transpose: by, ...(chosen ? { tonic: noteParam(chosen) } : {}) }),
        }}
        history={history}
        view={search}
        myPart={myPart}
        through={{ on: through, set: (on) => setSearch({ through: on ? true : undefined }) }}
        memory={{ hidden: search.memory, onHidden: (memory) => setSearch({ memory }) }}
        loops={loops}
        turns={{
          on: player.loop !== null && search.turns === true,
          start: () =>
            setSearch({
              turns: true,
              hands: turnsIn(performance, player.loop ?? { first: bar, last: bar })[0],
              ...(player.loop ? {} : { loop: loopParam({ first: bar, last: bar }) }),
            }),
          onHands: (hands) => setSearch({ hands, turns: undefined }),
        }}
        growth={{
          way: player.loop ? search.growth : undefined,
          onWay: (growth) =>
            setSearch({
              growth,
              ...(growth && !player.loop
                ? { loop: loopParam(grownLoop(null, growth, performance.bars.length)) }
                : {}),
            }),
        }}
        player={shownPlayer}
        record={record}
        recording={
          record.on
            ? {
                progress: run.progress,
                barNumber: (into) =>
                  printedBarNumber(
                    performance.bars,
                    writtenBarOf(live.performance, run.from + into),
                    pickup,
                  ),
                onStop: run.stop,
              }
            : null
        }
        actions={actions}
        panels={{
          open: search.panel ?? 'versions',
          onOpen: (panel) => setSearch({ panel: panel === 'versions' ? undefined : panel }),
          versions: (
            <SongVersions
              piece={piece}
              current={version.id}
              kept={versionParams(search)}
              onOpen={version.open}
              marking={{ shown: changedShown, onShown: setChangedShown }}
              reach={reach}
            />
          ),
          audio: (
            <SoundSettings
              tracks={tracks}
              staves={staves}
              onStaves={onStaves}
              live={live}
              recordings={
                <AudioRecordings
                  songId={movementKey}
                  piece={recordedMovement(piece, movementKey)}
                  bars={syncBars}
                />
              }
            />
          ),
          sheet: (
            <>
              {isSingleStaff(piece) ? (
                <ClefChoice value={choice.clef} onChange={(clef) => changeSetup({ clef })} />
              ) : null}
              <PartsFold
                tracks={tracks}
                staves={staves}
                onStaves={onStaves}
                head={
                  chart ? (
                    <ScoreLayoutRows
                      music={chart}
                      voices={voices}
                      layout={main}
                      onLayout={(next) => {
                        tabs.save(withTab(tabs.saved, main, next))
                        showLayout(next)
                      }}
                      beside={beside}
                      onBeside={onBeside}
                    />
                  ) : undefined
                }
              />
            </>
          ),
        }}
        marked={{
          annotations,
          annotating,
          onStaff: setChosenStaff,
          changedBars: changedShown ? version.changedBars : undefined,
          weak,
        }}
        annotating={
          annotating && markedStaff ? (
            <AnnotateBar
              at={markedAt}
              onNote={noteStarts(markedStaff)}
              staves={markedStaves}
              staff={markedStaff}
              onStaff={setChosenStaff}
              onMark={(mark) => setAnnotation(pieces, movementKey, mark)}
              marked={annotations.some(
                (each) => each.at === markedAt && each.staff === markedStaff,
              )}
              onClear={() =>
                sayUndo(
                  t('annotate.cleared'),
                  clearAnnotations(pieces, movementKey, markedAt, markedStaff),
                )
              }
              onDone={() => setAnnotating(false)}
            />
          ) : null
        }
        after={
          several || nextSong
            ? (view, layout) => (
                <div className="flex flex-col items-center gap-8">
                  {several ? (
                    <OtherMovements
                      piece={several}
                      choiceOf={inThisKey}
                      view={view}
                      layout={layout}
                      onOpen={movements.open}
                    />
                  ) : null}
                  {nextSong && (onLastMovement || view.layout === 'page') ? (
                    <NextSongButton song={nextSong} />
                  ) : null}
                </div>
              )
            : undefined
        }
        nextSong={nextSong}
        bestBefore={bestBefore}
        onClose={close}
      />
    </PieceInversions>
  )
}

export function PlayerPage() {
  const { pieceId } = useParams({ from: '/full-screen/play/$pieceId' })
  const { t } = useTranslation('common')
  const [playsOn, setPlaysOn] = useState(false)
  const { app, ver, flow } = useSearch({ from: '/full-screen/play/$pieceId' })
  const repertoire = useRepertoire()
  const own = usePieces((state) => selectHasVersion(state, pieceId))
  const music = usePieces((state) => selectVersionMusic(state, pieceId, ver))
  const original = own && app ? repertoire.original(pieceId) : undefined
  const main = original && isPiece(original) ? original : repertoire.piece(pieceId)
  const piece = useMemo(() => {
    const shown = main && pieceInVersion(main, music)
    if (!shown || isDegreePiece(shown)) return shown
    const id = flow ?? flowCasts(shown)[0]?.id
    return id ? focusPiece(shown, id) : shown
  }, [main, music, flow])
  if (!piece) {
    return (
      <StatusMessage
        look="screen"
        kind="missing"
        action={
          <Button tone="outline" size="large" render={<Link to="/songs" />}>
            {t('notFound.toSongs')}
          </Button>
        }
      />
    )
  }
  const shownFlow = isDegreePiece(piece) ? '' : flowOf(piece).id
  return (
    <PiecePlayer
      key={`${piece.id}:${shownFlow}`}
      piece={piece}
      playsOn={{ on: playsOn, set: setPlaysOn }}
    />
  )
}
