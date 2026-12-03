import { Link, useParams, useSearch, useNavigate } from '@tanstack/react-router'
import { ArrowUpDown, Highlighter, ListTree } from 'lucide-react'
import { useEffect, useEffectEvent, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  entryTitles,
  isDegreePiece,
  isLeadSheet,
  isOwnSongId,
  isPiece,
  musicOf,
  printedHeader,
  isBuiltInVersion,
  selectHasVersion,
  selectSongVersions,
  usePieces,
  VERSION_NAME_MAX,
  usePiecesStoreApi,
  useRepertoire,
  type Annotation,
  type Piece,
  pieceKey,
} from '@/entities/piece'
import { clearAnnotations, setAnnotation } from '@/features/annotate'
import { PieceInversions } from '@/features/choose-diagram-inversion'
import {
  addSongVersion,
  deleteSongVersion,
  renameSongVersion,
  setDefaultSongVersion,
} from '@/features/song-versions'
import {
  beatGroupInBar,
  isSingleStaff,
  stavesParam,
  trackOf,
  withTrack,
  writtenBarAt,
} from '@/features/practice'
import { singleStaff } from '@/shared/lib/notation'
import { ShareSaid, useShareSong, type SongToShare } from '@/features/share-song'
import { useSongExport } from '@/features/song-files'
import { useLocale, useKeyName } from '@/shared/i18n'
import { useUp, useSetSearch } from '@/shared/lib'
import { isCompound, opensOnPickup, transposition } from '@/shared/lib/music'
import { ButtonLink, NotFound, say, sayUndo, type MenuAction } from '@/shared/ui'
import { SwingField, useScoreTracks } from '@/widgets/practice-player'
import { AudioPanel, VersionsPanel, type VersionRow } from '@/widgets/player-setup'
import type { PlayerSearch } from '../model/player-search'
import { sectionAt, sectionStarts } from '../model/section-starts'
import { AS_WRITTEN, versionParams, versionSearch } from '../model/song-version-search'
import { usePlayer } from '../model/use-player'
import { PieceSetup } from './PieceSetup'
import { PlayerLayout } from './PlayerLayout'
import { SectionsSheet } from './SectionsSheet'
import { ClefChoice } from './ClefChoice'
import { TransposePage } from './TransposePage'
import { type VersionChoice } from './PlayCards'
import { AnnotateBar } from './AnnotateBar'

/** A song with no typed marks. */
const NO_MARKS: readonly Annotation[] = []

