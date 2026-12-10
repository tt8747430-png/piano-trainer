import { ChevronDown, ChevronUp, History, Keyboard, Palette } from 'lucide-react'
import { PickerFree } from '@/shared/ui/pickers/picker-free'
import { SmuflGlyph } from '@/shared/ui/smufl'
import type { SheetField } from '@/widgets/score-sheet'
import { fieldOf } from '../model/fields'
import { KeySignGlyph } from './palette-glyph'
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
  isNotationCategory,
  type NotationCategory,
  categoryWait,
  NOTATION_CATEGORIES,
  NOTES_CATEGORIES,
  PALETTE_CATEGORIES,
  RECENT_FROM,
  type PaletteCategory,
} from '../model/palette-categories'
import { BarKeys } from './BarKeys'
import { FieldKey } from './FieldKey'
import { FlipKey } from './FlipKey'
import { HideKey } from './HideKey'
import { MoveMarkKeys } from './MoveMarkKeys'
import { KeyPicker } from './KeyPicker'
import { LineKeys } from './LineKeys'
import {
  SwingKeys,
  ArticulationKeys,
  DynamicKeys,
  HoldKeys,
  JazzKeys,
  OrnamentKeys,
  PedalKeys,
  TechniqueKeys,
  TwoNoteTremoloKeys,
} from './MarkKeys'
import { Sep } from './EditActs'
import {
  AccidentalKeys,
  DotKey,
  NoteKeys,
  PitchKeys,
  RespellKey,
  KeyAccidentalKeys,
  RestKey,
  TieKey,
  TupletKey,
  ValueKeys,
  VoiceTwoKey,
} from './NoteKeys'
import {
  FreeTiles,
  type FreeColumns,
  PaletteFormContext,
  PaletteTipSide,
  RecentTools,
  ToolbarHere,
} from './palette-form'
import { NamesKey } from './NamesKey'
import { useSectionKeys } from './use-section-keys'
import { KeyGrid, PaletteSection } from './palette-keys'
import { ClefKeys, RepeatKeys, TempoKeys, TempoWordKeys, TextKeys } from './ScoreKeys'
import { TimePicker } from './TimePicker'

const EASE = [0.22, 1, 0.36, 1] as const
const FADE = 0.15
const SLIDE = 0.22

function useCategory(): readonly [PaletteCategory, (category: PaletteCategory) => void] {
  const settings = useSettingsStoreApi()
  const saved = useSettings(selectPaletteCategory)
  const category = isPaletteCategory(saved) ? saved : 'notes'
  return [category, (next) => setPaletteCategory(settings, next)] as const
}

function Category({ category }: { category: PaletteCategory }) {
  const { t } = useTranslation('editor')
  const waits = useEditorState((state) =>
    categoryWait(category, state.layer, chosenNotes(state).length > 0),
  )
  const fold = `palette.${category}`
  const shut = useSettings(selectSectionFolded(fold))
  const title = t(`palette.category.${category}`)
  return (
    <PaletteSection category={category} title={title}>
      <FoldHead fold={fold} title={title} />
      {shut ? null : (
        <KeysWait value={waits ? t(`reason.${waits}`) : null}>
          <Tools category={category} />
        </KeysWait>
      )}
    </PaletteSection>
  )
}

export function FoldHead({ fold, title }: { fold: string; title: string }) {
  const settings = useSettingsStoreApi()
  const shut = useSettings(selectSectionFolded(fold))
  return (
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
  )
}

