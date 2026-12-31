import { Button, Choice, Ground, Group, Row } from '@piano/ui'
import type { ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { midi, note, TICKS_PER_BEAT } from '@piano/music'
import { usePitchName } from '@piano/ui/music'
import { readDraft, type ChartPiece } from '@/entities/piece'
import {
  createEditorStore,
  ScoreEditorContext,
  stillEditor,
  TempoPopover,
  TempoChangePopover,
} from '@/features/edit-score'
import { AppNav, useSidebar } from '@/widgets/app-nav'
import { ModePrompt, RecordingBar, TapPad } from '@/widgets/player'
import { PracticeCalendar } from '@/widgets/practice-days'
import { Palette, PropertiesPanel } from '@/widgets/score-panels'
import { PlayableScore } from '@/widgets/score-view'
import { SettingsScreen } from '@/widgets/settings-screen'
import { declaration, written } from '../../model/code-of'
import { exampleOf } from '../../model/example-song'
import { Live, Show, Specimen } from '../Specimen'

const nothing = () => undefined
const MUSIC = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C G'],
  hands: { rh: 'E5/1 E5/1 F5/1 G5/1 | G5/1 F5/1 E5/1 D5/1', lh: 'C3/4 | G2/4' },
} as const
const SONG: ChartPiece = { id: 'example', kind: 'song', title: '', ...MUSIC }
const { performance: PERFORMANCE } = exampleOf(SONG)
const AT: Required<Pick<ComponentProps<typeof PlayableScore>, 'at' | 'loop'>> = {
  at: { current: 0, playing: false },
  loop: null,
}
const LEFT = { hand: 'lh', notes: [note('C')], got: [] } as const
const HIGH = note('G')
const RIGHT = { hand: 'rh', notes: [note('E'), HIGH], got: [HIGH] } as const
const PROMPT_STATES = {
  play: { kind: 'play', notes: [LEFT, RIGHT] },
  not: { kind: 'not', note: note('F', 1), notes: [RIGHT] },
  octave: { kind: 'octave', way: 'lower', notes: [RIGHT] },
  right: { kind: 'right' },
  follow: { kind: 'follow' },
  comesIn: { kind: 'comesIn' },
} as const
const still = (
  progress: ReturnType<ComponentProps<typeof RecordingBar>['progress']['current']>,
) => ({
  subscribe: written(() => nothing, '() => () => {}'),
  current: written(
    () => progress,
    (print) => `() => (${print(progress)})`,
  ),
})
const RECORDING = {
  waiting: still({ stage: 'waiting' }),
  counting: still({ stage: 'counting', beat: 3 }),
  recording: still({ stage: 'recording', bar: 4, seconds: 12 }),
}
const barNumber = written((bar: number) => bar + 1, '(bar) => bar + 1')
const VERDICTS = ['onTime', 'early', 'late'] as const

const EDITOR_LINE = declaration(
  (print) => `const store = createEditorStore(readDraft(${print(MUSIC)}), () => {})
store.dispatch({ type: 'place', tick: 0, layer: 'rh' })
const editor = stillEditor(store)`,
  createEditorStore,
  readDraft,
  stillEditor,
)
const STORE = createEditorStore(readDraft(MUSIC), nothing)
STORE.dispatch({ type: 'place', tick: 0, layer: 'rh' })
const EDITOR = written(stillEditor(STORE), 'editor', EDITOR_LINE)

const NOTES = [midi(76), midi(76), midi(77), midi(79)]
const NOTE_STORE = createEditorStore(readDraft(MUSIC), nothing)
NOTE_STORE.dispatch({ type: 'place', tick: 0, layer: 'rh' })
const NOTE_EDITOR = written(stillEditor(NOTE_STORE), 'editor', EDITOR_LINE)

