import { signatureKey } from '@piano/music'
import { MusicSign } from '@piano/ui/music'
import { COARSE_REACH } from '@piano/ui/music'
import { Tabs } from '@base-ui/react/tabs'
import { History, Keyboard, Palette, PanelRightClose, MessageSquare } from 'lucide-react'
import { GroupsHeaded } from '@piano/ui/music'
import {
  type SheetField,
  chosenNotes,
  useEditorState,
  useScoreEditorContext,
  useCommand,
  isPaletteCategory,
  isNotationCategory,
  categoryWait,
  NOTATION_CATEGORIES,
  PALETTE_CATEGORIES,
  RECENT_FROM,
  type PaletteCategory,
  CATEGORY_HOOK,
  CATEGORY_TAB_HOOK,
} from '@/features/edit-score'
import { MotionConfig, motion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import {
  selectPaletteCategory,
  selectPaletteRecent,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { setPaletteCategory } from '@/features/preferences'
import { cn, elementIn, useScrollMotion } from '@piano/ui/lib'
import { PickerLayoutContext } from '@piano/ui/music'
import {
  Button,
  Chevron,
  TabPanel,
  ToolsPaused,
  Toolbar,
  ToolSeparator,
  PanelEdge,
  HiddenPanel,
  usePanelHidden,
} from '@piano/ui'
import { ToolbarItem } from '@piano/ui/primitives/toolbar'
import { gripRelease } from './grip'
import { BarSections } from './BarKeys'
import { FieldKey, FieldRow } from './FieldKey'
import type { FieldKey as Field } from './field-keys'
import { FlipKey } from './FlipKey'
import { AnswerKey } from './AnswerKey'
import { HideKey } from './HideKey'
import { MoveMarkKeys } from './MoveMarkKeys'
import { ScoreKeyPalette } from './ScoreKeyPalette'
import { LineKeys } from './LineKeys'
import {
  SwingKeys,
  ArticulationKeys,
  DynamicKeys,
  HoldKeys,
  JazzKeys,
  OrnamentKeys,
  PedalKeys,
  PedalLevelKeys,
  MergePedalsKey,
  SplitPedalsKey,
  TechniqueKeys,
  TwoNoteTremoloKeys,
} from './MarkKeys'
import { KeyAccidentalKeys, NoteKeys, PitchKeys } from './NoteKeys'
import { NoteInputKeys } from './NoteInputKeys'
import {
  FreeTiles,
  type FreeColumns,
  PaletteFormContext,
  RecentTools,
  ToolbarHere,
  TypedOnTop,
  InZone,
} from './palette-form'
import { NamesKey } from './NamesKey'
import { useSectionKeys } from './use-section-keys'
import { PaletteFold, KeyGrid, PaletteSection, FoldingPaletteGroup } from './palette-keys'
import { ClefKeys, SymbolKeys, RepeatKeys, TempoKeys, TextKeys } from './ScoreKeys'
import { CommentKeys } from './CommentKeys'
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
  const title = t(`palette.category.${category}`)
  return (
    <PaletteSection category={category} title={title}>
      <PaletteFold fold={`palette.${category}`} title={title}>
        <ToolsPaused value={waits ? t(`reason.${waits}`) : null}>
          <TypedTools category={category} />
        </ToolsPaused>
      </PaletteFold>
    </PaletteSection>
  )
}

const TYPED_IN: Partial<Record<PaletteCategory, Field>> = {
  clef: 'clef',
  key: 'key',
  time: 'time',
  tempo: 'tempo',
  dynamics: 'dynamic',
  ornaments: 'ornaments',
  repeats: 'repeats',
  bars: 'bars',
  holds: 'holds',
  techniques: 'techniques',
}

function TypedTools({ category }: { category: PaletteCategory }) {
  const field = TYPED_IN[category]
  if (!field) return <Tools category={category} />
  return (
    <>
      <FieldRow field={field} />
      <TypedOnTop value>
        <Tools category={category} />
      </TypedOnTop>
    </>
  )
}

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
          <FlipKey />
          <HideKey />
          <AnswerKey />
          <MoveMarkKeys />
          <FieldKey field="fingering" />
        </KeyGrid>
      )
    case 'ornaments':
      return (
        <KeyGrid>
          <OrnamentKeys />
          <LineKeys lines={['trill-line']} />
          <JazzKeys />
          <TwoNoteTremoloKeys />
          <FieldKey field="ornaments" />
        </KeyGrid>
      )
    case 'holds':
      return <HoldKeys />
    case 'techniques':
      return (
        <KeyGrid>
          <PedalKeys />
          <PedalLevelKeys />
          <MergePedalsKey />
          <SplitPedalsKey />
          <TechniqueKeys />
          <FieldKey field="techniques" />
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
    case 'comments':
      return (
        <>
          <FoldingPaletteGroup fold="comments/comments" title={t('palette.groups.comments')}>
            <CommentKeys />
          </FoldingPaletteGroup>
          <SymbolKeys />
        </>
      )
    case 'dynamics':
      return <DynamicKeys />
    case 'bars':
      return (
        <BarSections
          after={
            <>
              <FieldKey field="bars" />
              <SwingKeys />
            </>
          }
        />
      )
    case 'tempo':
      return <TempoKeys />
    case 'clef':
      return (
        <>
          <ClefKeys />
          <KeyGrid>
            <FieldKey field="clef" />
          </KeyGrid>
        </>
      )
    case 'key':
      return <ScoreKeyPalette after={<FieldKey field="key" />} />
    case 'time':
      return <TimePicker after={<FieldKey field="time" />} />
    case 'repeats':
      return (
        <>
          <RepeatKeys />
          <KeyGrid>
            <FieldKey field="repeats" />
          </KeyGrid>
        </>
      )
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
    <ToolsPaused value={waits ? t(`reason.${waits}`) : null}>
      <Tools category={category} />
    </ToolsPaused>
  )
}

