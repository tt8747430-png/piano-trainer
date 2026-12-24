import { Tabs } from '@base-ui/react/tabs'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useShallow } from 'zustand/react/shallow'
import {
  beamedAs,
  beamMarked,
  chosenTick,
  flagApplies,
  flaggedAs,
  headOf,
  markFlaggable,
  isMarkIn,
  markPlacement,
  nudgeable,
  markOffsetOf,
  movedLocally,
  spellNotesAcross,
  tempoChangeAt,
  type EditorAction,
  type AnswerPart,
  type EditorState,
  type NoteFlag,
  type TempoFlag,
  chosenSpans,
  spanFlagApplies,
  spanFlaggedAs,
  SPAN_FLAGS,
  type SpanFlag,
  useEditorState,
  useScoreEditorContext,
} from '@/features/edit-score'
import type { DraftNote } from '@/entities/piece'
import { cn } from '@/shared/lib'
import { movesTempo } from '@/shared/lib/schedule'
import {
  expressionsIn,
  fermataOf,
  type NoteMarks,
  FERMATA_HOLDS,
  FINAL_SPEEDS,
  INKS,
  MARK_SIZES,
  NOTE_LEVELS,
  TRILL_ACCIDENTALS,
} from '@/shared/lib/music'
import { COARSE_REACH, ControlsPanel, Choice } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { Switch } from '@/shared/ui/primitives/switch'

type Group =
  | 'common'
  | 'notes'
  | 'accidentals'
  | 'beams'
  | 'fingering'
  | 'tuplets'
  | 'dynamics'
  | 'slurs'
  | 'ties'
  | 'trills'
  | 'tempo'
  | 'pause'

interface Choice {
  readonly value: string
  readonly label: string
  readonly act: EditorAction
}

interface Row {
  readonly id: string
  readonly group: Group
  readonly label: string
  readonly active: boolean
  readonly clear: EditorAction
  readonly choices?: readonly Choice[]
  readonly value?: string | null
  readonly note?: string
  readonly shown?: boolean
  readonly acts?: readonly { readonly label: string; readonly act: EditorAction }[]
}

const PANEL_FLAGS = [
  'cue',
  'forced',
  'mute',
  'noStem',
  'noHead',
  'noAccid',
  'uncautioned',
  'laissezVibrer',
  'tieDashed',
  'fingerCautionary',
  'trillUpper',
  'tupletNoNumber',
  'dynamicEditorial',
  'dynamicLinked',
  'dynamicVoice',
  'tupletNoBracket',
  'beamCentred',
  'beamletLeft',
  'beamletRight',
] as const satisfies readonly NoteFlag[]

const MARK_GROUPS: Readonly<Record<string, Group>> = {
  dynamic: 'dynamics',
  hairpin: 'dynamics',
  slur: 'slurs',
  tie: 'ties',
  tempo: 'tempo',
  expression: 'tempo',
  ornament: 'trills',
}

const groupOfMark = (kind: string): Group | undefined =>
  kind.startsWith('fermata') ? 'pause' : MARK_GROUPS[kind]

const WORDED: ReadonlySet<string> = new Set(['dynamic', 'text', 'expression'])

const formatSpaces = (value: number) => String(Math.round(value * 100) / 100)

const GROUPS = [
  'common',
  'notes',
  'accidentals',
  'beams',
  'fingering',
  'tuplets',
  'dynamics',
  'slurs',
  'ties',
  'trills',
  'tempo',
  'pause',
] as const satisfies readonly Group[]

const ON_EVERY_NOTE: ReadonlySet<Group> = new Set([
  'common',
  'notes',
  'accidentals',
  'beams',
  'fingering',
  'tuplets',
  'ties',
])

const TEMPO_EXPRESSIONS: ReadonlySet<string> = new Set(expressionsIn('tempo'))

const groupsOf = (marks: NoteMarks | undefined): readonly Group[] => [
  ...ON_EVERY_NOTE,
  ...(marks?.dynamic ? (['dynamics'] as const) : []),
  ...(marks?.ornament === 'trill' ? (['trills'] as const) : []),
  ...(marks?.expression && TEMPO_EXPRESSIONS.has(marks.expression) ? (['tempo'] as const) : []),
  ...(fermataOf(marks?.articulations) ? (['pause'] as const) : []),
]

