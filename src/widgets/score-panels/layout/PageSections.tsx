import { useTranslation } from 'react-i18next'
import {
  hasFlows,
  MARGIN_CM,
  MARGIN_SIDES,
  NOTE_SPACING,
  ORIENTATIONS,
  PAGE_SIZE_GROUPS,
  STAFF_MM,
  STAFF_ROOM,
  STAFF_SCALE,
  STAFF_SPACE,
  SYSTEM_SPACE,
} from '@/entities/piece'
import { useCommand, type CommandId } from '@/features/edit-score'
import { BARS_PER_SYSTEM, type BarsPerSystem, type StaffId } from '@piano/music/notation'
import { Button, Choice, Group, NumberInput, Picker, Slider, Row } from '@piano/ui'
import { useLayoutEdit, useRounded } from './layout-edit'
import { LayoutChoices, LayoutMeasures, LayoutSection } from './LayoutSection'
import { PageTemplateFields } from './PageTemplateFields'
import { useNamedStaves } from './use-named-staves'

export function PagesSection() {
  const { t } = useTranslation('editor')
  const { draft, format, layout, change } = useLayoutEdit()
  return (
    <LayoutSection id="pages" value={t(`layout.pageSizes.${layout.pageSize}`)}>
      <Choice
        label={t('layout.orientation')}
        value={layout.orientation}
        options={ORIENTATIONS.map((each) => ({
          value: each,
          label: t(`layout.orientations.${each}`),
        }))}
        onChange={(orientation) => change({ orientation })}
      />
      <Picker
        label={t('layout.pageSize')}
        value={layout.pageSize}
        groups={(['iso', 'us', 'music'] as const).map((group) => ({
          label: t(`layout.pageSizeGroups.${group}`),
          options: PAGE_SIZE_GROUPS[group].map((each) => ({
            value: each,
            label: t(`layout.pageSizes.${each}`),
          })),
        }))}
        onChange={(pageSize) => change({ pageSize })}
      />
      <Group level="field" tag="h4" surface="bare" title={t('layout.margins')}>
        <div className="grid grid-cols-2 gap-2">
          {MARGIN_SIDES.map((side) => (
            <label key={side} className="flex flex-col gap-1 text-sm text-muted-foreground">
              {t(`layout.marginSides.${side}`)}
              <NumberInput
                label={t(`layout.marginSides.${side}`)}
                {...MARGIN_CM}
                value={layout.margins[side]}
                onChange={(value) => change({ margins: { ...layout.margins, [side]: value } })}
              />
            </label>
          ))}
        </div>
      </Group>
      <PageTemplateFields />
      {hasFlows(draft) ? (
        <Group>
          <Row
            as="switch"
            title={t('layout.movementOwnPage')}
            checked={format?.flowBreak !== 'none'}
            onCheckedChange={(own) => change({ flowBreak: own ? 'page' : 'none' })}
          />
          <Row
            as="switch"
            title={t('layout.movementHeadings')}
            checked={format?.flowHeading !== false}
            onCheckedChange={(flowHeading) => change({ flowHeading })}
          />
        </Group>
      ) : null}
    </LayoutSection>
  )
}

const STAFF_MEASURES = [
  { measure: 'staffSize', unit: 'layout.units.mm', range: STAFF_MM },
  { measure: 'staffSpace', unit: 'layout.units.spaces', range: STAFF_SPACE },
  { measure: 'systemSpace', unit: 'layout.units.spaces', range: SYSTEM_SPACE },
] as const

const BY_STAFF = {
  staffScales: { unit: 'layout.units.percent', range: STAFF_SCALE },
  staffRooms: { unit: 'layout.units.spaces', range: STAFF_ROOM },
} as const

