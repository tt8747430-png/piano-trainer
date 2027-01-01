import { Hand, SlidersHorizontal } from 'lucide-react'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useScoreEditorContext } from '@/features/edit-score'
import { SheetLayoutTools } from '@/widgets/player-setup'
import { GridMenu } from '@/widgets/score-panels'
import { ScoreClock, CaretLine } from '@/widgets/score-view'
import { Button, Toolbar, ToolSeparator, useFocusKept } from '@piano/ui'
import type { CanvasZoom } from '@piano/ui/music'
import type { OpenPanels } from '../model/use-open-panels'
import { useEditorMusicView } from '../model/use-editor-music-view'
import { ZoomKeys } from './ZoomKeys'

function EditorClock() {
  const { meta } = useScoreEditorContext()
  const { performance } = useEditorMusicView()
  return <ScoreClock performance={performance} pieceId={meta.id} />
}

export function EditorStatusBar({
  sheet,
  properties,
  zoom,
  hand,
  onHand,
}: {
  sheet: boolean
  properties: OpenPanels['properties']
  zoom: CanvasZoom | null
  hand: boolean
  onHand: (on: boolean) => void
}) {
  const { t } = useTranslation('editor')
  const { takes } = useScoreEditorContext()
  const idle = takes.stage === 'idle'
  const button = useRef<HTMLButtonElement>(null)
  useFocusKept(properties.open ? properties.place : null, () => button.current)
  return (
    <Toolbar label={t('statusBar')} className="-mx-gutter h-12 gap-1 bg-card px-3 line-t">
      <GridMenu />
      <ToolSeparator />
      <div className="min-w-0 px-1">{idle ? <CaretLine shown /> : null}</div>
      <Button
        ref={button}
        tone="ghost"
        icon={SlidersHorizontal}
        title={t('properties.ofSelection')}
        pressed={properties.open}
        onClick={() => properties.setOpen(!properties.open)}
        className="px-3"
      >
        {t('properties.label')}
      </Button>
      <span className="flex-1" />
      {idle ? <EditorClock /> : null}
      {sheet ? (
        <>
          <ToolSeparator />
          <Button
            tone="ghost"
            icon={Hand}
            label={t('status.hand')}
            pressed={hand}
            onClick={() => onHand(!hand)}
          />
          <SheetLayoutTools />
        </>
      ) : null}
      {zoom ? (
        <>
          <ToolSeparator />
          <ZoomKeys zoom={zoom} />
        </>
      ) : null}
    </Toolbar>
  )
}
