import { Group, Row, Button } from '@piano/ui'
import type { ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { note, noteParam } from '@piano/music'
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
import {
  ChordExplorer,
  IntervalExplorer,
  type ChordView,
  type IntervalView,
} from '@/widgets/explorer'
import { SongPlayerBar, TapPad, TimeLeft, WaitModePrompt } from '@/widgets/player'
import { PracticeCalendar } from '@/widgets/practice-days'
import {
  NotationsZone,
  NotesZone,
  PaletteSheet,
  PropertiesPanel,
  NoteInputKeys,
} from '@/widgets/score-panels'
import { PlayableScore } from '@/widgets/score-view'
import { SettingsList, SettingsScreen } from '@/widgets/settings-screen'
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
const CHORD: ChordView = {
  root: noteParam(note('C')),
  triad: 'maj',
  size: 7,
  seventh: 'major',
  colour: '',
  voicing: 'close',
  inversion: 0,
  hands: 'rh',
}
const INTERVAL: IntervalView = { root: noteParam(note('C')), way: 'up', iv: 'P5' }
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
const WAITS = { kind: 'play', notes: [[note('C'), note('E'), note('G')]] } as const
const VERDICTS = ['onTime', 'early', 'late'] as const

const STORE = createEditorStore(readDraft(MUSIC), nothing)
STORE.dispatch({ type: 'place', tick: 0, layer: 'rh' })
const EDITOR = written(stillEditor(STORE), 'editor')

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
      <Specimen name="PaletteSheet">
        <Live start={false} wide>
          {(folded, set) => (
            <ScoreEditorContext value={EDITOR}>
              <div className="flex h-120 flex-col">
                <PaletteSheet docked folded={folded} onFold={set} />
              </div>
            </ScoreEditorContext>
          )}
        </Live>
      </Specimen>
      <Specimen name="NotesZone">
        <Show wide>
          <ScoreEditorContext value={EDITOR}>
            <div className="flex h-140">
              <NotesZone />
            </div>
          </ScoreEditorContext>
        </Show>
      </Specimen>
      <Specimen name="NotationsZone">
        <Live start wide>
          {(open: boolean, set) => (
            <ScoreEditorContext value={EDITOR}>
              <div className="flex h-140 justify-end-safe">
                <NotationsZone open={open} onOpen={set} />
              </div>
            </ScoreEditorContext>
          )}
        </Live>
      </Specimen>
      <Specimen name="PropertiesPanel">
        <Show wide>
          <ScoreEditorContext value={EDITOR}>
            <div className="mx-auto h-140 max-w-sm overflow-y-auto">
              <PropertiesPanel />
            </div>
          </ScoreEditorContext>
        </Show>
      </Specimen>
      <Specimen name="NoteInputKeys">
        <Show wide>
          <ScoreEditorContext value={EDITOR}>
            <NoteInputKeys form="toolbar" />
          </ScoreEditorContext>
        </Show>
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
      <Specimen name="ChordExplorer">
        <Live start={CHORD} wide>
          {(chord, set) => <ChordExplorer chord={chord} onChange={set} />}
        </Live>
      </Specimen>
      <Specimen name="IntervalExplorer">
        <Live start={INTERVAL} wide>
          {(view, set) => (
            <IntervalExplorer view={view} onChange={(change) => set({ ...view, ...change })} />
          )}
        </Live>
      </Specimen>
      <Specimen name="PracticeCalendar">
        <Show wide>
          <PracticeCalendar title={t('words.practice')} />
        </Show>
        <Show wide title={t('shows.oneWeek')}>
          <PracticeCalendar span="week" title={t('words.practice')} />
        </Show>
      </Specimen>
      <Specimen name="SettingsList">
        <Show wide>
          <SettingsList />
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
        <Show>
          <WaitModePrompt feedback={WAITS} />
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
