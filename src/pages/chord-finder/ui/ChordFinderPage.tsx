import { Link, useSearch } from '@tanstack/react-router'
import { Eraser, Mic, Music2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ScreenKeyboard, useFoldKeys, useMicrophoneChords } from '@/features/playback'
import { useKeyName, useListFormat } from '@/shared/i18n'
import { keyListParam, partsParams, useSetSearch } from '@/shared/lib'
import { keyFromParam, keyParam, keysAround, noteParam, scalesHolding } from '@/shared/lib/music'
import { chordSounds } from '@/shared/lib/schedule'
import { usePlayback } from '@/shared/lib/services'
import { FloatingPiece, FloatingPieceLink, KeyPicker, usePlayKey } from '@/shared/ui'
import { Group, Row, Sheet, SheetContent } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { PianoButton, SettingsGear } from '@/widgets/collection'
import { ToolPage } from '@/widgets/tool-page'
import { scaleOverlay } from '../model/scale-overlay'
import {
  ChordKeys,
  FoundChordName,
  ChordNotes,
  ChordReadings,
  ChordTrail,
  readingAt,
  readingMarks,
  useChordNumeral,
  useKeysHolding,
} from '@/widgets/explorer'
import type { ChordFinderView } from '../model/chord-finder-view'
import { useChordFinder } from '../model/use-chord-finder'
import { ChordFinderSettings } from './ChordFinderSettings'
import { FinderScales } from './FinderScales'

const FINDER_KEYS = keysAround(60, [12, 12], [24, 24])

const TRY = [
  ['major', '60-64-67'],
  ['minor7', '57-60-64-67'],
  ['dominant7', '62-66-69-72'],
] as const

