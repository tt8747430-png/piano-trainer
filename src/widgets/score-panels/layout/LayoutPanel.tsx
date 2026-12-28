import {
  useState,
  type ChangeEvent,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { useSearch } from '@tanstack/react-router'
import { CueFields } from './CueFields'
import { GraduationCap, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  hasFlows,
  HIDE_EMPTY,
  INSTRUMENT_CHANGES,
  MARGIN_CM,
  MARGIN_SIDES,
  LAST_SYSTEMS,
  BAR_NUMBERINGS,
  BAR_NUMBER_FRAMES,
  CHORD_PLACES,
  MUSIC_FONTS,
  NOTE_SPACING,
  ORIENTATIONS,
  PAGE_SIZE_GROUPS,
  STAFF_MM,
  SYSTEM_DIVIDERS,
  STAFF_ROOM,
  STAFF_SCALE,
  STAFF_SPACE,
  SYSTEM_SPACE,
  usePieces,
  usePiecesStoreApi,
  fullNotation,
  condenseGroupsOf,
  formatOf,
  houseStyleOf,
  layoutOf,
  newCustomId,
  newCustomName,
  useLayoutGroups,
  type CustomLayout,
  PITCHES,
  ANSWER_WAYS,
  playersOf,
  staffNamesOf,
  usePlayerNames,
  type LayoutFormat,
  type LayoutRef,
  type Player,
  type StaffNumbers,
  type VoicesShown,
  type NotationRules,
  VOICE_RESTS,
  playerStaves,
  staffNamingOf,
} from '@/entities/piece'
import {
  setNewLayout,
  useEditorState,
  useScoreEditorContext,
  type EditSearch,
} from '@/features/edit-score'
import { cn, useLocale, useListFormat } from '@piano/ui/lib'
import { flipped } from '@/shared/lib'
import {
  fontFamily,
  pageTextOf,
  PART_STYLES,
  TEXT_FONT_NAMES,
  TEXT_FONTS,
  TEXT_PARTS,
  TEXT_POINTS,
  withParagraphChange,
  type PageText,
  type PointRange,
  BEAM_SLANTS,
  SLUR_CURVATURES,
  CHORD_ALIGNS,
  ENGRAVING_RANGE,
  PERCENT_MEASURES,
  MULTI_REST_STYLES,
  KEY_CANCELLATIONS,
  SYNCOPATIONS,
  type EngravingMeasure,
  type TextFont,
  isBuiltInTemplate,
  isInsertedPage,
  knownTemplates,
  ownTemplateOf,
  PAGES_MOST,
  templateById,
  templateIdOf,
  withInsertedPage,
  withOverride,
  withoutInsertedPage,
  type LayoutPages,
  type PageTemplate,
  type TextPart,
  type StaffId,
  type TextStyles,
  ACCIDENTAL_RULES,
  BEAM_GROUPINGS,
  BEAM_RESTS,
  COURTESY_RULES,
  QUARTER_TONE_SIGNS,
  STAFF_NAME_FORMS,
  TUPLET_BRACKETS,
  TUPLET_NUMBERS,
  LYRICS_PLACES,
} from '@piano/music/notation'
import {
  DIMINISHEDS,
  HALF_DIMINISHEDS,
  MAJOR_SEVENTHS,
  MINORS,
  NOTE_VOICES,
  type ChordPrint,
  type NoteVoice,
} from '@piano/music'
import { fullPlayback, PLAYBACK_MEASURES, PLAYBACK_RANGE } from '@piano/music/arrangement'
import {
  Checkbox,
  Choice,
  Picker,
  Group,
  Row,
  sayUndo,
  Sheet,
  Stepper,
  Button,
  Field,
  useSheetDraft,
} from '@piano/ui'
import { Input } from '@piano/ui/primitives/input'
import { Slider, SliderLabel } from '@piano/ui/primitives/slider'
import { Switch } from '@piano/ui/primitives/switch'

const printedChords = (print: ChordPrint): string[] => [
  `C${print.majorSeventh}7`,
  `A${print.minor}`,
  `B${print.diminished}`,
  `B${print.halfDiminished === 'ø' ? 'ø7' : 'm7♭5'}`,
]

function SongList({
  songs,
  onCopy,
}: {
  songs: readonly { readonly id: string; readonly title: string }[]
  onCopy: (id: string) => void
}) {
  const { t } = useTranslation('editor')
  const { close } = useSheetDraft()
  return (
    <Picker<string>
      look="open"
      label={t('layout.copyFrom')}
      options={songs.map((song) => ({ value: song.id, label: song.title }))}
      value={null}
      onChange={(id) => {
        close()
        onCopy(id)
      }}
    />
  )
}

type Group =
  | 'pitch'
  | 'answers'
  | 'condensing'
  | 'cues'
  | 'voices'
  | 'stems'
  | 'voiceRests'
  | 'multiRests'
  | 'pages'
  | 'staves'
  | 'hideEmpty'
  | 'instrumentChanges'
  | 'staffNames'
  | 'bars'
  | 'beams'
  | 'tuplets'
  | 'engraving'
  | 'markPlacement'
  | 'playback'
  | 'accidentals'
  | 'barNumbers'
  | 'chords'
  | 'lyrics'
  | 'text'
  | 'font'

const LINE_MEASURES = [
  'stemThickness',
  'tieThickness',
  'slurThickness',
  'graceScale',
  'ledgerThickness',
  'ledgerLength',
  'barlineThickness',
  'endingLineThickness',
  'staffLineThickness',
  'bracketThickness',
] satisfies readonly EngravingMeasure[]
const MARK_MEASURES = [
  'articulationDistance',
  'dynamicsDistance',
  'hairpinThickness',
  'hairpinOpening',
  'fingeringSize',
] satisfies readonly EngravingMeasure[]

const useNumber = () => {
  const locale = useLocale()
  return (value: number) =>
    new Intl.NumberFormat(locale, { maximumFractionDigits: 1, minimumFractionDigits: 0 }).format(
      value,
    )
}

const PAGE_SIZE_GROUP_IDS = ['iso', 'us', 'music'] as const

function LayoutSlider({
  label,
  value,
  min,
  max,
  step,
  shown,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  shown: (value: number) => string
  onChange: (value: number) => void
}) {
  const [held, setHeld] = useState<number | null>(null)
  return (
    <Slider
      min={min}
      max={max}
      step={step}
      value={held ?? value}
      onValueChange={(next) => setHeld(next)}
      onValueCommitted={(next) => {
        setHeld(null)
        if (next !== value) onChange(next)
      }}
      className="flex flex-col gap-2 py-1"
    >
      <div className="flex justify-between gap-3">
        <SliderLabel>{label}</SliderLabel>
        <span className="text-muted-foreground tabular-nums">{shown(held ?? value)}</span>
      </div>
    </Slider>
  )
}

function useTypedNumber(value: number, commit: (read: number) => void) {
  const locale = useLocale()
  const [text, setText] = useState<string | null>(null)
  const keep = () => {
    if (text === null) return
    const read = Number.parseFloat(text.replace(',', '.'))
    if (Number.isFinite(read)) commit(read)
    setText(null)
  }
  return {
    inputMode: 'decimal',
    enterKeyHint: 'done',
    value:
      text ??
      new Intl.NumberFormat(locale, { maximumFractionDigits: 3, useGrouping: false }).format(value),
    onChange: (event: ChangeEvent<HTMLInputElement>) => setText(event.target.value),
    onBlur: keep,
    onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') keep()
    },
  } as const
}

