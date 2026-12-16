import { useId, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useShallow } from 'zustand/react/shallow'
import {
  beamedAs,
  beamMarked,
  flagApplies,
  flaggedAs,
  headOf,
  hideable,
  isHidden,
  markPlacement,
  markShiftOf,
  nudgeable,
  offsetOf,
  spellNotesAcross,
  type EditorAction,
  type EditorState,
  type NoteFlag,
} from '@/features/edit-score'
import { cn, useTabList } from '@/shared/lib'
import { movesTempo } from '@/shared/lib/schedule'
import {
  EXPRESSION_GROUPS,
  fermataOf,
  type NoteMarks,
  FERMATA_HOLDS,
  FINAL_SPEEDS,
  INKS,
  MARK_SIZES,
  NOTE_LEVELS,
  TRILL_ACCIDENTALS,
} from '@/shared/lib/music'
import { COARSE_REACH, Segmented } from '@/shared/ui'
import { Switch } from '@/shared/ui/primitives/switch'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'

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
  'slurDashed',
  'tieDashed',
  'niente',
  'fingerCautionary',
  'trillUpper',
  'tempoApprox',
  'hairpinWords',
  'tupletNoNumber',
  'dynamicEditorial',
  'dynamicLinked',
  'tupletNoBracket',
  'pocoAPoco',
  'tempoTextOnly',
  'beamCentred',
  'beamletLeft',
  'beamletRight',
  'hairpinPoco',
  'hairpinMolto',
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

const TEMPO_EXPRESSIONS: ReadonlySet<string> = new Set(EXPRESSION_GROUPS.tempo)

const groupsOf = (marks: NoteMarks | undefined): readonly Group[] => [
  ...ON_EVERY_NOTE,
  ...(marks?.dynamic || marks?.hairpin ? (['dynamics'] as const) : []),
  ...(marks?.slurStart || marks?.slurEnd ? (['slurs'] as const) : []),
  ...(marks?.ornament === 'trill' ? (['trills'] as const) : []),
  ...(marks?.tempo !== undefined ||
  marks?.tempoWord ||
  (marks?.expression && TEMPO_EXPRESSIONS.has(marks.expression))
    ? (['tempo'] as const)
    : []),
  ...(fermataOf(marks?.articulations) ? (['pause'] as const) : []),
]

const sharedGroups = (state: EditorState): string =>
  GROUPS.filter((group) =>
    spellNotesAcross(state).every((n) => groupsOf(n.marks).includes(group)),
  ).join(' ')

const HEADS = ['cross', 'slash', 'diamond', 'triangle', 'square'] as const

