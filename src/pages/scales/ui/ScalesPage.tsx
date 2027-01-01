import { Settings } from 'lucide-react'
import {
  Piano,
  PianoButton,
  RUN_TEMPO,
  ScaleChordGrid,
  useStruckTick,
  WrittenMusic,
} from '@/features/playback'
import {
  ActionMenu,
  Button,
  Choice,
  Group,
  Picker,
  PlayButton,
  Row,
  ScreenHeader,
  Sheet,
  Stepper,
  Toolbar,
} from '@piano/ui'
import { useSearch } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSetSearch } from '@/shared/lib'
import { RUN_OCTAVES, type ScaleView } from '../model/scale-view'
import { LearningStepHeader } from '@/widgets/document'
import { useKeyName, useNoteSpelling } from '@piano/ui/lib'
import { useScaleName } from '@/shared/i18n'
import {
  COMPARED_SCALES,
  HANDS,
  type Hands,
  hasStandardFingering,
  keysAround,
  noteFromParam,
  placeMinorKeyChords,
  placeScale,
  placeScaleChords,
  scaleHasChords,
  spellScale,
} from '@piano/music'
import { PRACTICE_RHYTHM_IDS, RUN_DIRECTIONS, runSounds, walkSounds } from '@/shared/lib/schedule'
import { usePlayback } from '@/shared/lib/services'
import { keyOfScale } from '../model/scale-key'
import { ScaleChoice } from './ScaleChoice'
import { optionPicture, usePlayKey } from '@piano/ui/music'
import type { StaffId } from '@piano/music/notation'
import { runShown, scaleRunOf } from '../model/scale-run'
import { KeyFifths } from './KeyFifths'
import { ScaleExercises } from './ScaleExercises'
import { ScaleSettings } from './ScaleSettings'
import { usePlayedStep } from '../model/use-played-step'
import { useWrittenScale } from '../model/use-written-scale'

const TEMPO_STEPS = { min: 40, max: 240 } as const

const MOST_STARTS = 8

const MUTED: Readonly<Record<Hands, StaffId | undefined>> = {
  both: undefined,
  rh: 'bass',
  lh: 'treble',
}

const CHOSEN_TEMPO = 360

