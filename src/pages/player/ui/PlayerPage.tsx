import { Group, StatusMessage, Button } from '@piano/ui'
import { useUp, useLocale } from '@piano/ui/lib'
import { Link, useParams, useRouter, useSearch, useNavigate } from '@tanstack/react-router'
import { Highlighter } from 'lucide-react'
import { useShallow } from 'zustand/react/shallow'
import { useEffect, useEffectEvent, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  entryTitles,
  isDegreePiece,
  isLeadSheet,
  isPiece,
  musicOf,
  printedHeader,
  sheetHeader,
  harmonyOfVersion,
  pieceInVersion,
  selectVersionMusic,
  harmonyVersionId,
  isBuiltInVersion,
  selectHasVersion,
  useCreditNames,
  usePieces,
  usePiecesStoreApi,
  useRepertoire,
  useSongEditing,
  type Annotation,
  type Piece,
  pieceKey,
  isSingleStaff,
  flowCasts,
  type FlowId,
  type LayoutRef,
  withTab,
  flowOf,
  focusPiece,
  asChartPiece,
  originalWith,
} from '@/entities/piece'
import { clearAnnotations, setAnnotation, useDuplicateSong } from '@/features/manage-items'
import {
  useMidiCommands,
  beatGroupInBar,
  stavesParam,
  writtenBarAt,
  useScoreTracks,
  voicesByStaff,
} from '@/features/playback'
import { PieceInversions, useLayoutTabs } from '@/features/preferences'
import { PIANO_STAVES, singleStaff, type StaffId } from '@piano/music/notation'
import { useShareSong, type SongToShare } from '@/features/share'
import { transposedMusic } from '@/features/edit-score'
import { useSongExport } from '@/features/files'
import { selectTakesOf, useTakes } from '@/entities/take'
import { RECORDINGS_ONLY, useSetSearch, useShallowStable } from '@/shared/lib'
import { beatIsDotted, noteFromParam, noteParam, transposition } from '@piano/music'
import {
  SoundSettings,
  AudioRecordings,
  ScoreLayoutRows,
  MyPartRow,
  PartsFold,
  choosesPart,
  SongVersions,
  useSongVersions,
  type OpenedVersion,
} from '@/widgets/player-setup'
import type { PlayerSearch } from '../model/player-search'
import { AS_WRITTEN, versionParams, versionSearch } from '../model/song-version-search'
import { usePlayer } from '../model/use-player'
import { usePlayerRecording } from '../model/use-player-recording'
import { PlayerLayout } from './PlayerLayout'
import { ClefChoice } from './ClefChoice'
import { recordedMovement } from '@/entities/recording'
import { LaterMovements } from './LaterMovements'
import { movementSearch } from '../model/movement-search'
import { AnnotateBar } from './AnnotateBar'
import { useSongHistory } from '@/widgets/score-view'

const NO_MARKS: readonly Annotation[] = []

const MOVEMENT_PAUSE_MS = 2000

