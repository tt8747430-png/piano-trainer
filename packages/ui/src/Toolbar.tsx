import { use, useLayoutEffect, type ComponentProps, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ButtonPlaceContext } from './button-place'
import { cn } from './lib/cn'
import { useEmbeddedPage } from './lib/embedded-page'
import { LANDSCAPE_PHONE, LAPTOP, useMediaQuery } from './lib/use-media-query'
import { MenuSide } from './menu-side'
import { PageToolbarContext } from './page-toolbar-context'
import { ToolbarRoot } from './primitives/toolbar'

export { ToolbarItem } from './primitives/toolbar'

type InPlace = { at?: undefined } & Omit<ComponentProps<typeof ToolbarRoot>, 'role' | 'aria-label'>

interface OnPage {
  at: 'page' | 'selection'
  children: ReactNode
}

export function Toolbar(props: { label: string } & (InPlace | OnPage)) {
  const around = use(ButtonPlaceContext)
  if (props.at) return <PageToolbar {...props} />
  const { at: _at, label, className, ...root } = props
  return (
    <ButtonPlaceContext value={around === 'page' && !root.vertical ? 'tools' : around}>
      <ToolbarRoot
        {...root}
        aria-label={label}
        className={cn('flex', root.vertical ? 'flex-col' : 'items-center', className)}
      />
    </ButtonPlaceContext>
  )
}

const LAYOUT = {
  header: 'flex items-center gap-2',
  foot: 'mx-auto flex w-full max-w-2xl items-stretch justify-center gap-1',
  side: 'flex w-24 min-h-0 flex-col gap-1',
} as const

const MENU_SIDE = { header: 'bottom', foot: 'top', side: 'left' } as const

function PageToolbar({ at, label, children }: { label: string } & OnPage) {
  const { foot, header, measureFoot } = use(PageToolbarContext)
  const laptop = useMediaQuery(LAPTOP)
  const onSide = useMediaQuery(LANDSCAPE_PHONE)
  const embedded = useEmbeddedPage()
  const inHeader = laptop && at === 'page' && (header !== null || embedded)
  const slot = inHeader ? header : foot
  useLayoutEffect(() => measureFoot(), [slot, measureFoot])
  const place = inHeader ? 'header' : onSide && !embedded ? 'side' : 'foot'
  const bar = (
    <ButtonPlaceContext value={place}>
      <MenuSide value={MENU_SIDE[place]}>
        <ToolbarRoot
          aria-label={label}
          vertical={place === 'side'}
          data-slot="page-toolbar"
          {...(at === 'selection' ? { 'data-takes-tab-bar': '' } : {})}
          className={LAYOUT[place]}
        >
          {children}
        </ToolbarRoot>
      </MenuSide>
    </ButtonPlaceContext>
  )
  if (embedded) return bar
  return slot ? createPortal(bar, slot) : null
}

export function ToolSeparator({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn('mx-1 h-6 w-px shrink-0 self-center bg-border', className)} />
  )
}