export function ScalesPage() {
  const { t } = useTranslation(['practice', 'common', 'music'])
  const scale = useSearch({ from: '/shell/practice/scales' })
  const onChange = useSetSearch<ScaleView>()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const { root, kind, start, octaves, fingering, rhythm, hands, direction, compare, step } = scale
  const scaleName = useScaleName()
  const spell = useNoteSpelling()
  const run = useMemo(
    () => scaleRunOf({ root, kind, start, octaves, fingering, rhythm, hands, direction }),
    [root, kind, start, octaves, fingering, rhythm, hands, direction],
  )
  const tonic = noteFromParam(root)
  const shown = runShown(run, hands)
  const range = keysAround(Math.min(...shown.keys), [5, 19], [12, 36])
  const tones = spellScale(tonic, kind)
  const musicKey = keyOfScale(root, kind)
  const chords =
    kind === 'natural'
      ? placeMinorKeyChords(tonic, 3, 0)
      : scaleHasChords(kind)
        ? placeScaleChords(tonic, kind, 3, 0)
        : []
  const written = useWrittenScale(scale)
  const startTone = tones[start - 1] ?? tones[0]
  const startName = startTone ? spell(startTone.note) : ''
  const playback = usePlayback<'up-down' | 'chosen'>()
  const play = () => playback.toggle('up-down', () => runSounds(run.music, scale.tempo))
  usePlayKey(play)
  const { stop } = playback
  useEffect(() => () => stop('up-down'), [stop, run, scale.tempo])
  const playing = playback.playing === 'up-down'
  const struck = useStruckTick(written, playing)
  const playedStep = usePlayedStep(written)
  const [tempoOpen, setTempoOpen] = useState(false)
  const standard = hasStandardFingering(kind)
  const keyName = useKeyName()
  const choose = (change: Partial<ScaleView>) => {
    onChange(change)
    const keys = placeScale(noteFromParam(change.root ?? scale.root), change.kind ?? scale.kind, 0)
    playback.start(
      'chosen',
      walkSounds(
        keys.map((key) => [key.midi]),
        { arpeggio: false, tempo: CHOSEN_TEMPO },
      ),
    )
  }
  return (
    <div className="flex flex-col gap-4">
      <ScreenHeader
        title={t('pages.scales')}
        back
        settings={
          <>
            <Button
              icon={Settings}
              label={t('scales.settings')}
              aria-expanded={settingsOpen}
              onClick={() => setSettingsOpen(!settingsOpen)}
              aria-haspopup="dialog"
            />
            <PianoButton />
          </>
        }
      />
      {step ? <LearningStepHeader step={step} /> : null}
      <div className="flex flex-col gap-4 lg:gap-8">
        <Piano {...shown} place="page" range={range} />
        <div className="flex min-w-0 flex-col gap-4 lg:mx-auto lg:w-full lg:max-w-220 lg:gap-6">
          <ScaleChoice
            scale={scale}
            name={musicKey ? keyName({ tonic, minor: musicKey.minor }) : scaleName(tonic, kind)}
            onChange={choose}
          />
          <section className="staff-card">
            <WrittenMusic
              size="subject"
              label={t('music:sheet.label')}
              music={written}
              tempo={RUN_TEMPO}
              shows="fingers"
              muted={MUTED[hands]}
              sounding={playing ? struck : playedStep}
            />
            {standard ? null : (
              <p className="text-center text-sm text-muted-foreground">
                {t('practice:scales.noFingering')}
              </p>
            )}
          </section>
          {chords.length > 0 ? (
            <Group
              surface="bare"
              tag="h3"
              title={t('practice:scales.chordsInScale', { scale: scaleName(tonic, kind) })}
            >
              <ScaleChordGrid chords={chords} />
            </Group>
          ) : null}
          {musicKey ? <KeyFifths value={musicKey} kind={kind} onChange={choose} /> : null}
          <ScaleExercises root={tonic} kind={kind} />
        </div>
        <Toolbar at="page" label={t('practice:transport')}>
          <Button
            label={t('practice:scales.tempoIs', {
              tempo: t('music:bpm', { tempo: scale.tempo }),
            })}
            icon={<>{scale.tempo}</>}
            aria-haspopup="dialog"
            onClick={() => setTempoOpen(true)}
          >
            {t('music:tempoPicker.unit')}
          </Button>
          <PlayButton
            label={t('practice:scales.playScale')}
            playing={playing}
            onPlay={play}
            menu={{
              label: t('practice:scales.playHow'),
              actions: [
                ...RUN_DIRECTIONS.map((way) => ({
                  key: way,
                  label: t(`practice:scales.direction.${way}`),
                  chosen: (direction ?? 'both') === way,
                  onSelect: () => onChange({ direction: way === 'both' ? undefined : way }),
                })),
                ...RUN_OCTAVES.map((count) => ({
                  key: `octaves-${count}`,
                  group: 'octaves',
                  label: t('practice:scales.octaveCount', { count }),
                  chosen: octaves === count,
                  onSelect: () => onChange({ octaves: count }),
                })),
              ],
            }}
          />
          <ActionMenu
            label={t('practice:hands')}
            button={
              <Button
                label={t('practice:handsAre', { hands: t(`common:hands.${hands}`) })}
                icon={optionPicture(hands)}
              >
                {t('practice:hands')}
              </Button>
            }
            align="end"
            actions={HANDS.map((each) => ({
              key: each,
              label: t(`common:hands.${each}`),
              chosen: hands === each,
              onSelect: () => onChange({ hands: each }),
            }))}
          />
        </Toolbar>
        <Sheet
          laptop="popover"
          side="bottom"
          open={tempoOpen}
          onOpenChange={setTempoOpen}
          title={t('practice:scales.tempo')}
        >
          <div className="flex justify-center">
            <Stepper
              label={t('practice:scales.tempo')}
              value={scale.tempo}
              min={TEMPO_STEPS.min}
              max={TEMPO_STEPS.max}
              step={4}
              format={(tempo) => t('music:bpm', { tempo })}
              decrease={t('practice:exercisePage.slower')}
              increase={t('practice:exercisePage.faster')}
              onChange={(tempo) => onChange({ tempo })}
            />
          </div>
        </Sheet>
        <ScaleSettings open={settingsOpen} onOpenChange={setSettingsOpen}>
          <Group label={t('practice:scales.settings')}>
            {run.fingerings.length > 1 ? (
              <Choice
                field
                label={t('practice:scales.fingering.label')}
                value={run.fingering}
                options={run.fingerings.map((value) => ({
                  value,
                  label: t(`practice:scales.fingering.${value}`),
                }))}
                onChange={(value) => onChange({ fingering: value === run.own ? undefined : value })}
              />
            ) : null}
            {tones.length <= MOST_STARTS ? (
              <Picker
                label={t('practice:scales.startOn')}
                value={start}
                options={tones.map((tone, i) => ({ value: i + 1, label: spell(tone.note) }))}
                onChange={(next) => onChange({ start: next })}
                trigger={<Row as="select" title={t('practice:scales.startOn')} value={startName} />}
              />
            ) : null}
            {tones.length === 7 ? (
              <Picker
                label={t('practice:scales.compare.label')}
                value={compare ?? 'none'}
                options={[
                  { value: 'none' as const, label: t('practice:scales.compare.none') },
                  ...COMPARED_SCALES.filter((other) => other !== kind).map((other) => ({
                    value: other,
                    label: scaleName(tonic, other),
                  })),
                ]}
                onChange={(next) => onChange({ compare: next === 'none' ? undefined : next })}
                trigger={
                  <Row
                    as="select"
                    title={t('practice:scales.compare.label')}
                    value={compare ? scaleName(tonic, compare) : t('practice:scales.compare.none')}
                  />
                }
              />
            ) : null}
            <Picker
              label={t('practice:scales.rhythmLabel')}
              value={rhythm}
              options={PRACTICE_RHYTHM_IDS.map((r) => ({
                value: r,
                label: t(`practice:scales.rhythm.${r}`),
              }))}
              onChange={(next) => onChange({ rhythm: next })}
              trigger={
                <Row
                  as="select"
                  title={t('practice:scales.rhythmLabel')}
                  value={t(`practice:scales.rhythm.${rhythm}`)}
                />
              }
            />
          </Group>
        </ScaleSettings>
      </div>
    </div>
  )
}
