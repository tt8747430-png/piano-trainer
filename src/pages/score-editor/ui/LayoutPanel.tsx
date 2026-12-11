import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  BARS_PER_LINE,
  fullLayout,
  HIDE_EMPTY,
  MARGIN_CM,
  MARGIN_SIDES,
  LAST_LINES,
  MEASURE_NUMBERS,
  PAGE_NUMBERS,
  CHORD_PLACES,
  MUSIC_FONTS,
  NOTE_SPACING,
  ORIENTATIONS,
  PAGE_SIZE_GROUPS,
  STAFF_MM,
  STAFF_SPACE,
  SYSTEM_SPACE,
  usePieces,
  usePiecesStoreApi,
  type PieceLayout,
} from '@/entities/piece'
import { setNewLayout } from '@/features/edit-piece'
import { useLocale } from '@/shared/i18n'
import {
  flipped,
  fontFamily,
  TEXT_FONT_NAMES,
  TEXT_FONTS,
  TEXT_PARTS,
  TEXT_POINTS,
  type PartStyle,
  type PointRange,
  type TextPart,
  type TextStyle,
} from '@/shared/lib'
import { DIMINISHEDS, MAJOR_SEVENTHS, MINORS, type ChordPrint } from '@/shared/lib/music'
import {
  ACCIDENTAL_RULES,
  BEAM_GROUPINGS,
  BEAM_RESTS,
  COURTESY_RULES,
  QUARTER_TONE_SIGNS,
  STAFF_NAME_FORMS,
  TUPLET_BRACKETS,
  TUPLET_NUMBERS,
  LYRICS_PLACES,
} from '@/shared/lib/notation'
import {
  CheckedRows,
  ConfirmDialog,
  Dropdown,
  PanelFold,
  say,
  Segmented,
  Stepper,
} from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { Input } from '@/shared/ui/primitives/input'
import { Slider, SliderLabel } from '@/shared/ui/primitives/slider'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'

const printedChords = (print: ChordPrint): string[] => [
  `C${print.majorSeventh}7`,
  `A${print.minor}`,
  `B${print.diminished}`,
]

type Group =
  | 'pages'
  | 'staves'
  | 'hideEmpty'
  | 'staffNames'
  | 'measures'
  | 'beams'
  | 'tuplets'
  | 'accidentals'
  | 'measureNumbers'
  | 'chords'
  | 'lyrics'
  | 'text'
  | 'font'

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

