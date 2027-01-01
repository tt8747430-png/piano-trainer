import { chordPlayed, printedChord, printedSymbol, type Key, type Midi } from '@piano/music'
import { Button, Group, PlayButton } from '@piano/ui'
import { PlayedChords } from '@piano/ui/music'
import { Undo2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { RowChord } from '../model/chord-row'
import { useChordsPlayedIn } from '../use-chords-played-in'
import { useChordInHand } from '../use-chord-in-hand'
import { isMidiConnected, useMidiConnection } from '../use-midi-connection'
import { ConnectPiano } from './ConnectPiano'
import { useProgression } from './use-progression'

const soundsOnly = () => {}

export function ChordsPlayedIn({
  on,
  chords,
  musicKey,
  onChord,
  onTakeBack,
}: {
  on: boolean
  chords: readonly RowChord[]
  musicKey: Key
  onChord: (keys: readonly Midi[]) => boolean
  onTakeBack: () => void
}) {
  const { t } = useTranslation(['common', 'music'])
  const { connection } = useMidiConnection()
  const connected = isMidiConnected(connection)
  const [missed, setMissed] = useState(false)
  const inHand = useChordInHand()
  const progression = useProgression({ chords, onShow: soundsOnly })
  const takeBack = () => {
    setMissed(false)
    if (chords.length > 0) onTakeBack()
  }
  useChordsPlayedIn({
    on,
    onChord: (keys) => setMissed(keys.length > 1 && !onChord(keys)),
    onTakeBack: takeBack,
    onPlay: () => {
      if (chords.length > 0) progression.onPlay()
    },
  })
  const named = on && inHand.length > 1 ? chordPlayed(inHand, musicKey) : undefined
  const last = chords.at(-1)
  const title = t(connected ? 'playIn.title' : 'playIn.chords')
  if (!connected && chords.length === 0) return <ConnectPiano />
  return (
    <div className="flex flex-col gap-4">
      <Group
        surface="bare"
        title={title}
        info={connected ? t('playIn.how') : undefined}
        action={
          <span className="flex min-h-11 items-center gap-1">
            {chords.length > 0 ? (
              <>
                <Button icon={Undo2} label={t('playIn.takeBack')} onClick={takeBack} />
                <PlayButton
                  label={t('music:play')}
                  playing={progression.playing === 'row'}
                  onPlay={progression.onPlay}
                />
              </>
            ) : null}
          </span>
        }
      >
        <PlayedChords
          label={title}
          chords={chords.map(({ chord, caption }) => ({
            symbol: printedChord(chord),
            ...(caption === undefined ? {} : { caption: printedSymbol(caption) }),
          }))}
          sounding={progression.sounding}
          onChord={progression.onPlayChord}
          next={
            connected
              ? {
                  held: named ? printedChord(named) : null,
                  prompt: t(
                    missed ? 'playIn.missed' : chords.length > 0 ? 'playIn.next' : 'playIn.first',
                  ),
                }
              : undefined
          }
        />
        <p role="status" className="sr-only">
          {missed ? t('playIn.missed') : connected && last ? printedChord(last.chord) : ''}
        </p>
      </Group>
      <ConnectPiano />
    </div>
  )
}
