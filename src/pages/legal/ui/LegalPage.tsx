import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useLocale } from '@/shared/i18n'
import { BackButton, Group, Row, ScreenHeader } from '@/shared/ui'
import { dateSaid } from '@/shared/lib'

const UPDATED = new Date(Date.UTC(2026, 11, 16))

const PRIVACY = [
  'device',
  'account',
  'sync',
  'public',
  'errors',
  'where',
  'delete',
  'children',
  'contact',
] as const
const TERMS = ['use', 'account', 'publish', 'content', 'thirdParty', 'contact', 'changes'] as const

const sectionId = (key: string) => `legal-${key}`
function LegalPage({ page }: { page: 'privacy' | 'terms' }) {
  const { t } = useTranslation('legal')
  const locale = useLocale()
  const date = dateSaid(UPDATED, locale)
  const other = page === 'privacy' ? 'terms' : 'privacy'
  const sections =
    page === 'privacy'
      ? PRIVACY.map((key) => ({
          key,
          heading: t(`privacy.sections.${key}.heading`),
          text: t(`privacy.sections.${key}.text`),
        }))
      : TERMS.map((key) => ({
          key,
          heading: t(`terms.sections.${key}.heading`),
          text: t(`terms.sections.${key}.text`),
        }))
  return (
    <div className="flex flex-col">
      <ScreenHeader column="until-laptop" title={t(`${page}.title`)} back={<BackButton />} />
      <div className="page-column flex flex-col gap-5 px-1 pt-1 pb-12 lg:mx-0 lg:max-w-none lg:gap-6 lg:px-0 lg:pt-6 lg:pb-14">
        <p className="text-sm leading-natural text-muted-foreground">{t('updated', { date })}</p>
        <nav
          aria-label={t('contents')}
          className="flex flex-wrap items-center gap-x-2 gap-y-1 max-lg:hidden"
        >
          <span className="pe-1 text-footnote font-semibold text-muted-foreground">
            {t('contents')}
          </span>
          {sections.map(({ key, heading }) => (
            <a
              key={key}
              href={`#${sectionId(key)}`}
              className="flex min-h-10 items-center rounded-pill bg-muted px-3 text-sm font-medium transition-colors duration-quick hover:duration-0 ease-out hover:bg-foreground/[0.08]"
            >
              {heading}
            </a>
          ))}
        </nav>
        <div className="flex flex-col gap-5 lg:block lg:columns-2 lg:gap-16">
          {sections.map(({ key, heading, text }) => (
            <section
              key={key}
              id={sectionId(key)}
              className="flex scroll-mt-4 flex-col gap-2 lg:mb-6 lg:break-inside-avoid"
            >
              <h2 className="font-sans text-xl leading-natural font-bold">{heading}</h2>
              <p className="max-w-[65ch] text-pretty leading-[1.55]">{text}</p>
            </section>
          ))}
        </div>
        <div className="lg:w-105">
          <Group>
            <Row
              as="link"
              title={t(`tab.${other}`)}
              render={<Link to={`/legal/${other}`} replace />}
            />
          </Group>
        </div>
      </div>
    </div>
  )
}

export const PrivacyPage = () => <LegalPage page="privacy" />
export const TermsPage = () => <LegalPage page="terms" />