function Tools({ category }: { category: PaletteCategory }) {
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
          <FlipKey />
          <HideKey />
          <MoveMarkKeys />
          <FieldKey field="fingering" />
        </KeyGrid>
      )
    case 'ornaments':
      return (
        <KeyGrid>
          <OrnamentKeys />
          <JazzKeys />
          <TwoNoteTremoloKeys />
        </KeyGrid>
      )
    case 'holds':
      return (
        <KeyGrid>
          <HoldKeys />
        </KeyGrid>
      )
    case 'techniques':
      return (
        <KeyGrid>
          <PedalKeys />
          <TechniqueKeys />
        </KeyGrid>
      )
    case 'lines':
      return (
        <KeyGrid>
          <LineKeys
            lines={[
              'bracket',
              'bracket-dashed',
              'bracket-dotted',
              'line',
              'line-dashed',
              'line-arrow',
              'line-dashed-arrow',
              'line-wavy',
            ]}
          />
        </KeyGrid>
      )
    case 'dynamics':
      return (
        <KeyGrid>
          <DynamicKeys />
          <LineKeys lines={['cresc', 'dim']} />
        </KeyGrid>
      )
    case 'measures':
      return (
        <KeyGrid>
          <BarKeys />
          <SwingKeys />
        </KeyGrid>
      )
    case 'tempo':
      return (
        <KeyGrid>
          <TempoKeys />
          <FieldKey field="tempo" />
          <TempoWordKeys />
        </KeyGrid>
      )
    case 'clef':
      return <ClefKeys />
    case 'key':
      return <KeyPicker after={<FieldKey field="key" />} />
    case 'time':
      return <TimePicker after={<FieldKey field="time" />} />
    case 'repeats':
      return <RepeatKeys />
    case 'text':
      return <TextKeys />
  }
}

function RecentKeys() {
  const { t } = useTranslation('editor')
  const recent = useSettings(selectPaletteRecent)
  return (
    <KeyGrid label={t('palette.category.recent')}>
      <RecentTools value={recent}>
        {RECENT_FROM.map((category) => (
          <RecentFrom key={category} category={category} />
        ))}
      </RecentTools>
    </KeyGrid>
  )
}

function RecentFrom({ category }: { category: PaletteCategory }) {
  const { t } = useTranslation('editor')
  const waits = useEditorState((state) =>
    categoryWait(category, state.layer, chosenNotes(state).length > 0),
  )
  return (
    <KeysWait value={waits ? t(`reason.${waits}`) : null}>
      <Tools category={category} />
    </KeysWait>
  )
}

function Laid({ children }: { children: ReactNode }) {
  return (
    <PaletteFormContext value="grid">
      <PickerLayoutContext value="palette">{children}</PickerLayoutContext>
    </PaletteFormContext>
  )
}

function Sections({
  categories = PALETTE_CATEGORIES,
}: {
  categories?: readonly PaletteCategory[]
}) {
  return categories.map((category) => <Category key={category} category={category} />)
}

const sectionTop = (box: HTMLElement, category: PaletteCategory): number | null => {
  const section = box.querySelector<HTMLElement>(`[data-category="${category}"]`)
  return section
    ? section.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop
    : null
}

