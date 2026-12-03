import { ChevronDown, ChevronUp, History } from 'lucide-react'
import { MotionConfig, motion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import {
  selectPaletteCategory,
  selectPaletteRecent,
  selectSectionFolded,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { chosenNotes } from '@/features/score-editor'
import { setPaletteCategory, setSectionFolded } from '@/features/set-preference'
import { cn, useRovingFocus, useScrollMotion } from '@/shared/lib'
import { PickerLayoutContext } from '@/shared/ui/pickers/picker-layout'
import { KeysWait } from '@/shared/ui'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { gripRelease } from '../model/grip'
import {
  isPaletteCategory,
  needsNote,
  openCategories,
  RECENT_FROM,
  type PaletteCategory,
} from '../model/palette-categories'
import { BarKeys } from './BarKeys'
import { FieldKey } from './FieldKey'
import { KeyPicker } from './KeyPicker'
import { LineKeys } from './LineKeys'
import {
  SwingKeys,
  ArticulationKeys,
  DynamicKeys,
  OrnamentKeys,
  PedalKeys,
  TwoNoteTremoloKeys,
} from './MarkKeys'
import { Sep } from './EditActs'
import {
  AccidentalKeys,
  DotKey,
  NoteKeys,
  PitchKeys,
  RestKey,
  TieKey,
  TupletKey,
  ValueKeys,
} from './NoteKeys'
import { PaletteFormContext, PaletteTipSide, RecentTools, ToolbarHere } from './palette-form'
import { GroupName, KeyGrid, PaletteSection } from './palette-keys'
import { ClefKeys, RepeatKeys, TempoKeys, TextKeys } from './ScoreKeys'
import { TimePicker } from './TimePicker'

/** The app's one ease-out (DESIGN.md's Motion). */
const EASE = [0.22, 1, 0.36, 1] as const
/** The fold's cross-fade, in seconds. */
const FADE = 0.15
/** How long the category's mark takes to slide, in seconds. */
const SLIDE = 0.22

/**
 * The palette's category (R31-E, R32-C): the tab lit in the strip and the section the palette keeps
 * in sight, as the learner left it, else Notes, the Editor board's first; where it does not act (the
 * chord row's notes), the first that does. Recent opens from the note-input row's Recently used.
 */
function useCategory(): readonly [PaletteCategory, (category: PaletteCategory) => void] {
  const settings = useSettingsStoreApi()
  const saved = useSettings(selectPaletteCategory)
  const open = openCategories(useEditorState((state) => state.layer))
  const wanted = isPaletteCategory(saved) ? saved : 'notes'
  const category = open.includes(wanted) ? wanted : (open[0] ?? 'measures')
  return [category, (next) => setPaletteCategory(settings, next)] as const
}

/**
 * A category's section (its canvas, Flat's): its title, a fold, then its tools as tiles. A category whose every tool changes notes stands greyed while none is chosen, its
 * tools in place and the reason their tooltip, as Flat's palette does (owner, 2026-11-15: "make the
 * design exactly like the flat editor").
 */
function Category({ category }: { category: PaletteCategory }) {
  const { t } = useTranslation('editor')
  const settings = useSettingsStoreApi()
  const waits = useEditorState((state) => needsNote(category, chosenNotes(state).length > 0))
  const fold = `palette.${category}`
  const shut = useSettings(selectSectionFolded(fold))
  const title = t(`palette.category.${category}`)
  return (
    <PaletteSection category={category} title={title}>
      {/* Each group folds by its heading (loop round 57, Dorico's panels). */}
      <h3 className="-my-1.5">
        <button
          type="button"
          aria-expanded={!shut}
          onClick={() => setSectionFolded(settings, fold, !shut)}
          className="flex min-h-11 w-full items-center justify-between font-sans text-subhead leading-tight font-semibold text-foreground"
        >
          {title}
          <ChevronDown
            aria-hidden
            className={cn(
              'size-5 text-muted-foreground transition-transform duration-150 ease-out motion-reduce:transition-none',
              shut && '-rotate-90',
            )}
          />
        </button>
      </h3>
      {shut ? null : (
        <KeysWait value={waits ? t('reason.chooseNote') : null}>
          <Tools category={category} />
        </KeysWait>
      )}
    </PaletteSection>
  )
}

/** A category's tools in Flat's order, laid out as the form says. */
function Tools({ category }: { category: PaletteCategory }) {
  const { t } = useTranslation('editor')
  switch (category) {
    case 'recent':
      return <RecentKeys />
    case 'notes':
      return <NoteKeys />
    case 'pitch':
      return <PitchKeys />
    case 'articulations':
      return (
        <KeyGrid>
          <ArticulationKeys />
          <LineKeys lines={['slur']} />
          {/* The notes' fingers, typed over them (ADR 0096): no tap on the sheet opens them. */}
          <FieldKey field="fingering" />
        </KeyGrid>
      )
    case 'ornaments':
      return (
        <>
          <KeyGrid>
            <OrnamentKeys />
          </KeyGrid>
          <GroupName name={t('marks.twoNoteTremolo')} info={t('marks.twoNoteTremoloInfo')} />
          <KeyGrid label={t('marks.twoNoteTremolo')}>
            <TwoNoteTremoloKeys />
          </KeyGrid>
        </>
      )
    case 'dynamics':
      return (
        <>
          <KeyGrid>
            <DynamicKeys />
            <LineKeys lines={['cresc', 'dim']} />
          </KeyGrid>
          <GroupName name={t('pedal')} />
          <KeyGrid label={t('pedal')}>
            <PedalKeys />
          </KeyGrid>
        </>
      )
    case 'measures':
      return (
        <>
          <BarKeys />
          {/* Flat's Measure: Tempo and the tempo words, then swing from the note (ADR 0097). */}
          <TempoKeys />
          <GroupName name={t('words.swing')} />
          <KeyGrid label={t('words.swing')}>
            <SwingKeys />
          </KeyGrid>
        </>
      )
    case 'clef':
      return <ClefKeys />
    case 'key':
      return <KeyPicker />
    case 'time':
      return <TimePicker />
    case 'repeats':
      return <RepeatKeys />
    case 'text':
      return <TextKeys />
  }
}

/**
 * Recent (loop round 57, the Editor board, Flat's recent notation): the tools used last, the latest
 * first, eight at most, in one grid; each is its own category's key, still in its place there, and
 * greys as it does there while it cannot act.
 */
function RecentKeys() {
  const { t } = useTranslation('editor')
  const recent = useSettings(selectPaletteRecent)
  const open = openCategories(useEditorState((state) => state.layer))
  return (
    <KeyGrid label={t('palette.category.recent')}>
      <RecentTools value={recent}>
        {RECENT_FROM.filter((category) => open.includes(category)).map((category) => (
          <RecentFrom key={category} category={category} />
        ))}
      </RecentTools>
    </KeyGrid>
  )
}

/** One category's keys among Recent's, waiting as they do in their own. */
function RecentFrom({ category }: { category: PaletteCategory }) {
  const { t } = useTranslation('editor')
  const waits = useEditorState((state) => needsNote(category, chosenNotes(state).length > 0))
  return (
    <KeysWait value={waits ? t('reason.chooseNote') : null}>
      <Tools category={category} />
    </KeysWait>
  )
}

/** The palette's sections laid out as Flat's tables, their pickers' signs bare in them. */
function Laid({ children }: { children: ReactNode }) {
  return (
    <PaletteFormContext value="grid">
      <PickerLayoutContext value="palette">{children}</PickerLayoutContext>
    </PaletteFormContext>
  )
}

/**
 * Every category that acts where the caret writes, one section after another (R32-C, Flat's): the
 * phone's palette unfolded and the laptop's panel scroll through them all.
 */
function Sections() {
  const categories = openCategories(useEditorState((state) => state.layer))
  return categories.map((category) => <Category key={category} category={category} />)
}

/** A section's place in its scroller: its top, measured from the scroller's own. */
const sectionTop = (box: HTMLElement, category: PaletteCategory): number | null => {
  const section = box.querySelector<HTMLElement>(`[data-category="${category}"]`)
  return section ? section.offsetTop - box.offsetTop : null
}

/**
 * Keeps the category chosen in sight in a scroller of every section (R32-C, Flat's): a tab tapped or
 * a sign tapped on the score scrolls to its section; scrolled by hand, the section at the top becomes
 * the category (the strip's lit tab), without scrolling again.
 */
function useSectionInSight(
  box: RefObject<HTMLElement | null>,
  category: PaletteCategory,
  choose: (category: PaletteCategory) => void,
) {
  const motionOf = useScrollMotion()
  const spied = useRef<PaletteCategory | null>(null)
  const categories = openCategories(useEditorState((state) => state.layer))
  useEffect(() => {
    const element = box.current
    if (!element || spied.current === category) return
    const top = sectionTop(element, category)
    if (top !== null) element.scrollTo?.({ top, behavior: motionOf })
  }, [box, category, motionOf])
  const onScroll = () => {
    const element = box.current
    if (!element) return
    const atTop = categories.findLast((each) => {
      const top = sectionTop(element, each)
      return top !== null && top <= element.scrollTop + 8
    })
    if (atTop && atTop !== category) {
      spied.current = atTop
      choose(atTop)
    }
  }
  return onScroll
}

/**
 * Each category's picture in the tab bar (the Editor board's CATI, Flat's): a sign of the notation
 * it writes, in the face a score prints it in; its name is its label and tooltip. Recent has none: it
 * is the note-input row's Recently used.
 */
const CATEGORY_SIGN: Record<
  Exclude<PaletteCategory, 'recent'>,
  { sign: ReactNode; face: 'music' | 'term' | 'serif' | 'sans' }
> = {
  notes: { sign: '♩', face: 'music' },
  pitch: { sign: '♭♯', face: 'music' },
  articulations: { sign: '>', face: 'serif' },
  ornaments: { sign: 'tr', face: 'term' },
  dynamics: { sign: 'ppp', face: 'term' },
  measures: { sign: '\u{1D101}', face: 'music' },
  clef: { sign: '\u{1D11E}', face: 'music' },
  key: { sign: '♯♯', face: 'music' },
  time: { sign: '4/4', face: 'serif' },
  repeats: { sign: '\u{1D106}', face: 'music' },
  text: { sign: 'Aa', face: 'sans' },
}

const FACE = {
  music: 'font-music text-[1.375rem]',
  term: 'font-display text-lg font-bold italic',
  serif: 'font-display text-lg font-bold',
  sans: 'font-sans text-subhead font-semibold',
} as const

/**
 * The tab bar of categories (the Editor board's CATBAR, Flat's tab bar at the palette's foot): each
 * by its sign in a sand pill (2 in, 12 round), 44 wide and 40 tall, 10 round, in soft ink; the one in
 * sight in ink on a card-paper thumb that slides to the one tapped; only those that act where the
 * caret writes (R32-B), Recent left to the note-input row. It scrolls sideways in its own box, the lit
 * one kept in view.
 */
function CategoryStrip({
  current,
  onChoose,
}: {
  current: PaletteCategory
  onChoose: (category: PaletteCategory) => void
}) {
  const { t } = useTranslation('editor')
  const categories = openCategories(useEditorState((state) => state.layer)).filter(
    (category): category is Exclude<PaletteCategory, 'recent'> => category !== 'recent',
  )
  const strip = useRef<HTMLDivElement>(null)
  const roving = useRovingFocus(strip)
  const motionOf = useScrollMotion()
  // The category lit kept in sight in its strip, in the middle.
  useEffect(() => {
    const box = strip.current
    const button = box?.querySelector<HTMLElement>(`[data-for="${current}"]`)
    if (!box || !button) return
    const left = button.offsetLeft - box.offsetLeft - (box.clientWidth - button.offsetWidth) / 2
    box.scrollTo?.({ left, behavior: motionOf })
  }, [current, motionOf])
  return (
    <motion.div
      ref={strip}
      layoutScroll
      role="tablist"
      aria-label={t('palette.categories')}
      {...roving}
      className="flex min-w-0 flex-1 overflow-x-auto rounded-control bg-muted p-0.5 scrollbar-none"
    >
      {categories.map((category) => {
        const name = t(`palette.category.${category}`)
        const { sign, face } = CATEGORY_SIGN[category]
        const chosen = current === category
        return (
          <button
            key={category}
            data-for={category}
            type="button"
            role="tab"
            aria-label={name}
            title={name}
            aria-selected={chosen}
            onClick={() => onChoose(category)}
            className="relative grid h-10 min-w-11 shrink-0 place-items-center rounded-thumb px-1.5 leading-none whitespace-nowrap text-muted-foreground transition-colors duration-200 ease-out select-none before:absolute before:inset-x-0 before:-inset-y-0.5 before:content-[''] hover:text-foreground focus-visible:-outline-offset-3 aria-selected:text-foreground"
          >
            {chosen ? (
              <motion.span
                layoutId="palette-category-mark"
                transition={{ duration: SLIDE, ease: EASE }}
                className="absolute inset-0 rounded-thumb bg-card shadow-[0_1px_2px_rgba(51,41,33,.12)]"
              />
            ) : null}
            <span aria-hidden className={cn('relative', FACE[face])}>
              {sign}
            </span>
          </button>
        )
      })}
    </motion.div>
  )
}

/**
 * The note-input row at the palette's head (the Editor board's SHEETP row, ESS('phone')): rest, whole
 * to 16th, dot, tie, triplet │ ♮ ♯ ♭ as bare glyphs, the chosen one honey-deep, scrolling sideways
 * under a 24px fade at its end; after a 1 × 28 hairline, Recently used (44 × 48, Flat's recent
 * notation), opening the palette at Recent and honey-deep while Recent is open; again, it folds it.
 */
function NoteInputRow({ recent, onRecent }: { recent: boolean; onRecent: () => void }) {
  const { t } = useTranslation('editor')
  const label = t('palette.recentlyUsed')
  return (
    <div className="-me-2 flex shrink-0 items-center py-2">
      <div className="flex min-w-0 flex-1 overflow-x-auto scrollbar-none [mask-image:linear-gradient(to_right,#000_calc(100%-24px),transparent)]">
        <PaletteFormContext value="bar">
          <PaletteTipSide value="top">
            <div
              role="group"
              aria-label={t('values.label')}
              className="flex shrink-0 items-center p-0.5"
            >
              <RestKey />
              <ValueKeys values={[1, 2, 4, 8, 16]} />
              <DotKey />
              <TieKey />
              <TupletKey num={3} />
              <Sep />
              <AccidentalKeys />
            </div>
          </PaletteTipSide>
        </PaletteFormContext>
      </div>
      <span aria-hidden className="mx-1 h-7 w-px shrink-0 bg-border" />
      <button
        type="button"
        aria-label={label}
        title={label}
        aria-pressed={recent}
        onClick={onRecent}
        className="grid h-12 w-11 shrink-0 place-items-center text-foreground transition-colors duration-150 ease-out aria-pressed:text-bar-on"
      >
        <History aria-hidden className="size-5.5" strokeWidth={1.75} />
      </button>
    </div>
  )
}

/**
 * The palette (the Editor board's SHEETP, Flat's phone editor): the note-input row with Recently used
 * at its end; open, every section in one scroll (the row's tools left out of them, as the laptop's
 * toolbar leaves them out of Notation), up to half the screen, keeping the category chosen in sight;
 * at its foot the categories' tab bar and a 44 round button that opens and folds it. On a phone it is
 * a sheet docked under the sheet music over the keys, with its grip; from 48rem below a laptop it
 * docks at the score's side (`docked`), always open, with no grip and no fold button.
 */
export function PaletteSheet({
  folded,
  onFold,
  docked = false,
}: {
  folded: boolean
  onFold: (folded: boolean) => void
  docked?: boolean
}) {
  const { t } = useTranslation('editor')
  const { takes } = useScoreEditorContext()
  const [category, choose] = useCategory()
  const box = useRef<HTMLDivElement>(null)
  const onScroll = useSectionInSight(box, category, choose)
  const open = docked || !folded
  const openLabel = t(open ? 'palette.close' : 'palette.open')
  const recent = open && category === 'recent'
  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label={t('panel.label')}
        className={
          docked
            ? 'flex min-h-0 flex-1 flex-col px-4'
            : 'mr-[calc(-1*max(var(--gutter),env(safe-area-inset-right)))] ml-[calc(-1*max(var(--gutter),env(safe-area-inset-left)))] flex max-h-[50dvh] min-h-0 shrink-0 flex-col rounded-t-sheet border-t border-hairline bg-card px-[max(var(--gutter),env(safe-area-inset-left))] pb-[max(--spacing(3),env(safe-area-inset-bottom))] elevation-float [:has(>[data-area=keys])_&]:pb-3'
        }
      >
        <fieldset disabled={takes.stage !== 'idle'} className="contents">
          {docked ? null : <Grip folded={folded} label={openLabel} onFold={onFold} />}
          <NoteInputRow
            recent={recent}
            onRecent={() => {
              if (recent) return onFold(true)
              choose('recent')
              onFold(false)
            }}
          />
          {/* The sections cross-fade in as it opens (research F19), never a jump. */}
          {open ? (
            <motion.div
              key="sections"
              ref={box}
              onScroll={onScroll}
              initial={docked ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: FADE, ease: EASE }}
              className="relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain pt-1 pb-4"
            >
              <ToolbarHere value>
                <Laid>
                  <Sections />
                </Laid>
              </ToolbarHere>
            </motion.div>
          ) : null}
          <div className="flex shrink-0 items-center gap-2 pb-2">
            <CategoryStrip
              current={category}
              onChoose={(next) => {
                choose(next)
                onFold(false)
              }}
            />
            {docked ? null : (
              <button
                type="button"
                aria-label={openLabel}
                title={openLabel}
                aria-expanded={open}
                onClick={() => onFold(open)}
                className="grid size-11 shrink-0 place-items-center rounded-pill bg-muted text-foreground transition-colors duration-150 ease-out hover:bg-accent"
              >
                <ChevronUp
                  aria-hidden
                  className={cn(
                    'size-5 transition-transform duration-200 ease-out motion-reduce:transition-none',
                    open && 'rotate-180',
                  )}
                />
              </button>
            )}
          </div>
        </fieldset>
      </section>
    </MotionConfig>
  )
}