function Laid({ children }: { children: ReactNode }) {
  return (
    <PaletteFormContext value="grid">
      <PickerLayoutContext value="palette">{children}</PickerLayoutContext>
    </PaletteFormContext>
  )
}

function Sections() {
  return (
    <GroupsHeaded value>
      {PALETTE_CATEGORIES.map((category) => (
        <FreeTiles key={category} value={FREE_COLUMNS_OF[category] ?? 4}>
          <Category category={category} />
        </FreeTiles>
      ))}
    </GroupsHeaded>
  )
}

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

function BowSigns() {
  return (
    <svg viewBox="0 0 28 16" className="h-4 w-7" fill="none" stroke="currentColor">
      <path d="M2 14V3M10 14V3" strokeWidth="1.5" />
      <path d="M1.25 4h9.5" strokeWidth="4" />
      <path d="M18 2l4 12 4-12" strokeWidth="1.75" strokeLinejoin="round" />
    </svg>
  )
}

const D_MAJOR = signatureKey(2, false)

function KeyOnStaff() {
  return (
    <span className="grid h-7 w-11 place-items-center [&>svg]:h-full">
      <MusicSign sign={{ key: D_MAJOR }} />
    </span>
  )
}

const CATEGORY_SIGN: Record<
  Exclude<PaletteCategory, 'recent'>,
  { sign: ReactNode; face: keyof typeof FACE }
> = {
  notes: { sign: '♩', face: 'music' },
  pitch: { sign: '♭♯', face: 'music' },
  articulations: { sign: '>', face: 'serif' },
  ornaments: { sign: <MusicSign sign="ornamentTrill" />, face: 'glyph' },
  dynamics: { sign: <MusicSign sign="dynamicForte" />, face: 'glyph' },
  bars: { sign: '\u{1D101}', face: 'music' },
  tempo: { sign: '♩=', face: 'music' },
  clef: { sign: <MusicSign sign="gClef" em={15} />, face: 'glyph' },
  key: { sign: <KeyOnStaff />, face: 'glyph' },
  time: { sign: '4/4', face: 'serif' },
  repeats: { sign: '\u{1D106}', face: 'music' },
  holds: { sign: <MusicSign sign="fermataAbove" />, face: 'glyph' },
  techniques: { sign: <BowSigns />, face: 'glyph' },
  lines: { sign: '↗', face: 'sans' },
  comments: { sign: <MessageSquare aria-hidden className="size-4" />, face: 'glyph' },
  text: { sign: 'Aa', face: 'sans' },
}

const MARK = 'absolute inset-0 rounded-inner chosen-look'