function useSectionInSight(
  box: RefObject<HTMLElement | null>,
  category: PaletteCategory,
  choose: (category: PaletteCategory) => void,
) {
  const motionOf = useScrollMotion()
  const spied = useRef<PaletteCategory | null>(null)
  const jumping = useRef(false)
  const categories = PALETTE_CATEGORIES
  useEffect(() => {
    const element = box.current
    if (!element || spied.current === category) return
    const top = sectionTop(element, category)
    if (top === null || Math.abs(element.scrollTop - top) < 1) return
    jumping.current = true
    element.scrollTo?.({ top, behavior: motionOf })
  }, [box, category, motionOf])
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

const CATEGORY_SIGN: Record<
  Exclude<PaletteCategory, 'recent'>,
  { sign: ReactNode; face: keyof typeof FACE }
> = {
  notes: { sign: '♩', face: 'music' },
  pitch: { sign: '♭♯', face: 'music' },
  articulations: { sign: '>', face: 'serif' },
  ornaments: { sign: <SmuflGlyph names={['ornamentTrill']} />, face: 'glyph' },
  dynamics: { sign: <SmuflGlyph names={['dynamicForte']} />, face: 'glyph' },
  measures: { sign: '\u{1D101}', face: 'music' },
  tempo: { sign: '♩=', face: 'music' },
  clef: { sign: <SmuflGlyph names={['gClef']} em={20} />, face: 'glyph' },
  key: { sign: <KeySignGlyph />, face: 'glyph' },
  time: { sign: '4/4', face: 'serif' },
  repeats: { sign: '\u{1D106}', face: 'music' },
  holds: { sign: <SmuflGlyph names={['fermataAbove']} />, face: 'glyph' },
  techniques: { sign: '\u{1D1AB}\u{1D1AA}', face: 'music' },
  lines: { sign: '↗', face: 'sans' },
  text: { sign: 'Aa', face: 'sans' },
}

const MARK = 'absolute inset-0 rounded-thumb bg-card shadow-[0_1px_2px_rgba(51,41,33,.12)]'

const FACE = {
  music: 'font-music text-[1.375rem]',
  term: 'font-display text-lg font-bold italic',
  serif: 'font-display text-lg font-bold',
  sans: 'font-sans text-subhead font-semibold',
  glyph: 'grid size-11 place-items-center',
} as const

function CategoryStrip({
  current,
  onChoose,
  glide = true,
  among = PALETTE_CATEGORIES,
}: {
  current: PaletteCategory
  onChoose: (category: PaletteCategory) => void
  glide?: boolean
  among?: readonly PaletteCategory[]
}) {
  const { t } = useTranslation('editor')
  const categories = among.filter(
    (category): category is Exclude<PaletteCategory, 'recent'> => category !== 'recent',
  )
  const strip = useRef<HTMLDivElement>(null)
  const roving = useRovingFocus(strip)
  const motionOf = useScrollMotion()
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
            className="relative grid h-11 min-w-11 shrink-0 place-items-center rounded-thumb px-1.5 leading-none whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:duration-0 ease-out select-none hover:text-foreground focus-visible:-outline-offset-3 aria-selected:text-foreground"
          >
            {chosen && glide ? (
              <motion.span
                layoutId="palette-category-mark"
                transition={{ duration: SLIDE, ease: EASE }}
                className={MARK}
              />
            ) : null}
            {chosen && !glide ? <span className={MARK} /> : null}
            <span aria-hidden className={cn('relative', FACE[face])}>
              {sign}
            </span>
          </button>
        )
      })}
    </motion.div>
  )
}

