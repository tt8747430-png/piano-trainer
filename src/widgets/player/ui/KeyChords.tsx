import { ChordSymbol } from '@piano/ui/music'
import { useDraggable } from '@dnd-kit/core'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { isMidiConnected, useMidiChord, useMidiConnection } from '@/features/playback'
import { Group, Row } from '@piano/ui'
import { cn, HOLDS_HOOK, useKeyName } from '@piano/ui/lib'
import { chordPlayed, printedChord, type Chord, type Key } from '@piano/music'
import { keyDragId } from '../model/sheet-dnd'

function KeyTile({ chord, at, onAdd }: { chord: Chord; at: number; onAdd(): void }) {
  const { t } = useTranslation('practice')
  const name = printedChord(chord)
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: keyDragId(at) })
  return (
    <li className="flex">
      <button
        ref={setNodeRef}
        type="button"
        onClick={onAdd}
        aria-label={t('chordPlayer.keyChord', { chord: name })}
        title={t('chordPlayer.keyChordTip')}
        className={cn(
          'h-14 flex-1 cursor-grab touch-none rounded-control bg-card text-xl font-semibold line-out reacts active:cursor-grabbing',
          isDragging && 'opacity-40',
        )}
        {...attributes}
        {...listeners}
        aria-describedby={undefined}
        aria-roledescription={undefined}
        {...HOLDS_HOOK.on()}
        onKeyDown={undefined}
      >
        <ChordSymbol symbol={name} />
      </button>
    </li>
  )
}

function Tiles({
  chords,
  from,
  onAdd,
}: {
  chords: readonly Chord[]
  from: number
  onAdd(chord: Chord): void
}) {
  return (
    <ul className="grid grid-cols-4 gap-2">
      {chords.map((chord, at) => (
        <KeyTile key={at} chord={chord} at={from + at} onAdd={() => onAdd(chord)} />
      ))}
    </ul>
  )
}

export interface OfferedChords {
  readonly inKey: readonly Chord[]
  readonly borrowed: readonly Chord[]
  readonly next: readonly Chord[]
  readonly before: Chord | undefined
}

export function KeyChords({
  musicKey,
  offered,
  onAdd,
  onPlayed,
}: {
  musicKey: Key
  offered: OfferedChords
  onAdd(chord: Chord): void
  onPlayed(chord: Chord): void
}) {
  const { t } = useTranslation('practice')
  const keyName = useKeyName()
  const { inKey, borrowed, next, before } = offered
  const connected = isMidiConnected(useMidiConnection().connection)
  const [writing, setWriting] = useState(false)
  useMidiChord((keys) => {
    const chord = writing ? chordPlayed(keys, musicKey) : undefined
    if (chord) onPlayed(chord)
  })
  return (
    <>
      {connected ? (
        <Group>
          <Row
            as="switch"
            title={t('chordPlayer.writePlayed')}
            description={t('chordPlayer.writePlayedHow')}
            checked={writing}
            onCheckedChange={setWriting}
          />
        </Group>
      ) : null}
      <Tiles chords={inKey} from={0} onAdd={onAdd} />
      <Group
        surface="bare"
        tag="h3"
        title={t('chords.next.borrowedFrom', {
          key: keyName({ ...musicKey, minor: !musicKey.minor }),
        })}
      >
        <Tiles chords={borrowed} from={inKey.length} onAdd={onAdd} />
      </Group>
      {before && next.length > 0 ? (
        <Group
          surface="bare"
          tag="h3"
          title={t('chordPlayer.oftenAfter', { chord: printedChord(before) })}
        >
          <Tiles chords={next} from={inKey.length + borrowed.length} onAdd={onAdd} />
        </Group>
      ) : null}
    </>
  )
}
