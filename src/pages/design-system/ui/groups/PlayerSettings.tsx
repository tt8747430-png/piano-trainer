import { type ChartPiece } from '@/entities/piece'
import { Volume2 } from 'lucide-react'
import { type ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { Group, Row } from '@piano/ui'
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
import { ENTRY, exampleOf, SONG } from '../../model/example-song'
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
const { song: CAST, performance: PLAYED } = exampleOf(DUET)
const LAID: Pick<Laid, 'layout' | 'beside'> = { layout: 'score', beside: undefined }
const TABBED: typeof LAID & { open: readonly Laid['layout'][] } = { ...LAID, open: ['score'] }
type Setup = ComponentProps<typeof AccompanimentSettings>

const FIGURES: Setup['figures'] = {
  pattern: 'r1',
  rh: null,
  lh: null,
  inversion: null,
  nearest: false,
}
const FIT: Setup['fit'] = { tune: true, key: true, simpleTime: true, methodCodes: true }

const BARS = [0, 4, 8, 12, 16]
const AT_START = { current: 0, playing: false }

export function PlayerSettings() {
  const { t } = useTranslation('design')
  const tracks: ComponentProps<typeof SoundSettings>['tracks'] = [
    { id: 'treble', label: t('hands.right'), drawn: true },
    { id: 'bass', label: t('hands.left'), drawn: true },
  ]
  return (
    <>
      <Specimen name="PlayerSettingsSheet">
        <Live start={{ page: 'main', countIn: true }} wide>
          {(now, set) => (
            <SettingsPanelContext value={t('words.settings')}>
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
                <PlayerSettingsSheet page={now.page} onPage={(page) => set({ ...now, page })}>
                  <Group>
                    <Row
                      as="switch"
                      title={t('words.countIn')}
                      checked={now.countIn}
                      onCheckedChange={(countIn) => set({ ...now, countIn })}
                    />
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
            <SettingsPanelContext value={t('words.settings')}>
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
          {(view, set) => (
            <div className="flex flex-col gap-4">
              <ScoreViewSettings view={view} words reasons={{}} onPick={set} />
            </div>
          )}
        </Live>
      </Specimen>
      <Specimen name="SoundSettings">
        <Live start={STAVES} wide>
          {(staves, set) => (
            <div className="flex flex-col gap-4">
              <SoundSettings tracks={tracks} staves={staves} onStaves={set} />
            </div>
          )}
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
        <Live start={TABBED} wide>
          {(now, set) => (
            <div className="h-120">
              <ScoreLayouts
                format={undefined}
                layouts={{
                  music: CAST,
                  main: now.layout,
                  tabs: {
                    saved: now.open,
                    onChange: (open, layout) => set({ ...now, open, layout }),
                  },
                  beside: now.beside,
                  onBeside: (beside) => set({ ...now, beside }),
                }}
                sheet={written(
                  (layout: Parameters<SheetOf>[0], laidOut: Parameters<SheetOf>[1]) => (
                    <PlayableScore
                      sheet={{ title: t('words.song'), performance: PLAYED, layout, laidOut }}
                      at={AT_START}
                    />
                  ),
                  (print) =>
                    `(layout, laidOut) => (\n  <PlayableScore\n    sheet={{ title: ${print(t('words.song'))}, performance: ${print(PLAYED)}, layout, laidOut }}\n    at={${print(AT_START)}}\n  />\n)`,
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
            <SongVersions
              piece={ENTRY}
              current={current}
              kept={{}}
              reach={{ count: 2, bar: 5 }}
              onOpen={({ id }) => set(id)}
            />
          )}
        </Live>
      </Specimen>
    </>
  )
}