function PiecePlayer({ piece, own }: { piece: Piece; own: boolean }) {
  const { t } = useTranslation(['player', 'piece', 'songs', 'editor'])
  const locale = useLocale()
  const search = useSearch({ from: '/full-screen/play/$pieceId' })
  const close = useUp()
  const setSearch = useSetSearch<PlayerSearch>()
  const {
    choice,
    performance,
    player,
    fit,
    headings,
    controls,
    staves,
    simplifies,
    changeSetup,
    changeTrack,
    recordingSync,
    syncRecording,
    bestBefore,
  } = usePlayer(piece, search, setSearch)
  // The Version sheet (R29 B8): the learner's version or the app's, the voice's staves heard and
  // shown or not, at a level.
  const keyName = useKeyName()
  // Annotate (R29 B8): the learner's typed marks, shown as Display says; the bar while marking.
  const pieces = usePiecesStoreApi()
  const marks = usePieces((state) => state.annotations[piece.id]) ?? NO_MARKS
  const [annotating, setAnnotating] = useState(false)
  const singles = (performance.staves ?? []).map((_, place) => singleStaff(place))
  const solo =
    singles.length > 0 &&
    singles.every((id) => !trackOf(staves, id).play && !trackOf(staves, id).show)
  const chosenVersion: VersionChoice = {
    group: own && !search.app ? 'own' : solo || singles.length === 0 ? 'solo' : 'voice',
    version: choice.version,
  }
  const chooseVersion = ({ group, version }: VersionChoice) => {
    const voiced = group !== 'solo'
    const next = singles.reduce(
      (kept, id) => withTrack(kept, id, { play: voiced, show: voiced }),
      staves,
    )
    setSearch({
      version,
      app: own && group !== 'own' ? true : undefined,
      staves: group === 'own' ? search.staves : stavesParam(next),
    })
  }
  // The tracks the Setup lists: each staff by its name and clef, the piano's, the recording (A35).
  const tracks = useScoreTracks({
    staves: (performance.staves ?? []).map(({ clef }, place) => ({
      clef,
      name: isDegreePiece(piece) ? undefined : piece.staves?.[place]?.name,
    })),
    piano: !isLeadSheet(piece),
    recording: piece.recording !== undefined,
  })
  const title = entryTitles(piece, locale).primary
  // The bar as written the cursor is in, and the cursor taken to one (ADR 0115).
  const navigate = useNavigate()
  const bar = writtenBarAt(performance, player.practice.state.beatGroup)
  const { jumpToBeatGroup } = player.practice
  const goToBar = (written: number) => {
    const group = beatGroupInBar(performance, written)
    if (group !== null) jumpToBeatGroup(group)
  }
  // Opened at a bar (Practise from the editor's caret, ADR 0115): the cursor goes there, once, and
  // the URL forgets it, so the view remembered never holds it.
  const openAt = useEffectEvent((at: number) => {
    goToBar(at - 1)
    setSearch({ bar: undefined })
  })
  useEffect(() => {
    if (search.bar !== undefined) openAt(search.bar)
  }, [search.bar])
  // Its sections as a sheet (ADR 0107); Export…'s link shares as its page does, saying so where the
  // status line is.
  const [sectionsOpen, setSectionsOpen] = useState(false)
  const starts = useMemo(() => sectionStarts(performance), [performance])
  const shared = useShareSong()
  // An own song carries its music, one of the app's is a link to itself as it is played.
  const sharing: SongToShare | null = !isOwnSongId(piece.id)
    ? {
        kind: 'piece',
        id: piece.id,
        title,
        played: { transpose: search.transpose ?? 0, version: choice.version },
      }
    : isDegreePiece(piece)
      ? null
      : { kind: 'own', song: { title, music: musicOf(piece) } }
  // Only what works here (ui-and-mockups): Sections where the music has more than one.
  const more: MenuAction[] = [
    ...(starts.length < 2
      ? []
      : [
          {
            key: 'sections',
            label: t('player:sections.title'),
            icon: ListTree,
            onSelect: () => setSectionsOpen(true),
          },
        ]),
  ]
  // Its link, a way out in Export… as on its page (ADR 0107).
  const share = sharing
    ? {
        onSelect: () => shared.share(sharing),
      }
    : undefined
  const files = useSongExport(piece)
  // The song's versions (R74, VERPANEL): Original, its Simplified and Easy where it has them, then the
  // learner's own, each a set of the Player's choices; the one open is the URL's.
  const versions = usePieces((state) => selectSongVersions(state, piece.id))
  const levels = controls.has('simplify')
    ? (['original', 'simple', 'easy'] as const)
    : (['original'] as const)
  const versionRows: VersionRow[] = [
    ...levels.map((level) => ({
      id: level,
      name: versions.names[level] ?? t(`player:version.level.${level}`),
      sub:
        level !== 'original'
          ? t('player:version.difficulty', { n: level === 'simple' ? 2 : 1 })
          : isLeadSheet(piece)
            ? t('player:versions.lead')
            : t('player:versions.asWritten'),
      builtIn: true,
    })),
    ...versions.list.map((saved) => ({
      id: saved.id,
      name: saved.name,
      sub:
        saved.params.pattern === undefined
          ? t(`player:version.level.${versionSearch(saved.params).version}`)
          : t('player:versions.withAccompaniment'),
      builtIn: false,
    })),
  ]
  const openVersion =
    search.ver && versions.list.some((saved) => saved.id === search.ver)
      ? search.ver
      : choice.version
  const nameOf = (id: string) => versionRows.find((row) => row.id === id)?.name ?? ''
  const pickVersion = (id: string) => {
    const saved = versions.list.find((each) => each.id === id)
    if (saved) setSearch({ ...AS_WRITTEN, ...versionSearch(saved.params), ver: saved.id })
    else if (isBuiltInVersion(id)) setSearch({ ...AS_WRITTEN, version: id, ver: undefined })
  }
  // Opened with no version chosen, the song opens on its default (Set as default), once.
  const openDefault = useEffectEvent(() => {
    if (search.ver !== undefined || Object.keys(versionParams(search)).length > 0) return
    if (versions.opens !== 'original') pickVersion(versions.opens)
  })
  useEffect(() => openDefault(), [])
  const newVersion = () => {
    const base = nameOf(openVersion)
    const taken = new Set(versionRows.map((row) => row.name))
    let n = 2
    while (taken.has(t('player:versions.copyName', { name: base, n }))) n += 1
    const id = addSongVersion(
      pieces,
      piece.id,
      t('player:versions.copyName', { name: base, n }),
      versionParams(search),
    )
    if (!id) return
    setSearch({ ver: id })
    say(t('player:versions.made', { name: base }))
  }
  const versionsPanel = (
    <VersionsPanel
      rows={versionRows}
      current={openVersion}
      opens={versions.opens}
      maxName={VERSION_NAME_MAX}
      onPick={pickVersion}
      onNew={newVersion}
      onRename={(id, name) => {
        if (!renameSongVersion(pieces, piece.id, id, name)) return false
        say(t('player:versions.renamed', { name: name.trim() }))
        return true
      }}
      onSetDefault={(id) => {
        setDefaultSongVersion(pieces, piece.id, id)
        say(t('player:versions.opensFirst', { name: nameOf(id) }))
      }}
      onDelete={(id) => {
        const name = nameOf(id)
        const undo = deleteSongVersion(pieces, piece.id, id)
        if (!undo) return
        if (openVersion === id) pickVersion('original')
        sayUndo(t('player:versions.deleted', { name }), undo)
      }}
    />
  )
  return (
    // Its chords drawn in the inversions chosen for them in this piece (ADR 0108).
    <PieceInversions pieceId={piece.id}>
      <PlayerLayout
        bestBefore={bestBefore}
        title={title}
        about={[keyName({ tonic: choice.tonic, minor: pieceKey(piece).minor }), piece.meter]}
        version={nameOf(openVersion)}
        panel={search.panel ?? 'versions'}
        onPanel={(panel) => setSearch({ panel: panel === 'versions' ? undefined : panel })}
        // The band's key pill (R74): semitones from the written key, played at once, as Flat's
        // Transpose acts on the whole song.
        transpose={{
          by: transposition(pieceKey(piece).tonic, choice.tonic),
          key: keyName({ tonic: choice.tonic, minor: pieceKey(piece).minor }),
          home: keyName(pieceKey(piece)),
          onBy: (by) => changeSetup({ transpose: by }),
        }}
        credits={isDegreePiece(piece) ? undefined : printedHeader(piece)}
        layout={isDegreePiece(piece) ? undefined : piece.layout}
        onClose={close}
        view={search}
        player={player}
        performance={performance}
        headings={headings}
        // A song that hides its piano is a lead sheet (ADR 0114).
        piano={!isLeadSheet(piece)}
        // A piece written in degrees has the piano's staves alone.
        staves={isDegreePiece(piece) ? undefined : piece.staves}
        recording={piece.recording}
        // Every piece is edited: one written in degrees as its chart in its key (ADR 0115).
        onEdit={() =>
          void navigate({
            to: '/edit/$pieceId',
            params: { pieceId: piece.id },
            search: bar > 0 ? { bar: bar + 1 } : {},
            replace: true,
          })
        }
        versions={versionsPanel}
        setup={
          <PieceSetup
            piece={piece}
            controls={controls}
            choice={choice}
            fit={fit}
            swing={isCompound(piece.meter) ? null : search.swing}
            simple={choice.version === 'simple' && simplifies}
            tracks={tracks}
            staves={staves}
            onChange={changeSetup}
            onStaves={changeTrack}
            sync={piece.recording ? { ms: recordingSync, onChange: syncRecording } : undefined}
            onSwing={player.setSwing}
            arrangement={
              controls.has('simplify')
                ? {
                    chosen: chosenVersion,
                    own,
                    voice: singles.length > 0,
                    simplifies,
                    onChoose: chooseVersion,
                  }
                : null
            }
          />
        }
        // The music's own pages of the Settings (its canvas's Song settings): the key it is played
        // in, and the version, each its row with what it is set to.
        pages={[
          {
            id: 'transpose',
            label: t('player:transpose.title'),
            icon: ArrowUpDown,
            value: keyName({ tonic: choice.tonic, minor: pieceKey(piece).minor }),
            content: (
              <TransposePage
                piece={piece}
                tonic={choice.tonic}
                signature={choice.signature}
                chordSymbols={choice.chordSymbols}
                onChange={changeSetup}
              />
            ),
          },
        ]}
        more={more}
        musicXml={files.musicXml}
        share={share}
        status={shared.said ? <ShareSaid said={shared.said} /> : null}
        display={
          isSingleStaff(piece) ? (
            <ClefChoice value={choice.clef} onChange={(clef) => changeSetup({ clef })} />
          ) : undefined
        }
        audio={
          <AudioPanel
            tracks={tracks}
            staves={staves}
            onStaves={(next) => setSearch({ staves: stavesParam(next) })}
          />
        }
        playback={
          !controls.has('accompaniment') && controls.has('swing') && !isCompound(piece.meter) ? (
            <SwingField swing={search.swing} onSwing={player.setSwing} />
          ) : undefined
        }
        annotations={marks}
        annotating={
          annotating ? (
            <AnnotateBar
              at={performance.beatGroups[player.practice.state.beatGroup]?.tick ?? 0}
              staves={isLeadSheet(piece) ? singles : ['treble', 'bass']}
              onMark={(mark) => setAnnotation(pieces, piece.id, mark)}
              onClear={(at, staff) => clearAnnotations(pieces, piece.id, at, staff)}
              onDone={() => setAnnotating(false)}
            />
          ) : null
        }
        // The music's own act in the foot's More (R31-P): Annotate.
        moreActs={[
          {
            key: 'annotations',
            label: t('player:annotate.label'),
            icon: Highlighter,
            onSelect: () => setAnnotating(true),
          },
        ]}
      />
      <SectionsSheet
        starts={starts}
        headings={headings}
        pickup={opensOnPickup(performance.bars, performance.meter)}
        current={sectionAt(performance, player.practice.state.beatGroup)}
        onGo={goToBar}
        open={sectionsOpen}
        onOpenChange={setSectionsOpen}
      />
    </PieceInversions>
  )
}

/** A piece in the Player: the route's piece, its choices from the URL. */
export function PlayerPage() {
  const { pieceId } = useParams({ from: '/full-screen/play/$pieceId' })
  const { t } = useTranslation('common')
  const { app } = useSearch({ from: '/full-screen/play/$pieceId' })
  const repertoire = useRepertoire()
  const own = usePieces((state) => selectHasVersion(state, pieceId))
  // The app's own song where the Version sheet chose it over the learner's version (R29 B8).
  const original = own && app ? repertoire.original(pieceId) : undefined
  const piece = original && isPiece(original) ? original : repertoire.piece(pieceId)
  if (!piece) {
    // An own song deleted in another tab.
    return (
      <NotFound>
        <ButtonLink render={<Link to="/songs" />}>{t('notFound.toSongs')}</ButtonLink>
      </NotFound>
    )
  }
  return <PiecePlayer key={piece.id} piece={piece} own={own} />
}