const TEMPO_FLAG_ROWS = {
  approx: 'tempoApprox',
  wordOnly: 'tempoWordOnly',
  hidden: 'tempoHidden',
} as const satisfies Record<TempoFlag, string>

const tempoHere = (state: EditorState) => tempoChangeAt(state.draft, chosenTick(state))

const spanGroups = (state: EditorState): ReadonlySet<Group> =>
  new Set(chosenSpans(state).map((span) => (span.kind === 'slur' ? 'slurs' : 'dynamics')))

const sharedGroups = (state: EditorState): string =>
  GROUPS.filter(
    (group) =>
      (group === 'tempo' && tempoHere(state) !== undefined) ||
      spanGroups(state).has(group) ||
      spellNotesAcross(state).every((n) => groupsOf(n.marks).includes(group)),
  ).join(' ')

const HEADS = ['cross', 'slash', 'diamond', 'triangle', 'square'] as const

const BEAMS = ['join', 'break', 'start', 'secondary'] as const

const answered = (n: DraftNote, part: AnswerPart): boolean =>
  (n.marks?.answers ?? []).includes(part)

const sung = (n: DraftNote): boolean => (n.lyrics ?? []).some(Boolean)

const read = (state: EditorState) => {
  const notes = spellNotesAcross(state)
  const stems = new Set(notes.map((n) => n.marks?.stem ?? null))
  const inks = new Set(notes.map((n) => n.marks?.ink ?? null))
  const holds = new Set(notes.map((n) => n.marks?.fermataHold ?? null))
  const trills = new Set(notes.map((n) => n.marks?.trillAccidental ?? null))
  const speeds = new Set(notes.map((n) => n.marks?.finalSpeed ?? null))
  const levels = new Set(notes.map((n) => n.marks?.level ?? null))
  const sizes = new Set(notes.map((n) => n.marks?.markSize ?? null))
  const head = headOf(state)
  const mark = state.mark
  const placed = mark !== null && (mark.curve !== undefined || mark.kind === 'slur')
  return {
    chosen: notes.length > 0 || mark !== null,
    marked: mark !== null,
    markKind: mark?.kind ?? null,
    placed,
    side: mark?.curve ?? null,
    sideSet: mark !== null && markPlacement(state.draft, mark) !== null,
    flaggable: markFlaggable(mark),
    hidden: mark !== null && isMarkIn(state.draft, mark, 'hidden'),
    answer: mark !== null && isMarkIn(state.draft, mark, 'answers'),
    notesAnswer: notes.length > 0 && notes.every((n) => answered(n, 'notes')),
    sung: notes.some(sung),
    lyricsAnswer: notes.some(sung) && notes.filter(sung).every((n) => answered(n, 'lyrics')),
    nudgeable: nudgeable(mark),
    offset: mark === null ? 0 : markOffsetOf(state.draft, mark).y,
    shift: mark === null ? 0 : markOffsetOf(state.draft, mark).x,
    scope: state.moveScope,
    local: mark !== null && movedLocally(state.draft, mark),
    stemSet: notes.some((n) => n.marks?.stem !== undefined),
    stem: stems.size === 1 ? [...stems][0] : null,
    headSet: notes.some((n) => n.marks?.head !== undefined),
    inkSet: notes.some((n) => n.marks?.ink !== undefined),
    ink: inks.size === 1 ? ([...inks][0] ?? null) : null,
    holdSet: notes.some((n) => n.marks?.fermataHold !== undefined),
    hold: holds.size === 1 ? ([...holds][0] ?? null) : null,
    trillSet: notes.some((n) => n.marks?.trillAccidental !== undefined),
    trill: trills.size === 1 ? ([...trills][0] ?? null) : null,
    trillUpper: flaggedAs('trillUpper')(state),
    tempoSet: tempoHere(state) !== undefined,
    tempoApprox: tempoHere(state)?.approx === true,
    tempoWordOnly: tempoHere(state)?.wordOnly === true,
    tempoHidden: tempoHere(state)?.hidden === true,
    words: spanFlaggedAs('words')(state),
    tupletNoNumber: flaggedAs('tupletNoNumber')(state),
    dynamicEditorial: flaggedAs('dynamicEditorial')(state),
    dynamicLinked: flaggedAs('dynamicLinked')(state),
    dynamicVoice: flaggedAs('dynamicVoice')(state),
    tupletNoBracket: flaggedAs('tupletNoBracket')(state),
    pocoAPoco: spanFlaggedAs('pocoAPoco')(state),
    speedSet: notes.some((n) => n.marks?.finalSpeed !== undefined),
    levelSet: notes.some((n) => n.marks?.level !== undefined),
    sizeSet: notes.some((n) => n.marks?.markSize !== undefined),
    size: sizes.size === 1 ? ([...sizes][0] ?? null) : null,
    level: levels.size === 1 ? ([...levels][0] ?? null) : null,
    speed: speeds.size === 1 ? ([...speeds][0] ?? null) : null,
    head: head === undefined ? null : head,
    cue: flaggedAs('cue')(state),
    forced: flaggedAs('forced')(state),
    mute: flaggedAs('mute')(state),
    noStem: flaggedAs('noStem')(state),
    noHead: flaggedAs('noHead')(state),
    noAccid: flaggedAs('noAccid')(state),
    dashed: spanFlaggedAs('dashed')(state),
    tieDashed: flaggedAs('tieDashed')(state),
    niente: spanFlaggedAs('niente')(state),
    fingerCautionary: flaggedAs('fingerCautionary')(state),
    uncautioned: flaggedAs('uncautioned')(state),
    laissezVibrer: flaggedAs('laissezVibrer')(state),
    beamSet: beamMarked(state),
    beam: BEAMS.find((beam) => beamedAs(state, beam)) ?? null,
    accel: flaggedAs('featherAccel')(state),
    rit: flaggedAs('featherRit')(state),
    beamCentred: flaggedAs('beamCentred')(state),
    beamletLeft: flaggedAs('beamletLeft')(state),
    beamletRight: flaggedAs('beamletRight')(state),
    poco: spanFlaggedAs('poco')(state),
    molto: spanFlaggedAs('molto')(state),
    applies: [
      ...PANEL_FLAGS.filter((flag) => flagApplies(flag)(state)),
      ...SPAN_FLAGS.filter((flag) => spanFlagApplies(flag)(state)),
    ].join(' '),
    sized: notes.some((n) => n.marks?.dynamic !== undefined || n.marks?.text !== undefined),
    moving: notes.some((n) => movesTempo(n.marks?.expression)),
  }
}

