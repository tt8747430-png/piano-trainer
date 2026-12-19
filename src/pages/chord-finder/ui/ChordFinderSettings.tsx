import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { selectChordFinder, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { useMidiSummary } from '@/features/playback'
import { setChordFinder } from '@/features/preferences'
import { Group, Row, sayUndo } from '@/shared/ui'

export function ChordFinderSettings({
  canForget,
  onForget,
}: {
  canForget: boolean
  onForget: () => () => void
}) {
  const { t } = useTranslation(['practice', 'settings'])
  const store = useSettingsStoreApi()
  const finder = useSettings(selectChordFinder)
  const midi = useMidiSummary()
  return (
    <>
      <Group surface="fill" label={t('practice:chordFinder.settings')}>
        <Row
          as="switch"
          setting="chordFinder.slash"
          title={t('practice:chordFinder.slash')}
          checked={finder.slash}
          onCheckedChange={(slash) => setChordFinder(store, { slash })}
        />
        <Row
          as="switch"
          setting="chordFinder.naming"
          title={t('practice:chordFinder.simpleNames')}
          description={t('practice:chordFinder.simpleNamesHow')}
          checked={finder.naming === 'beginner'}
          onCheckedChange={(simple) =>
            setChordFinder(store, { naming: simple ? 'beginner' : 'advanced' })
          }
        />
        <Row
          as="switch"
          setting="chordFinder.inKeys"
          title={t('practice:chordFinder.inKeysShown')}
          checked={finder.inKeys}
          onCheckedChange={(inKeys) => setChordFinder(store, { inKeys })}
        />
        <Row
          as="switch"
          setting="chordFinder.scale"
          title={t('practice:chordFinder.scaleShown')}
          checked={finder.scale}
          onCheckedChange={(scale) => setChordFinder(store, { scale })}
        />
        <Row
          as="switch"
          setting="chordFinder.remember"
          title={t('practice:chordFinder.remember')}
          checked={finder.remember}
          onCheckedChange={(remember) => setChordFinder(store, { remember })}
        />
        <Row
          tone="link"
          title={t('practice:chordFinder.forget')}
          disabled={!canForget}
          onClick={() => {
            const undo = onForget()
            sayUndo(t('practice:chordFinder.forgotten'), undo)
          }}
        />
      </Group>
      <Group surface="fill">
        <Row
          as="select"
          title={t('settings:pages.connectPiano')}
          value={midi}
          render={<Link to="/settings/connect-piano" />}
        />
      </Group>
    </>
  )
}