function PiecePlayer({
  piece,
  playsOn,
  onPlayOn,
}: {
  piece: Piece
  playsOn: boolean
  onPlayOn: (playsOn: boolean) => void
}) {
  const { t } = useTranslation(['player', 'piece', 'songs', 'editor'])
  const said = useCreditNames()
  const locale = useLocale()
  const search = useSearch({ from: '/full-screen/play/$pieceId' })
  const close = useUp()
  const setSearch = useSetSearch<PlayerSearch>()
  const movements = isDegreePiece(piece) ? [] : flowCasts(piece)
  const [timesThrough, setTimesThrough] = useState(0)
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
    weak,
    live,
    mine,
  } = usePlayer(piece, search, setSearch, () => setTimesThrough((times) => times + 1))
  const pieces = usePiecesStoreApi()
  const marks = usePieces((state) => state.annotations[movementKey]) ?? NO_MARKS
  const [annotating, setAnnotating] = useState(false)
  const [chosenStaff, setChosenStaff] = useState<StaffId | null>(null)
  const singles = (performance.staves ?? []).map((_, place) => singleStaff(place))
  const markedStaves: readonly StaffId[] = isLeadSheet(piece) ? singles : PIANO_STAVES
  const markedStaff = markedStaves.find((staff) => staff === chosenStaff) ?? markedStaves[0]
  const voicesOfPlay = useMemo(() => voicesByStaff(performance.notes), [performance.notes])
  const tracks = useScoreTracks({
    staves: (performance.staves ?? []).map(({ clef }, place) => ({
      clef,
      name: isDegreePiece(piece) ? undefined : piece.staves?.[place]?.name,
    })),
    piano: !isLeadSheet(piece),
    recording: played !== undefined,
    voices: voicesOfPlay,
  })
  const title = entryTitles(piece, locale).primary
  const shownFlow = isDegreePiece(piece) ? '' : flowOf(piece).id
  const navigate = useNavigate()
  const bar = writtenBarAt(performance, player.practice.state.beatGroup)
  const { jumpToBeatGroup, play } = player.practice
  const openMovement = (id: FlowId) => {
    onPlayOn(false)
    if (!isDegreePiece(piece)) setSearch(movementSearch(piece, search.tempo, id))
  }
  const goOn = useEffectEvent(() => {
    onPlayOn(false)
    if (!player.practice.state.playing) play()
  })
  useEffect(() => {
    if (!playsOn) return
    const pause = setTimeout(goOn, MOVEMENT_PAUSE_MS)
    return () => clearTimeout(pause)
  }, [playsOn])
  const goToBar = (written: number) => {
    const group = beatGroupInBar(performance, written)
    if (group !== null) jumpToBeatGroup(group)
  }
  useMidiCommands({
    play: player.practice.state.playing ? player.practice.stop : player.practice.play,
    next: () => goToBar(bar + 1),
    previous: () => goToBar(bar - 1),
  })
  const openAt = useEffectEvent((at: number) => {
    goToBar(at - 1)
    setSearch({ bar: undefined })
  })
  useEffect(() => {
    if (search.bar !== undefined) openAt(search.bar)
  }, [search.bar])
  const shareSong = useShareSong()
  const editing = useSongEditing(piece.id)
  const sharing: SongToShare | null = !editing
    ? {
        kind: 'piece',
        id: piece.id,
        title,
        played: { transpose: search.transpose ?? 0, tonic: search.tonic, version: choice.version },
      }
    : isDegreePiece(piece)
      ? null
      : { kind: 'music', song: { title, music: musicOf(piece) } }
  const share = sharing
    ? {
        onSelect: () => shareSong(sharing),
      }
    : undefined
  const duplicate = useDuplicateSong(piece, title)
  const { signature, chordSymbols } = choice
  const movedTo = useShallowStable({ transpose: search.transpose, tonic: search.tonic })
  const inKey = useMemo(() => {
    if (!movedTo.transpose && !movedTo.tonic) return piece
    const chart = isDegreePiece(piece) ? asChartPiece(piece) : piece
    const applies = { key: signature, chords: chordSymbols }
    return originalWith(
      chart,
      transposedMusic(
        musicOf(chart),
        movedTo.transpose ?? 0,
        applies,
        movedTo.tonic && noteFromParam(movedTo.tonic),
      ),
    )
  }, [piece, movedTo, signature, chordSymbols])
  const files = useSongExport(inKey)
  const takes = useTakes(useShallow((state) => selectTakesOf(state, piece.id)))
  const versions = useSongVersions(piece)
  const openVersion =
    search.ver && versions.list.some((saved) => saved.id === search.ver)
      ? search.ver
      : choice.harmony
        ? harmonyVersionId(choice.harmony)
        : choice.version
  const openOne = (opened: OpenedVersion) =>
    setSearch(
      opened.saved
        ? { ...AS_WRITTEN, ...versionSearch(opened.saved.params), ver: opened.id }
        : opened.harmony !== null
          ? { ...AS_WRITTEN, harmony: opened.harmony, ver: undefined }
          : { ...AS_WRITTEN, version: opened.id, ver: undefined },
    )
  const openDefault = useEffectEvent(() => {
    if (Object.keys(versionParams(search)).length > 0) return
    const saved = versions.list.find((each) => each.id === (search.ver ?? versions.opens))
    if (search.ver !== undefined && Object.keys(saved?.params ?? {}).length === 0) return
    const harmony = harmonyOfVersion(versions.opens)
    if (saved) openOne({ id: saved.id, saved, harmony: null })
    else if (harmony) openOne({ id: versions.opens, saved: null, harmony })
    else if (isBuiltInVersion(versions.opens) && versions.opens !== 'original')
      openOne({ id: versions.opens, saved: null, harmony: null })
  })
  useEffect(() => openDefault(), [])
  const history = useSongHistory(piece.id, title)
  const record = usePlayerRecording(
    piece.id,
    performance,
    player.tempo,
    performance.beatGroups[player.practice.state.beatGroup]?.bar ?? 0,
    player.practice.stop,
    mine,
  )
  const playedThrough = useEffectEvent(() => {
    if (record.on) return
    const next = movements[movements.findIndex(({ id }) => id === shownFlow) + 1]
    if (!next || isDegreePiece(piece)) return
    onPlayOn(true)
    setSearch(movementSearch(piece, search.tempo, next.id))
  })
  useEffect(() => {
    if (timesThrough > 0) playedThrough()
  }, [timesThrough])
  const showLayout = (layout: LayoutRef) =>
    setSearch({
      layout: layout === 'score' ? undefined : layout,
      ...(search.beside === layout ? { beside: undefined } : {}),
    })
  const { views } = useRouter().options.context
  const tabs = useLayoutTabs(views, piece.id)
  const [changedShown, setChangedShown] = useState(false)
  const versionsPanel = (
    <SongVersions
      piece={piece}
      current={openVersion}
      kept={versionParams(search)}
      onOpen={openOne}
      marking={{ shown: changedShown, onShown: setChangedShown }}
    />
  )
  const myPart =
    !isDegreePiece(piece) && choosesPart(piece) ? (
      <MyPartRow music={piece} mine={search.part} onMine={(part) => setSearch({ part })} />
    ) : undefined
  return (
    <PieceInversions pieceId={piece.id}>
      <PlayerLayout
        bestBefore={bestBefore}
        weak={weak}
        title={title}
        history={history}
        version={versions.nameOf(openVersion)}
        panel={search.panel ?? 'versions'}
        onPanel={(panel) => setSearch({ panel: panel === 'versions' ? undefined : panel })}
        transpose={{
          by: transposition(pieceKey(piece).tonic, choice.tonic),
          landing: { ...pieceKey(piece), tonic: choice.tonic },
          home: pieceKey(piece),
          onBy: (by, chosen) =>
            changeSetup({ transpose: by, ...(chosen ? { tonic: noteParam(chosen) } : {}) }),
        }}
        after={
          isDegreePiece(piece) || movements.length < 2
            ? undefined
            : (view) => (
                <LaterMovements piece={piece} inKey={movedTo} view={view} onOpen={openMovement} />
              )
        }
        credits={isDegreePiece(piece) ? undefined : sheetHeader(piece, printedHeader(piece, said))}
        layout={isDegreePiece(piece) ? undefined : piece.layouts?.score}
        layouts={
          isDegreePiece(piece)
            ? undefined
            : {
                music: piece,
                voices: voicesOfPlay,
                main: search.layout ?? 'score',
                tabs: {
                  saved: tabs.saved,
                  onChange: (open, shown) => {
                    tabs.save(open)
                    showLayout(shown)
                  },
                },
                beside: search.beside === (search.layout ?? 'score') ? undefined : search.beside,
                onBeside: (beside) => setSearch({ beside }),
              }
        }
        notation={isDegreePiece(piece) ? undefined : piece.notation}
        styles={isDegreePiece(piece) ? undefined : piece.styles}
        onClose={close}
        view={search}
        player={player}
        performance={performance}
        headings={headings}
        piano={!isLeadSheet(piece)}
        staves={isDegreePiece(piece) ? undefined : piece.staves}
        record={record}
        recordings={{
          count: takes.length,
          onSelect: () =>
            void navigate({
              to: '/edit/$pieceId',
              params: { pieceId: piece.id },
              search: { takes: true },
              state: RECORDINGS_ONLY,
            }),
        }}
        onEdit={() =>
          void navigate({
            to: '/edit/$pieceId',
            params: { pieceId: piece.id },
            search: {
              ...(bar > 0 ? { bar: bar + 1 } : {}),
              ...(movements.length > 1 ? { flow: shownFlow } : {}),
              ...(versions.list.some((each) => each.id === openVersion)
                ? { ver: openVersion }
                : {}),
            },
            replace: true,
          })
        }
        versions={versionsPanel}
        changedBars={changedShown ? versions.changedIn(openVersion) : undefined}
        musicXml={files.musicXml}
        lyrics={files.lyrics}
        graphics={files.graphics}
        layoutFiles={files.layouts}
        share={share}
        duplicate={duplicate ?? undefined}
        display={
          isSingleStaff(piece) ? (
            <ClefChoice value={choice.clef} onChange={(clef) => changeSetup({ clef })} />
          ) : undefined
        }
        myPart={
          myPart ? (
            <Group surface="panel" label={t('player:parts.mine')}>
              {myPart}
            </Group>
          ) : undefined
        }
        parts={
          <PartsFold
            tracks={tracks}
            staves={staves}
            onStaves={(next) => setSearch({ staves: stavesParam(next) })}
            head={
              isDegreePiece(piece) ? undefined : (
                <>
                  <ScoreLayoutRows
                    music={piece}
                    voices={voicesOfPlay}
                    layout={search.layout ?? 'score'}
                    onLayout={(next) => {
                      tabs.save(withTab(tabs.saved, search.layout ?? 'score', next))
                      showLayout(next)
                    }}
                    beside={search.beside}
                    onBeside={(beside) => setSearch({ beside })}
                  />
                  {myPart}
                </>
              )
            }
          />
        }
        audio={
          <SoundSettings
            tracks={tracks}
            staves={staves}
            onStaves={(next) => setSearch({ staves: stavesParam(next) })}
            live={live}
            recordings={
              <AudioRecordings
                songId={movementKey}
                piece={recordedMovement(piece, movementKey)}
                bars={syncBars}
              />
            }
          />
        }
        swings={!beatIsDotted(piece.meter)}
        annotations={marks}
        onStaff={setChosenStaff}
        annotating={
          annotating && markedStaff ? (
            <AnnotateBar
              at={performance.beatGroups[player.practice.state.beatGroup]?.tick ?? 0}
              staves={markedStaves}
              staff={markedStaff}
              onStaff={setChosenStaff}
              onMark={(mark) => setAnnotation(pieces, movementKey, mark)}
              onClear={(at, staff) => clearAnnotations(pieces, movementKey, at, staff)}
              onDone={() => setAnnotating(false)}
            />
          ) : null
        }
        moreActs={[
          {
            key: 'annotations',
            label: t('player:annotate.label'),
            icon: Highlighter,
            onSelect: () => setAnnotating(true),
          },
        ]}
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
          <Button size="large" render={<Link to="/songs" />}>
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
      playsOn={playsOn}
      onPlayOn={setPlaysOn}
    />
  )
}