export function PropertiesPanel({ stacked = false }: { stacked?: boolean }) {
  const { t, i18n } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const now = useEditorState(useShallow(read))
  const shared = useEditorState(sharedGroups).split(' ')
  const applies = new Set(now.applies.split(' '))
  const [query, setQuery] = useState('')
  const [activeOnly, setActiveOnly] = useState(false)
  const flag = (id: (typeof PANEL_FLAGS)[number], group: Group, label: string): Row => ({
    id,
    group,
    label,
    active: now[id],
    clear: { type: 'flag', flag: id },
    shown: applies.has(id),
  })
  const spanFlag = (id: SpanFlag, group: Group, label: string): Row => ({
    id,
    group,
    label,
    active: now[id],
    clear: { type: 'spanFlag', flag: id },
    shown: applies.has(id),
  })
  const tempoFlag = (id: TempoFlag, active: boolean, label: string): Row => ({
    id: TEMPO_FLAG_ROWS[id],
    group: 'tempo',
    label,
    active,
    clear: { type: 'tempoFlag', flag: id },
    shown: now.tempoSet,
  })
  const common: readonly Row[] = [
    ...(now.placed
      ? [
          {
            id: 'placement',
            group: 'common' as const,
            label: t('properties.placement'),
            active: now.sideSet,
            clear: { type: 'placement', side: null } as const,
            value: now.side,
            choices: (['above', 'below'] as const).map((side) => ({
              value: side,
              label: t(`properties.${side}`),
              act: { type: 'placement', side } as const,
            })),
          },
        ]
      : []),
    ...(now.flaggable
      ? [
          {
            id: 'hidden',
            group: 'common' as const,
            label: t('properties.hidden'),
            active: now.hidden,
            clear: { type: 'hide' } as const,
          },
          {
            id: 'answer',
            group: 'common' as const,
            label: t('properties.answer'),
            active: now.answer,
            clear: { type: 'answer' } as const,
          },
        ]
      : []),
    ...(now.nudgeable
      ? [
          {
            id: 'offset',
            group: 'common' as const,
            label: t('properties.offset'),
            active: now.offset !== 0 || now.shift !== 0 || now.local,
            clear: { type: 'resetPosition' } as const,
            note: t(now.local ? 'properties.offsetLocal' : 'properties.offsetValue', {
              x: formatSpaces(now.shift),
              y: formatSpaces(now.offset),
            }),
            acts: [
              ...(now.local
                ? [
                    {
                      label: t('properties.applyToAllLayouts'),
                      act: { type: 'moveToAllLayouts' } as const,
                    },
                  ]
                : []),
              {
                label: t('properties.resetInAllLayouts'),
                act: { type: 'resetPosition', everywhere: true } as const,
              },
            ],
          },
        ]
      : []),
  ]
  const noteRows: readonly Row[] = [
    {
      id: 'stem',
      group: 'notes',
      label: t('properties.stem'),
      active: now.stemSet,
      clear: { type: 'stem', side: null },
      value: now.stem,
      choices: (['up', 'down'] as const).map((side) => ({
        value: side,
        label: t(`properties.${side}`),
        act: { type: 'stem', side },
      })),
    },
    {
      id: 'head',
      group: 'notes',
      label: t('noteheads.label'),
      active: now.headSet,
      clear: { type: 'notehead', head: null },
      value: now.head,
      choices: HEADS.map((head) => ({
        value: head,
        label: t(`noteheads.${head}`),
        act: { type: 'notehead', head },
      })),
    },
    {
      id: 'ink',
      group: 'notes',
      label: t('ink.label'),
      active: now.inkSet,
      clear: { type: 'ink', ink: null },
      value: now.ink,
      choices: INKS.map((ink) => ({
        value: ink,
        label: t(`ink.${ink}`),
        act: { type: 'ink', ink },
      })),
    },
    {
      id: 'fermataHold',
      group: 'pause',
      label: t('fermataHold.label'),
      active: now.holdSet,
      clear: { type: 'fermataHold', hold: null },
      value: now.hold === null ? null : String(now.hold),
      choices: FERMATA_HOLDS.map((hold) => ({
        value: String(hold),
        label: t('fermataHold.times', { times: hold.toLocaleString(i18n.language) }),
        act: { type: 'fermataHold', hold },
      })),
    },
    {
      id: 'trillAccidental',
      group: 'trills',
      label: t('trillAccidental.label'),
      active: now.trillSet,
      clear: { type: 'trillAccidental', accidental: null },
      value: now.trill,
      choices: TRILL_ACCIDENTALS.map((accidental) => ({
        value: accidental,
        label: t(`trillAccidental.${accidental}`),
        act: { type: 'trillAccidental', accidental },
      })),
    },
    flag('trillUpper', 'trills', t('trillUpper')),
    {
      id: 'finalSpeed',
      group: 'tempo',
      shown: now.moving,
      label: t('finalSpeed.label'),
      active: now.speedSet,
      clear: { type: 'finalSpeed', speed: null },
      value: now.speed === null ? null : String(now.speed),
      choices: FINAL_SPEEDS.map((speed) => ({
        value: String(speed),
        label: t('finalSpeed.percent', { percent: speed }),
        act: { type: 'finalSpeed', speed },
      })),
    },
    {
      id: 'noteLevel',
      group: 'notes',
      label: t('noteLevel.label'),
      active: now.levelSet,
      clear: { type: 'noteLevel', level: null },
      value: now.level === null ? null : String(now.level),
      choices: NOTE_LEVELS.map((level) => ({
        value: String(level),
        label: t('finalSpeed.percent', { percent: level }),
        act: { type: 'noteLevel', level },
      })),
    },
    {
      id: 'notesAnswer',
      group: 'notes',
      label: t('properties.answer'),
      active: now.notesAnswer,
      clear: { type: 'answer' },
    },
    {
      id: 'lyricsAnswer',
      group: 'notes',
      shown: now.sung,
      label: t('properties.lyricsAnswer'),
      active: now.lyricsAnswer,
      clear: { type: 'answer', of: 'lyrics' },
    },
    flag('cue', 'notes', t('cueSize')),
    flag('forced', 'notes', t('forceDuration')),
    flag('mute', 'notes', t('suppressPlayback')),
    flag('noStem', 'notes', t('hideStem')),
    flag('noHead', 'notes', t('hideNotehead')),
    flag('uncautioned', 'accidentals', t('suppressCourtesy')),
    flag('noAccid', 'accidentals', t('hideAccidental')),
    spanFlag('dashed', 'slurs', t('dashedSlur')),
    flag('tieDashed', 'ties', t('dashedTie')),
    {
      id: 'markSize',
      group: 'common',
      shown: now.sized,
      label: t('markSize.label'),
      active: now.sizeSet,
      clear: { type: 'markSize', size: null },
      value: now.size === null ? null : String(now.size),
      choices: MARK_SIZES.map((size) => ({
        value: String(size),
        label: t('finalSpeed.percent', { percent: size }),
        act: { type: 'markSize', size },
      })),
    },
    tempoFlag('approx', now.tempoApprox, t('tempoApprox')),
    tempoFlag('wordOnly', now.tempoWordOnly, t('tempoWordOnly')),
    tempoFlag('hidden', now.tempoHidden, t('tempoHidden')),
    flag('dynamicEditorial', 'dynamics', t('dynamicEditorial')),
    flag('dynamicLinked', 'dynamics', t('dynamicLinked')),
    flag('dynamicVoice', 'dynamics', t('dynamicVoice')),
    spanFlag('niente', 'dynamics', t('niente')),
    spanFlag('words', 'dynamics', t('hairpinWords')),
    spanFlag('pocoAPoco', 'dynamics', t('pocoAPoco')),
    spanFlag('poco', 'dynamics', t('hairpinPoco')),
    spanFlag('molto', 'dynamics', t('hairpinMolto')),
    flag('fingerCautionary', 'fingering', t('cautionaryFingering')),
    flag('tupletNoNumber', 'tuplets', t('tupletNoNumber')),
    flag('tupletNoBracket', 'tuplets', t('tupletNoBracket')),
    {
      id: 'beam',
      group: 'beams',
      label: t('properties.beam'),
      active: now.beamSet,
      clear: { type: 'beam', beam: null },
      value: now.beam,
      choices: BEAMS.map((beam) => ({
        value: beam,
        label: t(`properties.beams.${beam}`),
        act: { type: 'beam', beam },
      })),
    },
    {
      id: 'feather',
      group: 'beams',
      label: t('properties.feathered'),
      active: now.accel || now.rit,
      clear: { type: 'flag', flag: now.rit ? 'featherRit' : 'featherAccel' },
      value: now.accel ? 'featherAccel' : now.rit ? 'featherRit' : null,
      choices: (['featherAccel', 'featherRit'] as const).map((feather) => ({
        value: feather,
        label: t(`properties.${feather}`),
        act: { type: 'flag', flag: feather },
      })),
    },
    flag('laissezVibrer', 'ties', t('laissezVibrer')),
    flag('beamCentred', 'beams', t('beams.centred')),
    flag('beamletLeft', 'beams', t('beams.beamletLeft')),
    flag('beamletRight', 'beams', t('beams.beamletRight')),
  ]
  const markGroup = now.markKind === null ? undefined : groupOfMark(now.markKind)
  const rows: readonly Row[] = now.marked
    ? [
        ...common,
        ...noteRows.filter(
          (row) =>
            row.group === markGroup || (row.id === 'markSize' && WORDED.has(now.markKind ?? '')),
        ),
      ]
    : noteRows
  const asked = query.trim().toLowerCase()
  const shown = rows.filter(
    (row) =>
      row.shown !== false &&
      (now.marked || shared.includes(row.group)) &&
      (!asked ||
        row.label.toLowerCase().includes(asked) ||
        t(`properties.groups.${row.group}`).toLowerCase().includes(asked)) &&
      (!activeOnly || row.active),
  )
  const turn = (row: Row, on: boolean) => {
    if (!on) return actions.dispatch(row.clear)
    const first = row.choices?.[0]
    actions.dispatch(first ? first.act : row.clear)
  }
  return (
    <section
      aria-label={t('properties.label')}
      className={cn('flex h-full min-h-0 bg-card', stacked && 'flex-col')}
    >
      <div
        className={cn(
          'flex shrink-0 flex-col gap-3 px-4 py-3',
          !stacked && 'w-64 overflow-y-auto line-e',
        )}
      >
        <input
          type="search"
          aria-label={t('properties.search')}
          placeholder={t('properties.search')}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="h-11 shrink-0 rounded-control bg-muted px-3 focus-visible:-outline-offset-3 lg:h-10 text-base text-foreground placeholder:text-muted-foreground"
        />
        <Choice
          size="dense"
          label={t('properties.show')}
          value={activeOnly ? 'active' : 'all'}
          options={[
            { value: 'all', label: t('properties.all') },
            { value: 'active', label: t('properties.active') },
          ]}
          onChange={(value) => setActiveOnly(value === 'active')}
        />
        <Choice
          size="dense"
          label={t('properties.scope')}
          value={now.scope}
          options={[
            { value: 'local', label: t('properties.local') },
            { value: 'global', label: t('properties.global') },
          ]}
          onChange={(value) =>
            actions.dispatch({ type: 'moveScope', scope: value === 'local' ? 'local' : 'global' })
          }
        />
      </div>
      {now.chosen ? (
        <div className={cn('flex min-w-0 flex-1 overflow-auto', stacked && 'flex-col')}>
          {GROUPS.map((group) => {
            const own = shown.filter((row) => row.group === group)
            if (own.length === 0) return null
            const title = t(`properties.groups.${group}`)
            return (
              <section
                key={group}
                aria-label={title}
                className={cn('shrink-0 px-4 pb-4', stacked ? 'w-full' : 'w-100 line-e')}
              >
                <h3 className="-mx-4 mb-1 flex h-9 items-center bg-muted px-4 font-sans text-sm font-semibold text-muted-foreground">
                  {title}
                </h3>
                {own.map((row) => (
                  <div
                    key={row.id}
                    className="flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1 py-1"
                  >
                    <label className="flex min-h-11 min-w-24 flex-1 cursor-pointer items-center gap-x-3">
                      <Switch checked={row.active} onCheckedChange={(on) => turn(row, on)} />
                      <span className="text-sm text-foreground">{row.label}</span>
                    </label>
                    {row.note && row.active ? (
                      <span className="text-sm text-muted-foreground tabular-nums">{row.note}</span>
                    ) : null}
                    {row.choices ? (
                      <Choice
                        size="dense"
                        label={row.label}
                        value={row.active ? (row.value ?? null) : null}
                        options={row.choices.map(({ value, label }) => ({ value, label }))}
                        onChange={(value) => {
                          const choice = row.choices?.find((each) => each.value === value)
                          if (choice && value !== (row.active ? row.value : null))
                            actions.dispatch(choice.act)
                        }}
                      />
                    ) : null}
                    {row.active
                      ? row.acts?.map((each) => (
                          <Button
                            key={each.label}
                            variant="quiet"
                            className="lg:h-10"
                            onClick={() => actions.dispatch(each.act)}
                          >
                            {each.label}
                          </Button>
                        ))
                      : null}
                  </div>
                ))}
              </section>
            )
          })}
        </div>
      ) : (
        <p className="flex flex-1 items-center justify-center px-6 text-center text-base text-pretty text-muted-foreground">
          {t('properties.none')}
        </p>
      )}
    </section>
  )
}

