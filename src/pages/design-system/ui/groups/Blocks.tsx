import { Button, Choice, Ground, Group, Row } from '@piano/ui'
import type { ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { note, TICKS_PER_BEAT } from '@piano/music'
import { catalogPatterns } from '@/entities/pattern'
import { arrangePiece, ownChoice, readDraft, type ChartPiece } from '@/entities/piece'
import {
  createEditorStore,
  ScoreEditorContext,
  stillEditor,
  TempoPopover,
  TempoChangePopover,
} from '@/features/edit-score'
import { AppNav } from '@/widgets/app-nav'
import { SongPlayerBar, TapPad, TimeLeft, WaitModePrompt } from '@/widgets/player'
import { PracticeCalendar } from '@/widgets/practice-days'
import { Palette, PropertiesPanel } from '@/widgets/score-panels'
import { PlayableScore } from '@/widgets/score-view'
import { SettingsScreen } from '@/widgets/settings-screen'
import { written } from '../../model/code-of'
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
const PERFORMANCE = written(arrangePiece(SONG, ownChoice(SONG), catalogPatterns), 'performance')
type Keys = ComponentProps<typeof SongPlayerBar>['keysShown']
type Popped = ComponentProps<typeof SongPlayerBar>['popped']
const BAND: {
  playing: boolean
  speed: number
  click: boolean
  loop: boolean
  keys: Keys
  popped: Popped
} = { playing: false, speed: 1, click: false, loop: false, keys: 'off', popped: null }
const AT: Pick<ComponentProps<typeof PlayableScore>, 'current' | 'loop'> = {
  current: 0,
  loop: null,
}
const LEFT = { hand: 'lh', notes: [note('C')] } as const
const RIGHT = { hand: 'rh', notes: [note('E'), note('G')] } as const
const WAIT_STATES = {
  play: { kind: 'play', notes: [LEFT, RIGHT] },
  not: { kind: 'not', note: note('F', 1), notes: [RIGHT] },
  octave: { kind: 'octave', way: 'lower', notes: [RIGHT] },
  right: { kind: 'right' },
} as const
const VERDICTS = ['onTime', 'early', 'late'] as const

const STORE = createEditorStore(readDraft(MUSIC), nothing)
STORE.dispatch({ type: 'place', tick: 0, layer: 'rh' })
const EDITOR = written(stillEditor(STORE), 'editor')

const NOTES = ['E5', 'E5', 'F5', 'G5'] as const
const NOTE_STORE = createEditorStore(readDraft(MUSIC), nothing)
NOTE_STORE.dispatch({ type: 'place', tick: 0, layer: 'rh' })
const NOTE_EDITOR = written(stillEditor(NOTE_STORE), 'editor')

export function Blocks() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="AppNav">
        <Show wide>
          <div className="relative h-140 overflow-clip contain-layout">
            <AppNav keep />
          </div>
        </Show>
      </Specimen>
      <Specimen name="SongPlayerBar">
        <Live start={BAND} wide>
          {(now, set) => (
            <SongPlayerBar
              form="laptop"
              title={t('words.song')}
              acts={[]}
              playback={{
                playing: now.playing,
                resumes: true,
                onStart: () => set({ ...now, playing: false }),
                onPlay: () => set({ ...now, playing: !now.playing }),
                speed: now.speed,
                onSpeed: (speed) => set({ ...now, speed }),
                click: now.click,
                onClick: (click) => set({ ...now, click }),
                loop: now.loop,
                loopLabel: t('words.loop'),
                onLoop: () => set({ ...now, loop: !now.loop }),
              }}
              mode="practice"
              onPractice={nothing}
              keysShown={now.keys}
              onKeysShown={(keys) => set({ ...now, keys })}
              popped={now.popped}
              onPopped={(popped) => set({ ...now, popped })}
              phone={{ view: null }}
            />
          )}
        </Live>
        <Live start={BAND} wide title={t('shows.phone')}>
          {(now, set) => (
            <div className="mx-auto w-full max-w-sm">
              <SongPlayerBar
                form="phone"
                title={t('words.song')}
                acts={[]}
                playback={{
                  playing: now.playing,
                  resumes: true,
                  onStart: () => set({ ...now, playing: false }),
                  onPlay: () => set({ ...now, playing: !now.playing }),
                  speed: now.speed,
                  onSpeed: (speed) => set({ ...now, speed }),
                  click: now.click,
                  onClick: (click) => set({ ...now, click }),
                  loop: now.loop,
                  loopLabel: t('words.loop'),
                  onLoop: () => set({ ...now, loop: !now.loop }),
                }}
                mode="practice"
                onPractice={nothing}
                keysShown={now.keys}
                onKeysShown={(keys) => set({ ...now, keys })}
                popped={now.popped}
                onPopped={(popped) => set({ ...now, popped })}
                phone={{ view: null }}
              />
            </div>
          )}
        </Live>
      </Specimen>
      <Specimen name="PlayableScore">
        <Live start={AT} wide>
          {(now, set) => (
            <div className="relative h-80">
              <PlayableScore
                title={t('words.song')}
                performance={PERFORMANCE}
                headings={[]}
                current={now.current}
                loop={now.loop}
                fingers={false}
                names={false}
                positions={false}
                muted={undefined}
                onJump={(current) => set({ ...now, current })}
                onLoopChange={(loop) => set({ ...now, loop })}
              />
            </div>
          )}
        </Live>
      </Specimen>
      <Specimen name="Palette">
        <Show wide>
          <ScoreEditorContext value={EDITOR}>
            <Palette place="toolbar" />
          </ScoreEditorContext>
        </Show>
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
              <div className="flex h-140 justify-end-safe">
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
                options={NOTES.map((name, value) => ({ value, label: name }))}
                onChange={(next) => {
                  set(next)
                  NOTE_STORE.dispatch({ type: 'place', tick: next * TICKS_PER_BEAT, layer: 'rh' })
                }}
              />
              <ScoreEditorContext value={NOTE_EDITOR}>
                <div className="min-h-0 flex-1 overflow-y-auto">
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
      <Specimen name="WaitModePrompt">
        <Show title={t('shows.waitPlay')}>
          <WaitModePrompt feedback={WAIT_STATES.play} />
        </Show>
        <Show title={t('shows.waitWrong')}>
          <WaitModePrompt feedback={WAIT_STATES.not} />
        </Show>
        <Show title={t('shows.waitOctave')}>
          <WaitModePrompt feedback={WAIT_STATES.octave} />
        </Show>
        <Show title={t('shows.waitRight')}>
          <WaitModePrompt feedback={WAIT_STATES.right} />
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
      <Specimen name="TimeLeft">
        <Show>
          <TimeLeft seconds={60} running />
        </Show>
      </Specimen>
    </>
  )
}