function MarginField({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (value: number) => void
}) {
  const typed = useTypedNumber(value, (read) =>
    onChange(Math.min(MARGIN_CM.max, Math.max(MARGIN_CM.min, read))),
  )
  return (
    <label className="flex flex-col gap-1 text-sm text-muted-foreground">
      {label}
      <Input
        aria-label={label}
        {...typed}
        className="h-11 text-base text-foreground tabular-nums"
      />
    </label>
  )
}

const stepped = (read: number, range: PointRange) =>
  Math.round(
    Math.min(range.max, Math.max(range.min, Math.round(read / range.step) * range.step)) * 100,
  ) / 100

function TypedNumber({
  label,
  unit,
  value,
  range,
  onChange,
}: {
  label: string
  unit: string
  value: number
  range: PointRange
  onChange: (value: number) => void
}) {
  const { t } = useTranslation('common')
  const typed = useTypedNumber(value, (read) => {
    const next = stepped(read, range)
    if (next !== value) onChange(next)
  })
  return (
    <>
      <Input
        aria-label={t('withUnit', { label, unit })}
        {...typed}
        className="h-10 w-16 shrink-0 text-right text-base tabular-nums pointer-coarse:h-11"
      />
      <span className="w-14 shrink-0 text-sm text-muted-foreground">{unit}</span>
    </>
  )
}

function NumberSlider({
  label,
  unit,
  value,
  range,
  onChange,
}: {
  label: string
  unit: string
  value: number
  range: PointRange
  onChange: (value: number) => void
}) {
  const [held, setHeld] = useState<number | null>(null)
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <span className="min-w-0 flex-1">{label}</span>
        <TypedNumber
          key={held ?? value}
          label={label}
          unit={unit}
          value={held ?? value}
          range={range}
          onChange={onChange}
        />
      </div>
      <Slider
        min={range.min}
        max={range.max}
        step={range.step}
        value={held ?? value}
        onValueChange={(next) => setHeld(next)}
        onValueCommitted={(next) => {
          setHeld(null)
          if (next !== value) onChange(next)
        }}
      >
        <SliderLabel className="sr-only">{label}</SliderLabel>
      </Slider>
    </div>
  )
}

function TitledSegmented<V extends string>(props: ComponentProps<typeof Choice<V>>) {
  return (
    <div className="flex flex-col gap-2">
      <span aria-hidden className="font-semibold">
        {props.label}
      </span>
      <Choice {...props} />
    </div>
  )
}

const fontsUsed = (text: PageText): readonly string[] => [
  ...new Set(TEXT_PARTS.map((part) => TEXT_FONT_NAMES[text[part].font])),
]

function TextPartRow({
  part,
  text,
  styles,
  onChange,
}: {
  part: TextPart
  text: PageText
  styles: TextStyles
  onChange: (styles: TextStyles) => void
}) {
  const { t } = useTranslation('editor')
  const label = t(`layout.textParts.${part}`)
  const style = text[part]
  const setPart = (next: { readonly font?: TextFont; readonly size?: number }) =>
    onChange(withParagraphChange(styles, PART_STYLES[part], next))
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-1.5 py-1">
      <span>{label}</span>
      <div className="flex items-center gap-2">
        <Picker
          look="bare"
          label={t('layout.textFont', { part: label })}
          value={style.font}
          options={TEXT_FONTS.map((each) => ({ value: each, label: TEXT_FONT_NAMES[each] }))}
          face={(font) => (
            <span className="font-normal" style={{ fontFamily: fontFamily(font) }}>
              {TEXT_FONT_NAMES[font]}
            </span>
          )}
          onChange={(font) => setPart({ font })}
          className="min-w-0 flex-1"
        />
        <TypedNumber
          key={style.size}
          label={label}
          unit={t('layout.units.points')}
          value={style.size}
          range={TEXT_POINTS[part]}
          onChange={(size) => setPart({ size })}
        />
      </div>
    </div>
  )
}

const PAGE_PARTS = ['title', 'credits'] as const satisfies readonly TextPart[]
const MUSIC_PARTS = ['words', 'chords', 'tempo', 'text'] as const satisfies readonly TextPart[]

