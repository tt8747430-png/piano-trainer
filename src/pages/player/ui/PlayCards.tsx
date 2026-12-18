import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { usePatternsRepository, type PatternChoice, requirePattern } from '@/entities/pattern'
import { type SongVersion } from '@/entities/piece'
import { localText, useLocale } from '@/shared/i18n'
import { OpensMark, Choice } from '@/shared/ui'
import { InversionField, SETUP_PAGE_HOOK, useSetup } from '@/widgets/player-setup'

const LEVELS: readonly SongVersion[] = ['easy', 'simple', 'original']

type VersionGroup = 'own' | 'solo' | 'voice'

export interface VersionChoice {
  readonly group: VersionGroup
  readonly version: SongVersion
}

export interface ArrangementChoice {
  readonly chosen: VersionChoice
  readonly own: boolean
  readonly voice: boolean
  readonly simplifies: boolean
  readonly onChoose: (choice: VersionChoice) => void
}

export function PlayCards({
  arrangement,
  own,
  page,
}: {
  arrangement: ArrangementChoice | null
  own: PatternChoice
  page: string | null
}) {
  const { t } = useTranslation('player')
  const locale = useLocale()
  const patterns = usePatternsRepository()
  const { figures, openPage, onFigures } = useSetup()
  const accompanied =
    page !== null && (figures.pattern !== own || figures.rh !== null || figures.lh !== null)
  const name =
    figures.pattern === 'chart'
      ? t('fromChart')
      : localText(requirePattern(patterns, figures.pattern).name, locale)
  type Card = 'arrangement' | 'accompaniment'
  return (
    <Choice<Card>
      look="cards"
      label={t('version.whatYouPlay')}
      value={accompanied ? 'accompaniment' : 'arrangement'}
      onChange={(card) =>
        card === 'arrangement'
          ? onFigures({ pattern: own, rh: undefined, lh: undefined })
          : page !== null && openPage(page)
      }
      options={[
        ...(arrangement
          ? [
              {
                value: 'arrangement' as const,
                label: t('version.arrangement'),
                open: true,
                more: (
                  <ArrangementRows
                    {...arrangement}
                    onChoose={(choice) => {
                      if (accompanied) onFigures({ pattern: own, rh: undefined, lh: undefined })
                      arrangement.onChoose(choice)
                    }}
                  />
                ),
              },
            ]
          : []),
        ...(page !== null
          ? [
              {
                value: 'accompaniment' as const,
                label: t('settingsPage.accompaniment'),
                open: true,
                more: (
                  <>
                    <button
                      type="button"
                      {...SETUP_PAGE_HOOK.on(page)}
                      onClick={() => openPage(page)}
                      className="flex min-h-12 w-full items-center justify-between gap-3 py-1.5 ps-4 pe-3 text-left text-base transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted focus-visible:-outline-offset-3"
                    >
                      <span>{t('pattern')}</span>
                      <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
                        <span className="truncate">{name}</span>
                        <OpensMark />
                      </span>
                    </button>
                    <InversionField rows />
                  </>
                ),
              },
            ]
          : []),
      ]}
    />
  )
}

function ArrangementRows({ chosen, own, voice, simplifies, onChoose }: ArrangementChoice) {
  const { t } = useTranslation('player')
  const groups: readonly VersionGroup[] = [
    ...(own ? ['own' as const] : []),
    'solo',
    ...(voice ? ['voice' as const] : []),
  ]
  return (
    <>
      {groups.length > 1 ? (
        <Row label={t('version.scoring')}>
          <Choice
            label={t('version.scoring')}
            value={chosen.group}
            options={groups.map((group) => ({ value: group, label: t(`version.group.${group}`) }))}
            onChange={(group) => onChoose({ group, version: chosen.version })}
          />
        </Row>
      ) : null}
      <Row label={t('version.levels')}>
        <Choice
          label={t('version.levels')}
          value={chosen.version}
          options={LEVELS.map((version) => ({
            value: version,
            label: t(`version.level.${version}`),
            reason: version === 'simple' && !simplifies ? t('version.alreadySimple') : undefined,
          }))}
          onChange={(version) => onChoose({ group: chosen.group, version })}
        />
      </Row>
    </>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-h-12 items-center gap-3 py-1.5 ps-4 pe-3 max-sm:flex-wrap">
      <span className="shrink-0 text-base">{label}</span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}
