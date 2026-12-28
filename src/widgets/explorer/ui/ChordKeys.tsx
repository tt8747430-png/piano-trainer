import { useKeyName } from '@piano/ui/lib'
import { PAGE_TILES } from '@piano/ui/music'
import { Link } from '@tanstack/react-router'
import { keyScale, noteParam, numeralText, printedSymbol, type FoundChord } from '@piano/music'
import { Group, Row } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import { useKeysHolding } from './use-keys-holding'

export function ChordKeys({ found }: { found: FoundChord }) {
  const { t } = useTranslation('practice')
  const keyName = useKeyName()
  const keys = useKeysHolding(found)
  return (
    <Group list label={t('chordFinder.inKeys')}>
      {keys.map(({ key, numeral }) => (
        <li key={keyName(key)}>
          <Row
            as="link"
            title={keyName(key)}
            {...PAGE_TILES.key}
            trailing={
              <span className="shrink-0 text-xl font-semibold">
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
    </Group>
  )
}
