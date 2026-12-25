import { Gauge, SlidersVertical } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useRootSize } from '@/shared/lib'
import { FloatingPiece, FloatingPlayPiece, Toolbar } from '@/shared/ui'

const GAP_PX = 12
const OVER_KEYS = { block: '--over-docked', write: (px: number) => `${px + GAP_PX}px` }

export function RunTransport({
  playing,
  tempo,
  onPlay,
  setupOpen,
  onSetupOpen,
}: {
  playing: boolean
  tempo: number
  onPlay: () => void
  setupOpen: boolean
  onSetupOpen: (open: boolean) => void
}) {
  const { t } = useTranslation(['player', 'music'])
  const [bar, setBar] = useState<HTMLElement | null>(null)
  useRootSize(bar, OVER_KEYS)
  return (
    <Toolbar
      ref={setBar}
      label={t('run.transport')}
      className="pointer-events-none fixed inset-x-3 bottom-[calc(var(--nav-bar)+var(--docked,0px)+0.75rem)] z-20 flex items-center justify-center gap-3 *:pointer-events-auto print:hidden lg:right-side-panel lg:left-sidebar lg:bottom-[calc(var(--nav-bar)+var(--docked,0px)+1rem)] lg:group-data-[sidebar=collapsed]/main:left-sidebar-collapsed lg:group-data-[sidebar=focus]/main:left-0"
    >
      <FloatingPiece
        label={t('setup')}
        caption={t('setup')}
        onClick={() => onSetupOpen(!setupOpen)}
      >
        <SlidersVertical aria-hidden />
      </FloatingPiece>
      <FloatingPlayPiece label={t('run.play')} playing={playing} onClick={onPlay} />
      <FloatingPiece
        label={t('run.tempo')}
        caption={t('music:bpm', { tempo })}
        onClick={() => onSetupOpen(true)}
      >
        <Gauge aria-hidden />
      </FloatingPiece>
    </Toolbar>
  )
}
