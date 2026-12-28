import { useLayoutEffect, useRef, type MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { AppWindow, Columns2, Plus } from 'lucide-react'
import {
  useLayoutNames,
  viewRefs,
  type LaidOut,
  type LayoutRef,
  type VoicesShown,
} from '@/entities/piece'
import { cn, elementIn, LAPTOP, useMediaQuery, useElementSize } from '@piano/ui/lib'
import { useShortcuts } from '@piano/ui/lib'
import { type MenuItem, ActionMenu } from '@piano/ui'

function addressOf(ref: LayoutRef): string {
  const address = new URL(window.location.href)
  if (ref === 'score') address.searchParams.delete('layout')
  else address.searchParams.set('layout', ref)
  return `${address.pathname}${address.search}`
}

const opensElsewhere = (event: MouseEvent) =>
  event.metaKey || event.ctrlKey || event.shiftKey || event.altKey

export function LayoutTabs({
  music,
  voices,
  shown,
  onShow,
  beside,
  onBeside,
  onNew,
}: {
  music: LaidOut
  voices: VoicesShown | undefined
  shown: LayoutRef
  onShow: (ref: LayoutRef) => void
  beside: LayoutRef | undefined
  onBeside: (ref: LayoutRef | undefined) => void
  onNew?: (() => void) | undefined
}) {
  const { t } = useTranslation('player')
  const nameOf = useLayoutNames(music)
  const list = useRef<HTMLUListElement>(null)
  const { width } = useElementSize(list)
  const refs = viewRefs(music, voices)
  const laptop = useMediaQuery(LAPTOP)
  const menu: MenuItem[] = [
    {
      key: 'beside',
      label: t('parts.beside'),
      icon: Columns2,
      items: refs
        .filter((ref) => ref !== shown)
        .map((ref) => ({
          key: ref,
          label: nameOf(ref),
          checked: ref === beside,
          onSelect: () => onBeside(ref === beside ? undefined : ref),
        })),
    },
    {
      key: 'window',
      label: t('parts.newWindow'),
      icon: AppWindow,
      onSelect: () => window.open(addressOf(shown), '_blank', 'popup,noopener'),
    },
    ...(onNew ? [{ key: 'new', label: t('parts.new'), icon: Plus, onSelect: onNew }] : []),
  ]
  const step = (by: 1 | -1) => {
    const next = refs[(refs.indexOf(shown) + by + refs.length) % refs.length]
    if (next) onShow(next)
  }
  useShortcuts(t('parts.layouts'), [
    { label: t('parts.previous'), combo: { code: 'BracketLeft', alt: true }, run: () => step(-1) },
    { label: t('parts.next'), combo: { code: 'BracketRight', alt: true }, run: () => step(1) },
  ])
  useLayoutEffect(() => {
    const row = list.current
    const tab = elementIn(row, '[aria-current]', HTMLElement)
    if (!row || !tab) return
    const middle = tab.offsetLeft + tab.offsetWidth / 2
    row.scrollTo({ left: middle - row.clientWidth / 2, behavior: 'instant' })
  }, [shown, width])
  return (
    <nav aria-label={t('parts.layouts')} className="flex shrink-0 items-center bg-muted line-b">
      <ul
        ref={list}
        className="relative flex min-w-0 flex-1 overflow-x-auto overscroll-x-contain px-1 scrollbar-none"
      >
        {refs.map((ref) => (
          <li key={ref} className="flex shrink-0">
            <a
              href={addressOf(ref)}
              aria-current={ref === shown ? 'page' : undefined}
              onClick={(event) => {
                if (opensElsewhere(event)) return
                event.preventDefault()
                onShow(ref)
              }}
              className={cn(
                'relative flex h-11 items-center px-3 text-sm whitespace-nowrap focus-visible:-outline-offset-3 lg:h-10',
                'after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full',
                ref === shown
                  ? 'font-semibold text-foreground after:bg-foreground'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {nameOf(ref)}
            </a>
          </li>
        ))}
      </ul>
      {laptop ? <ActionMenu tone="ghost" label={t('parts.more')} actions={menu} /> : null}
    </nav>
  )
}
