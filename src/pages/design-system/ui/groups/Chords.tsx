import { midi, note } from '@piano/music'
import {
  ProgressionField,
  ChordFunctionTiles,
  PlayedChords,
  SongChordList,
  type DrawnChord,
} from '@piano/ui/music'
import { chordList, PrintedChordList } from '@piano/ui/score'
import { useTranslation } from 'react-i18next'
import { written } from '../../model/code-of'
import { Live, Show, Specimen } from '../Specimen'

const LINE = 'I vi IV V'
const TYPED = { progression: LINE, musicKey: { tonic: note('C'), minor: false } }

const SILENT: number | null = null
const FUNCTIONS = [
  { numeral: 'I', chord: 'C', role: { role: 'home' } },
  { numeral: 'IV', chord: 'F', role: { role: 'away' } },
  { numeral: 'V', chord: 'G', role: { role: 'tension' } },
] as const

const PLAYED = [
  { symbol: 'C', caption: 'I' },
  { symbol: 'Am', caption: 'vi' },
]

const SOUNDING = 'C'
const SONG_CHORDS: readonly DrawnChord[] = [
  {
    symbol: 'C',
    keys: [midi(60), midi(64), midi(67)],
    ring: null,
    notes: [note('C'), note('E'), note('G')],
  },
  {
    symbol: 'Am',
    keys: [midi(57), midi(60), midi(64)],
    ring: null,
    notes: [note('A'), note('C'), note('E')],
  },
  {
    symbol: 'F',
    keys: [midi(53), midi(57), midi(60)],
    ring: null,
    notes: [note('F'), note('A'), note('C')],
  },
  {
    symbol: 'G',
    keys: [midi(55), midi(59), midi(62)],
    ring: null,
    notes: [note('G'), note('B'), note('D')],
  },
]

const PRINTED = ['G', 'D/F#', 'Em7', 'C/D', 'Cmaj9', 'Bm7b5']
const ROOM = { width: 480, most: 400, name: 16 }
const ON_PAPER = written(
  chordList(PRINTED, ROOM),
  (print) => `chordList(
  ${print(PRINTED)},
  ${print(ROOM)},
)`,
  chordList,
)

export function Chords() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="SongChordList">
        <Live start={SOUNDING} wide title={t('shows.strip')}>
          {(sounding, set) => (
            <SongChordList look="strip" chords={SONG_CHORDS} sounding={sounding} onChord={set} />
          )}
        </Live>
        <Show wide title={t('shows.cards')}>
          <SongChordList look="cards" chords={SONG_CHORDS} onChord={() => {}} />
        </Show>
      </Specimen>
      <Specimen name="PrintedChordList">
        <Show wide>
          <PrintedChordList list={ON_PAPER} />
        </Show>
      </Specimen>
      <Specimen name="ChordFunctionTiles">
        <Live start={SILENT} wide>
          {(sounding: number | null, set) => (
            <ChordFunctionTiles
              label={t('words.chords')}
              chords={FUNCTIONS}
              sounding={sounding}
              onPlay={(place) => set(sounding === place ? null : place)}
              legend
            />
          )}
        </Live>
        <Show title={t('shows.stillTiles')}>
          <ChordFunctionTiles label={t('words.chords')} chords={FUNCTIONS} />
        </Show>
      </Specimen>
      <Specimen name="PlayedChords">
        <Live start={SILENT} wide>
          {(sounding, set) => (
            <PlayedChords
              label={t('words.chords')}
              chords={PLAYED}
              sounding={sounding}
              onChord={set}
              next={{ held: 'G7', prompt: '' }}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="ProgressionField">
        <Live start={TYPED} wide>
          {(now, set) => (
            <ProgressionField
              {...now}
              inMode={false}
              onChange={(progression, musicKey) => set({ progression, musicKey })}
            />
          )}
        </Live>
      </Specimen>
    </>
  )
}
