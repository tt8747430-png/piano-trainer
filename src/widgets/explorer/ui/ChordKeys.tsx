import { useKeyName } from '@piano/ui/lib'
import { PAGE_TILES } from '@piano/ui/music'
import { Link } from '@tanstack/react-router'
import { keyScale, noteParam, numeralText, printedSymbol, type FoundChord } from '@piano/music'
import { Row } from '@piano/ui'
import { useKeysHolding } from './use-keys-holding'

export function ChordKeys({ found }: { found: FoundChord }) {
  const keyName = useKeyName()
  const keys = useKeysHolding(found)
  return (
    <ul className="flex flex-col rows-line overflow-hidden rounded-control bg-card">
      {keys.map(({ key, numeral }) => (
        <li key={keyName(key)}>
          <Row
            as="link"
            title={keyName(key)}
            {...PAGE_TILES.key}
            trailing={
              <span className="shrink-0 font-display text-xl font-semibold">
                {printedSymbol(numeralText(numeral))}
              </span>
            }
            render={
              <Link
                to="/practice/scales"
                search={{ root: noteParam(key.tonic), kind: keyScale(key) }}
              />
            }
          />
        </li>
      ))}
    </ul>
  )
}
