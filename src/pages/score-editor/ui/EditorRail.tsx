import { useMemo, useState } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import {
  Clipboard,
  Copy,
  Layers,
  Music,
  PanelsTopLeft,
  Piano,
  Redo2,
  Undo2,
  Volume2,
  type LucideIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { hasWrittenStaves, type Piece } from '@/entities/piece'
import { useSettingsStoreApi } from '@/entities/settings'
import { useLiveTempo, useScoreTracks, voicesByStaff } from '@/features/playback'
import { setScoreView } from '@/features/preferences'
import { RailActions } from '@/features/shortcuts-help'
import { useSectionKeys } from './use-section-keys'
import { keysSaid, modifierCaps, useShortcuts, useShortcutsPlatform } from '@/shared/lib/shortcuts'
import { cn, elementIn, SLOT_HOOK, useSetSearch } from '@/shared/lib'
import {
  Rail,
  RailButton,
  RailPanel,
  RailPanelWindow,
  type PanelMode,
  type PanelWindow,
  RailPanelWidth,
  ResizeGrip,
  type SearchedAction,
  ViewIcon,
} from '@/shared/ui'
import {
  AudioPanel,
  SongVersions,
  EditingViewContext,
  LayoutRows,
  OwnLayoutContext,
  ViewPanel,
} from '@/widgets/player-setup'
import { controlsFor } from '@/widgets/player'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { arrangeDraft } from '../model/arrange-draft'
import { useEditorMusicView } from '../model/use-editor-music-view'
import type { EditorPanel, EditSearch } from '../model/edit-search'
import { useEditorStaves } from '../model/use-editor-staves'
import { isNotationCategory } from '../model/palette-categories'
import { NotationPanel } from './NotationPanel'
import { PlayersPanel } from './PlayersPanel'
import { LayoutPanel } from './LayoutPanel'

const PANEL_LEAST = 280
const PANEL_MOST = 520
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

const FLOAT_AT = { right: 32, top: 152 }
const FLOAT_HEIGHT = 640
const FLOAT_LEAST = 240

export function EditorRail({
  piece,
  panel,
  onPanel,
  onNotations,
  width,
  onWidth,
}: {
  piece: Piece | undefined
  panel: EditorPanel
  onPanel: (panel: EditorPanel) => void
  onNotations: () => void
  width: number
  onWidth: (width: number) => void
}) {
  const { t } = useTranslation(['player', 'editor', 'common'])
  const { actions, takes } = useScoreEditorContext()
  const mac = useShortcutsPlatform()
  const caps = modifierCaps(mac)
  const recording = takes.stage !== 'idle'
  const keys = (...each: string[]) => keysSaid(each, mac)
  const places = PLACES.filter((place) => place.panel !== 'versions' || piece)
  const toggle = (place: Exclude<EditorPanel, 'none'>) => onPanel(panel === place ? 'none' : place)
  useSectionKeys((category) => {
    if (isNotationCategory(category)) return onNotations()
    requestAnimationFrame(() =>
      elementIn(
        document,
        `${SLOT_HOOK.is('notes-zone')} button:not(:disabled)`,
        HTMLElement,
      )?.focus({
        preventScroll: true,
      }),
    )
  })
  useShortcuts(t('shortcuts.panels'), [
    {
      label: t('common:foldPanel'),
      combo: { code: 'Backslash', mod: true },
      run: () => onPanel(panel === 'none' ? 'notation' : 'none'),
    },
  ])
  const clip = (edit: 'copy' | 'paste') => () => actions.dispatch({ type: 'clip', edit })
  const edits: SearchedAction[] = [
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
  ]
  const acts: SearchedAction[] = [
    ...(recording ? [] : edits),
    { id: 'layout', label: t('rail.layout'), icon: PanelsTopLeft, run: () => onPanel('layout') },
  ]
  const fold = () => onPanel('none')
  const [mode, setMode] = useState<PanelMode>('left')
  const [at, setAt] = useState(FLOAT_AT)
  const [height, setHeight] = useState(FLOAT_HEIGHT)
  const win: PanelWindow = {
    mode,
    at,
    height,
    onMode: setMode,
    onMove: setAt,
    onSize: (size) => {
      onWidth(Math.round(Math.max(PANEL_LEAST, Math.min(PANEL_MOST, size.width))))
      setHeight(Math.round(Math.max(FLOAT_LEAST, size.height)))
    },
  }
  const sided = mode === 'left' || mode === 'right'
  return (
    <>
      <Rail
        label={t('common:panels')}
        value={panel === 'none' ? null : panel}
        foot={<RailActions actions={acts} slash={false} />}
        panel={
          <RailPanelWindow value={win}>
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
                <NotationPanel title={t('editor:accompany.title')} onFold={fold} />
              ) : panel === 'instruments' ? (
                <PlayersPanel onFold={fold} />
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
          </RailPanelWindow>
        }
      >
        {places.map((place) => (
          <RailButton
            key={place.panel}
            label={t(`rail.${place.panel}`)}
            {...(place.panel === 'notation' ? { tip: t('editor:accompany.title') } : {})}
            icon={place.icon}
            value={place.panel}
            onClick={() => toggle(place.panel)}
          />
        ))}
      </Rail>
      {!sided || panel === 'none' || (panel === 'versions' && !piece) ? null : (
        <div className={cn('flex', mode === 'right' && 'order-2')}>
          <ResizeGrip
            orientation="vertical"
            label={t('editor:resize.panel')}
            value={width}
            min={PANEL_LEAST}
            max={PANEL_MOST}
            flip={mode === 'right'}
            onChange={onWidth}
          />
        </div>
      )}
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
  const draft = useEditorState((state) => state.draft)
  const { beside }: Partial<EditSearch> = useSearch({ strict: false })
  const setSearch = useSetSearch<EditSearch>()
  return (
    <EditingViewContext value>
      <OwnLayoutContext value={view.own}>
        <LayoutRows
          music={draft}
          layout="score"
          beside={beside}
          onBeside={(next) => setSearch({ beside: next })}
        />
        <ViewPanel
          view={shown}
          words={needs.lyrics !== 'words'}
          reasons={Object.fromEntries(
            Object.entries(needs).map(([each, need]) => [each, t(`needs.${need}`)]),
          )}
          onPick={(music) => setScoreView(settings, { music })}
        />
      </OwnLayoutContext>
    </EditingViewContext>
  )
}

export function EditorAudio() {
  const { meta } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  const performance = useMemo(() => arrangeDraft(draft), [draft])
  const voices = useMemo(() => voicesByStaff(performance.notes), [performance.notes])
  const tracks = useScoreTracks({
    staves: draft.staves,
    piano: !draft.leadSheet,
    recording: false,
    voices,
  })
  const [staves, setStaves] = useEditorStaves()
  const live = useLiveTempo(meta.id, performance, draft.tempo)
  return <AudioPanel tracks={tracks} staves={staves} onStaves={setStaves} live={live} />
}
