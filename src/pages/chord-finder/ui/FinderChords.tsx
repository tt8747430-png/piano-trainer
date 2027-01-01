import { Button, Group } from '@piano/ui'
import { useKeyName } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import { useQualityName } from '@/shared/i18n'
import { keyListParam } from '@/shared/lib'
import { chordSymbol, chordsHolding, printedSymbol, type Key, type Midi } from '@piano/music'

export function FinderChords({
  notes,
  musicKey,
  chosen,
  onPick,
}: {
  notes: readonly Midi[]
  musicKey: Key
  chosen: readonly Midi[]
  onPick: (keys: readonly Midi[]) => void
}) {
  const { t } = useTranslation('practice')
  const keyName = useKeyName()
  const quality = useQualityName()
  const { inKey, others } = chordsHolding(notes, musicKey)
  const chosenKeys = keyListParam(chosen)
  const groups = [
    { title: t('chordFinder.chordsInKey', { key: keyName(musicKey) }), chords: inKey },
    { title: t('chordFinder.otherChords'), chords: others },
  ].filter(({ chords }) => chords.length > 0)
  return (
    <div className="flex flex-col gap-4">
      {groups.map(({ title, chords }) => (
        <Group key={title} surface="bare" tag="h3" title={title}>
          <ul className="grid grid-cols-3 gap-2">
            {chords.map((chord) => {
              const symbol = printedSymbol(chordSymbol(chord))
              return (
                <li key={symbol}>
                  <Button
                    tone="outline"
                    className="w-full"
                    pressed={keyListParam(chord.keys) === chosenKeys}
                    label={`${symbol}. ${quality(chord.quality)}`}
                    onClick={() => onPick(chord.keys)}
                  >
                    {symbol}
                  </Button>
                </li>
              )
            })}
          </ul>
        </Group>
      ))}
    </div>
  )
}
