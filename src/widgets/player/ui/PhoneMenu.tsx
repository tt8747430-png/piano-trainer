import { ArrowUpDown, Cable, Drum, FileText, Gauge, Menu } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useMidiSummary } from '@/features/playback'
import { Sheet, SheetContent, type MenuItem, BackButton, Row, Button, Group } from '@piano/ui'
import { fileIcon } from './file-icons'

export type PhoneMenuPage =
  'menu' | 'style' | 'key' | 'tempo' | 'repeats' | 'chart' | 'midi' | 'export'

const PROGRESSION_ACTS = new Set(['to-progressions', 'progressions'])

export function PhoneMenu({
  page,
  onPage,
  name,
  rows,
  fileActs,
  bodies,
}: {
  page: PhoneMenuPage | null
  onPage(page: PhoneMenuPage | null): void
  name: string
  rows: {
    readonly styleName: string
    readonly keyName: string
    readonly tempo: string
    readonly chart: string
  }
  fileActs: readonly MenuItem[]
  bodies: Readonly<Record<Exclude<PhoneMenuPage, 'menu'>, ReactNode>>
}) {
  const { t } = useTranslation(['practice', 'common'])
  const midi = useMidiSummary()
  const titles: Readonly<Record<Exclude<PhoneMenuPage, 'menu'>, string>> = {
    style: t('chordPlayer.style'),
    key: t('chordPlayer.playback.key'),
    tempo: t('chordPlayer.tempo'),
    repeats: t('common:playbackOptions'),
    chart: t('chordPlayer.rail.chart'),
    midi: t('chordPlayer.settings.midi'),
    export: t('chordPlayer.exportMenu.label'),
  }
  const open = page !== null && page !== 'repeats'
  const go = (next: Exclude<PhoneMenuPage, 'menu'>) => () => onPage(next)
  const inPage = page !== null && page !== 'menu' ? page : null
  const back =
    inPage && inPage !== 'repeats' ? <BackButton onClick={() => onPage('menu')} /> : undefined
  return (
    <>
      <Button
        icon={Menu}
        label={t('common:menu')}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => onPage('menu')}
      />
      <Sheet open={page !== null} onOpenChange={(next) => (next ? null : onPage(null))}>
        <SheetContent
          title={inPage ? titles[inPage] : name}
          back={back}
          aside={page === 'repeats' ? 'start' : 'end'}
        >
          {inPage ? (
            bodies[inPage]
          ) : (
            <div className="flex flex-col gap-4">
              <Group>
                <Row
                  opens
                  icon={Drum}
                  title={t('chordPlayer.style')}
                  value={rows.styleName}
                  onClick={go('style')}
                />
                <Row
                  opens
                  icon={ArrowUpDown}
                  title={t('chordPlayer.playback.key')}
                  value={rows.keyName}
                  onClick={go('key')}
                />
                <Row
                  opens
                  icon={Gauge}
                  title={t('chordPlayer.tempo')}
                  value={rows.tempo}
                  onClick={go('tempo')}
                />
                <Row
                  opens
                  icon={FileText}
                  title={t('chordPlayer.rail.chart')}
                  value={rows.chart}
                  onClick={go('chart')}
                />
                <Row
                  opens
                  icon={Cable}
                  title={t('chordPlayer.settings.midi')}
                  value={midi}
                  onClick={go('midi')}
                />
              </Group>
              {[
                fileActs.filter((act) => !PROGRESSION_ACTS.has(act.key)),
                fileActs.filter((act) => PROGRESSION_ACTS.has(act.key)),
              ].map((group, at) =>
                group.length === 0 ? null : (
                  <Group key={at}>
                    {group.map((act) => (
                      <Row
                        key={act.key}
                        icon={fileIcon(act.key)}
                        title={act.label}
                        opens={'items' in act || act.key === 'progressions'}
                        onClick={() => {
                          if ('items' in act) return onPage('export')
                          onPage(null)
                          act.onSelect()
                        }}
                      />
                    ))}
                  </Group>
                ),
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>
    </>
  )
}
