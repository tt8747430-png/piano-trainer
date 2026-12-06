import { useNavigate } from '@tanstack/react-router'
import {
  Clipboard,
  Copy,
  Keyboard,
  Layers,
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
import { setScoreView } from '@/features/set-preference'
import { useOpenShortcuts } from '@/features/shortcuts-help'
import {
  keysSaid,
  modifierCaps,
  tipWithKeys,
  useShortcuts,
  useShortcutsPlatform,
} from '@/shared/lib/shortcuts'
import {
  ActSearch,
  Rail,
  RailButton,
  RailPanel,
  RailPanelWidth,
  ResizeGrip,
  type SearchedAct,
  ViewIcon,
} from '@/shared/ui'
import { AudioPanel, SongVersions } from '@/widgets/player-setup'
import { controlsFor, useScoreTracks } from '@/widgets/practice-player'
import { OwnLayoutContext, ViewPanel } from '@/widgets/score-view-menu'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { useEditorMusicView } from '../model/use-editor-music-view'
import type { EditorPanel } from '../model/edit-search'
import { useEditorStaves } from '../model/use-editor-staves'
import { NotationPanel } from './NotationPanel'
import { InstrumentsPanel } from './InstrumentsPanel'
import { LayoutPanel } from './LayoutPanel'

export const PANEL_LEAST = 280
export const PANEL_MOST = 520
export const PANEL_WIDTH = 352

const PLACES: readonly {
  readonly panel: Exclude<EditorPanel, 'none'>
  readonly icon: LucideIcon
}[] = [
  { panel: 'versions', icon: Layers },
  { panel: 'view', icon: ViewIcon },
  { panel: 'notation', icon: Music },
  { panel: 'instruments', icon: Piano },
  { panel: 'layout', icon: PanelsTopLeft },
  { panel: 'audio', icon: Volume2 },
]

export function EditorRail({
  piece,
  panel,
  onPanel,
  width,
  onWidth,
}: {
  piece: Piece | undefined
  panel: EditorPanel
  onPanel: (panel: EditorPanel) => void
  width: number
  onWidth: (width: number) => void
}) {
  const { t } = useTranslation(['player', 'editor', 'common'])
  const { actions } = useScoreEditorContext()
  const openShortcuts = useOpenShortcuts()
  const [searching, setSearching] = useState(false)
  const caps = modifierCaps(useShortcutsPlatform())
  const mac = useShortcutsPlatform()
  const keys = (...each: string[]) => keysSaid(each, mac)
  const places = PLACES.filter((place) => place.panel !== 'versions' || piece)
  const toggle = (place: Exclude<EditorPanel, 'none'>) => onPanel(panel === place ? 'none' : place)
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
      icon: Clipboard,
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
              tip={tipWithKeys(t('rail.search'), [caps.mod, 'K'], mac)}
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
          <InstrumentsPanel onFold={fold} />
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
          search: opened.saved
            ? { ver: opened.id }
            : opened.harmony !== null
              ? { harmony: opened.harmony }
              : { version: opened.id },
        })
      }
    />
  )
}

export function EditorView() {
  const { t } = useTranslation('player')
  const { view } = useScoreEditorContext()
  const settings = useSettingsStoreApi()
  const { shown, needs } = useEditorMusicView()
  return (
    <OwnLayoutContext value={view.own}>
      <ViewPanel
        view={shown}
        words={needs.lyrics !== 'words'}
        reasons={Object.fromEntries(
          Object.entries(needs).map(([each, need]) => [each, t(`needs.${need}`)]),
        )}
        onPick={(music) => setScoreView(settings, { music })}
      />
    </OwnLayoutContext>
  )
}

export function EditorAudio() {
  const draftStaves = useEditorState((state) => state.draft.staves)
  const piano = useEditorState((state) => !state.draft.leadSheet)
  const tracks = useScoreTracks({ staves: draftStaves, piano, recording: false })
  const [staves, setStaves] = useEditorStaves()
  return <AudioPanel tracks={tracks} staves={staves} onStaves={setStaves} />
}
