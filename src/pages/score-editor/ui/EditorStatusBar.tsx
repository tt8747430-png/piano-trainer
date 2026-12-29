import { Hand, SlidersHorizontal } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useScoreEditorContext } from '@/features/edit-score'
import { SheetLayoutTools } from '@/widgets/player-setup'
import { GridMenu } from '@/widgets/score-panels'
import { ScoreClock, CaretLine } from '@/widgets/score-view'
import { Button, Toolbar, ToolSeparator, useFocusKept } from '@piano/ui'
import { useRootSize } from '@piano/ui/lib'
import type { CanvasZoom } from '@piano/ui/music'
import type { Performance } from '@piano/music/arrangement'
import type { OpenPanels } from '../model/use-open-panels'
import { ZoomKeys } from './ZoomKeys'

const STATUS_ROOM = { block: '--over-screen-footer' }

export function EditorStatusBar({
  sheet,
  performance,
  properties,
  zoom,
  hand,
  onHand,
}: {
  sheet: boolean
  performance: Performance
  properties: OpenPanels['properties']
  zoom: CanvasZoom | null
  hand: boolean
  onHand: (on: boolean) => void
}) {
  const { t } = useTranslation('editor')
  const { takes, meta } = useScoreEditorContext()
  const idle = takes.stage === 'idle'
  const [bar, setBar] = useState<HTMLDivElement | null>(null)
  useRootSize(bar, STATUS_ROOM)
  const button = useRef<HTMLButtonElement>(null)
  useFocusKept(properties.open ? properties.place : null, () => button.current)
  return (
    <div ref={setBar}>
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
          className="px-2.5"
        >
          {t('properties.label')}
        </Button>
        <span className="flex-1" />
        {idle ? <ScoreClock performance={performance} pieceId={meta.id} /> : null}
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
            <SheetLayoutTools face="names" />
          </>
        ) : null}
        {zoom ? (
          <>
            <ToolSeparator />
            <ZoomKeys zoom={zoom} />
          </>
        ) : null}
      </Toolbar>
    </div>
  )
}
