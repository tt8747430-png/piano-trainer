import { catalogPatterns } from '@/entities/pattern'
import { arrangePiece, ownChoice, type ChartPiece } from '@/entities/piece'
import { Volume2 } from 'lucide-react'
import { type ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { Group, Row } from '@piano/ui'
import { PhoneSongPlayerBar } from '@/widgets/player'
import {
  SoundSettings,
  ScoreLayoutRows,
  PlayerSettingsSheet,
  ScoreViewSettings,
  AccompanimentSettings,
  PatternCard,
  SongVersions,
  AudioRecordings,
  SettingsPanelContext,
  SettingsExtrasContext,
} from '@/widgets/player-setup'
import { ScoreLayouts, PlayableScore } from '@/widgets/score-view'
import { written } from '../../model/code-of'
import { SONG } from '../../model/example-song'
import { Live, Show, Specimen } from '../Specimen'

const nothing = () => undefined
const VIEW: ComponentProps<typeof ScoreViewSettings>['view'] = 'sheet'
const STAVES: ComponentProps<typeof SoundSettings>['staves'] = {}
type SheetOf = ComponentProps<typeof ScoreLayouts>['sheet']
type Laid = ComponentProps<typeof ScoreLayoutRows>
const DUET: ChartPiece = {
  ...SONG,
  staves: [
    { name: { en: 'Flute', ru: 'Флейта' }, notes: 'E5/2 G5/2 | G5/2 D5/2 | C5/2 E5/2 | E5/2 D5/2' },
  ],
}
const CAST = written(DUET, 'song')
const LAID: Pick<Laid, 'layout' | 'beside'> = { layout: 'score', beside: undefined }
type Phone = ComponentProps<typeof PhoneSongPlayerBar>
type Setup = ComponentProps<typeof AccompanimentSettings>
const BAND: { playing: boolean; keys: Phone['keysShown'] } = { playing: false, keys: 'off' }
const PLAYED = written(arrangePiece(DUET, ownChoice(DUET), catalogPatterns), 'performance')

const FIGURES: Setup['figures'] = {
  pattern: 'r1',
  rh: null,
  lh: null,
  inversion: null,
  nearest: false,
}
const FIT: Setup['fit'] = { tune: true, key: true, simpleTime: true, methodCodes: true }
const ENTRY = written(SONG, 'song')

const BARS = [0, 4, 8, 12, 16]

export function PlayerSettings() {
  const { t } = useTranslation('design')
  const tracks: ComponentProps<typeof SoundSettings>['tracks'] = [
    { id: 'treble', label: t('hands.right'), drawn: true },
    { id: 'bass', label: t('hands.left'), drawn: true },
  ]
  return (
    <>
      <Specimen name="PlayerSettingsSheet">
        <Live start="main" wide>
          {(page: string, set) => (
            <SettingsPanelContext value={{ title: t('words.settings') }}>
              <SettingsExtrasContext
                value={{
                  pages: [
                    {
                      id: 'sound',
                      label: t('words.volume'),
                      icon: Volume2,
                      content: (
                        <Group>
                          <Row title={t('words.metronome')} value="80%" onClick={nothing} />
                        </Group>
                      ),
                    },
                  ],
                }}
              >
                <PlayerSettingsSheet page={page} onPage={set}>
                  <Group>
                    <Row title={t('words.countIn')} onClick={nothing} />
                  </Group>
                </PlayerSettingsSheet>
              </SettingsExtrasContext>
            </SettingsPanelContext>
          )}
        </Live>
      </Specimen>
      <Specimen name="AccompanimentSettings">
        <Live start={FIGURES} wide>
          {(figures, set) => (
            <SettingsPanelContext value={{ title: t('words.settings') }}>
              <AccompanimentSettings
                figures={figures}
                fit={FIT}
                onFigures={(change) => set({ ...figures, ...change })}
              >
                <PatternCard />
              </AccompanimentSettings>
            </SettingsPanelContext>
          )}
        </Live>
      </Specimen>
      <Specimen name="ScoreViewSettings">
        <Live start={VIEW} wide>
          {(view, set) => <ScoreViewSettings view={view} words reasons={{}} onPick={set} />}
        </Live>
      </Specimen>
      <Specimen name="SoundSettings">
        <Live start={STAVES} wide>
          {(staves, set) => <SoundSettings tracks={tracks} staves={staves} onStaves={set} />}
        </Live>
      </Specimen>
      <Specimen name="AudioRecordings">
        <Show wide>
          <AudioRecordings songId={SONG.id} piece={{}} bars={BARS} />
        </Show>
      </Specimen>
      <Specimen name="ScoreLayoutRows">
        <Live start={LAID} wide>
          {(now, set) => (
            <Group>
              <ScoreLayoutRows
                music={CAST}
                voices={{}}
                layout={now.layout}
                onLayout={(layout) => set({ ...now, layout })}
                beside={now.beside}
                onBeside={(beside) => set({ ...now, beside })}
              />
            </Group>
          )}
        </Live>
      </Specimen>
      <Specimen name="ScoreLayouts">
        <Live start={LAID} wide>
          {(now, set) => (
            <div className="h-120">
              <ScoreLayouts
                format={undefined}
                layouts={{
                  music: CAST,
                  main: now.layout,
                  onMain: (layout) => set({ ...now, layout }),
                  beside: now.beside,
                  onBeside: (beside) => set({ ...now, beside }),
                }}
                sheet={written(
                  (layout: Parameters<SheetOf>[0], laidOut: Parameters<SheetOf>[1]) => (
                    <PlayableScore
                      title={t('words.song')}
                      performance={PLAYED}
                      headings={[]}
                      current={0}
                      loop={null}
                      fingers={false}
                      names={false}
                      positions={false}
                      muted={undefined}
                      onJump={nothing}
                      onLoopChange={nothing}
                      {...(layout ? { layout } : {})}
                      laidOut={laidOut}
                    />
                  ),
                  '(layout, laidOut) => <PlayableScore {...score} layout={layout} laidOut={laidOut} />',
                  PlayableScore,
                )}
              />
            </div>
          )}
        </Live>
      </Specimen>
      <Specimen name="SongVersions">
        <Live start="original" wide>
          {(current: string, set) => (
            <SongVersions piece={ENTRY} current={current} kept={{}} onOpen={({ id }) => set(id)} />
          )}
        </Live>
      </Specimen>
      <Specimen name="PhoneSongPlayerBar">
        <Live start={BAND} wide>
          {(now, set) => (
            <div className="mx-auto w-full max-w-sm">
              <PhoneSongPlayerBar
                title={t('words.song')}
                playback={{
                  playing: now.playing,
                  resumes: true,
                  onStart: () => set({ ...now, playing: false }),
                  onPlay: () => set({ ...now, playing: !now.playing }),
                  speed: 1,
                  onSpeed: nothing,
                  click: false,
                  onClick: nothing,
                  loop: false,
                  loopLabel: t('words.loop'),
                  onLoop: nothing,
                }}
                mode="practice"
                onPractice={nothing}
                keysShown={now.keys}
                onKeysShown={(keys) => set({ ...now, keys })}
                view={null}
                fileActs={[]}
              />
            </div>
          )}
        </Live>
      </Specimen>
    </>
  )
}
