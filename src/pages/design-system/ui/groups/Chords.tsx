import { beatsToTicks, midi, note, parseNumerals, printedSymbol, type Letter } from '@piano/music'
import {
  HandsPicture,
  LeadSymbol,
  Piano2DPicture,
  Piano3DPicture,
  PianoHands,
  PlayLabel,
  PositionField,
  ProgressionField,
  ProgressionTiles,
  RaisedSymbol,
  RoleLegend,
  RoleTile,
  RoleTiles,
  ChordSummary,
  type DrawnChord,
} from '@piano/ui/music'
import { Button } from '@piano/ui/primitives/button'
import type { ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { written } from '../../model/code-of'
import { Live, Show, Specimen } from '../Specimen'

const nothing = () => undefined
const LINE = 'I vi IV V'
const NUMERALS = written(
  [...(parseNumerals(LINE) ?? [])],
  `parseNumerals('${LINE}') ?? []`,
  parseNumerals,
)
const HELD = written(new Set([60, 64, 67].map(midi)), 'new Set([60, 64, 67].map(midi))', midi)
const NONE = written(new Set<ReturnType<typeof midi>>(), 'new Set()')
const NO_MARKS = written(new Map(), 'new Map()')
const CHORD: readonly (readonly [number, Letter, 1 | 3 | 5])[] = [
  [60, 'C', 1],
  [64, 'E', 3],
  [67, 'G', 5],
]
const PLAYED = CHORD.map(([key, letter, finger]) => ({
  midi: midi(key),
  spelled: note(letter),
  hand: 'rh' as const,
  finger,
  startTick: 0,
  durationTicks: beatsToTicks(4),
  velocity: 0.8,
}))
const FULL = { low: midi(48), high: midi(84) }
const SEAT: ComponentProps<typeof PianoHands>['angle'] = 'seat'
const HOME = { inversion: 0, nearest: true }
const TYPED = { progression: LINE, musicKey: { tonic: note('C'), minor: false } }

const SILENT = ''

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

export function Chords() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="PianoHands">
        <Live start={SEAT} wide>
          {(angle, set) => (
            <PianoHands
              angle={angle}
              height={280}
              notes={PLAYED}
              perSecond={1}
              now={written(() => 0, '() => 0')}
              handsShown
              playing={false}
              held={HELD}
              marks={NO_MARKS}
              wrong={NONE}
              faded={null}
              range={FULL}
              onShowKeys={nothing}
              onAngle={set}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="Piano2DPicture">
        <Show>
          <Piano2DPicture />
        </Show>
      </Specimen>
      <Specimen name="Piano3DPicture">
        <Show>
          <Piano3DPicture />
        </Show>
      </Specimen>
      <Specimen name="HandsPicture">
        <Show>
          <HandsPicture hands="both" />
          <HandsPicture hands="lh" />
          <HandsPicture hands="rh" />
        </Show>
      </Specimen>
      <Specimen name="RaisedSymbol">
        <Show>
          <p className="font-display text-3xl">
            <RaisedSymbol symbol={t('words.chord')} />
          </p>
        </Show>
      </Specimen>
      <Specimen name="LeadSymbol">
        <Show>
          <p className="font-display text-3xl">
            <LeadSymbol text={t('words.chord')} />
          </p>
        </Show>
      </Specimen>
      <Specimen name="ChordSummary">
        <Live start={SOUNDING} wide>
          {(sounding, set) => (
            <ChordSummary chords={SONG_CHORDS} sounding={sounding} onChord={set} />
          )}
        </Live>
      </Specimen>
      <Specimen name="RoleTiles">
        <Live start={SILENT} wide>
          {(sounding, set) => (
            <RoleTiles label={t('words.chords')}>
              <RoleTile
                numeral="I"
                chord="C"
                role={{ role: 'home' }}
                sounding={sounding === 'I'}
                label={printedSymbol('C')}
                move=""
                onClick={() => set(sounding === 'I' ? '' : 'I')}
              />
              <RoleTile
                numeral="IV"
                chord="F"
                role={{ role: 'away' }}
                sounding={sounding === 'IV'}
                label={printedSymbol('F')}
                move=""
                onClick={() => set(sounding === 'IV' ? '' : 'IV')}
              />
              <RoleTile
                numeral="V"
                chord="G"
                role={{ role: 'tension' }}
                sounding={sounding === 'V'}
                label={printedSymbol('G')}
                move=""
                onClick={() => set(sounding === 'V' ? '' : 'V')}
              />
            </RoleTiles>
          )}
        </Live>
      </Specimen>
      <Specimen name="RoleLegend">
        <Show>
          <RoleLegend />
        </Show>
      </Specimen>
      <Specimen name="ProgressionTiles">
        <Show>
          <ProgressionTiles numerals={NUMERALS} minor={false} />
        </Show>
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
      <Specimen name="PositionField">
        <Live start={HOME} wide>
          {(position, set) => (
            <PositionField
              notes={4}
              position={position}
              onChange={(change) => set({ ...position, ...change })}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="PlayLabel">
        <Live start={false}>
          {(playing, set) => (
            <Button onClick={() => set(!playing)}>
              <PlayLabel playing={playing}>{t('words.listen')}</PlayLabel>
            </Button>
          )}
        </Live>
      </Specimen>
    </>
  )
}
