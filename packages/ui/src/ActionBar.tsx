import { use, useLayoutEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ActionBarContext } from './action-bar-context'
import { ButtonPlaceContext } from './button-place'
import { useEmbeddedPage } from './lib/embedded-page'
import { LANDSCAPE_PHONE, LAPTOP, useMediaQuery } from './lib/use-media-query'
import { MenuSide } from './menu-side'
import { Toolbar } from './Toolbar'

const BAR = {
  header: 'flex items-center gap-2',
  foot: 'mx-auto flex w-full max-w-2xl items-stretch gap-1',
  side: 'flex w-24 min-h-0 flex-col gap-1',
} as const

const MENU_SIDE = { header: 'bottom', foot: 'top', side: 'left' } as const

export function ActionBar({
  label,
  purpose = 'page',
  children,
}: {
  label: string
  purpose?: 'page' | 'selection'
  children: ReactNode
}) {
  const { foot, header, measureFoot } = use(ActionBarContext)
  const laptop = useMediaQuery(LAPTOP)
  const onSide = useMediaQuery(LANDSCAPE_PHONE)
  const embedded = useEmbeddedPage()
  const inHeader = laptop && purpose === 'page' && (header !== null || embedded)
  const slot = inHeader ? header : foot
  useLayoutEffect(() => {
    if (slot === foot) measureFoot()
  }, [slot, foot, measureFoot])
  const place = inHeader ? 'header' : onSide && !embedded ? 'side' : 'foot'
  const bar = (
    <ButtonPlaceContext value={place}>
      <MenuSide value={MENU_SIDE[place]}>
        <Toolbar
          label={label}
          vertical={place === 'side'}
          data-slot="action-bar"
          {...(purpose === 'selection' ? { 'data-takes-tab-bar': '' } : {})}
          className={BAR[place]}
        >
          {children}
        </Toolbar>
      </MenuSide>
    </ButtonPlaceContext>
  )
  if (embedded) return bar
  return slot ? createPortal(bar, slot) : null
}
