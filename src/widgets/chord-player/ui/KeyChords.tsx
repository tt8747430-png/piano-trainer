import { useDraggable } from '@dnd-kit/core'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib'
import { printedChord, type Chord } from '@/shared/lib/music'
import { LeadSymbol } from '@/shared/ui'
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
          'h-14 flex-1 cursor-grab touch-none rounded-control bg-card text-xl font-semibold shadow-[0_0_0_1px_var(--color-border)] transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted active:cursor-grabbing',
          isDragging && 'opacity-40',
        )}
        {...attributes}
        {...listeners}
        onKeyDown={(event) => {
          if (event.key !== ' ') listeners?.onKeyDown?.(event)
        }}
      >
        <LeadSymbol text={name} />
      </button>
    </li>
  )
}

export function KeyChords({
  chords,
  onAdd,
}: {
  chords: readonly Chord[]
  onAdd(chord: Chord): void
}) {
  return (
    <ul className="grid grid-cols-4 gap-2">
      {chords.map((chord, at) => (
        <KeyTile key={at} chord={chord} at={at} onAdd={() => onAdd(chord)} />
      ))}
    </ul>
  )
}