function CustomFields({
  custom,
  players,
  nameOf,
}: {
  custom: CustomLayout
  players: readonly Player[]
  nameOf: (id: string) => string
}) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const locale = useLocale()
  const name = staffNamesOf([custom], locale)[0] ?? ''
  const [text, setText] = useState<string | null>(null)
  const keep = () => {
    if (text !== null && text.trim() !== '')
      actions.dispatch({
        type: 'customLayout',
        edit: { kind: 'rename', id: custom.id, name: text },
      })
    setText(null)
  }
  const choose = (id: string, on: boolean) =>
    actions.dispatch({
      type: 'customLayout',
      edit: {
        kind: 'players',
        id: custom.id,
        players: players
          .map((player) => player.id)
          .filter((each) => (each === id ? on : custom.players.includes(each))),
      },
    })
  const remove = () => {
    actions.dispatch({ type: 'customLayout', edit: { kind: 'remove', id: custom.id } })
    sayUndo(t('layout.custom.deleted', { name }), () => actions.dispatch({ type: 'undo' }))
  }
  return (
    <div role="group" aria-label={t('layout.custom.group')} className="flex flex-col gap-3">
      <Field
        label={t('layout.custom.name')}
        value={text ?? name}
        maxLength={60}
        enterKeyHint="done"
        onChange={setText}
        onBlur={keep}
        onKeyDown={(event) => {
          if (event.key === 'Enter') keep()
        }}
      />
      <div className="flex flex-col">
        <p className="py-1 text-sm font-semibold text-muted-foreground">
          {t('layout.custom.players')}
        </p>
        {players.map((player) => (
          <label
            key={player.id}
            className="flex min-h-12 items-center gap-4 line-t first-of-type:shadow-none"
          >
            <span className="min-w-0 flex-1">{nameOf(player.id)}</span>
            <Switch
              checked={custom.players.includes(player.id)}
              onCheckedChange={(on) => choose(player.id, on)}
            />
          </label>
        ))}
      </div>
      <Button tone="destructive-ghost" className="-ms-4 self-start" onClick={remove}>
        {t('layout.custom.delete')}
      </Button>
    </div>
  )
}

