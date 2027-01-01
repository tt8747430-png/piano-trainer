import { Undo2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { isMidiConnected, useChordInHand, useMidiConnection } from '@/features/playback'
import { chordPlayed, printedChord, type Key } from '@piano/music'
import { Button, Group, Row } from '@piano/ui'
import { PlayedChords } from '@piano/ui/music'
import type { WritePlayed } from './use-write-played'

export function WritePlayedSwitch({ writing }: { writing: WritePlayed }) {
  const { t } = useTranslation('practice')
  const connected = isMidiConnected(useMidiConnection().connection)
  return connected ? (
    <Group>
      <Row
        as="switch"
        title={t('chordPlayer.writePlayed')}
        description={t('chordPlayer.writePlayedHow')}
        checked={writing.on}
        onCheckedChange={writing.turn}
      />
    </Group>
  ) : null
}

export function NextPlayedChord({ writing, musicKey }: { writing: WritePlayed; musicKey: Key }) {
  const { t } = useTranslation(['practice', 'common'])
  const connected = isMidiConnected(useMidiConnection().connection)
  const inHand = useChordInHand()
  if (!writing.on || !connected) return null
  const held = !writing.rests && inHand.length > 1 ? chordPlayed(inHand, musicKey) : undefined
  return (
    <div className="flex items-center gap-3 border-t border-border px-4 py-2">
      <div className="min-w-0 flex-1">
        <p role="status" className="sr-only">
          {writing.missed ? t('common:playIn.missed') : null}
        </p>
        <PlayedChords
          label={t('chordPlayer.writePlayed')}
          next={{
            held: held ? printedChord(held) : null,
            prompt: writing.rests
              ? t('chordPlayer.writeRests')
              : t(writing.missed ? 'common:playIn.missed' : 'common:playIn.next'),
          }}
        />
      </div>
      <Button
        icon={Undo2}
        label={t('common:playIn.takeBack')}
        onClick={writing.takeBack}
        disabled={!writing.canTakeBack}
      />
    </div>
  )
}