const BEAMS = ['join', 'break', 'start', 'secondary'] as const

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
    hideable: hideable(mark),
    hidden: mark !== null && isHidden(state.draft, mark),
    nudgeable: nudgeable(mark),
    offset: mark === null ? 0 : offsetOf(state.draft, mark),
    shift: mark === null ? 0 : markShiftOf(state.draft, mark),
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
    tempoApprox: flaggedAs('tempoApprox')(state),
    hairpinWords: flaggedAs('hairpinWords')(state),
    tupletNoNumber: flaggedAs('tupletNoNumber')(state),
    dynamicEditorial: flaggedAs('dynamicEditorial')(state),
    dynamicLinked: flaggedAs('dynamicLinked')(state),
    tupletNoBracket: flaggedAs('tupletNoBracket')(state),
    pocoAPoco: flaggedAs('pocoAPoco')(state),
    tempoTextOnly: flaggedAs('tempoTextOnly')(state),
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
    slurDashed: flaggedAs('slurDashed')(state),
    tieDashed: flaggedAs('tieDashed')(state),
    niente: flaggedAs('niente')(state),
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
    hairpinPoco: flaggedAs('hairpinPoco')(state),
    hairpinMolto: flaggedAs('hairpinMolto')(state),
    applies: PANEL_FLAGS.filter((flag) => flagApplies(flag)(state)).join(' '),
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
    ...(now.hideable
      ? [
          {
            id: 'hidden',
            group: 'common' as const,
            label: t('properties.hidden'),
            active: now.hidden,
            clear: { type: 'hide' } as const,
          },
        ]
      : []),
    ...(now.nudgeable
      ? [
          {
            id: 'offset',
            group: 'common' as const,
            label: t('properties.offset'),
            active: now.offset !== 0 || now.shift !== 0,
            clear: { type: 'resetPosition' } as const,
            note: t('properties.offsetValue', {
              x: formatSpaces(now.shift),
              y: formatSpaces(now.offset),
            }),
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
    flag('cue', 'notes', t('cueSize')),
    flag('forced', 'notes', t('forceDuration')),
    flag('mute', 'notes', t('suppressPlayback')),
    flag('noStem', 'notes', t('hideStem')),
    flag('noHead', 'notes', t('hideNotehead')),
    flag('uncautioned', 'accidentals', t('suppressCourtesy')),
    flag('noAccid', 'accidentals', t('hideAccidental')),
    flag('slurDashed', 'slurs', t('dashedSlur')),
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
    flag('tempoApprox', 'tempo', t('tempoApprox')),
    flag('tempoTextOnly', 'tempo', t('tempoTextOnly')),
    flag('dynamicEditorial', 'dynamics', t('dynamicEditorial')),
    flag('dynamicLinked', 'dynamics', t('dynamicLinked')),
    flag('niente', 'dynamics', t('niente')),
    flag('hairpinWords', 'dynamics', t('hairpinWords')),
    flag('pocoAPoco', 'dynamics', t('pocoAPoco')),
    flag('hairpinPoco', 'dynamics', t('hairpinPoco')),
    flag('hairpinMolto', 'dynamics', t('hairpinMolto')),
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
      <div className={cn('flex shrink-0 flex-col gap-3 px-4 py-3', !stacked && 'w-50 line-e')}>
        <input
          type="search"
          aria-label={t('properties.search')}
          placeholder={t('properties.search')}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="h-11 rounded-control bg-muted px-3 focus-visible:-outline-offset-3 lg:h-10 text-base text-foreground placeholder:text-muted-foreground"
        />
        <Segmented
          compact
          label={t('properties.show')}
          value={activeOnly ? 'active' : 'all'}
          options={[
            { value: 'all', label: t('properties.all') },
            { value: 'active', label: t('properties.active') },
          ]}
          onChange={(value) => setActiveOnly(value === 'active')}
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
                      <Segmented
                        compact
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
  const id = useId()
  const list = useRef<HTMLDivElement>(null)
  const keys = useTabList(list)
  const tabs = [
    { on: !properties, label: t('properties.keyboard'), to: false },
    { on: properties, label: t('properties.label'), to: true },
  ] as const
  return (
    <>
      <div className="flex h-12 shrink-0 items-center bg-zone px-8 shadow-[inset_0_1px_0_var(--color-border),inset_0_-1px_0_var(--color-border)]">
        <div
          ref={list}
          role="tablist"
          aria-label={t('properties.lowerZone')}
          onKeyDown={keys}
          className="flex gap-0.5 rounded-control bg-border p-0.5"
        >
          {tabs.map(({ on, label, to }) => (
            <button
              key={label}
              id={`${id}-${String(to)}`}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls={on ? `${id}-panel` : undefined}
              onClick={() => onProperties(to)}
              className={cn(
                COARSE_REACH,
                'relative h-10 rounded-thumb px-4 text-sm font-semibold text-foreground focus-visible:-outline-offset-3 aria-selected:bg-card aria-selected:elevation-thumb',
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {/* The zone the tabs switch; it adds no box, so the zone lays out as before. */}
      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-${String(properties)}`}
        className="contents"
      >
        {children}
      </div>
    </>
  )
}