const FACE = {
  music: 'font-music text-[1.375rem]',
  term: 'font-score text-lg font-bold italic',
  serif: 'font-score text-lg font-bold',
  sans: 'font-sans text-sm font-semibold',
  glyph: 'grid size-11 place-items-center',
} as const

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
      className="flex min-w-0 flex-1 overflow-x-auto rounded-control bg-muted p-0.5 scrollbar-none"
    >
      {categories.map((category) => {
        const name = t(`palette.category.${category}`)
        const { sign, face } = CATEGORY_SIGN[category]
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
              <span aria-hidden className={cn('relative', FACE[face])}>
                {sign}
              </span>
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
  return (
    <div className="-me-2 flex shrink-0 items-center py-2 landscape-phone:py-1">
      <div className="flex min-w-0 flex-1 overflow-x-auto scrollbar-none">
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
  const [category, choose] = useCategory()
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
            <div className="flex shrink-0 items-center gap-2 pb-2 large-text:gap-1">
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

const POPOVERS = [
  { field: 'clef', sign: '𝄞', face: 'music' },
  { field: 'key', sign: '♯♯', face: 'sans' },
  { field: 'time', sign: '4/4', face: 'serif' },
  { field: 'tempo', sign: '♩=', face: 'sans' },
  { field: 'dynamic', sign: 'ppp', face: 'term' },
  { field: 'ornaments', sign: 'tr', face: 'term' },
  { field: 'techniques', sign: 'pizz.', face: 'term' },
  { field: 'holds', sign: '𝄐', face: 'music' },
  { field: 'bars', sign: '+|', face: 'serif' },
  { field: 'repeats', sign: 'D.C.', face: 'serif' },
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

function NotationFieldKey({
  field,
  sign,
  face,
}: {
  field: (typeof POPOVERS)[number]['field']
  sign: string
  face: keyof typeof FACE
}) {
  const { t } = useTranslation('editor')
  const { label: name, state, reason, run } = useCommand(`score/field-${field}`)
  const why = state.enabled ? undefined : reason
  return (
    <ToolbarItem>
      <button
        type="button"
        title={why ? `${name} · ${why}` : name}
        aria-disabled={why === undefined ? undefined : true}
        onClick={why === undefined ? () => run('pointer') : undefined}
        className={cn(
          ZONE_KEY,
          'aria-disabled:cursor-not-allowed aria-disabled:text-muted-foreground/40 aria-disabled:hover:bg-transparent',
        )}
      >
        <span aria-hidden className={cn(FACE[face], ZONE_FACE)}>
          {sign}
        </span>
        <span aria-hidden className={ZONE_NAME}>
          {t(`palette.short.${POPOVER_SHORT[field]}`)}
        </span>
        <span className="sr-only">{name}</span>
        {why ? <span className="sr-only">{why}</span> : null}
      </button>
    </ToolbarItem>
  )
}

const ZONE_KEY =
  'relative flex h-15 w-full shrink-0 cursor-pointer flex-col items-center justify-center gap-1 leading-none whitespace-nowrap text-foreground transition-colors duration-quick ease-out select-none hover:bg-muted hover:duration-0 focus-visible:-outline-offset-3'

const ZONE_FACE =
  'grid h-7 w-full grid-rows-[--spacing(7)] place-items-center leading-none *:data-[slot=smufl-glyph]:size-11'
const ZONE_NAME = 'font-sans text-xs/[1.2] font-medium'

const STARTS_GROUP: readonly PaletteCategory[] = ['dynamics', 'repeats', 'techniques', 'comments']

const POPOVER_SHORT = {
  clef: 'clef',
  key: 'key',
  time: 'time',
  tempo: 'tempo',
  dynamic: 'dynamics',
  ornaments: 'ornaments',
  techniques: 'techniques',
  holds: 'holds',
  bars: 'bars',
  repeats: 'repeats',
  text: 'text',
  lyrics: 'lyrics',
  chord: 'chord',
  fingering: 'fingering',
  figures: 'figures',
} as const satisfies Readonly<Record<(typeof POPOVERS)[number]['field'], string>>

const FREE_COLUMNS_OF: Partial<Record<PaletteCategory, FreeColumns>> = {
  dynamics: 3,
}

export function NotationsZone({
  open,
  onOpen,
}: {
  open: boolean
  onOpen: (open: boolean) => void
}) {
  const { t } = useTranslation(['editor', 'common'])
  const { takes, actions } = useScoreEditorContext()
  const [popovers, setPopovers] = useState(false)
  const settings = useSettingsStoreApi()
  const saved = useSettings(selectPaletteCategory)
  const category = isNotationCategory(saved) ? saved : 'clef'
  const waits = useEditorState((state) =>
    categoryWait(category, state.layer, chosenNotes(state).length > 0),
  )
  const title = t(`palette.category.${category}`)
  const [hidden, setHidden] = usePanelHidden('notations')
  if (hidden)
    return (
      <HiddenPanel
        name={t('panels.notations')}
        tip={t('common:showPanel', { panel: t('panels.notations') })}
        side="right"
        onShow={() => setHidden(false)}
      />
    )
  return (
    <Tabs.Root value={open ? category : null} orientation="vertical" className="contents">
      {open ? (
        <TabPanel
          value={category}
          className="relative flex min-h-0 w-[var(--panel-notations,20rem)] shrink-0 flex-col bg-card line-s"
        >
          <header className="flex h-16 shrink-0 items-center gap-2 ps-4 pe-2 line-b">
            <h2 className="min-w-0 flex-1 truncate font-sans text-sm font-semibold text-foreground">
              {title}
            </h2>
            <NamesKey />
          </header>
          <fieldset
            disabled={takes.stage !== 'idle'}
            className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-4 pt-3 pb-6"
          >
            <GroupsHeaded value>
              <FreeTiles value={FREE_COLUMNS_OF[category] ?? 4}>
                <ToolbarHere value>
                  <InZone value>
                    <Laid>
                      <PaletteSection category={category} title={title}>
                        <ToolsPaused value={waits ? t(`reason.${waits}`) : null}>
                          <TypedTools category={category} />
                        </ToolsPaused>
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
                  </InZone>
                </ToolbarHere>
              </FreeTiles>
            </GroupsHeaded>
          </fieldset>
          <PanelEdge
            panel="notations"
            side="left"
            label={t('common:resize.width')}
            start={320}
            least={264}
            most={480}
            onFold={() => onOpen(false)}
          />
        </TabPanel>
      ) : null}
      <div className="flex min-h-0 w-rail shrink-0 flex-col line-s">
        <div
          role="group"
          aria-label={t('palette.panelsOrPopovers')}
          className="grid h-11 shrink-0 grid-cols-2 line-b"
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
              className={cn(
                COARSE_REACH,
                'relative grid cursor-pointer place-items-center text-muted-foreground transition-colors duration-quick ease-out hover:bg-muted hover:text-foreground hover:duration-0 focus-visible:-outline-offset-3 aria-pressed:chosen-look',
              )}
            >
              <Icon aria-hidden className="size-5" />
            </button>
          ))}
        </div>
        <fieldset disabled={takes.stage !== 'idle'} className="contents">
          {popovers ? (
            <Toolbar
              vertical
              label={t('palette.popovers')}
              className="flex min-h-0 flex-1 flex-col overflow-y-auto scrollbar-none"
            >
              {POPOVERS.map(({ field, sign, face }) => (
                <NotationFieldKey key={field} field={field} sign={sign} face={face} />
              ))}
              <ToolbarItem>
                <button
                  type="button"
                  title={t('barline.rehearsalMark')}
                  onClick={() => actions.dispatch({ type: 'barMarks', choice: 'rehearsalMark' })}
                  className={ZONE_KEY}
                >
                  <span aria-hidden className={cn(FACE.sans, ZONE_FACE)}>
                    A
                  </span>
                  <span aria-hidden className={ZONE_NAME}>
                    {t('palette.short.rehearsal')}
                  </span>
                  <span className="sr-only">{t('barline.rehearsalMark')}</span>
                </button>
              </ToolbarItem>
            </Toolbar>
          ) : (
            <Tabs.List
              aria-label={t('palette.notationsToolbox')}
              className="flex min-h-0 flex-1 flex-col overflow-y-auto scrollbar-none"
            >
              {NOTATION_CATEGORIES.map((each) => {
                const name = t(`palette.category.${each}`)
                const { sign, face } = CATEGORY_SIGN[each]
                const chosen = open && each === category
                return (
                  <Tabs.Tab
                    key={each}
                    value={each}
                    title={name}
                    onClick={() => {
                      if (chosen) return onOpen(false)
                      setPaletteCategory(settings, each)
                      onOpen(true)
                    }}
                    className={cn(
                      ZONE_KEY,
                      STARTS_GROUP.includes(each) && 'line-t',
                      'aria-selected:chosen-look',
                    )}
                  >
                    <span aria-hidden className={cn(FACE[face], ZONE_FACE)}>
                      {sign}
                    </span>
                    <span
                      aria-hidden
                      className={cn(ZONE_NAME, chosen ? 'font-semibold' : 'font-medium')}
                    >
                      {t(`palette.short.${each}`)}
                    </span>
                    <span className="sr-only">{name}</span>
                  </Tabs.Tab>
                )
              })}
            </Tabs.List>
          )}
        </fieldset>
        <button
          type="button"
          title={t('common:hideNamed', { panel: t('panels.notations') })}
          onClick={() => setHidden(true)}
          className={cn(ZONE_KEY, 'line-t')}
        >
          <PanelRightClose aria-hidden className="size-5.5" />
          <span className={ZONE_NAME}>{t('common:hidePanel')}</span>
        </button>
      </div>
    </Tabs.Root>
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