function PageTemplateFields({
  pages,
  onChange,
}: {
  pages: LayoutPages | undefined
  onChange: (pages: LayoutPages | undefined) => void
}) {
  const { t } = useTranslation('editor')
  const [page, setPage] = useState(1)
  const nameOf = (template: PageTemplate) =>
    isBuiltInTemplate(template.id)
      ? t(`layout.pageTemplates.${template.id}`)
      : (template.name ?? template.id)
  const overrides = Object.entries(pages?.overrides ?? {})
    .map(([number, override]) => ({ number: Number(number), template: override.template }))
    .toSorted((a, b) => a.number - b.number)
  const insertAt = (at: number) => {
    onChange(withInsertedPage(pages, at))
    setPage(at)
  }
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 font-semibold">{t('layout.pageTemplate')}</legend>
      <div className="flex items-center justify-between gap-3">
        <span>{t('layout.pageNumber')}</span>
        <Stepper
          label={t('layout.pageNumber')}
          value={page}
          min={1}
          max={PAGES_MOST}
          format={String}
          onChange={setPage}
          decrease={t('layout.pageBefore')}
          increase={t('layout.pageAfter')}
        />
      </div>
      <Picker
        look="bare"
        label={t('layout.pageTemplate')}
        value={templateIdOf(pages, page)}
        options={knownTemplates(pages).map((template) => ({
          value: template.id,
          label: nameOf(template),
        }))}
        onChange={(template) => onChange(withOverride(pages, page, template))}
      />
      <div className="flex flex-col gap-2">
        <Button tone="quiet" onClick={() => insertAt(page)}>
          {t('layout.insertPageBefore')}
        </Button>
        <Button tone="quiet" disabled={page === PAGES_MOST} onClick={() => insertAt(page + 1)}>
          {t('layout.insertPageAfter')}
        </Button>
      </div>
      {overrides.length === 0 ? (
        <p className="text-muted-foreground">{t('layout.noPageOverrides')}</p>
      ) : (
        <ul className="flex flex-col">
          {overrides.map((override) => (
            <li key={override.number} className="flex min-h-12 items-center gap-3">
              <span className="min-w-0 flex-1">
                {t('layout.pageOverride', {
                  n: override.number,
                  template: nameOf(templateById(pages, override.template)),
                })}
              </span>
              <Button
                tone="ghost"
                onClick={() =>
                  onChange(
                    isInsertedPage(pages, override.number)
                      ? withoutInsertedPage(pages, override.number)
                      : withOverride(pages, override.number, ownTemplateOf(override.number)),
                  )
                }
              >
                {t(
                  isInsertedPage(pages, override.number)
                    ? 'layout.removeInsertedPage'
                    : 'layout.removePageOverride',
                )}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </fieldset>
  )
}

const STEM_WAYS = ['up', 'down'] as const
type StemWay = (typeof STEM_WAYS)[number]
const standardStem = (voice: NoteVoice): StemWay => (voice % 2 === 1 ? 'up' : 'down')

function useNamedStaves(
  players: readonly Player[],
  nameOf: (id: string) => string,
): readonly { readonly staff: StaffId; readonly name: string }[] {
  const { t } = useTranslation('editor')
  return players.flatMap((player) =>
    playerStaves(player).map((staff, at, all) => ({
      staff,
      name:
        all.length === 1
          ? nameOf(player.id)
          : t('layout.staffPart', { player: nameOf(player.id), n: at + 1 }),
    })),
  )
}

function StaffSliders({
  legend,
  unit,
  range,
  players,
  nameOf,
  values,
  onChange,
}: {
  legend: string
  unit: string
  range: PointRange & { readonly standard: number }
  players: readonly Player[]
  nameOf: (id: string) => string
  values: StaffNumbers
  onChange: (values: StaffNumbers | undefined) => void
}) {
  const staves = useNamedStaves(players, nameOf)
  const set = (staff: StaffId, value: number) => {
    const { [staff]: _was, ...rest } = values
    const next = value === range.standard ? rest : { ...rest, [staff]: value }
    onChange(Object.keys(next).length > 0 ? next : undefined)
  }
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-2 font-semibold">{legend}</legend>
      {staves.map(({ staff, name }) => (
        <NumberSlider
          key={staff}
          label={name}
          unit={unit}
          range={range}
          value={values[staff] ?? range.standard}
          onChange={(value) => set(staff, value)}
        />
      ))}
    </fieldset>
  )
}

function VoicesShownFields({
  players,
  nameOf,
  voices,
  onChange,
}: {
  players: readonly Player[]
  nameOf: (id: string) => string
  voices: VoicesShown
  onChange: (voices: VoicesShown | undefined) => void
}) {
  const { t } = useTranslation('editor')
  const staves = useNamedStaves(players, nameOf)
  const toggle = (staff: StaffId, voice: NoteVoice, on: boolean) => {
    const was = voices[staff] ?? NOTE_VOICES
    const next = NOTE_VOICES.filter((each) => (each === voice ? on : was.includes(each)))
    const { [staff]: _was, ...rest } = voices
    const kept =
      next.length === 0 || next.length === NOTE_VOICES.length ? rest : { ...rest, [staff]: next }
    onChange(Object.keys(kept).length > 0 ? kept : undefined)
  }
  return (
    <ul className="flex flex-col">
      {staves.map(({ staff, name }) => (
        <li key={staff} className="flex min-h-12 flex-wrap items-center gap-x-4 gap-y-1">
          <span className="min-w-0 flex-1">{name}</span>
          <div
            role="group"
            aria-label={t('layout.staffVoices', { staff: name })}
            className="flex gap-3"
          >
            {NOTE_VOICES.map((voice) => (
              <label key={voice} className="flex min-h-10 items-center gap-1.5">
                <Checkbox
                  aria-label={t('layout.voiceShown', { n: voice })}
                  checked={(voices[staff] ?? NOTE_VOICES).includes(voice)}
                  disabled={
                    (voices[staff] ?? NOTE_VOICES).length === 1 &&
                    (voices[staff] ?? NOTE_VOICES).includes(voice)
                  }
                  onCheckedChange={(on) => toggle(staff, voice, on === true)}
                />
                <span aria-hidden className="tabular-nums">
                  {voice}
                </span>
              </label>
            ))}
          </div>
        </li>
      ))}
    </ul>
  )
}

export function LayoutPanel() {
  const { t } = useTranslation(['editor', 'music'])
  const list = useListFormat()
  const number = useNumber()
  const sliders = (measures: readonly EngravingMeasure[]) =>
    measures.map((measure) => (
      <NumberSlider
        key={measure}
        label={t(`layout.engravingMeasures.${measure}`)}
        unit={t(
          PERCENT_MEASURES.includes(measure) ? 'layout.units.percent' : 'layout.units.spaces',
        )}
        range={ENGRAVING_RANGE[measure]}
        value={layout[measure]}
        onChange={(value) => setRule({ [measure]: value })}
      />
    ))
  const { actions } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  const { layout: shownTab = 'score' }: Partial<EditSearch> = useSearch({ strict: false })
  const tab: LayoutRef = /^(part|custom):/.test(shownTab) ? shownTab : 'score'
  const [followed, setFollowed] = useState(tab)
  const [of, setOf] = useState<LayoutRef>(tab)
  if (followed !== tab) {
    setFollowed(tab)
    setOf(tab)
  }
  const shown = layoutOf(draft, of)
  const custom = draft.layouts.custom?.find((each) => `custom:${each.id}` === of)
  const ref: LayoutRef = custom ? of : shown.ref
  const format = formatOf(draft.layouts, ref)
  const groups = useLayoutGroups(draft)
  const addCustom = () => {
    actions.dispatch({
      type: 'customLayout',
      edit: { kind: 'add', name: newCustomName(draft.layouts, t('layout.custom.new')) },
    })
    setOf(`custom:${newCustomId(draft.layouts)}`)
  }
  const studentCopy = () => {
    const id = newCustomId(draft.layouts)
    const name = newCustomName(draft.layouts, t('layout.studentCopy'))
    actions.dispatch({
      type: 'customLayout',
      edit: {
        kind: 'add',
        name,
        players: shown.players.map((player) => player.id),
        format: { ...format, answers: 'hidden' },
      },
    })
    setOf(`custom:${id}`)
    sayUndo(t('layout.studentCopyMade', { name }), () => {
      actions.dispatch({ type: 'customLayout', edit: { kind: 'remove', id } })
      setOf(ref)
    })
  }
  const layout = {
    ...shown.full,
    staffNames: staffNamingOf(shown.format, shown.players.length),
    ...fullNotation(draft.notation),
  }
  const pageText = pageTextOf([draft.styles, layout.styles])
  const playerNames = usePlayerNames(draft)
  const players = playersOf(draft)
  const nameOf = (id: string) => playerNames.get(id) ?? id
  const pieces = usePiecesStoreApi()
  const newLayout = usePieces((state) => state.newLayout)
  const { moves: _moves, ...shared } = format ?? {}
  const isNewLayout =
    JSON.stringify(shared) === JSON.stringify(newLayout?.format ?? {}) &&
    JSON.stringify(draft.notation) === JSON.stringify(newLayout?.notation ?? {})
  const keepForNew = () => {
    const was = newLayout
    setNewLayout(pieces, { ...(format ? { format } : {}), notation: draft.notation })
    sayUndo(t('layout.usedForNew'), () => setNewLayout(pieces, was))
  }
  const [open, setOpen] = useState<ReadonlySet<Group>>(new Set(['pages']))
  const set = (
    change: LayoutFormat & {
      readonly voices?: VoicesShown | undefined
      readonly staffScales?: StaffNumbers | undefined
      readonly staffRooms?: StaffNumbers | undefined
      readonly pages?: LayoutPages | undefined
    },
  ) => {
    const next: { -readonly [K in keyof LayoutFormat]: LayoutFormat[K] } = {
      ...format,
      ...change,
    }
    if (next.pages === undefined) delete next.pages
    if (next.voices === undefined) delete next.voices
    if (next.staffScales === undefined) delete next.staffScales
    if (next.staffRooms === undefined) delete next.staffRooms
    actions.dispatch({ type: 'layout', layout: next, of: ref })
  }
  const setRule = (change: NotationRules) =>
    actions.dispatch({ type: 'notation', notation: { ...draft.notation, ...change } })
  const setVoiceStem = (voice: NoteVoice, way: StemWay) => {
    const { [voice]: _was, ...others } = draft.notation?.voiceStems ?? {}
    const stems = way === standardStem(voice) ? others : { ...others, [voice]: way }
    const { voiceStems: _stems, ...rules } = draft.notation ?? {}
    actions.dispatch({
      type: 'notation',
      notation: Object.keys(stems).length > 0 ? { ...rules, voiceStems: stems } : rules,
    })
  }
  const songs = usePieces((state) => state.songs)
  const heard = fullPlayback(draft.playback)
  const current = JSON.stringify({ format: shared, notation: draft.notation ?? {} })
  const styled = songs.filter((song) => JSON.stringify(houseStyleOf(song)) !== current)
  const copyFrom = (id: string) => {
    const song = songs.find((each) => each.id === id)
    if (!song) return
    const was = { format: format ?? {}, notation: draft.notation }
    const style = houseStyleOf(song)
    actions.dispatch({ type: 'layout', layout: style.format })
    actions.dispatch({ type: 'notation', notation: style.notation, joins: true })
    sayUndo(t('layout.copiedFrom', { title: song.title }), () => {
      actions.dispatch({ type: 'layout', layout: was.format })
      actions.dispatch({ type: 'notation', notation: was.notation, joins: true })
    })
  }
  const reset = () => {
    const was = { format: format ?? {}, notation: draft.notation }
    actions.dispatch({ type: 'layout', layout: newLayout?.format ?? {} })
    actions.dispatch({ type: 'notation', notation: newLayout?.notation ?? {}, joins: true })
    sayUndo(t('layout.resetDone'), () => {
      actions.dispatch({ type: 'layout', layout: was.format })
      actions.dispatch({ type: 'notation', notation: was.notation, joins: true })
    })
  }
  const toggle = (group: Group) => setOpen((was) => flipped(was, group))
  const fold = (group: Group, value: string, children: ReactNode) => (
    <Group
      key={group}
      level="row"
      tag="h3"
      surface="bare"
      title={t(`layout.groups.${group}`)}
      value={value}
      fold={{ open: open.has(group), toggle: () => toggle(group) }}
    >
      {children}
    </Group>
  )
  const printRow = <K extends keyof ChordPrint>(
    part: K,
    choices: readonly ChordPrint[K][],
    at: number,
  ) => {
    const label: `layout.chordPrint.${keyof ChordPrint}` = `layout.chordPrint.${part}`
    return (
      <TitledSegmented
        label={t(label)}
        value={layout.chordPrint[part]}
        options={choices.map((each) => ({
          value: each,
          label: printedChords({ ...layout.chordPrint, [part]: each })[at] ?? each,
        }))}
        onChange={(chosen) => set({ chordPrint: { ...layout.chordPrint, [part]: chosen } })}
      />
    )
  }
  const mm = (value: number) => t('layout.mm', { value: number(value) })
  const spacingEnd = (value: number) =>
    value <= NOTE_SPACING.min + 10
      ? t('layout.compact')
      : value >= NOTE_SPACING.max - 10
        ? t('layout.wide')
        : null
  const spacing = (value: number) => spacingEnd(value) ?? number(value)
  return (
    <div className="flex flex-col gap-4">
      <Picker
        look="bare"
        label={t('layout.layouts.label')}
        value={ref}
        groups={groups}
        onChange={setOf}
      />
      <Group label={t('layout.layouts.label')}>
        <Row
          lead={<Plus aria-hidden className="size-4" />}
          title={t('layout.custom.add')}
          onClick={addCustom}
        />
        <Row
          lead={<GraduationCap aria-hidden className="size-4" />}
          title={t('layout.studentCopy')}
          onClick={studentCopy}
        />
      </Group>
      {custom ? <CustomFields custom={custom} players={players} nameOf={nameOf} /> : null}
      <Group title={t('layout.sets.page')}>
        {fold(
          'pages',
          t(`layout.pageSizes.${layout.pageSize}`),
          <>
            <Choice
              label={t('layout.orientation')}
              value={layout.orientation}
              options={ORIENTATIONS.map((each) => ({
                value: each,
                label: t(`layout.orientations.${each}`),
              }))}
              onChange={(orientation) => set({ orientation })}
            />
            <Picker
              label={t('layout.pageSize')}
              value={layout.pageSize}
              groups={PAGE_SIZE_GROUP_IDS.map((group) => ({
                label: t(`layout.pageSizeGroups.${group}`),
                options: PAGE_SIZE_GROUPS[group].map((each) => ({
                  value: each,
                  label: t(`layout.pageSizes.${each}`),
                })),
              }))}
              onChange={(pageSize) => set({ pageSize })}
            />
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 font-semibold">{t('layout.margins')}</legend>
              <div className="grid grid-cols-2 gap-2">
                {MARGIN_SIDES.map((side) => (
                  <MarginField
                    key={`${side}-${layout.margins[side]}`}
                    label={t(`layout.marginSides.${side}`)}
                    value={layout.margins[side]}
                    onChange={(value) => set({ margins: { ...layout.margins, [side]: value } })}
                  />
                ))}
              </div>
            </fieldset>
            <PageTemplateFields pages={format?.pages} onChange={(pages) => set({ pages })} />
            {hasFlows(draft) ? (
              <>
                <label className="flex min-h-12 items-center gap-4">
                  <span className="min-w-0 flex-1">{t('layout.movementOwnPage')}</span>
                  <Switch
                    checked={format?.flowBreak !== 'none'}
                    onCheckedChange={(own) => set({ flowBreak: own ? 'page' : 'none' })}
                  />
                </label>
                <label className="flex min-h-12 items-center gap-4">
                  <span className="min-w-0 flex-1">{t('layout.movementHeadings')}</span>
                  <Switch
                    checked={format?.flowHeading !== false}
                    onCheckedChange={(flowHeading) => set({ flowHeading })}
                  />
                </label>
              </>
            ) : null}
          </>,
        )}
        {fold(
          'staves',
          mm(layout.staffSize),
          <>
            <NumberSlider
              label={t('layout.staffSize')}
              unit={t('layout.units.mm')}
              range={STAFF_MM}
              value={layout.staffSize}
              onChange={(staffSize) => set({ staffSize })}
            />
            <NumberSlider
              label={t('layout.staffSpace')}
              unit={t('layout.units.spaces')}
              range={STAFF_SPACE}
              value={layout.staffSpace}
              onChange={(staffSpace) => set({ staffSpace })}
            />
            <NumberSlider
              label={t('layout.systemSpace')}
              unit={t('layout.units.spaces')}
              range={SYSTEM_SPACE}
              value={layout.systemSpace}
              onChange={(systemSpace) => set({ systemSpace })}
            />
            <TitledSegmented
              label={t('layout.systemDividers')}
              value={layout.systemDividers}
              options={SYSTEM_DIVIDERS.map((each) => ({
                value: each,
                label: t(`layout.systemDividerChoices.${each}`),
              }))}
              onChange={(systemDividers) => set({ systemDividers })}
            />
            {shown.players.length > 0 ? (
              <>
                <StaffSliders
                  legend={t('layout.staffScales')}
                  unit="%"
                  range={STAFF_SCALE}
                  players={shown.players}
                  nameOf={nameOf}
                  values={format?.staffScales ?? {}}
                  onChange={(staffScales) => set({ staffScales })}
                />
                <StaffSliders
                  legend={t('layout.staffRooms')}
                  unit={t('layout.units.spaces')}
                  range={STAFF_ROOM}
                  players={shown.players}
                  nameOf={nameOf}
                  values={format?.staffRooms ?? {}}
                  onChange={(staffRooms) => set({ staffRooms })}
                />
              </>
            ) : null}
          </>,
        )}
        {fold(
          'hideEmpty',
          t(`layout.hideEmptyChoices.${layout.hideEmpty}`),
          <Choice
            look="rows"
            label={t('layout.groups.hideEmpty')}
            value={layout.hideEmpty}
            options={HIDE_EMPTY.map((each) => ({
              value: each,
              label: t(`layout.hideEmptyChoices.${each}`),
            }))}
            onChange={(hideEmpty) => set({ hideEmpty })}
          />,
        )}
        {fold(
          'staffNames',
          t('layout.staffNames.summary', {
            first: t(`layout.staffNames.forms.${layout.staffNames.first}`),
            later: t(`layout.staffNames.then.${layout.staffNames.later}`),
          }),
          <>
            {(['first', 'later'] as const).map((system) => (
              <TitledSegmented
                key={system}
                label={t(`layout.staffNames.${system}`)}
                value={layout.staffNames[system]}
                options={STAFF_NAME_FORMS.map((each) => ({
                  value: each,
                  label: t(`layout.staffNames.forms.${each}`),
                }))}
                onChange={(form) => set({ staffNames: { ...layout.staffNames, [system]: form } })}
              />
            ))}
          </>,
        )}
        {fold(
          'instrumentChanges',
          t(`layout.instrumentChangeChoices.${layout.instrumentChanges}`),
          <Choice
            look="rows"
            label={t('layout.groups.instrumentChanges')}
            value={layout.instrumentChanges}
            options={INSTRUMENT_CHANGES.map((each) => ({
              value: each,
              label: t(`layout.instrumentChangeChoices.${each}`),
            }))}
            onChange={(instrumentChanges) => set({ instrumentChanges })}
          />,
        )}
        {fold(
          'bars',
          spacingEnd(layout.noteSpacing) ?? t('layout.normal'),
          <>
            <LayoutSlider
              label={t('layout.noteSpacing')}
              {...NOTE_SPACING}
              value={layout.noteSpacing}
              shown={spacing}
              onChange={(noteSpacing) => set({ noteSpacing })}
            />
            {sliders(['durationSpacing'])}
            <span>{t('layout.lastSystem')}</span>
            <Choice
              look="rows"
              label={t('layout.lastSystem')}
              value={layout.lastSystem}
              options={LAST_SYSTEMS.map((each) => ({
                value: each,
                label: t(`layout.lastSystemChoices.${each}`),
              }))}
              onChange={(lastSystem) => set({ lastSystem })}
            />
          </>,
        )}
        {fold(
          'barNumbers',
          t(`layout.barNumberChoices.${layout.barNumbers}`),
          <>
            <Choice
              look="rows"
              label={t('layout.groups.barNumbers')}
              value={layout.barNumbers}
              options={BAR_NUMBERINGS.map((each) => ({
                value: each,
                label: t(`layout.barNumberChoices.${each}`),
              }))}
              onChange={(barNumbers) => set({ barNumbers })}
            />
            <TitledSegmented
              label={t('layout.barNumberFrame')}
              value={layout.barNumberFrame}
              options={BAR_NUMBER_FRAMES.map((each) => ({
                value: each,
                label: t(`layout.barNumberFrameChoices.${each}`),
              }))}
              onChange={(barNumberFrame) => set({ barNumberFrame })}
            />
          </>,
        )}
      </Group>
      <Group title={t('layout.sets.voices')}>
        {fold(
          'voices',
          Object.keys(format?.voices ?? {}).length === 0
            ? t('layout.allVoices')
            : t('layout.someVoices', { count: Object.keys(format?.voices ?? {}).length }),
          <VoicesShownFields
            players={shown.players}
            nameOf={nameOf}
            voices={format?.voices ?? {}}
            onChange={(voices) => set({ voices })}
          />,
        )}
        {fold(
          'stems',
          draft.notation?.voiceStems ? t('layout.stemsChanged') : t('layout.stemsStandard'),
          <>
            {NOTE_VOICES.map((voice) => (
              <TitledSegmented
                key={voice}
                label={t('layout.voiceStem', { n: voice })}
                value={draft.notation?.voiceStems?.[voice] ?? standardStem(voice)}
                options={STEM_WAYS.map((way) => ({
                  value: way,
                  label: t(`layout.stemWays.${way}`),
                }))}
                onChange={(way) => setVoiceStem(voice, way)}
              />
            ))}
          </>,
        )}
        {fold(
          'voiceRests',
          t(`layout.voiceRestChoices.${layout.voiceRests}`),
          <TitledSegmented
            label={t('layout.groups.voiceRests')}
            value={layout.voiceRests}
            options={VOICE_RESTS.map((each) => ({
              value: each,
              label: t(`layout.voiceRestChoices.${each}`),
            }))}
            onChange={(voiceRests) => setRule({ voiceRests })}
          />,
        )}
        {fold(
          'multiRests',
          layout.multiRests ? t('layout.on') : t('layout.off'),
          <label className="flex min-h-12 items-center gap-4">
            <span className="min-w-0 flex-1">{t('layout.gatherEmptyBars')}</span>
            <Switch
              checked={layout.multiRests}
              onCheckedChange={(multiRests) => set({ multiRests })}
            />
          </label>,
        )}
        {shown.kind === 'part' && shown.players[0]
          ? fold(
              'cues',
              format?.cues?.length ? String(format.cues.length) : t('layout.off'),
              <CueFields
                player={shown.players[0]}
                players={players}
                nameOf={nameOf}
                cues={format?.cues ?? []}
                onChange={(cues) => set({ cues })}
              />,
            )
          : fold(
              'condensing',
              format?.condense === true ? t('layout.on') : t('layout.off'),
              <>
                <label className="flex min-h-12 items-center gap-4">
                  <span className="min-w-0 flex-1">{t('layout.condense')}</span>
                  <Switch
                    checked={format?.condense === true}
                    onCheckedChange={(condense) => set({ condense })}
                  />
                </label>
                <p className="text-sm font-semibold text-muted-foreground">
                  {t('layout.condensingGroups')}
                </p>
                {condenseGroupsOf(draft, format).length === 0 ? (
                  <p className="text-muted-foreground">{t('layout.noCondensingGroups')}</p>
                ) : (
                  <ul className="flex flex-col">
                    {condenseGroupsOf(draft, format).map((group) => (
                      <li key={group.join(' ')} className="flex min-h-12 items-center">
                        {list(group.map(nameOf))}
                      </li>
                    ))}
                  </ul>
                )}
              </>,
            )}
        {fold(
          'answers',
          t(`layout.answerWays.${layout.answers}`),
          <TitledSegmented
            label={t('layout.answers')}
            value={layout.answers}
            options={ANSWER_WAYS.map((each) => ({
              value: each,
              label: t(`layout.answerWays.${each}`),
            }))}
            onChange={(answers) => set({ answers })}
          />,
        )}
      </Group>
      <Group title={t('layout.sets.notation')}>
        {fold(
          'pitch',
          t(`layout.pitches.${layout.pitch}`),
          <TitledSegmented
            label={t('layout.groups.pitch')}
            value={layout.pitch}
            options={PITCHES.map((each) => ({ value: each, label: t(`layout.pitches.${each}`) }))}
            onChange={(pitch) => set({ pitch })}
          />,
        )}
        {fold(
          'accidentals',
          t(`layout.accidentalRuleChoices.${layout.accidentals}`),
          <>
            <span>{t('layout.accidentalRule')}</span>
            <Choice
              look="rows"
              label={t('layout.accidentalRule')}
              value={layout.accidentals}
              options={ACCIDENTAL_RULES.map((each) => ({
                value: each,
                label: t(`layout.accidentalRuleChoices.${each}`),
              }))}
              onChange={(accidentals) => setRule({ accidentals })}
            />
            <span>{t('layout.courtesy')}</span>
            <Choice
              look="rows"
              label={t('layout.courtesy')}
              value={layout.courtesy}
              options={COURTESY_RULES.map((each) => ({
                value: each,
                label: t(`layout.courtesyChoices.${each}`),
              }))}
              onChange={(courtesy) => setRule({ courtesy })}
            />
            <span>{t('layout.quarterTones')}</span>
            <Choice
              look="rows"
              label={t('layout.quarterTones')}
              value={layout.quarterTones}
              options={QUARTER_TONE_SIGNS.map((each) => ({
                value: each,
                label: t(`layout.quarterToneChoices.${each}`),
              }))}
              onChange={(quarterTones) => setRule({ quarterTones })}
            />
            <span>{t('layout.keyCancellation')}</span>
            <Choice
              look="rows"
              label={t('layout.keyCancellation')}
              value={layout.keyCancellation}
              options={KEY_CANCELLATIONS.map((each) => ({
                value: each,
                label: t(`layout.keyCancellationChoices.${each}`),
              }))}
              onChange={(keyCancellation) => setRule({ keyCancellation })}
            />
          </>,
        )}
        {fold(
          'beams',
          `${t(`layout.beamChoices.${layout.beams}`)} · ${t(`layout.beamRestChoices.${layout.beamRests}`)}`,
          <>
            <span>{t('layout.beamGrouping')}</span>
            <Choice
              look="rows"
              label={t('layout.beamGrouping')}
              value={layout.beams}
              options={BEAM_GROUPINGS.map((each) => ({
                value: each,
                label: t(`layout.beamChoices.${each}`),
              }))}
              onChange={(beams) => setRule({ beams })}
            />
            <span>{t('layout.beamRests')}</span>
            <Choice
              look="rows"
              label={t('layout.beamRests')}
              value={layout.beamRests}
              options={BEAM_RESTS.map((each) => ({
                value: each,
                label: t(`layout.beamRestChoices.${each}`),
              }))}
              onChange={(beamRests) => setRule({ beamRests })}
            />
            <span>{t('layout.syncopations')}</span>
            <Choice
              look="rows"
              label={t('layout.syncopations')}
              value={layout.syncopations}
              options={SYNCOPATIONS.map((each) => ({
                value: each,
                label: t(`layout.syncopationChoices.${each}`),
              }))}
              onChange={(syncopations) => setRule({ syncopations })}
            />
          </>,
        )}
        {fold(
          'tuplets',
          `${t(`layout.tupletNumberChoices.${layout.tupletNumber}`)} · ${t(`layout.tupletBracketChoices.${layout.tupletBracket}`)}`,
          <>
            <span>{t('layout.tupletNumber')}</span>
            <Choice
              look="rows"
              label={t('layout.tupletNumber')}
              value={layout.tupletNumber}
              options={TUPLET_NUMBERS.map((each) => ({
                value: each,
                label: t(`layout.tupletNumberChoices.${each}`),
              }))}
              onChange={(tupletNumber) => setRule({ tupletNumber })}
            />
            <span>{t('layout.tupletBracket')}</span>
            <Choice
              look="rows"
              label={t('layout.tupletBracket')}
              value={layout.tupletBracket}
              options={TUPLET_BRACKETS.map((each) => ({
                value: each,
                label: t(`layout.tupletBracketChoices.${each}`),
              }))}
              onChange={(tupletBracket) => setRule({ tupletBracket })}
            />
          </>,
        )}
      </Group>
      <Group title={t('layout.sets.text')}>
        {fold(
          'chords',
          list(printedChords(layout.chordPrint)),
          <>
            <TitledSegmented
              label={t('layout.chordPlace')}
              value={layout.chordPlace}
              options={CHORD_PLACES.map((each) => ({
                value: each,
                label: t(`layout.chordPlaceChoices.${each}`),
              }))}
              onChange={(chordPlace) => set({ chordPlace })}
            />
            <TitledSegmented
              label={t('layout.chordAlign')}
              value={layout.chordAlign}
              options={CHORD_ALIGNS.map((each) => ({
                value: each,
                label: t(`layout.chordAlignChoices.${each}`),
              }))}
              onChange={(chordAlign) => setRule({ chordAlign })}
            />
            {printRow('majorSeventh', MAJOR_SEVENTHS, 0)}
            {printRow('minor', MINORS, 1)}
            {printRow('diminished', DIMINISHEDS, 2)}
            {printRow('halfDiminished', HALF_DIMINISHEDS, 3)}
            {sliders(['chordDistance'])}
          </>,
        )}
        {fold(
          'lyrics',
          t(`layout.lyricsPlaceChoices.${layout.lyricsPlace}`),
          <>
            <TitledSegmented
              label={t('layout.lyricsPlace')}
              value={layout.lyricsPlace}
              options={LYRICS_PLACES.map((each) => ({
                value: each,
                label: t(`layout.lyricsPlaceChoices.${each}`),
              }))}
              onChange={(lyricsPlace) => set({ lyricsPlace })}
            />
            {sliders(['lyricsDistance', 'verseGap', 'wordGap', 'extenderThickness'])}
          </>,
        )}
        {fold(
          'text',
          fontsUsed(pageText).length === 1
            ? (fontsUsed(pageText)[0] ?? '')
            : t('layout.mixedFonts'),
          <>
            {(
              [
                ['page', PAGE_PARTS],
                ['music', MUSIC_PARTS],
              ] as const
            ).map(([group, parts]) => (
              <fieldset key={group} className="flex flex-col gap-2">
                <legend className="section-label mb-1">{t(`layout.textGroups.${group}`)}</legend>
                {parts.map((part) => (
                  <TextPartRow
                    key={part}
                    part={part}
                    text={pageText}
                    styles={layout.styles}
                    onChange={(styles) => set({ styles })}
                  />
                ))}
              </fieldset>
            ))}
          </>,
        )}
        {fold(
          'font',
          layout.font,
          <Choice
            look="rows"
            label={t('layout.groups.font')}
            value={layout.font}
            options={MUSIC_FONTS.map((each) => ({ value: each, label: each }))}
            onChange={(font) => set({ font })}
          />,
        )}
      </Group>
      <Group title={t('layout.sets.engraving')}>
        {fold(
          'engraving',
          `${t(`layout.beamSlantChoices.${layout.beamSlant}`)} · ${t(`layout.slurCurvatureChoices.${layout.slurCurvature}`)}`,
          <>
            {sliders(LINE_MEASURES)}
            <span>{t('layout.beamSlant')}</span>
            <Choice
              look="rows"
              label={t('layout.beamSlant')}
              value={layout.beamSlant}
              options={BEAM_SLANTS.map((each) => ({
                value: each,
                label: t(`layout.beamSlantChoices.${each}`),
              }))}
              onChange={(beamSlant) => setRule({ beamSlant })}
            />
            <span>{t('layout.slurCurvature')}</span>
            <Choice
              look="rows"
              label={t('layout.slurCurvature')}
              value={layout.slurCurvature}
              options={SLUR_CURVATURES.map((each) => ({
                value: each,
                label: t(`layout.slurCurvatureChoices.${each}`),
              }))}
              onChange={(slurCurvature) => setRule({ slurCurvature })}
            />
            <span>{t('layout.multiRestStyle')}</span>
            <Choice
              look="rows"
              label={t('layout.multiRestStyle')}
              value={layout.multiRestStyle}
              options={MULTI_REST_STYLES.map((each) => ({
                value: each,
                label: t(`layout.multiRestStyleChoices.${each}`),
              }))}
              onChange={(multiRestStyle) => setRule({ multiRestStyle })}
            />
          </>,
        )}
        {fold(
          'markPlacement',
          `${number(layout.dynamicsDistance)} ${t('layout.units.spaces')}`,
          <>{sliders(MARK_MEASURES)}</>,
        )}
        {fold(
          'playback',
          `${number(heard.dynamicRange)} ${t('layout.units.percent')}`,
          <>
            {PLAYBACK_MEASURES.map((measure) => (
              <NumberSlider
                key={measure}
                label={t(`layout.playbackMeasures.${measure}`)}
                unit={t('layout.units.percent')}
                range={PLAYBACK_RANGE[measure]}
                value={heard[measure]}
                onChange={(value) =>
                  actions.dispatch({
                    type: 'playback',
                    playback: { ...draft.playback, [measure]: value },
                  })
                }
              />
            ))}
          </>,
        )}
      </Group>
      <div className={cn('flex flex-wrap gap-2', shown.kind !== 'score' && 'hidden')}>
        <Button tone="quiet" className="flex-1" disabled={isNewLayout} onClick={keepForNew}>
          {t('layout.useForNew')}
        </Button>
        <Button tone="quiet" className="large-text:flex-1" disabled={isNewLayout} onClick={reset}>
          {t('layout.reset')}
        </Button>
      </div>
      {shown.kind === 'score' && styled.length > 0 && (
        <Sheet
          laptop="popover"
          title={t('layout.copyFrom')}
          button={
            <Button tone="quiet" className="w-full">
              {t('layout.copyFrom')}
            </Button>
          }
        >
          <SongList songs={styled} onCopy={copyFrom} />
        </Sheet>
      )}
    </div>
  )
}