export function LowerZoneTabs({
  properties,
  onProperties,
  children,
}: {
  properties: boolean
  onProperties: (on: boolean) => void
  children: ReactNode
}) {
  const { t } = useTranslation('editor')
  const tabs = [
    { value: 'keyboard', label: t('properties.keyboard') },
    { value: 'properties', label: t('properties.label') },
  ] as const
  const shown = properties ? 'properties' : 'keyboard'
  return (
    <Tabs.Root
      value={shown}
      onValueChange={(next) => onProperties(next === 'properties')}
      className="contents"
    >
      <div className="flex h-12 shrink-0 items-center bg-zone px-8 shadow-[inset_0_1px_0_var(--color-border),inset_0_-1px_0_var(--color-border)]">
        <Tabs.List
          aria-label={t('properties.lowerZone')}
          className="flex gap-0.5 rounded-control bg-border p-0.5"
        >
          {tabs.map(({ value, label }) => (
            <Tabs.Tab
              key={value}
              value={value}
              className={cn(
                COARSE_REACH,
                'relative h-10 rounded-thumb px-4 text-sm font-semibold text-foreground focus-visible:-outline-offset-3 aria-selected:bg-card aria-selected:elevation-thumb',
              )}
            >
              {label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </div>
      <ControlsPanel value={shown} className="contents">
        {children}
      </ControlsPanel>
    </Tabs.Root>
  )
}
