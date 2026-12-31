import { History } from 'lucide-react'
import {
  shownValue,
  useEditorState,
  useScoreEditorContext,
  PALETTE_CATEGORIES,
  type PaletteCategory,
  CATEGORY_HOOK,
  CATEGORY_TAB_HOOK,
} from '@/features/edit-score'
import { MotionConfig, motion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import { selectPaletteRecent, useSettings } from '@/entities/settings'
import {
  cn,
  elementIn,
  followDrag,
  LANDSCAPE_PHONE,
  swallowClick,
  useMediaQuery,
  useScrollMotion,
} from '@piano/ui/lib'
import { Button, Chevron, TileGrid, Toolbar, ToolSeparator } from '@piano/ui'
import { ToolbarItem } from '@piano/ui/primitives/toolbar'
import { gripRelease } from './grip'
import { NoteInputKeys } from './NoteInputKeys'
import { NamesKey } from './NamesKey'
import { useSectionKeys } from './use-section-keys'
import { CategorySign } from './CategorySign'
import { usePaletteCategory } from './use-palette-category'
import { Sections } from './palette-tools'
import { PaletteReason } from './PaletteReason'

const EASE = [0.22, 1, 0.36, 1] as const
const SLIDE = 0.25

const sectionTop = (box: HTMLElement, category: PaletteCategory): number | null => {
  const section = elementIn(box, CATEGORY_HOOK.is(category), HTMLElement)
  return section
    ? section.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop
    : null
}

function useSectionInSight(
  box: RefObject<HTMLElement | null>,
  category: PaletteCategory,
  choose: (category: PaletteCategory) => void,
  open: boolean,
) {
  const spied = useRef<PaletteCategory | null>(null)
  const jumping = useRef(false)
  useEffect(() => {
    const element = open ? box.current : null
    const seen = spied.current === category
    spied.current = null
    if (!element || seen) return
    const top = sectionTop(element, category)
    if (top === null) return
    const target = Math.min(Math.max(top, 0), element.scrollHeight - element.clientHeight)
    if (Math.abs(element.scrollTop - target) < 1) return
    jumping.current = true
    element.scrollTo({ top: target, behavior: 'instant' })
  }, [box, category, open])
  const onScrollEnd = () => {
    jumping.current = false
  }
  const onScroll = () => {
    const element = box.current
    if (!element || jumping.current) return
    const atTop = PALETTE_CATEGORIES.findLast((each) => {
      const top = sectionTop(element, each)
      return top !== null && top <= element.scrollTop + 8
    })
    if (atTop && atTop !== category) {
      spied.current = atTop
      choose(atTop)
    }
  }
  return { onScroll, onScrollEnd }
}

const MARK = 'absolute inset-0 rounded-inner chosen-look'

function CategoryStrip({
  current,
  onChoose,
  wraps,
  glide = true,
}: {
  current: PaletteCategory
  onChoose: (category: PaletteCategory) => void
  wraps: boolean
  glide?: boolean
}) {
  const { t } = useTranslation('editor')
  const categories = PALETTE_CATEGORIES.filter(
    (category): category is Exclude<PaletteCategory, 'recent'> => category !== 'recent',
  )
  const strip = useRef<HTMLDivElement>(null)
  const motionOf = useScrollMotion()
  useEffect(() => {
    const box = strip.current
    const button = elementIn(box, CATEGORY_TAB_HOOK.is(current), HTMLElement)
    if (!box || !button) return
    const left = button.offsetLeft - box.offsetLeft - (box.clientWidth - button.offsetWidth) / 2
    box.scrollTo({ left, behavior: motionOf })
  }, [current, motionOf])
  return (
    <div className="flex min-w-0 flex-1 rounded-control bg-muted p-0.5 [--ground:var(--muted)]">
      <Toolbar
        label={t('palette.categories')}
        render={<motion.div ref={strip} layoutScroll />}
        className={cn(
          'min-w-0 flex-1 items-stretch rounded-inner',
          wraps ? 'grid grid-cols-6' : 'scroll-edges-x overflow-x-auto scrollbar-none',
        )}
      >
        {categories.map((category) => {
          const name = t(`palette.category.${category}`)
          const chosen = current === category
          return (
            <ToolbarItem key={category}>
              <button
                {...CATEGORY_TAB_HOOK.on(category)}
                type="button"
                title={name}
                aria-current={chosen}
                onClick={() => onChoose(category)}
                className="relative grid h-11 min-w-11 shrink-0 place-items-center rounded-inner px-1.5 leading-none whitespace-nowrap text-muted-foreground reacts select-none hover:text-foreground focus-visible:-outline-offset-3 aria-[current=true]:text-primary-foreground"
              >
                {chosen && glide ? (
                  <motion.span
                    layoutId="palette-category-mark"
                    transition={{ duration: SLIDE, ease: EASE }}
                    className={MARK}
                  />
                ) : null}
                {chosen && !glide ? <span className={MARK} /> : null}
                <CategorySign category={category} className="relative" />
                <span className="sr-only">{name}</span>
              </button>
            </ToolbarItem>
          )
        })}
      </Toolbar>
    </div>
  )
}

function NoteInputRow({
  recent,
  open,
  wraps,
  onRecent,
  children,
}: {
  recent: boolean
  open: boolean
  wraps: boolean
  onRecent: () => void
  children?: ReactNode
}) {
  const { t } = useTranslation('editor')
  const label = t('palette.recentlyUsed')
  const used = useSettings(selectPaletteRecent).length > 0
  const keys = useRef<HTMLDivElement>(null)
  const value = useEditorState((state) => shownValue(state)?.value)
  useEffect(() => {
    const strip = keys.current
    const pressed = elementIn(strip, '[aria-pressed=true]:has([data-slot=note-value])', HTMLElement)
    if (!strip || !pressed) return
    const [room, key] = [strip.getBoundingClientRect(), pressed.getBoundingClientRect()]
    strip.scrollLeft +=
      Math.min(0, key.left - key.width - room.left) +
      Math.max(0, key.right + key.width - room.right)
  }, [value])
  const recents = (
    <Button
      tone="ghost"
      label={label}
      icon={History}
      pressed={recent}
      reason={used ? undefined : t('palette.nothingUsed')}
      onClick={onRecent}
    />
  )
  if (wraps)
    return (
      <div className="shrink-0 py-2">
        <TileGrid className="grid-cols-6 [&_[data-slot=note-value]]:text-[length:--spacing(6)]">
          <NoteInputKeys wraps />
          {recents}
          <NamesKey />
        </TileGrid>
      </div>
    )
  return (
    <div className="-me-2 flex shrink-0 items-center py-2 landscape-phone:py-1 [&_:focus-visible]:-outline-offset-3">
      <div
        ref={keys}
        className="relative flex min-w-0 flex-1 scroll-edges-x overflow-x-auto scrollbar-none"
      >
        <NoteInputKeys wraps={false} />
      </div>
      <ToolSeparator className="h-7" />
      {recents}
      {open ? <NamesKey /> : null}
      {children}
    </div>
  )
}

function OpenKey({ open, label, onPress }: { open: boolean; label: string; onPress: () => void }) {
  return (
    <Button
      tone="quiet"
      label={label}
      icon={<Chevron opens="up" />}
      aria-expanded={open}
      onClick={onPress}
      className="large-text:size-9"
    />
  )
}

export function PaletteSheet({
  folded,
  onFold,
  docked = false,
  oneRow = false,
}: {
  folded: boolean
  onFold: (folded: boolean) => void
  docked?: boolean
  oneRow?: boolean
}) {
  const { t } = useTranslation('editor')
  const { takes } = useScoreEditorContext()
  const [category, choose] = usePaletteCategory()
  const box = useRef<HTMLDivElement>(null)
  const open = docked || !folded
  const wraps = !useMediaQuery(LANDSCAPE_PHONE) && docked
  const { onScroll, onScrollEnd } = useSectionInSight(box, category, choose, open)
  const openLabel = t(open ? 'palette.close' : 'palette.open')
  const recent = open && category === 'recent'
  const openKey = docked ? null : (
    <OpenKey open={open} label={openLabel} onPress={() => onFold(open)} />
  )
  const strip = open || !oneRow
  useSectionKeys(() => onFold(false))
  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label={t('panel.label')}
        className={
          docked
            ? 'flex min-h-0 flex-1 flex-col px-(--edge) [--edge:--spacing(4)]'
            : 'flex max-h-[50dvh] large-text:max-h-[60dvh] min-h-0 shrink-0 flex-col overflow-clip rounded-t-window border-t border-border bg-card px-[max(var(--edge),env(safe-area-inset-left))] [--edge:--spacing(4)] sm:[--edge:--spacing(6)] pb-[max(--spacing(3),env(safe-area-inset-bottom))] [:has(>[data-area=keys])_&]:pb-3'
        }
      >
        <fieldset disabled={takes.stage !== 'idle'} className="contents">
          {docked ? null : <Grip folded={folded} label={openLabel} onFold={onFold} />}
          {open && oneRow ? null : (
            <NoteInputRow
              recent={recent}
              open={open}
              wraps={wraps}
              onRecent={() => {
                if (recent) return onFold(true)
                choose('recent')
                onFold(false)
              }}
            >
              {strip ? null : openKey}
            </NoteInputRow>
          )}
          {open ? (
            <div
              key="sections"
              ref={box}
              onScroll={onScroll}
              onScrollEnd={onScrollEnd}
              className={cn(
                'relative -mx-(--edge) flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-(--edge) pt-1 pb-4',
                !docked &&
                  'transition-[opacity,translate] duration-quick ease-out starting:translate-y-2 starting:opacity-0',
              )}
            >
              <Sections />
            </div>
          ) : null}
          {open ? (
            <PaletteReason category={category} className="-mx-(--edge) px-(--edge) py-2" />
          ) : null}
          {strip ? (
            <div
              className={cn(
                'flex shrink-0 items-center gap-2 pb-2 large-text:gap-1',
                open && '-mx-(--edge) px-(--edge) pt-2 line-t',
              )}
            >
              <CategoryStrip
                current={category}
                wraps={wraps}
                onChoose={(next) => {
                  choose(next)
                  onFold(false)
                }}
              />
              {oneRow ? <NamesKey /> : null}
              {openKey}
            </div>
          ) : null}
        </fieldset>
      </section>
    </MotionConfig>
  )
}

function Grip({
  folded,
  label,
  onFold,
}: {
  folded: boolean
  label: string
  onFold: (folded: boolean) => void
}) {
  const [dragging, setDragging] = useState(false)
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-expanded={!folded}
      data-slot="palette-grip"
      data-dragging={dragging || undefined}
      onPointerDown={(event) => {
        const from = event.clientY
        setDragging(true)
        followDrag(
          event,
          () => undefined,
          ({ clientY }) => {
            swallowClick()
            const next = gripRelease(clientY - from, folded)
            if (next !== null) onFold(next)
          },
          () => setDragging(false),
        )
      }}
      onClick={() => onFold(!folded)}
      className={cn(
        'relative flex landscape-phone:hidden focus-visible:-outline-offset-3 h-8 w-22 shrink-0 cursor-grab touch-none items-center justify-center self-center rounded-control reacts select-none data-dragging:cursor-grabbing',
        'before:absolute before:inset-x-0 before:-inset-y-1 before:content-[""]',
      )}
    >
      <span className="h-1.5 w-9 rounded-full bg-muted-foreground/55" />
    </button>
  )
}
