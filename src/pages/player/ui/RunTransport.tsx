import { Gauge, SlidersVertical } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LANDSCAPE_PHONE, useMediaQuery, useRootSize } from '@piano/ui/lib'
import { FloatingPiece, FloatingPlayPiece } from '@/shared/ui'
import { Toolbar } from '@piano/ui'

const GAP_PX = 12
const write = (px: number) => `${px + GAP_PX}px`
const OVER_KEYS = { block: '--over-docked', write }
const BESIDE_STAFF = { inline: '--transport-inline', write }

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
  const onSide = useMediaQuery(LANDSCAPE_PHONE)
  useRootSize(bar, onSide ? BESIDE_STAFF : OVER_KEYS)
  return (
    <Toolbar
      ref={setBar}
      label={t('run.transport')}
      className="fixed inset-x-3 bottom-[calc(var(--nav-bar)+var(--docked,0px)+0.75rem)] z-20 mx-auto flex w-fit items-center justify-center gap-1 rounded-pill glass p-1 print:hidden landscape-phone:mx-0 landscape-phone:rounded-sheet large-text:w-auto large-text:flex-wrap large-text:rounded-sheet landscape-phone:right-[max(var(--gutter),env(safe-area-inset-right))] landscape-phone:left-auto landscape-phone:flex-col landscape-phone:items-stretch landscape-phone:gap-1 landscape-phone:*:min-w-0 low-phone:grid low-phone:grid-cols-2 low-phone:*:h-11 low-phone:[&>[aria-pressed]]:order-first low-phone:[&>[aria-pressed]]:col-span-2 lg:right-side-panel lg:left-sidebar lg:bottom-[calc(var(--nav-bar)+var(--docked,0px)+1rem)] lg:group-data-[sidebar=collapsed]/main:left-sidebar-collapsed lg:group-data-[sidebar=focus]/main:left-0"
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
