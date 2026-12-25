import { Ear, KeyboardMusic, Layers, ListChecks, Play, type LucideIcon } from 'lucide-react'
import { type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { LAPTOP, useMediaQuery } from '@/shared/lib'
import { useQualityName, useScaleKindName } from '@/shared/i18n'
import {
  CUSTOM,
  CUSTOM_CHOICES,
  CUSTOM_OWN,
  drillOf,
  listParam,
  NOTE_RANGE,
  orOwn,
  readList,
  ROUNDS,
  TIME_LIMITS,
  type Drill,
  type Trainer,
  type TrainerView,
} from '@/features/trainer'
import {
  CHORD_FAMILIES,
  CHORD_QUALITIES,
  chordFamily,
  chordSymbol,
  INTERVAL_GROUPS,
  INTERVALS,
  printedSymbol,
  LETTERS,
  midiOf,
  note,
  noteFromParam,
  noteParam,
  PIANO,
  SCALE_FAMILIES,
  scaleKindsIn,
  type Midi,
} from '@/shared/lib/music'
import {
  Picker,
  Fab,
  FloatingActions,
  KeysChecklist,
  Row,
  Choice,
  Group,
  SettingField,
} from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { selectTrainer, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setAutoNext } from '@/features/preferences'
import { ListSheetRow } from './ListSheetRow'

type ListField = keyof typeof CUSTOM_CHOICES

const DRILL_ICON: Readonly<Record<Drill, LucideIcon>> = {
  flashcards: Layers,
  quiz: ListChecks,
  entry: KeyboardMusic,
  ear: Ear,
}

const WHITE_KEYS = Array.from({ length: 9 }, (_, octave) => ({
  octave,
  keys: LETTERS.map((letter) => ({
    text: `${letter}${octave}`,
    key: midiOf(note(letter), octave),
  })).filter(({ key }) => key >= PIANO.from && key <= PIANO.to),
})).filter((group) => group.keys.length > 0)

const whiteKeyText = (key: Midi): string =>
  WHITE_KEYS.flatMap((group) => group.keys).find((white) => white.key === key)?.text ?? ''

function SetupGroup({ title, children }: { title: string; children: ReactNode }) {
  return <Group title={title}>{children}</Group>
}

export function TrainerSetup({
  trainer,
  view,
  level,
  levels,
  onChange,
  onStart,
  lead,
  footer,
}: {
  trainer: Trainer
  view: TrainerView
  level: string
  levels: readonly { value: string; label: string }[]
  onChange: (patch: Partial<TrainerView>) => void
  onStart: () => void
  lead?: ReactNode
  footer?: ReactNode
}) {
  const { t } = useTranslation(['quiz', 'music'])
  const laptop = useMediaQuery(LAPTOP)
  const nameScale = useScaleKindName()
  const nameQuality = useQualityName()
  const store = useSettingsStoreApi()
  const { autoNext } = useSettings(selectTrainer)
  const drill = drillOf(trainer, view)
  const fields = new Set(level === CUSTOM ? trainer.custom : [])
  const write = (field: ListField, chosen: readonly string[]) => {
    const choices: readonly string[] = CUSTOM_CHOICES[field]
    const kept = choices.filter((value) => chosen.includes(value))
    const own: readonly string[] = CUSTOM_OWN[field]
    const isOwn = kept.length === own.length && own.every((value) => kept.includes(value))
    onChange({ [field]: isOwn ? undefined : listParam(kept) })
  }
  const listOf = (field: ListField) => {
    const choices: readonly string[] = CUSTOM_CHOICES[field]
    const own: readonly string[] = CUSTOM_OWN[field]
    return orOwn(readList(view[field], choices), own)
  }

  return (
    <div className="flex w-full max-w-2xl flex-col gap-6">
      {lead}
      {drill ? (
        <Choice
          label={t('quiz:drill.label')}
          value={drill}
          options={trainer.drills.map((each) => {
            const Icon = DRILL_ICON[each]
            return {
              value: each,
              label: t(`quiz:drill.${each}`),
              icon: <Icon aria-hidden className="size-5" />,
            }
          })}
          onChange={(next) => onChange({ drill: next === trainer.drills[0] ? undefined : next })}
        />
      ) : null}

      <SetupGroup title={t('quiz:setup.options')}>
        {drill === 'flashcards' ? (
          <SettingField label={t('quiz:show.label')}>
            <Choice
              label={t('quiz:show.label')}
              value={view.show ?? 'name'}
              options={trainer.sides.map((side) => ({
                value: side,
                label: t(`quiz:show.${side}`),
              }))}
              onChange={(show) => onChange({ show: show === 'name' ? undefined : show })}
            />
          </SettingField>
        ) : null}
        {levels.length > 0 ? (
          <SettingField label={t('quiz:level')} layout="beside">
            <Picker
              label={t('quiz:level')}
              look="bare"
              className="min-w-0 max-w-full sm:max-w-80"
              value={level}
              options={levels}
              onChange={(next) =>
                onChange({ level: next === trainer.levels[0] ? undefined : next })
              }
            />
          </SettingField>
        ) : null}
        {fields.has('chords') ? (
          <ListSheetRow
            label={t('quiz:choice.chords')}
            value={listOf('chords')}
            recommended={CUSTOM_OWN.chords}
            groups={CHORD_FAMILIES.map((family) => ({
              label: t(`music:family.${family}`),
              options: CHORD_QUALITIES.filter((quality) => chordFamily(quality) === family).map(
                (quality) => ({
                  value: quality,
                  label: nameQuality(quality),
                  example: printedSymbol(chordSymbol({ root: note('C'), quality })),
                }),
              ),
            }))}
            onChange={(chosen) => write('chords', chosen)}
          />
        ) : null}
        {fields.has('intervals') ? (
          <ListSheetRow
            label={t('quiz:choice.intervals')}
            value={listOf('intervals')}
            recommended={CUSTOM_OWN.intervals}
            groups={(['simple', 'compound'] as const).map((group) => ({
              label: t(`quiz:intervalGroups.${group}`),
              options: INTERVAL_GROUPS[group]
                .filter((interval) => interval !== 'r')
                .map((interval) => ({
                  value: interval,
                  label: t(`music:interval.${interval}.name`),
                  example: t('quiz:choice.semitones', {
                    short: t(`music:interval.${interval}.short`),
                    count: INTERVALS[interval].semitones,
                  }),
                })),
            }))}
            onChange={(chosen) => write('intervals', chosen)}
          />
        ) : null}
        {fields.has('roots') ? (
          <KeysChecklist
            label={t('quiz:choice.keys')}
            value={orOwn(readList(view.roots, CUSTOM_CHOICES.roots), CUSTOM_OWN.roots).map(
              (root) => ({ tonic: noteFromParam(root), minor: false }),
            )}
            onChange={(keys) =>
              write(
                'roots',
                keys.map((key) => noteParam(key.tonic)),
              )
            }
          />
        ) : null}
        {fields.has('inversions') ? (
          <Row
            as="switch"
            title={t('quiz:choice.inversions')}
            info={t('quiz:choice.inversionsInfo')}
            checked={view.inversions === true}
            onCheckedChange={(on) => onChange({ inversions: on || undefined })}
          />
        ) : null}
        {fields.has('ways') && drill === 'ear' ? (
          <SettingField label={t('quiz:choice.ways')} layout="beside">
            <Choice
              look="chips"
              multiple
              label={t('quiz:choice.ways')}
              value={listOf('ways')}
              options={CUSTOM_CHOICES.ways.map((way) => ({
                value: way,
                label: t(`quiz:ways.${way}`),
              }))}
              onChange={(chosen) => write('ways', chosen)}
            />
          </SettingField>
        ) : null}
        {fields.has('scales') ? (
          <ListSheetRow
            label={t('quiz:choice.scales')}
            value={listOf('scales')}
            recommended={CUSTOM_OWN.scales}
            groups={SCALE_FAMILIES.map((family) => ({
              label: t(`music:scaleFamily.${family}`),
              options: scaleKindsIn(family).map((kind) => ({
                value: kind,
                label: nameScale(kind),
              })),
            }))}
            onChange={(chosen) => write('scales', chosen)}
          />
        ) : null}
        {fields.has('kinds') ? (
          <ListSheetRow
            label={t('quiz:choice.kinds')}
            value={listOf('kinds')}
            recommended={CUSTOM_OWN.kinds}
            groups={[
              {
                options: CUSTOM_CHOICES.kinds.map((kind) => ({
                  value: kind,
                  label: nameScale(kind),
                })),
              },
            ]}
            onChange={(chosen) => write('kinds', chosen)}
          />
        ) : null}
        {fields.has('range')
          ? (['from', 'to'] as const).map((end) => (
              <SettingField key={end} label={t(`quiz:choice.${end}`)} layout="beside">
                <Picker
                  label={t(`quiz:choice.${end}`)}
                  look="bare"
                  value={view[end] ?? whiteKeyText(NOTE_RANGE[end])}
                  groups={WHITE_KEYS.map(({ octave, keys }) => ({
                    label: String(octave),
                    options: keys.map(({ text }) => ({ value: text, label: text })),
                  }))}
                  onChange={(value) => onChange({ [end]: value })}
                />
              </SettingField>
            ))
          : null}
        {fields.has('descending') ? (
          <Row
            as="switch"
            title={t('quiz:choice.descending')}
            checked={view.descending === true}
            onCheckedChange={(on) => onChange({ descending: on || undefined })}
          />
        ) : null}
        {fields.has('accidentals') ? (
          <Row
            as="switch"
            title={t('quiz:choice.accidentals')}
            checked={view.accidentals === true}
            onCheckedChange={(on) => onChange({ accidentals: on || undefined })}
          />
        ) : null}
        {trainer.id === 'chords' && drill === 'ear' ? (
          <Row
            as="switch"
            title={t('quiz:choice.arpeggio')}
            checked={view.arpeggio === true}
            onCheckedChange={(on) => onChange({ arpeggio: on || undefined })}
          />
        ) : null}
        <SettingField label={t('quiz:rounds.label')} layout="beside">
          <div className="w-44">
            <Choice
              label={t('quiz:rounds.label')}
              value={view.rounds}
              options={ROUNDS.map((rounds) =>
                rounds === 0
                  ? { value: rounds, label: '∞', title: t('quiz:rounds.untilStopped') }
                  : { value: rounds, label: String(rounds) },
              )}
              onChange={(rounds) => onChange({ rounds })}
            />
          </div>
        </SettingField>
      </SetupGroup>

      <SetupGroup title={t('quiz:setup.timing')}>
        <SettingField
          label={t('quiz:timing.limit')}
          info={t('quiz:timing.limitInfo')}
          layout="beside"
        >
          <Picker
            label={t('quiz:timing.limit')}
            look="bare"
            value={view.limit ?? 0}
            options={[
              { value: 0, label: t('quiz:timing.off') },
              ...TIME_LIMITS.map((limit) => ({
                value: limit,
                label: t('quiz:summary.seconds', { seconds: limit }),
              })),
            ]}
            onChange={(limit) => onChange({ limit: limit === 0 ? undefined : limit })}
          />
        </SettingField>
        <Row
          as="switch"
          setting="trainer.autoNext"
          title={t('quiz:autoNext')}
          info={t('quiz:timing.autoNextInfo')}
          checked={autoNext}
          onCheckedChange={(on) => setAutoNext(store, on)}
        />
      </SetupGroup>

      {footer}

      {laptop ? (
        <Button size="lg" className="self-start px-10 [&_svg]:fill-current" onClick={onStart}>
          <Play aria-hidden data-icon="inline-start" />
          {t('quiz:setup.start')}
        </Button>
      ) : (
        <FloatingActions>
          <Fab extended label={t('quiz:setup.start')} icon={Play} onClick={onStart} />
        </FloatingActions>
      )}
    </div>
  )
}
