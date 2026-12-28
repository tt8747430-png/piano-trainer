import { PageSection } from '@piano/ui'
import { useTranslation } from 'react-i18next'

const SPACES = [
  { px: 4, step: 1 },
  { px: 8, step: 2 },
  { px: 12, step: 3 },
  { px: 16, step: 4 },
  { px: 24, step: 6 },
  { px: 32, step: 8 },
  { px: 48, step: 12 },
] as const

const SCREENS = [
  { screen: 'phone', margin: 16, section: 32, width: 'w-36' },
  { screen: 'laptop', margin: 48, section: 48, width: 'w-full max-w-md' },
] as const

const TARGETS = [
  { target: 'touch', px: 44 },
  { target: 'dense', px: 40 },
] as const

export function Layout() {
  const { t } = useTranslation('design')
  return (
    <>
      <PageSection id="spacing" title={t('parts.spacing')}>
        <p className="-mt-4 max-w-prose text-muted-foreground">{t('layout.spacingNote')}</p>
        <ul className="flex flex-col">
          {SPACES.map(({ px, step }) => (
            <li
              key={px}
              className="grid grid-cols-[6rem_3rem_minmax(0,1fr)] items-center gap-4 border-b border-hairline py-3"
            >
              <span className="flex justify-between font-mono text-footnote tabular-nums">
                <span className="font-semibold">{px}</span>
                <span className="text-muted-foreground">{`gap-${step}`}</span>
              </span>
              <span aria-hidden className="h-6 bg-primary" style={{ width: px }} />
              <span className="text-subhead">{t(`layout.use.${px}`)}</span>
            </li>
          ))}
        </ul>
      </PageSection>
      <PageSection id="margins" title={t('parts.margins')}>
        <p className="-mt-4 max-w-prose text-muted-foreground">{t('layout.marginsNote')}</p>
        <div className="flex flex-wrap items-start gap-12">
          {SCREENS.map(({ screen, margin, section, width }) => (
            <figure key={screen} className={`flex flex-col gap-3 ${width}`}>
              <div
                aria-hidden
                className="flex h-56 flex-col rounded-card border border-border bg-chosen"
                style={{ paddingInline: margin / 2, paddingBlock: section / 2, gap: section / 2 }}
              >
                <span className="flex-1 rounded-inner bg-card" />
                <span className="flex-1 rounded-inner bg-card" />
              </div>
              <figcaption className="flex flex-col gap-1 text-sm">
                <span className="font-semibold">{t(`layout.screens.${screen}`)}</span>
                <span className="text-muted-foreground tabular-nums">
                  {t('layout.measures', { margin, section })}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </PageSection>
      <PageSection id="targets" title={t('parts.targets')}>
        <ul className="flex flex-wrap gap-12">
          {TARGETS.map(({ target, px }) => (
            <li key={target} className="flex max-w-72 items-center gap-4">
              <span
                aria-hidden
                className="grid shrink-0 place-items-center rounded-control border-2 border-chosen-edge bg-chosen font-mono text-footnote text-chosen-foreground"
                style={{ width: px, height: px }}
              >
                {px}
              </span>
              <span className="text-subhead">{t(`layout.targets.${target}`)}</span>
            </li>
          ))}
        </ul>
      </PageSection>
    </>
  )
}