export function Blocks() {
  const { t } = useTranslation('design')
  const nameOf = usePitchName()
  const sidebar = useSidebar()
  return (
    <>
      <Specimen name="AppNav">
        <Show wide>
          <div className="relative h-24 overflow-clip contain-layout [--nav-bar:calc(--spacing(16)+var(--tab-bar-foot))] lg:h-140">
            <AppNav sidebar={sidebar} keep />
          </div>
        </Show>
      </Specimen>
      <Specimen name="PlayableScore">
        <Live start={AT} wide>
          {(now, set) => (
            <div className="relative h-80">
              <PlayableScore
                sheet={{ title: t('words.song'), performance: PERFORMANCE }}
                at={now.at}
                loop={now.loop}
                onJump={(current) => set({ ...now, at: { current, playing: false } })}
                onLoopChange={(loop) => set({ ...now, loop })}
              />
            </div>
          )}
        </Live>
      </Specimen>
      <Specimen name="Palette">
        <Show wide title={t('shows.paletteLeft')}>
          <ScoreEditorContext value={EDITOR}>
            <div className="flex h-140">
              <Palette place="left" />
            </div>
          </ScoreEditorContext>
        </Show>
        <Live start wide title={t('shows.paletteRight')}>
          {(open: boolean, set) => (
            <ScoreEditorContext value={EDITOR}>
              <div className="flex h-140 justify-end-safe overflow-x-auto scrollbar-none">
                <Palette place="right" open={open} onOpen={set} />
              </div>
            </ScoreEditorContext>
          )}
        </Live>
        <Live start wide title={t('shows.paletteSide')}>
          {(open: boolean, set) => (
            <ScoreEditorContext value={EDITOR}>
              <div className="flex h-120 flex-col">
                <Palette place="side" open={open} onOpen={set} />
              </div>
            </ScoreEditorContext>
          )}
        </Live>
      </Specimen>
      <Specimen name="PropertiesPanel">
        <Live<number> start={0} wide>
          {(chosen, set) => (
            <div className="mx-auto flex h-140 w-full max-w-sm flex-col gap-4">
              <Choice
                label={t('words.notes')}
                value={chosen}
                options={NOTES.map((pitch, value) => ({ value, label: nameOf(pitch) }))}
                onChange={(next) => {
                  set(next)
                  NOTE_STORE.dispatch({ type: 'place', tick: next * TICKS_PER_BEAT, layer: 'rh' })
                }}
              />
              <ScoreEditorContext value={NOTE_EDITOR}>
                <div className="-mx-4 scroll-fade-end min-h-0 flex-1 overflow-y-auto px-4">
                  <Ground is="panel">
                    <PropertiesPanel />
                  </Ground>
                </div>
              </ScoreEditorContext>
            </div>
          )}
        </Live>
      </Specimen>
      <Specimen name="TempoPopover">
        <Show>
          <ScoreEditorContext value={EDITOR}>
            <TempoPopover trigger={<Button tone="outline">{t('words.tempo')}</Button>} />
          </ScoreEditorContext>
          <ScoreEditorContext value={EDITOR}>
            <TempoChangePopover
              trigger={<Button tone="outline">{t('words.tempoChange')}</Button>}
            />
          </ScoreEditorContext>
        </Show>
      </Specimen>
      <Specimen name="PracticeCalendar">
        <Show wide>
          <PracticeCalendar title={t('words.practice')} />
        </Show>
        <Show wide title={t('shows.oneWeek')}>
          <PracticeCalendar span="week" title={t('words.practice')} />
        </Show>
      </Specimen>
      <Specimen name="SettingsScreen">
        <Show wide>
          <SettingsScreen title={t('words.settings')}>
            <Group>
              <Row title={t('words.keyboard')} value={t('words.notConnected')} onClick={nothing} />
            </Group>
          </SettingsScreen>
        </Show>
      </Specimen>
      <Specimen name="ModePrompt">
        <Show title={t('shows.waitPlay')} wide>
          <ModePrompt feedback={PROMPT_STATES.play} />
        </Show>
        <Show title={t('shows.waitWrong')} wide>
          <ModePrompt feedback={PROMPT_STATES.not} />
        </Show>
        <Show title={t('shows.waitOctave')} wide>
          <ModePrompt feedback={PROMPT_STATES.octave} />
        </Show>
        <Show title={t('shows.waitRight')} wide>
          <ModePrompt feedback={PROMPT_STATES.right} />
        </Show>
        <Show title={t('shows.followReady')} wide>
          <ModePrompt feedback={PROMPT_STATES.follow} />
        </Show>
      </Specimen>
      <Specimen name="TapPad">
        <Live start={0} wide>
          {(taps, set) => (
            <TapPad
              height={160}
              verdict={taps === 0 ? null : (VERDICTS[taps % VERDICTS.length] ?? null)}
              keysHint
              onTap={() => set(taps + 1)}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="RecordingBar">
        <Show title={t('shows.recorderWaits')} wide>
          <RecordingBar progress={RECORDING.waiting} barNumber={barNumber} onStop={nothing} />
        </Show>
        <Show title={t('shows.recorderCounts')} wide>
          <RecordingBar progress={RECORDING.counting} barNumber={barNumber} onStop={nothing} />
        </Show>
        <Show title={t('shows.recorderRuns')} wide>
          <RecordingBar progress={RECORDING.recording} barNumber={barNumber} onStop={nothing} />
        </Show>
      </Specimen>
    </>
  )
}
