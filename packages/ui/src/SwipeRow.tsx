import {
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  useCallback,
  useRef,
  useState,
} from 'react'
import { animate, motion, type MotionValue, useMotionValue, useTransform } from 'motion/react'
import { useDrag } from '@use-gesture/react'
import type { LucideIcon } from 'lucide-react'
import {
  armedSide,
  clampSwipeOffset,
  dragFrame,
  resolveSwipeRelease,
  type SwipeGeometry,
} from './lib/gestures'
import { cn } from './lib/cn'
import { impact } from './lib/haptics'
import { REDUCED_MOTION, useMediaQuery } from './lib/use-media-query'
import { useGestureHold } from './lib/gesture-hold'
import { PAINT, type Paint } from './paint'

export interface SwipeAction {
  readonly id: string
  readonly icon: LucideIcon
  readonly label: string
  readonly paint: Paint
  readonly onAction: () => void
}

const ACTION_WIDTH = 60
const COMMIT_GAP = 64

const SETTLE_SPRING = { type: 'spring', stiffness: 540, damping: 40 } as const

type Side = 'leading' | 'trailing'

export function SwipeRow({
  children,
  leading = [],
  trailing = [],
  className,
}: {
  children: ReactNode
  leading?: readonly SwipeAction[]
  trailing?: readonly SwipeAction[]
  className?: string
}) {
  const reduce = useMediaQuery(REDUCED_MOTION)
  const x = useMotionValue(0)
  const [open, setOpen] = useState<Side | null>(null)
  const [armed, setArmed] = useState<Side | null>(null)
  const [revealed, setRevealed] = useState(false)
  const wasArmed = useRef<Side | null>(null)
  const dragRef = useRef<HTMLDivElement>(null)

  const hasLeading = leading.length > 0
  const hasTrailing = trailing.length > 0
  const leadingWidth = leading.length * ACTION_WIDTH
  const trailingWidth = trailing.length * ACTION_WIDTH
  const geo: SwipeGeometry = {
    hasLeading,
    hasTrailing,
    leadingWidth,
    trailingWidth,
    leadingCommit: leadingWidth + COMMIT_GAP,
    trailingCommit: trailingWidth + COMMIT_GAP,
  }

  const settle = useCallback(
    (to: number) => {
      if (reduce) x.set(to)
      else animate(x, to, SETTLE_SPRING)
    },
    [reduce, x],
  )

  const clearTray = useCallback(() => {
    setOpen(null)
    setArmed(null)
    wasArmed.current = null
  }, [])

  const { surface, hold, drop } = useGestureHold((reason) => {
    clearTray()
    if (reason === 'claimed') x.jump(0)
    else settle(0)
  })

  const close = useCallback(() => {
    clearTray()
    drop()
    settle(0)
  }, [clearTray, drop, settle])

  const suppressClick = useRef(false)

  const onPointerDownCapture = () => {
    suppressClick.current = false
  }

  useDrag(
    (state) => {
      const [ox] = state.offset
      if (state.first) hold()

      switch (dragFrame(state)) {
        case 'tap':
          return

        case 'canceled':
          wasArmed.current = null
          setArmed(null)
          close()
          return

        case 'released': {
          wasArmed.current = null
          setArmed(null)
          suppressClick.current = true
          const release = resolveSwipeRelease(x.get(), geo)
          switch (release.kind) {
            case 'commit-trailing':
              impact()
              trailing.at(-1)?.onAction()
              close()
              break
            case 'commit-leading':
              impact()
              leading[0]?.onAction()
              close()
              break
            case 'open-trailing':
              setOpen('trailing')
              settle(release.settleTo)
              break
            case 'open-leading':
              setOpen('leading')
              settle(release.settleTo)
              break
            case 'close':
              close()
              break
          }
          return
        }

        case 'moving': {
          if (!revealed) setRevealed(true)
          const next = clampSwipeOffset(ox, geo)
          x.set(next)
          const side = armedSide(next, geo)
          if (side !== wasArmed.current) {
            wasArmed.current = side
            setArmed(side)
            if (side) impact()
          }
        }
      }
    },
    {
      target: dragRef,
      axis: 'x',
      filterTaps: true,
      pointer: { buttons: [0, 1] },
      from: (): [number, number] => [x.get(), 0],
    },
  )

  const onClickCapture = (event: ReactMouseEvent) => {
    if (suppressClick.current) {
      suppressClick.current = false
      event.preventDefault()
      event.stopPropagation()
      return
    }
    if (open) {
      event.preventDefault()
      event.stopPropagation()
      close()
    }
  }

  const fireFromTray = (action: SwipeAction) => {
    impact()
    close()
    action.onAction()
  }

  return (
    <div
      {...surface}
      onPointerDownCapture={onPointerDownCapture}
      className={cn('relative isolate overflow-x-clip [overflow-clip-margin:24px]', className)}
    >
      {revealed && hasLeading ? (
        <Tray side="leading" x={x}>
          {leading.map((action, index) => (
            <TrayButton
              key={action.id}
              action={action}
              armed={armed === 'leading' && index === 0}
              onFire={() => fireFromTray(action)}
            />
          ))}
        </Tray>
      ) : null}

      {revealed && hasTrailing ? (
        <Tray side="trailing" x={x}>
          {trailing.map((action, index) => (
            <TrayButton
              key={action.id}
              action={action}
              armed={armed === 'trailing' && index === trailing.length - 1}
              onFire={() => fireFromTray(action)}
            />
          ))}
        </Tray>
      ) : null}

      <motion.div
        ref={dragRef}
        style={{ x, touchAction: 'pan-y' }}
        className="h-full"
        onClickCapture={onClickCapture}
      >
        {children}
      </motion.div>
    </div>
  )
}

function Tray({ side, x, children }: { side: Side; x: MotionValue<number>; children: ReactNode }) {
  const showing = (v: number) => (side === 'leading' ? v > 0 : v < 0)
  const opacity = useTransform(x, (v) => (showing(v) ? 1 : 0))
  const pointerEvents = useTransform(x, (v) => (showing(v) ? 'auto' : 'none'))
  return (
    <motion.div
      aria-hidden
      style={{ opacity, pointerEvents }}
      className={cn(
        'absolute inset-y-0 -z-10 flex w-full items-center',
        side === 'leading' ? 'left-0 justify-start' : 'right-0 justify-end',
      )}
    >
      {children}
    </motion.div>
  )
}

function TrayButton({
  action,
  armed = false,
  onFire,
}: {
  action: SwipeAction
  armed?: boolean
  onFire: () => void
}) {
  const Icon = action.icon
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={action.label}
      onClick={onFire}
      style={{ width: ACTION_WIDTH }}
      className="grid h-full shrink-0 place-items-center"
    >
      <span
        className={cn(
          'grid size-11 place-items-center rounded-control elevation-menu [&_svg]:size-5',
          PAINT[action.paint].fill,
          PAINT[action.paint].ink,
          'transition-[scale,filter] duration-quick ease-[cubic-bezier(0.34,1.56,0.64,1)] active:brightness-95',
          'motion-reduce:transition-none',
          armed ? 'scale-[1.14]' : 'scale-100',
        )}
      >
        <Icon aria-hidden />
      </span>
    </button>
  )
}
