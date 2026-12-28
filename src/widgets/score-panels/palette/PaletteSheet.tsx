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
import { cn, elementIn, useScrollMotion } from '@piano/ui/lib'
import { Button, Chevron, Toolbar, ToolSeparator } from '@piano/ui'
import { ToolbarItem } from '@piano/ui/primitives/toolbar'
import { gripRelease } from './grip'
import { NoteInputKeys } from './NoteInputKeys'
import { ToolbarHere } from './palette-form'
import { NamesKey } from './NamesKey'
import { useSectionKeys } from './use-section-keys'
import { CategorySign } from './CategorySign'
import { usePaletteCategory } from './use-palette-category'
import { Laid, Sections } from './palette-tools'

const EASE = [0.22, 1, 0.36, 1] as const
const FADE = 0.15
const SLIDE = 0.22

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
  const categories = PALETTE_CATEGORIES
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
    const atTop = categories.findLast((each) => {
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
  glide = true,
}: {
  current: PaletteCategory
  onChoose: (category: PaletteCategory) => void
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
    <Toolbar
      label={t('palette.categories')}
      render={<motion.div ref={strip} layoutScroll />}
      className="min-w-0 flex-1 items-stretch overflow-x-auto rounded-control bg-muted p-0.5 scrollbar-none"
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
              className="relative grid h-11 min-w-11 shrink-0 place-items-center rounded-inner px-1.5 leading-none whitespace-nowrap text-muted-foreground transition-colors duration-quick hover:duration-0 ease-out select-none hover:text-foreground focus-visible:-outline-offset-3 aria-[current=true]:text-chosen-foreground"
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
  )
}

function NoteInputRow({
  recent,
  open,
  onRecent,
  children,
}: {
  recent: boolean
  open: boolean
  onRecent: () => void
  children?: ReactNode
}) {
  const { t } = useTranslation('editor')
  const label = t('palette.recentlyUsed')
  const used = useSettings(selectPaletteRecent).length > 0
  const keys = useRef<HTMLDivElement>(null)
  const value = useEditorState((state) => shownValue(state)?.value)
  useEffect(() => {
    elementIn(
      keys.current,
      '[aria-pressed=true]:has([data-slot=note-value])',
      HTMLElement,
    )?.scrollIntoView({
      block: 'nearest',
      inline: 'nearest',
    })
  }, [value])
  return (
    <div className="-me-2 flex shrink-0 items-center py-2 landscape-phone:py-1">
      <div
        ref={keys}
        className="relative flex min-w-0 flex-1 scroll-edges-x scroll-px-8 overflow-x-auto scrollbar-none"
      >
        <NoteInputKeys form="bar" />
      </div>
      <ToolSeparator className="h-7" />
      <Button
        tone="ghost"
        label={label}
        icon={History}
        pressed={recent}
        disabled={!used}
        onClick={onRecent}
      />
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
            <motion.div
              key="sections"
              ref={box}
              onScroll={onScroll}
              onScrollEnd={onScrollEnd}
              initial={docked ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: FADE, ease: EASE }}
              className="relative -mx-(--edge) flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-(--edge) pt-1 pb-4"
            >
              <ToolbarHere value>
                <Laid>
                  <Sections />
                </Laid>
              </ToolbarHere>
            </motion.div>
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
  const start = useRef<number | null>(null)
  const moved = useRef(false)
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
        start.current = event.clientY
        moved.current = false
        setDragging(true)
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerUp={(event) => {
        const from = start.current
        start.current = null
        setDragging(false)
        if (from === null) return
        const next = gripRelease(event.clientY - from, folded)
        if (next !== null) {
          moved.current = true
          onFold(next)
        }
      }}
      onPointerCancel={() => {
        start.current = null
        setDragging(false)
      }}
      onClick={() => {
        const dragged = moved.current
        moved.current = false
        if (!dragged) onFold(!folded)
      }}
      className={cn(
        'group relative -mt-1 flex landscape-phone:hidden h-9 w-22 shrink-0 cursor-grab touch-none items-center justify-center self-center select-none data-dragging:cursor-grabbing',
        'before:absolute before:inset-x-0 before:-inset-y-1 before:content-[""]',
      )}
    >
      <span className="h-1.5 w-9 rounded-full bg-muted-foreground/30 transition-colors duration-quick hover:duration-0 group-hover:bg-muted-foreground/55 group-data-dragging:bg-muted-foreground/70" />
    </button>
  )
}