export function ChordFinderPage() {
  const { t } = useTranslation(['practice', 'music', 'common'])
  const list = useListFormat()
  const view = useSearch({ from: '/shell/practice/chord-finder' })
  const change = useSetSearch<ChordFinderView>()
  const finder = useChordFinder(view)
  const playback = usePlayback<'chord'>()
  const keyName = useKeyName()
  const [keysOpen, setKeysOpen] = useState(false)
  const [scalesOpen, setScalesOpen] = useState(false)
  const { keys, finding } = finder
  const reading = finding.kind === 'chord' ? readingAt(finding.readings, finder.reading) : undefined
  const holding = useKeysHolding(finder.inKeys ? reading : undefined)
  const scales = finder.inKeys ? scalesHolding(keys) : []
  const numeral = useChordNumeral(reading, finder.musicKey)
  const opensInChords = reading !== undefined && (!reading.bass || reading.inversion !== undefined)
  const play = () => playback.toggle('chord', () => chordSounds(keys, { arpeggio: false }))
  usePlayKey(play, keys.length > 0)
  const microphone = useMicrophoneChords(playback.playing === null, (heard) =>
    change({ keys: keyListParam(heard) }),
  )
  const { listening } = microphone
  const listens = listening.kind === 'on'
  const { folded } = useFoldKeys('playing')
  const trail = finder.remember ? (
    <ChordTrail
      chords={finder.staff}
      musicKey={finder.musicKey}
      slash={finder.slash}
      chosen={{ keys, at: finder.reading }}
    />
  ) : null
  const rows =
    (finding.kind === 'chord' && finding.readings.length > 1) ||
    holding.length > 0 ||
    scales.length > 0
  return (
    <ToolPage
      title={t('practice:pages.chordFinder')}
      start
      column={880}
      actions={<PianoButton screen="playing" />}
      settings={
        <SettingsGear title={t('practice:chordFinder.settings')}>
          <ChordFinderSettings canForget={finder.canForget} onForget={finder.forget} />
        </SettingsGear>
      }
      keys={
        <ScreenKeyboard
          place="page"
          className="mt-2"
          least={FINDER_KEYS}
          screen="playing"
          shown={{
            keys,
            marks: new Map([
              ...(finder.scale ? scaleOverlay(finder.musicKey) : []),
              ...(reading ? readingMarks(reading, keys) : []),
            ]),
          }}
          selected={finder.tapped}
          onKeyPress={finder.tap}
        />
      }
      play={
        keys.length > 0
          ? { label: t('music:play'), playing: playback.playing === 'chord', onToggle: play }
          : undefined
      }
      bar={
        keys.length > 0 ? (
          <FloatingPiece
            label={t('practice:chordFinder.clear')}
            caption={t('practice:chordFinder.clearShort')}
            onClick={finder.clear}
          >
            <Eraser aria-hidden />
          </FloatingPiece>
        ) : undefined
      }
      after={
        reading && opensInChords ? (
          <FloatingPieceLink
            label={t('practice:chordFinder.open')}
            caption={t('practice:chordFinder.openShort')}
            render={
              <Link
                to="/practice/chords"
                search={{
                  root: noteParam(reading.chord.root),
                  ...partsParams(reading.parts),
                  ...(reading.inversion ? { inversion: reading.inversion } : {}),
                }}
              />
            }
          >
            <Music2 aria-hidden />
          </FloatingPieceLink>
        ) : undefined
      }
      side={
        rows ? (
          <Group>
            {finding.kind === 'chord' ? (
              <ChordReadings
                readings={finding.readings}
                reading={finder.reading}
                slash={finder.slash}
                onReading={finder.setReading}
              />
            ) : null}
            {trail}
            {holding.length > 0 ? (
              <Row
                as="select"
                title={t('practice:chordFinder.inKeys')}
                value={list(holding.map(({ key }) => keyName(key)))}
                onClick={() => setKeysOpen(true)}
              />
            ) : null}
            {scales.length > 0 ? (
              <Row
                as="select"
                title={t('practice:chordFinder.inScales')}
                value={t('practice:chordFinder.scaleCount', { count: scales.length })}
                onClick={() => setScalesOpen(true)}
              />
            ) : null}
          </Group>
        ) : null
      }
    >
      <div aria-live="polite" className="flex flex-col gap-3">
        <FoundChordName
          finding={finding}
          keys={keys}
          reading={finder.reading}
          slash={finder.slash}
          keysFolded={folded}
        />
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="quiet"
            aria-pressed={listens}
            className="aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            onClick={() => microphone.turn(!listens)}
          >
            <Mic aria-hidden />
            {t(`practice:chordFinder.${listens ? 'listening' : 'listen'}`)}
          </Button>
          <KeyPicker
            className="self-start"
            label={
              numeral
                ? t('practice:chordFinder.numeralPicker', { numeral })
                : t('practice:chordFinder.spelledIn')
            }
            value={keyFromParam(view.key)}
            onChange={(key) => change({ key: keyParam(key) })}
          />
        </div>
        {listening.kind === 'off' ? null : (
          <p role="status" className="text-subhead text-pretty text-muted-foreground">
            {listening.kind === 'refused'
              ? t(`common:microphone.${listening.problem}`)
              : t('practice:chordFinder.listeningHow')}
          </p>
        )}
      </div>
      {finding.kind === 'empty' ? (
        <ul aria-label={t('practice:chordFinder.tryLabel')} className="flex flex-wrap gap-2">
          {TRY.map(([name, chord]) => (
            <li key={name} className="max-w-full">
              <button
                type="button"
                onClick={() => change({ keys: chord })}
                className="min-h-11 max-w-full rounded-pill bg-muted px-4 py-1.5 text-start text-subhead font-semibold hyphens-long-words wrap-break-word large-text:rounded-card transition-colors hover:bg-muted-foreground/15"
              >
                {t(`practice:chordFinder.try.${name}`)}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {reading ? <ChordNotes found={reading} keys={keys} /> : null}
      {reading ? (
        <Sheet at={{}} open={keysOpen} onOpenChange={setKeysOpen}>
          <SheetContent title={t('practice:chordFinder.inKeys')}>
            <ChordKeys found={reading} />
          </SheetContent>
        </Sheet>
      ) : null}
      <Sheet at={{}} open={scalesOpen} onOpenChange={setScalesOpen}>
        <SheetContent title={t('practice:chordFinder.inScales')}>
          <FinderScales scales={scales} />
        </SheetContent>
      </Sheet>
    </ToolPage>
  )
}