function MarginField({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (value: number) => void
}) {
  const [text, setText] = useState<string | null>(null)
  const keep = () => {
    if (text === null) return
    const read = Number.parseFloat(text.replace(',', '.'))
    if (Number.isFinite(read)) onChange(Math.min(MARGIN_CM.max, Math.max(MARGIN_CM.min, read)))
    setText(null)
  }
  return (
    <label className="flex flex-col gap-1 text-sm text-muted-foreground">
      {label}
      <Input
        aria-label={label}
        inputMode="decimal"
        enterKeyHint="done"
        value={text ?? String(value)}
        onChange={(event) => setText(event.target.value)}
        onBlur={keep}
        onKeyDown={(event) => {
          if (event.key === 'Enter') keep()
        }}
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
  const [text, setText] = useState<string | null>(null)
  const keep = () => {
    if (text === null) return
    const read = Number.parseFloat(text.replace(',', '.'))
    if (Number.isFinite(read) && stepped(read, range) !== value) onChange(stepped(read, range))
    setText(null)
  }
  return (
    <>
      <Input
        aria-label={`${label}, ${unit}`}
        inputMode="decimal"
        enterKeyHint="done"
        value={text ?? String(value)}
        onChange={(event) => setText(event.target.value)}
        onBlur={keep}
        onKeyDown={(event) => {
          if (event.key === 'Enter') keep()
        }}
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

const fontsUsed = (text: TextStyle): readonly string[] => [
  ...new Set(TEXT_PARTS.map((part) => TEXT_FONT_NAMES[text[part].font])),
]

function TextPartRow({
  part,
  text,
  onChange,
}: {
  part: TextPart
  text: TextStyle
  onChange: (text: TextStyle) => void
}) {
  const { t } = useTranslation('editor')
  const label = t(`layout.textParts.${part}`)
  const style = text[part]
  const setPart = (next: Partial<PartStyle>) => onChange({ ...text, [part]: { ...style, ...next } })
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-1.5 py-1">
      <span>{label}</span>
      <div className="flex items-center gap-2">
        <Dropdown
          bare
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
const MUSIC_PARTS = ['words', 'chords', 'tempo'] as const satisfies readonly TextPart[]

export function LayoutPanel() {
  const { t } = useTranslation(['editor', 'music'])
  const number = useNumber()
  const { actions } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  const layout = fullLayout(draft.layout)
  const pieces = usePiecesStoreApi()
  const newLayout = usePieces((state) => state.newLayout)
  const isNewLayout = JSON.stringify(draft.layout ?? {}) === JSON.stringify(newLayout ?? {})
  const useForNew = () => {
    const was = newLayout
    setNewLayout(pieces, draft.layout)
    say(t('layout.usedForNew'), { label: t('undo'), onClick: () => setNewLayout(pieces, was) })
  }
  const [open, setOpen] = useState<ReadonlySet<Group>>(new Set(['pages']))
  const [resetting, setResetting] = useState(false)
  const set = (change: PieceLayout & { readonly barsPerLine?: number | undefined }) => {
    const next: { -readonly [K in keyof PieceLayout]: PieceLayout[K] } = {
      ...draft.layout,
      ...change,
    }
    if (next.barsPerLine === undefined) delete next.barsPerLine
    actions.dispatch({ type: 'layout', layout: next })
  }
  const toggle = (group: Group) => setOpen((was) => flipped(was, group))
  const fold = (group: Group, value: string, children: ReactNode) => (
    <PanelFold
      key={group}
      title={t(`layout.groups.${group}`)}
      value={value}
      fold={{ open: open.has(group), toggle: () => toggle(group) }}
    >
      {children}
    </PanelFold>
  )
  const printRow = <K extends keyof ChordPrint>(
    part: K,
    choices: readonly ChordPrint[K][],
    at: number,
  ) => (
    <div className="flex flex-col gap-2">
      <span aria-hidden className="font-semibold">
        {t(`layout.chordPrint.${part}`)}
      </span>
      <Segmented
        label={t(`layout.chordPrint.${part}`)}
        value={layout.chordPrint[part]}
        options={choices.map((each) => ({
          value: each,
          label: printedChords({ ...layout.chordPrint, [part]: each })[at] ?? each,
        }))}
        onChange={(chosen) => set({ chordPrint: { ...layout.chordPrint, [part]: chosen } })}
      />
    </div>
  )
  const mm = (value: number) => t('layout.mm', { value: number(value) })
  const spacing = (value: number) =>
    value <= NOTE_SPACING.min + 10
      ? t('layout.compact')
      : value >= NOTE_SPACING.max - 10
        ? t('layout.wide')
        : number(value)
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col">
        {fold(
          'pages',
          t(`layout.pageSizes.${layout.pageSize}`),
          <>
            <Segmented
              label={t('layout.orientation')}
              value={layout.orientation}
              options={ORIENTATIONS.map((each) => ({
                value: each,
                label: t(`layout.orientations.${each}`),
              }))}
              onChange={(orientation) => set({ orientation })}
            />
            <Dropdown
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
            <div className="flex flex-col gap-2">
              <span aria-hidden className="font-semibold">
                {t('layout.pageNumbers')}
              </span>
              <Segmented
                label={t('layout.pageNumbers')}
                value={layout.pageNumbers}
                options={PAGE_NUMBERS.map((each) => ({
                  value: each,
                  label: t(`layout.pageNumberChoices.${each}`),
                }))}
                onChange={(pageNumbers) => set({ pageNumbers })}
              />
            </div>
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
          </>,
        )}
        {fold(
          'hideEmpty',
          t(`layout.hideEmptyChoices.${layout.hideEmpty}`),
          <CheckedRows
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
              <div key={system} className="flex flex-col gap-2">
                <span aria-hidden className="font-semibold">
                  {t(`layout.staffNames.${system}`)}
                </span>
                <Segmented
                  label={t(`layout.staffNames.${system}`)}
                  value={layout.staffNames[system]}
                  options={STAFF_NAME_FORMS.map((each) => ({
                    value: each,
                    label: t(`layout.staffNames.forms.${each}`),
                  }))}
                  onChange={(form) => set({ staffNames: { ...layout.staffNames, [system]: form } })}
                />
              </div>
            ))}
          </>,
        )}
        {fold(
          'measures',
          layout.noteSpacing <= NOTE_SPACING.min + 10 || layout.noteSpacing >= NOTE_SPACING.max - 10
            ? spacing(layout.noteSpacing)
            : t('layout.normal'),
          <>
            <LayoutSlider
              label={t('layout.noteSpacing')}
              {...NOTE_SPACING}
              value={layout.noteSpacing}
              shown={spacing}
              onChange={(noteSpacing) => set({ noteSpacing })}
            />
            <div className="flex items-center justify-between gap-3">
              <span>{t('layout.barsPerLine')}</span>
              <Stepper
                label={t('layout.barsPerLine')}
                value={layout.barsPerLine ?? 0}
                min={0}
                max={BARS_PER_LINE.max}
                format={(value) => (value === 0 ? t('layout.auto') : String(value))}
                onChange={(most) => set({ barsPerLine: most === 0 ? undefined : most })}
                decrease={t('layout.fewerBars')}
                increase={t('layout.moreBars')}
              />
            </div>
            <span>{t('layout.lastLine')}</span>
            <CheckedRows
              label={t('layout.lastLine')}
              value={layout.lastLine}
              options={LAST_LINES.map((each) => ({
                value: each,
                label: t(`layout.lastLineChoices.${each}`),
              }))}
              onChange={(lastLine) => set({ lastLine })}
            />
          </>,
        )}
        {fold(
          'beams',
          `${t(`layout.beamChoices.${layout.beams}`)} · ${t(`layout.beamRestChoices.${layout.beamRests}`)}`,
          <>
            <span>{t('layout.beamGrouping')}</span>
            <CheckedRows
              label={t('layout.beamGrouping')}
              value={layout.beams}
              options={BEAM_GROUPINGS.map((each) => ({
                value: each,
                label: t(`layout.beamChoices.${each}`),
              }))}
              onChange={(beams) => set({ beams })}
            />
            <span>{t('layout.beamRests')}</span>
            <CheckedRows
              label={t('layout.beamRests')}
              value={layout.beamRests}
              options={BEAM_RESTS.map((each) => ({
                value: each,
                label: t(`layout.beamRestChoices.${each}`),
              }))}
              onChange={(beamRests) => set({ beamRests })}
            />
          </>,
        )}
        {fold(
          'tuplets',
          `${t(`layout.tupletNumberChoices.${layout.tupletNumber}`)} · ${t(`layout.tupletBracketChoices.${layout.tupletBracket}`)}`,
          <>
            <span>{t('layout.tupletNumber')}</span>
            <CheckedRows
              label={t('layout.tupletNumber')}
              value={layout.tupletNumber}
              options={TUPLET_NUMBERS.map((each) => ({
                value: each,
                label: t(`layout.tupletNumberChoices.${each}`),
              }))}
              onChange={(tupletNumber) => set({ tupletNumber })}
            />
            <span>{t('layout.tupletBracket')}</span>
            <CheckedRows
              label={t('layout.tupletBracket')}
              value={layout.tupletBracket}
              options={TUPLET_BRACKETS.map((each) => ({
                value: each,
                label: t(`layout.tupletBracketChoices.${each}`),
              }))}
              onChange={(tupletBracket) => set({ tupletBracket })}
            />
          </>,
        )}
        {fold(
          'accidentals',
          t(`layout.accidentalRuleChoices.${layout.accidentals}`),
          <>
            <span>{t('layout.accidentalRule')}</span>
            <CheckedRows
              label={t('layout.accidentalRule')}
              value={layout.accidentals}
              options={ACCIDENTAL_RULES.map((each) => ({
                value: each,
                label: t(`layout.accidentalRuleChoices.${each}`),
              }))}
              onChange={(accidentals) => set({ accidentals })}
            />
            <span>{t('layout.courtesy')}</span>
            <CheckedRows
              label={t('layout.courtesy')}
              value={layout.courtesy}
              options={COURTESY_RULES.map((each) => ({
                value: each,
                label: t(`layout.courtesyChoices.${each}`),
              }))}
              onChange={(courtesy) => set({ courtesy })}
            />
            <span>{t('layout.quarterTones')}</span>
            <CheckedRows
              label={t('layout.quarterTones')}
              value={layout.quarterTones}
              options={QUARTER_TONE_SIGNS.map((each) => ({
                value: each,
                label: t(`layout.quarterToneChoices.${each}`),
              }))}
              onChange={(quarterTones) => set({ quarterTones })}
            />
          </>,
        )}
        {fold(
          'measureNumbers',
          t(`layout.measureNumberChoices.${layout.measureNumbers}`),
          <CheckedRows
            label={t('layout.groups.measureNumbers')}
            value={layout.measureNumbers}
            options={MEASURE_NUMBERS.map((each) => ({
              value: each,
              label: t(`layout.measureNumberChoices.${each}`),
            }))}
            onChange={(measureNumbers) => set({ measureNumbers })}
          />,
        )}
        {fold(
          'chords',
          printedChords(layout.chordPrint).join(', '),
          <>
            <div className="flex flex-col gap-2">
              <span aria-hidden className="font-semibold">
                {t('layout.chordPlace')}
              </span>
              <Segmented
                label={t('layout.chordPlace')}
                value={layout.chordPlace}
                options={CHORD_PLACES.map((each) => ({
                  value: each,
                  label: t(`layout.chordPlaceChoices.${each}`),
                }))}
                onChange={(chordPlace) => set({ chordPlace })}
              />
            </div>
            {printRow('majorSeventh', MAJOR_SEVENTHS, 0)}
            {printRow('minor', MINORS, 1)}
            {printRow('diminished', DIMINISHEDS, 2)}
          </>,
        )}
        {fold(
          'lyrics',
          t(`layout.lyricsPlaceChoices.${layout.lyricsPlace}`),
          <div className="flex flex-col gap-2">
            <span aria-hidden className="font-semibold">
              {t('layout.lyricsPlace')}
            </span>
            <Segmented
              label={t('layout.lyricsPlace')}
              value={layout.lyricsPlace}
              options={LYRICS_PLACES.map((each) => ({
                value: each,
                label: t(`layout.lyricsPlaceChoices.${each}`),
              }))}
              onChange={(lyricsPlace) => set({ lyricsPlace })}
            />
          </div>,
        )}
        {fold(
          'text',
          fontsUsed(layout.text).length === 1
            ? (fontsUsed(layout.text)[0] ?? '')
            : t('layout.mixedFonts'),
          <>
            {(
              [
                ['page', PAGE_PARTS],
                ['music', MUSIC_PARTS],
              ] as const
            ).map(([group, parts]) => (
              <fieldset key={group} className="flex flex-col gap-2">
                <legend className="mb-1 text-sm font-semibold text-muted-foreground">
                  {t(`layout.textGroups.${group}`)}
                </legend>
                {parts.map((part) => (
                  <TextPartRow
                    key={part}
                    part={part}
                    text={layout.text}
                    onChange={(text) => set({ text })}
                  />
                ))}
              </fieldset>
            ))}
          </>,
        )}
        {fold(
          'font',
          layout.font,
          <CheckedRows
            label={t('layout.groups.font')}
            value={layout.font}
            options={MUSIC_FONTS.map((each) => ({ value: each, label: each }))}
            onChange={(font) => set({ font })}
          />,
        )}
      </div>
      <div className="flex gap-2">
        <Button variant="quiet" className="flex-1" disabled={isNewLayout} onClick={useForNew}>
          {t('layout.useForNew')}
        </Button>
        <Button variant="quiet" disabled={isNewLayout} onClick={() => setResetting(true)}>
          {t('layout.reset')}
        </Button>
      </div>
      <ConfirmDialog
        open={resetting}
        onOpenChange={setResetting}
        title={t('layout.resetTitle')}
        body={t('layout.resetBody')}
        action={t('layout.reset')}
        onConfirm={() => {
          setResetting(false)
          actions.dispatch({ type: 'layout', layout: newLayout ?? {} })
        }}
      />
    </div>
  )
}