/**
 * The palette's sections in the laptop's Notation panel (R74, EditorLaptop's `ED_SECTIONS`): each a
 * fold by its head, the toolbar's note input left out of them, as the board's sections leave out
 * the toolbar's tools; the panel scrolls them.
 */
export function NotationSections() {
  const { takes } = useScoreEditorContext()
  return (
    <MotionConfig reducedMotion="user">
      <fieldset disabled={takes.stage !== 'idle'} className="flex flex-col gap-5">
        <ToolbarHere value>
          <Laid>
            <Sections />
          </Laid>
        </ToolbarHere>
      </fieldset>
    </MotionConfig>
  )
}

/**
 * The sheet's grab handle (its canvas, Flat's): a 44px target; dragged up it unfolds, down it folds;
 * a tap toggles.
 */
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
        event.currentTarget.setPointerCapture?.(event.pointerId)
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
        if (!moved.current) onFold(!folded)
      }}
      className={cn(
        'group relative -mt-1 flex h-9 w-22 shrink-0 cursor-grab touch-none items-center justify-center self-center select-none data-dragging:cursor-grabbing',
        'before:absolute before:inset-x-0 before:-inset-y-1 before:content-[""]',
      )}
    >
      <span className="h-1.5 w-9 rounded-pill bg-muted-foreground/30 transition-colors duration-200 group-hover:bg-muted-foreground/55 group-data-dragging:bg-muted-foreground/70" />
    </button>
  )
}