function NoteInputRow({
  recent,
  open,
  onRecent,
}: {
  recent: boolean
  open: boolean
  onRecent: () => void
}) {
  const { t } = useTranslation('editor')
  const label = t('palette.recentlyUsed')
  const used = useSettings(selectPaletteRecent).length > 0
  return (
    <div className="-me-2 flex shrink-0 items-center py-2">
      <div className="flex min-w-0 flex-1 overflow-x-auto scrollbar-none">
        <PaletteFormContext value="bar">
          <PaletteTipSide value="top">
            <div
              role="group"
              aria-label={t('values.input')}
              className="flex shrink-0 items-center p-0.5"
            >
              <RestKey />
              <ValueKeys values={[1, 2, 4, 8, 16]} />
              <DotKey />
              <TieKey />
              <TupletKey num={3} />
              <Sep />
              <VoiceTwoKey />
              <AccidentalKeys />
              <RespellKey />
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
        disabled={!used}
        onClick={onRecent}
        className="grid h-12 w-11 shrink-0 place-items-center text-foreground transition-colors duration-150 hover:duration-0 ease-out disabled:opacity-40 aria-pressed:text-bar-on"
      >
        <History aria-hidden className="size-5.5" strokeWidth={1.75} />
      </button>
      {open ? <NamesKey className="h-12 w-11 rounded-control" /> : null}
    </div>
  )
}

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
  const { onScroll, onScrollEnd } = useSectionInSight(box, category, choose)
  const open = docked || !folded
  const openLabel = t(open ? 'palette.close' : 'palette.open')
  const recent = open && category === 'recent'
  useSectionKeys(() => onFold(false))
  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label={t('panel.label')}
        className={
          docked
            ? 'flex min-h-0 flex-1 flex-col px-4'
            : 'flex max-h-[50dvh] min-h-0 shrink-0 flex-col rounded-t-sheet border-t border-hairline bg-card px-[max(--spacing(4),env(safe-area-inset-left))] sm:px-[max(--spacing(6),env(safe-area-inset-left))] pb-[max(--spacing(3),env(safe-area-inset-bottom))] elevation-float [:has(>[data-area=keys])_&]:pb-3'
        }
      >
        <fieldset disabled={takes.stage !== 'idle'} className="contents">
          {docked ? null : <Grip folded={folded} label={openLabel} onFold={onFold} />}
          <NoteInputRow
            recent={recent}
            open={open}
            onRecent={() => {
              if (recent) return onFold(true)
              choose('recent')
              onFold(false)
            }}
          />
          {open ? (
            <motion.div
              key="sections"
              ref={box}
              onScroll={onScroll}
              onScrollEnd={onScrollEnd}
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
                className="grid size-11 shrink-0 place-items-center rounded-pill bg-muted text-foreground transition-colors duration-150 hover:duration-0 ease-out hover:bg-accent"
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

function listOf(section: HTMLElement): HTMLElement | null {
  for (let at = section.parentElement; at; at = at.parentElement) {
    const flow = getComputedStyle(at).overflowY
    if (flow === 'auto' || flow === 'scroll') return at
  }
  return null
}

function useDockedCategory(
  strip: RefObject<HTMLElement | null>,
  categories: readonly PaletteCategory[],
) {
  const [saved, choose] = useCategory()
  const category = categories.includes(saved) ? saved : (categories[0] ?? saved)
  const motionOf = useScrollMotion()
  const jumping = useRef(false)
  useEffect(() => {
    const element = strip.current
    if (!element) return
    const landed = (event: Event) => {
      const section = (element.parentElement ?? document).querySelector<HTMLElement>(
        '[data-category]',
      )
      if (section && event.target === listOf(section)) jumping.current = false
    }
    const spy = (event: Event) => {
      if (jumping.current) return
      const scroller = event.target
      const atEnd =
        scroller instanceof HTMLElement &&
        scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1
      const shown = (element.parentElement ?? document)
        .querySelector(`[data-category="${category}"]`)
        ?.getBoundingClientRect()
      if (atEnd && shown && shown.top < window.innerHeight) return
      const below = element.getBoundingClientRect().bottom + 8
      const sections = [
        ...(element.parentElement ?? document).querySelectorAll<HTMLElement>('[data-category]'),
      ]
      const atTop = sections.findLast((section) => section.getBoundingClientRect().top <= below)
      const found = atTop?.dataset['category']
      if (isPaletteCategory(found) && categories.includes(found) && found !== category)
        choose(found)
    }
    document.addEventListener('scroll', spy, { capture: true, passive: true })
    document.addEventListener('scrollend', landed, { capture: true })
    return () => {
      document.removeEventListener('scroll', spy, { capture: true })
      document.removeEventListener('scrollend', landed, { capture: true })
    }
  }, [strip, category, categories, choose])
  const jump = (next: PaletteCategory) => {
    choose(next)
    const section = (strip.current?.parentElement ?? document).querySelector<HTMLElement>(
      `[data-category="${next}"]`,
    )
    const list = section ? listOf(section) : null
    if (!section || !list) return
    const top =
      section.getBoundingClientRect().top -
      list.getBoundingClientRect().top +
      list.scrollTop -
      (Number.parseFloat(getComputedStyle(section).scrollMarginTop) || 0)
    if (Math.abs(list.scrollTop - top) < 1) return
    jumping.current = true
    list.scrollTo({ top, behavior: motionOf })
  }
  return [category, jump] as const
}

export function NotationSections({ children }: { children?: ReactNode }) {
  const { takes } = useScoreEditorContext()
  const strip = useRef<HTMLDivElement>(null)
  const [category, jump] = useDockedCategory(strip, NOTES_CATEGORIES)
  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={strip}
        className="sticky top-0 z-10 -mx-4 flex bg-background px-4 pt-1 pb-2 before:absolute before:inset-x-0 before:-top-4 before:h-4 before:bg-background [&~fieldset_[data-category]]:scroll-mt-16"
      >
        <CategoryStrip current={category} onChoose={jump} glide={false} among={NOTES_CATEGORIES} />
      </div>
      {children}
      <fieldset disabled={takes.stage !== 'idle'} className="flex flex-col gap-5">
        <ToolbarHere value>
          <Laid>
            <Sections categories={NOTES_CATEGORIES} />
          </Laid>
        </ToolbarHere>
      </fieldset>
    </MotionConfig>
  )
}

const POPOVERS = [
  { field: 'key', sign: '♯♯', face: 'sans' },
  { field: 'time', sign: '4/4', face: 'serif' },
  { field: 'tempo', sign: '♩=', face: 'sans' },
  { field: 'dynamic', sign: 'ppp', face: 'term' },
  { field: 'text', sign: 'Aa', face: 'sans' },
  { field: 'lyrics', sign: 'la', face: 'term' },
  { field: 'chord', sign: 'C⁷', face: 'serif' },
  { field: 'fingering', sign: '1', face: 'sans' },
  { field: 'figures', sign: '⁶₄', face: 'serif' },
] as const satisfies readonly {
  field: SheetField['kind']
  sign: string
  face: keyof typeof FACE
}[]

const POPOVER_NAME = {
  key: 'palette.category.key',
  time: 'palette.category.time',
  tempo: 'palette.category.tempo',
  dynamic: 'palette.category.dynamics',
  text: 'words.text',
  lyrics: 'lyrics.label',
  chord: 'scoreMenu.chord',
  fingering: 'fingering',
  figures: 'words.figures',
} as const

const ZONE_KEY =
  'grid size-11 shrink-0 place-items-center rounded-thumb leading-none whitespace-nowrap text-muted-foreground transition-colors duration-150 ease-out select-none hover:bg-background hover:text-foreground hover:duration-0 focus-visible:-outline-offset-3'

const FREE_COLUMNS_OF: Partial<Record<NotationCategory, FreeColumns>> = {
  dynamics: 3,
}

export function NotationsZone() {
  const { t } = useTranslation('editor')
  const { takes, view, actions } = useScoreEditorContext()
  const [popovers, setPopovers] = useState(false)
  const settings = useSettingsStoreApi()
  const saved = useSettings(selectPaletteCategory)
  const category = isNotationCategory(saved) ? saved : 'clef'
  const [open, setOpen] = useState(true)
  const strip = useRef<HTMLDivElement>(null)
  const roving = useRovingFocus(strip, true)
  const waits = useEditorState((state) =>
    categoryWait(category, state.layer, chosenNotes(state).length > 0),
  )
  const title = t(`palette.category.${category}`)
  return (
    <>
      {open ? (
        <aside
          aria-label={t('palette.notations')}
          className="flex min-h-0 w-80 shrink-0 flex-col bg-card shadow-[inset_1px_0_0_var(--color-border)]"
        >
          <header className="flex h-16 shrink-0 items-center gap-2 ps-4 pe-2 shadow-[inset_0_-1px_0_var(--color-border)]">
            <h2 className="min-w-0 flex-1 truncate font-sans text-subhead font-semibold text-foreground">
              {title}
            </h2>
            <NamesKey />
          </header>
          <fieldset
            disabled={takes.stage !== 'idle'}
            className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-4 pt-3 pb-6"
          >
            <PickerFree value>
              <FreeTiles value={FREE_COLUMNS_OF[category] ?? 4}>
                <ToolbarHere value>
                  <Laid>
                    <PaletteSection category={category} title={title}>
                      <KeysWait value={waits ? t(`reason.${waits}`) : null}>
                        <Tools category={category} />
                      </KeysWait>
                      {category === 'clef' ? (
                        <KeyGrid label={t('palette.octaveLines')}>
                          <LineKeys lines={['8va', '8vb', '15ma', '15mb', '22ma', '22mb']} />
                        </KeyGrid>
                      ) : category === 'key' ? (
                        <KeyGrid label={t('scoreMenu.accidentals')}>
                          <KeyAccidentalKeys />
                        </KeyGrid>
                      ) : null}
                    </PaletteSection>
                  </Laid>
                </ToolbarHere>
              </FreeTiles>
            </PickerFree>
          </fieldset>
        </aside>
      ) : null}
      <div className="flex min-h-0 w-14 shrink-0 flex-col bg-zone shadow-[inset_1px_0_0_var(--color-border)]">
        <div
          role="group"
          aria-label={t('palette.panelsOrPopovers')}
          className="m-1.5 mb-1 flex shrink-0 flex-col items-center gap-0.5 rounded-control bg-border p-0.5"
        >
          {(
            [
              { on: !popovers, label: t('palette.panels'), Icon: Palette },
              { on: popovers, label: t('palette.popovers'), Icon: Keyboard },
            ] as const
          ).map(({ on, label, Icon }) => (
            <button
              key={label}
              type="button"
              aria-pressed={on}
              aria-label={label}
              title={label}
              onClick={() => setPopovers(Icon === Keyboard)}
              className="grid size-10 place-items-center rounded-thumb text-muted-foreground hover:text-foreground focus-visible:-outline-offset-3 aria-pressed:bg-link aria-pressed:text-background"
            >
              <Icon aria-hidden className="size-5" />
            </button>
          ))}
        </div>
        {popovers ? (
          <div
            ref={strip}
            role="toolbar"
            aria-orientation="vertical"
            aria-label={t('palette.popovers')}
            {...roving}
            className="flex min-h-0 flex-1 flex-col items-center gap-0.5 overflow-y-auto px-1 py-1 scrollbar-none"
          >
            {POPOVERS.map(({ field, sign, face }) => {
              const name = t(POPOVER_NAME[field])
              return (
                <button
                  key={field}
                  type="button"
                  aria-label={name}
                  title={name}
                  onClick={() => view.openField(fieldOf(field))}
                  className={ZONE_KEY}
                >
                  <span aria-hidden className={FACE[face]}>
                    {sign}
                  </span>
                </button>
              )
            })}
            <button
              type="button"
              aria-label={t('barline.rehearsalMark')}
              title={t('barline.rehearsalMark')}
              onClick={() => actions.dispatch({ type: 'barMarks', choice: 'rehearsalMark' })}
              className={ZONE_KEY}
            >
              <span aria-hidden className={FACE.sans}>
                A
              </span>
            </button>
          </div>
        ) : (
          <div
            ref={strip}
            role="tablist"
            aria-orientation="vertical"
            aria-label={t('palette.notationsToolbox')}
            {...roving}
            className="flex min-h-0 flex-1 flex-col items-center gap-0.5 overflow-y-auto px-1 py-1 scrollbar-none"
          >
            {NOTATION_CATEGORIES.map((each) => {
              const name = t(`palette.category.${each}`)
              const { sign, face } = CATEGORY_SIGN[each]
              const chosen = open && each === category
              return (
                <button
                  key={each}
                  type="button"
                  role="tab"
                  aria-label={name}
                  title={name}
                  aria-selected={chosen}
                  onClick={() => {
                    if (chosen) return setOpen(false)
                    setPaletteCategory(settings, each)
                    setOpen(true)
                  }}
                  className={cn(ZONE_KEY, 'aria-selected:bg-link aria-selected:text-background')}
                >
                  <span aria-hidden className={FACE[face]}>
                    {sign}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </>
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
      <span className="h-1.5 w-9 rounded-pill bg-muted-foreground/30 transition-colors duration-150 hover:duration-0 group-hover:bg-muted-foreground/55 group-data-dragging:bg-muted-foreground/70" />
    </button>
  )
}
