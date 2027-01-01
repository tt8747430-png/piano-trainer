import {
  Button,
  Group,
  PlayButton,
  Row,
  ScreenHeader,
  Sheet,
  Toolbar,
  useUntilLeft,
} from '@piano/ui'
import { useKeyName, useListFormat } from '@piano/ui/lib'
import { MusicPicker, usePlayKey } from '@piano/ui/music'
import { Link, useSearch } from '@tanstack/react-router'
import { Eraser, Mic, Music2, Settings } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Piano, useFoldKeys, useMicrophoneChords, PianoButton } from '@/features/playback'
import { keyListParam, partsParams, useSetSearch } from '@/shared/lib'
import {
  chordsHolding,
  keyFromParam,
  keyParam,
  keysAround,
  noteParam,
  pitchClassOf,
  scalesHolding,
  type Midi,
} from '@piano/music'
import { useHearChord } from '@/shared/lib/services'
import { scaleOverlay } from '../model/scale-overlay'
import { ChordKeys } from './ChordKeys'
import { FoundChordName, ChordNotes, ChordReadings } from './FoundChordName'
import { ChordTrail } from './ChordTrail'
import { namesChord, readingAt, readingMarks } from '../model/finding'
import { useChordNumeral } from './use-chord-about'
import { useKeysHolding } from './use-keys-holding'
import type { ChordFinderView } from '../model/chord-finder-view'
import { useChordFinder } from '../model/use-chord-finder'
import { SaveFoundMenu, SaveFoundWindow, type Saving } from './SaveFound'
import { ChordFinderSettings } from './ChordFinderSettings'
import { FinderChords } from './FinderChords'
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
  const [saving, setSaving] = useState<Saving>(null)
  const finder = useChordFinder(view, saving === null)
  const untilLeft = useUntilLeft()
  const keyName = useKeyName()
  const [keysOpen, setKeysOpen] = useState(false)
  const [scalesOpen, setScalesOpen] = useState(false)
  const [completing, setCompleting] = useState<readonly Midi[] | null>(null)
  const { keys, finding } = finder
  const playback = useHearChord(keys)
  const reading = finding.kind === 'chord' ? readingAt(finding.readings, finder.reading) : undefined
  const holding = useKeysHolding(finder.inKeys ? reading : undefined)
  const scales = finder.inKeys ? scalesHolding(keys) : []
  const completed = chordsHolding(keys, finder.musicKey)
  const chordCount = finder.inKeys ? completed.inKey.length + completed.others.length : 0
  const numeral = useChordNumeral(reading, finder.musicKey)
  const opensInChords = reading !== undefined && (!reading.bass || reading.inversion !== undefined)
  usePlayKey(playback.toggle, keys.length > 0)
  const microphone = useMicrophoneChords(playback.silent, (heard) =>
    change({ keys: keyListParam(heard) }),
  )
  const { listening } = microphone
  const listens = listening.kind === 'on'
  const { folded } = useFoldKeys('playing')
  const trail = (
    <ChordTrail
      chords={finder.played}
      musicKey={finder.musicKey}
      slash={finder.slash}
      naming={finder.naming}
      chosen={{ keys, at: finder.reading }}
      onRecall={(chord) => {
        finder.recall(chord)
        playback.sound(chord)
      }}
    />
  )
  const rows =
    (finding.kind === 'chord' && finding.readings.length > 1) ||
    finder.played.filter(namesChord).length > 1 ||
    chordCount > 0 ||
    holding.length > 0 ||
    scales.length > 0
  return (
    <div className="flex min-h-screen-free flex-col">
      <ScreenHeader
        title={t('practice:pages.chordFinder')}
        back
        settings={
          <>
            <Sheet
              laptop="side"
              title={t('practice:chordFinder.settings')}
              button={<Button icon={Settings} label={t('practice:chordFinder.settings')} />}
            >
              <ChordFinderSettings
                canForget={finder.canForget}
                onForget={finder.forget}
                undoUntil={untilLeft}
              />
            </Sheet>
            <PianoButton screen="playing" hands={false} />
          </>
        }
      />
      <Piano
        place="page"
        className="mt-4"
        range={FINDER_KEYS}
        keys={keys}
        marks={
          new Map([
            ...(finder.scale ? scaleOverlay(finder.musicKey) : []),
            ...(reading ? readingMarks(reading, keys) : []),
          ])
        }
        selected={finder.tapped}
        onKeyPress={finder.tap}
      />
      <div className="mx-auto flex w-full flex-1 flex-col gap-4 pt-4 pb-8 lg:max-w-220 lg:pt-8">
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
              tone="outline"
              onClick={() => microphone.turn(!listens)}
              pressed={listens}
              icon={Mic}
            >
              {t(`practice:chordFinder.${listens ? 'listening' : 'listen'}`)}
            </Button>
            <MusicPicker
              picks="key"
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
            <p role="status" className="text-sm text-pretty text-muted-foreground">
              {listening.kind === 'refused'
                ? t(`common:microphone.${listening.problem}`)
                : t('practice:chordFinder.listeningHow')}
            </p>
          )}
        </div>
        {finding.kind === 'empty' ? (
          <Group surface="bare" title={t('practice:chordFinder.tryLabel')}>
            <ul className="flex flex-wrap gap-2">
              {TRY.map(([name, chord]) => (
                <li key={name} className="max-w-full">
                  <Button
                    tone="outline"
                    className="button-wraps"
                    onClick={() => change({ keys: chord })}
                  >
                    {t(`practice:chordFinder.try.${name}`)}
                  </Button>
                </li>
              ))}
            </ul>
          </Group>
        ) : null}
        {reading ? <ChordNotes found={reading} keys={keys} /> : null}
        {rows ? (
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
            {chordCount > 0 ? (
              <Row
                as="select"
                title={t('practice:chordFinder.inChords')}
                value={t('practice:chordFinder.chordCount', { count: chordCount })}
                onClick={() => setCompleting(keys)}
              />
            ) : null}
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
        ) : null}
      </div>
      {reading ? (
        <Sheet
          laptop="popover"
          open={keysOpen}
          onOpenChange={setKeysOpen}
          title={t('practice:chordFinder.inKeys')}
        >
          <ChordKeys found={reading} />
        </Sheet>
      ) : null}
      <Sheet
        laptop="popover"
        open={completing !== null}
        onOpenChange={(open) => setCompleting(open ? keys : null)}
        title={t('practice:chordFinder.inChords')}
      >
        <FinderChords
          notes={completing ?? []}
          musicKey={finder.musicKey}
          chosen={keys}
          onPick={(chord) => {
            change({ keys: keyListParam(chord) })
            playback.sound(chord)
          }}
        />
      </Sheet>
      <Sheet
        laptop="popover"
        open={scalesOpen}
        onOpenChange={setScalesOpen}
        title={t('practice:chordFinder.inScales')}
      >
        <FinderScales scales={scales} />
      </Sheet>
      {keys.length > 0 ? (
        <Toolbar at="page" label={t('practice:pages.chordFinder')}>
          <Button icon={Eraser} onClick={finder.clear} label={t('practice:chordFinder.clear')}>
            {t('practice:chordFinder.clearShort')}
          </Button>
          <PlayButton label={t('music:play')} playing={playback.playing} onPlay={playback.toggle} />
          {reading && opensInChords ? (
            <Button
              icon={Music2}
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
              label={t('practice:chordFinder.open')}
            >
              {t('practice:chordFinder.openShort')}
            </Button>
          ) : null}
          <SaveFoundMenu
            keys={keys}
            played={finder.played}
            musicKey={finder.musicKey}
            onSaving={setSaving}
          />
        </Toolbar>
      ) : null}
      <SaveFoundWindow
        saving={saving}
        found={{ keys, root: reading ? pitchClassOf(reading.chord.root) : null }}
        played={finder.played}
        musicKey={finder.musicKey}
        onClose={() => setSaving(null)}
      />
    </div>
  )
}
