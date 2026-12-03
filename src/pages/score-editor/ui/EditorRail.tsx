import { useNavigate } from '@tanstack/react-router'
import {
  ClipboardPaste,
  Copy,
  Keyboard,
  Layers,
  LayoutPanelTop,
  Music,
  PanelsTopLeft,
  Piano,
  Redo2,
  Search,
  Undo2,
  Volume2,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { hasWrittenStaves, type Piece } from '@/entities/piece'
import { useSettingsStoreApi } from '@/entities/settings'
import { verseCount } from '@/features/score-editor'
import { setScoreView } from '@/features/set-preference'
import { useOpenShortcuts } from '@/features/shortcuts-help'
import { modifierCaps, useShortcuts, useShortcutsPlatform } from '@/shared/lib/shortcuts'
import {
  ActSearch,
  Rail,
  RailButton,
  RailPanel,
  RailPanelWidth,
  ResizeGrip,
  type SearchedAct,
} from '@/shared/ui'
import { AudioPanel, SongVersions } from '@/widgets/player-setup'
import { controlsFor, useScoreTracks } from '@/widgets/practice-player'
import { OwnLayoutContext, ViewPanel } from '@/widgets/score-view-menu'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import type { EditorPanel } from '../model/edit-search'
import { useEditorStaves } from '../model/use-editor-staves'
import { NotationPanel } from './NotationPanel'
import { InstrumentsPanel } from './InstrumentsPanel'
import { LayoutPanel } from './LayoutPanel'

/** The panel's width, its edge dragged (EditorLaptop's 280–520, 352 at first). */
export const PANEL_LEAST = 280
export const PANEL_MOST = 520
export const PANEL_WIDTH = 352

/** The rail's places in the editor (R74, EditorLaptop's `RAIL`), each opening its panel. */
const PLACES: readonly {
  readonly panel: Exclude<EditorPanel, 'none'>
  readonly icon: LucideIcon
}[] = [
  { panel: 'versions', icon: Layers },
  { panel: 'view', icon: LayoutPanelTop },
  { panel: 'notation', icon: Music },
  { panel: 'instruments', icon: Piano },
  { panel: 'layout', icon: PanelsTopLeft },
  { panel: 'audio', icon: Volume2 },
]

/**
 * The laptop editor's rail and its panel (R74, EditorLaptop's `RAIL` and `_PANEL`; Flat's panel
 * system, FLAT_UI_SHELL_AND_MOTION §1.2): Versions, View, Notation, Instruments, Layout and Audio, the
 * place open again folding its panel (⌘\ too), Notation open at first; at its foot Search for an act
 * (⌘K: Undo, Redo, Copy, Paste, Layout, the board's) and Shortcuts. Each panel is the editor's one
 * body for its place: Notation the palette's sections without the toolbar's note input, Instruments and
 * Layout the score's own, View and Audio the Player's. A song with no versions of its own (a lesson's
 * example, a draft not on this device) has no Versions place.
 */
export function EditorRail({
  piece,
  panel,
  onPanel,
  width,
  onWidth,
}: {
  /** The song edited, where it is one the Player opens: its versions. */
  piece: Piece | undefined
  panel: EditorPanel
  onPanel: (panel: EditorPanel) => void
  /** The panel's width, dragged by its edge between 280 and 520 (R74, EditorLaptop's VGRIP). */
  width: number
  onWidth: (width: number) => void
}) {
  const { t } = useTranslation(['player', 'editor', 'common'])
  const { actions } = useScoreEditorContext()
  const openShortcuts = useOpenShortcuts()
  const [searching, setSearching] = useState(false)
  const caps = modifierCaps(useShortcutsPlatform())
  const mac = useShortcutsPlatform()
  const keys = (...each: string[]) => each.join(mac ? '' : '+')
  const places = PLACES.filter((place) => place.panel !== 'versions' || piece)
  const toggle = (place: Exclude<EditorPanel, 'none'>) => onPanel(panel === place ? 'none' : place)
  // The rail's foot from the keys (EditorLaptop's Shortcuts, View): Search ⌘K, Fold the panel ⌘\.
  useShortcuts(t('shortcuts.panels'), [
    { label: t('rail.search'), combo: { code: 'KeyK', mod: true }, run: () => setSearching(true) },
    {
      label: t('common:foldPanel'),
      combo: { code: 'Backslash', mod: true },
      run: () => onPanel(panel === 'none' ? 'notation' : 'none'),
    },
  ])
  const clip = (edit: 'copy' | 'paste') => () => actions.dispatch({ type: 'clip', edit })
  const acts: SearchedAct[] = [
    {
      id: 'undo',
      label: t('editor:undo'),
      icon: Undo2,
      keys: keys(caps.mod, 'Z'),
      run: () => actions.dispatch({ type: 'undo' }),
    },
    {
      id: 'redo',
      label: t('editor:redo'),
      icon: Redo2,
      keys: keys(caps.shift, caps.mod, 'Z'),
      run: () => actions.dispatch({ type: 'redo' }),
    },
    {
      id: 'copy',
      label: t('editor:copy'),
      icon: Copy,
      keys: keys(caps.mod, 'C'),
      run: clip('copy'),
    },
    {
      id: 'paste',
      label: t('editor:paste'),
      icon: ClipboardPaste,
      keys: keys(caps.mod, 'V'),
      run: clip('paste'),
    },
    { id: 'layout', label: t('rail.layout'), icon: PanelsTopLeft, run: () => onPanel('layout') },
  ]
  const fold = () => onPanel('none')
  return (
    <>
      <Rail
        label={t('common:panels')}
        foot={
          <>
            <RailButton
              label={t('rail.search')}
              icon={Search}
              tab={false}
              tip={`${t('rail.search')} · ${keys(caps.mod, 'K')}`}
              onClick={() => setSearching(true)}
            />
            <RailButton
              label={t('rail.shortcuts')}
              icon={Keyboard}
              tab={false}
              tip={`${t('rail.shortcuts')} · ?`}
              onClick={openShortcuts}
            />
          </>
        }
      >
        {places.map((place) => (
          <RailButton
            key={place.panel}
            label={t(`rail.${place.panel}`)}
            icon={place.icon}
            selected={panel === place.panel}
            onClick={() => toggle(place.panel)}
          />
        ))}
      </Rail>
      <RailPanelWidth value={width}>
        {panel === 'versions' && piece ? (
          <RailPanel title={t('rail.versions')} onFold={fold}>
            <EditorVersions piece={piece} />
          </RailPanel>
        ) : panel === 'view' ? (
          <RailPanel title={t('rail.view')} onFold={fold}>
            <EditorView />
          </RailPanel>
        ) : panel === 'notation' ? (
          <NotationPanel title={t('rail.notation')} onFold={fold} />
        ) : panel === 'instruments' ? (
          <RailPanel title={t('rail.instruments')} onFold={fold}>
            <InstrumentsPanel />
          </RailPanel>
        ) : panel === 'layout' ? (
          <RailPanel title={t('rail.layout')} onFold={fold}>
            <LayoutPanel />
          </RailPanel>
        ) : panel === 'audio' ? (
          <RailPanel title={t('rail.audio')} onFold={fold}>
            <EditorAudio />
          </RailPanel>
        ) : null}
      </RailPanelWidth>
      {panel === 'none' || (panel === 'versions' && !piece) ? null : (
        <ResizeGrip
          orientation="vertical"
          label={t('editor:resize.panel')}
          value={width}
          min={PANEL_LEAST}
          max={PANEL_MOST}
          onChange={onWidth}
        />
      )}
      <ActSearch open={searching} onOpenChange={setSearching} acts={acts} />
    </>
  )
}

/**
 * The song's versions in Edit (R74, the editor's Versions panel, the Player's VERPANEL): a version is
 * a set of the Player's choices, so one picked or made opens in Practice; Edit writes the song itself.
 */
export function EditorVersions({ piece }: { piece: Piece }) {
  const navigate = useNavigate()
  const levels = controlsFor(hasWrittenStaves(piece) ? 'score' : 'chart').has('simplify')
    ? (['original', 'simple', 'easy'] as const)
    : (['original'] as const)
  return (
    <SongVersions
      piece={piece}
      levels={levels}
      current="original"
      kept={{}}
      onOpen={(opened) =>
        void navigate({
          to: '/play/$pieceId',
          params: { pieceId: piece.id },
          search: opened.saved ? { ver: opened.id } : { version: opened.id },
        })
      }
    />
  )
}

/**
 * The View in Edit (the board's `PANEL_VIEW`, the laptop's panel and the phone's page): the Sheet's
 * cards and its options. Diagrams, the Grid and Lyrics are read in Practice (item 29 brings Edit to them).
 */
export function EditorView() {
  const { meta, view } = useScoreEditorContext()
  const navigate = useNavigate()
  const settings = useSettingsStoreApi()
  const words = useEditorState((state) => verseCount(state.draft) > 0)
  return (
    <OwnLayoutContext value={view.own}>
      <ViewPanel
        view="sheet"
        words={words}
        reasons={{}}
        onPick={(music) => {
          setScoreView(settings, { music })
          if (music !== 'sheet')
            void navigate({ to: '/play/$pieceId', params: { pieceId: meta.id } })
        }}
      />
    </OwnLayoutContext>
  )
}

/** The Audio panel in Edit (the board's `PANEL_AUD`): the room, the master and each part's level. */
export function EditorAudio() {
  const draftStaves = useEditorState((state) => state.draft.staves)
  const piano = useEditorState((state) => !state.draft.leadSheet)
  const tracks = useScoreTracks({ staves: draftStaves, piano, recording: false })
  const [staves, setStaves] = useEditorStaves()
  return <AudioPanel tracks={tracks} staves={staves} onStaves={setStaves} />
}