function EachStaff({ measure }: { measure: keyof typeof BY_STAFF }) {
  const { t } = useTranslation('editor')
  const { format, change } = useLayoutEdit()
  const staves = useNamedStaves()
  const { unit, range } = BY_STAFF[measure]
  const values = format?.[measure] ?? {}
  const set = (staff: StaffId, value: number) =>
    change({ [measure]: { ...values, [staff]: value } })
  return (
    <Group level="field" tag="h4" surface="bare" title={t(`layout.${measure}`)}>
      {staves.map(({ staff, name }) => (
        <Slider
          key={staff}
          label={name}
          unit={t(unit)}
          {...range}
          value={values[staff] ?? range.standard}
          onCommit={(value) => set(staff, value)}
        />
      ))}
    </Group>
  )
}

export function StavesSection() {
  const { t } = useTranslation('editor')
  const { layout, players, change } = useLayoutEdit()
  const rounded = useRounded()
  return (
    <LayoutSection id="staves" value={t('layout.mm', { value: rounded(layout.staffSize) })}>
      {STAFF_MEASURES.map(({ measure, unit, range }) => (
        <Slider
          key={measure}
          label={t(`layout.${measure}`)}
          unit={t(unit)}
          {...range}
          value={layout[measure]}
          onCommit={(value) => change({ [measure]: value })}
        />
      ))}
      <LayoutChoices of={['systemDividers']} />
      {players.length > 0 ? (
        <>
          <EachStaff measure="staffScales" />
          <EachStaff measure="staffRooms" />
        </>
      ) : null}
    </LayoutSection>
  )
}

export function StaffNamesSection() {
  const { t } = useTranslation('editor')
  const { first, later } = useLayoutEdit().layout.staffNames
  return (
    <LayoutSection
      id="staffNames"
      value={t('layout.staffNames.summary', {
        first: t(`layout.staffNames.forms.${first}`),
        later: t(`layout.staffNames.then.${later}`),
      })}
    >
      <LayoutChoices of={['firstStaffNames', 'laterStaffNames']} />
    </LayoutSection>
  )
}

const PER_SYSTEM: readonly BarsPerSystem[] = [
  'fit',
  'breaks',
  ...Array.from({ length: BARS_PER_SYSTEM.max }, (_, at) => at + BARS_PER_SYSTEM.min),
]

const NEAR_THE_END = 10

function LineButton({ command }: { command: CommandId }) {
  const { label, state, reason, run } = useCommand(command)
  return (
    <Button
      tone="quiet"
      className="flex-1"
      reason={state.enabled ? undefined : reason}
      onClick={() => run('pointer')}
    >
      {label}
    </Button>
  )
}

export function BarsSection() {
  const { t } = useTranslation('editor')
  const { ref, layout, change } = useLayoutEdit()
  const rounded = useRounded()
  const end = (value: number) => {
    if (value <= NOTE_SPACING.min + NEAR_THE_END) return t('layout.compact')
    return value >= NOTE_SPACING.max - NEAR_THE_END ? t('layout.wide') : undefined
  }
  return (
    <LayoutSection id="bars" value={end(layout.noteSpacing) ?? t('layout.normal')}>
      <Slider
        label={t('layout.noteSpacing')}
        {...NOTE_SPACING}
        value={layout.noteSpacing}
        said={(value) => end(value) ?? rounded(value)}
        onCommit={(noteSpacing) => change({ noteSpacing })}
      />
      <LayoutMeasures of={['durationSpacing']} />
      <LayoutChoices of={['lastSystem']} />
      <Picker
        label={t('layout.barsPerSystem')}
        value={String(layout.barsPerSystem)}
        options={PER_SYSTEM.map((each) => ({
          value: String(each),
          label: typeof each === 'number' ? String(each) : t(`layout.barsPerSystemChoices.${each}`),
        }))}
        onChange={(chosen) =>
          change({ barsPerSystem: PER_SYSTEM.find((each) => String(each) === chosen) ?? 'fit' })
        }
      />
      {ref === 'score' ? (
        <div className="flex flex-wrap gap-2">
          <LineButton command="score/lock-systems" />
          <LineButton command="score/reset-systems" />
        </div>
      ) : null}
    </LayoutSection>
  )
}
