import { StandIns } from './StandIns'
import { Link, useParams } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, Menu, Moon, Sun } from 'lucide-react'
import { Fragment, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, CodeBlock, Sheet, usePageHeading, useWayBack } from '@piano/ui'
import { DARK_SCHEME, useMediaQuery } from '@piano/ui/lib'
import { resolveTheme, selectTheme, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setTheme } from '@/features/preferences'
import { useReadingSection } from '@/shared/lib'
import { importLineOf } from '../model/code-of'
import {
  groupOf,
  isDesignPage,
  isFoundation,
  neighbours,
  type DesignPageId,
  type FoundationId,
} from '../model/pages'
import { sectionsOf } from '../model/sections'
import { ComponentPage } from './ComponentPage'
import { Colours, Shape, Type } from './groups/Foundations'
import { Layout } from './groups/Layout'
import { Motion } from './groups/Motion'
import { States } from './groups/States'
import { Writing } from './groups/Writing'
import { Overview } from './Overview'
import { PageLink } from './PageLink'
import { SiteNav } from './SiteNav'
import { SiteSearch } from './SiteSearch'
import { usePageTitle } from './use-page-title'

const FOUNDATION_PAGES: Readonly<Record<FoundationId, () => ReactNode>> = {
  colours: Colours,
  type: Type,
  shape: Shape,
  layout: Layout,
  motion: Motion,
  states: States,
  writing: Writing,
}

function ThemeSwitch() {
  const { t } = useTranslation('design')
  const settings = useSettingsStoreApi()
  const dark = resolveTheme(useSettings(selectTheme), useMediaQuery(DARK_SCHEME)) === 'dark'
  return (
    <Button
      tone="ghost"
      label={t(dark ? 'light' : 'dark')}
      icon={dark ? Sun : Moon}
      onClick={() => setTheme(settings, dark ? 'light' : 'dark')}
    />
  )
}

function OnThisPage({ page }: { page: DesignPageId }) {
  const { t } = useTranslation('design')
  const sections = sectionsOf(page)
  const reading = useReadingSection(sections)
  return (
    <nav
      aria-label={t('onThisPage')}
      className="hidden flex-col gap-1 overflow-y-auto border-s border-border px-2 py-8 xl:flex"
    >
      <h2 className="px-2 pb-1 text-sm font-semibold">{t('onThisPage')}</h2>
      {sections.map((name) => (
        <a
          key={name}
          href={`#${name}`}
          aria-current={reading === name}
          className="flex min-h-10 shrink-0 pointer-coarse:min-h-11 items-center rounded-control px-2 text-sm font-medium text-muted-foreground reacts hover:text-foreground aria-[current=true]:text-foreground"
        >
          {t(`parts.${name}`)}
        </a>
      ))}
    </nav>
  )
}

function PageName({ name }: { name: string }) {
  return name.split(WORD_START).map((word, at) => (
    <Fragment key={word}>
      {at > 0 ? <wbr /> : null}
      {word}
    </Fragment>
  ))
}

const TRAIL_LINK =
  'flex min-h-11 items-center px-2 underline-offset-4 hover:text-foreground hover:underline lg:min-h-8'
const NEXT_LINK =
  'flex min-h-20 flex-col justify-center px-4 reacts focus-visible:-outline-offset-3 lg:px-12'

function Neighbours({ page }: { page: DesignPageId }) {
  const { t } = useTranslation('design')
  const titleOf = usePageTitle()
  const { before, after } = neighbours(page)
  return (
    <nav
      aria-label={t('neighbours')}
      className="grid grid-cols-2 divide-x divide-border border-y border-border"
    >
      {before ? (
        <PageLink page={before} className={NEXT_LINK}>
          <span className="flex items-center gap-1 text-sm text-muted-foreground">
            <ArrowLeft aria-hidden className="size-4" />
            {t('before')}
          </span>
          <span className="font-semibold wrap-anywhere">
            <PageName name={titleOf(before)} />
          </span>
        </PageLink>
      ) : (
        <span />
      )}
      {after ? (
        <PageLink page={after} className={`${NEXT_LINK} items-end`}>
          <span className="flex items-center gap-1 text-sm text-muted-foreground">
            {t('after')}
            <ArrowRight aria-hidden className="size-4" />
          </span>
          <span className="max-w-full text-end font-semibold wrap-anywhere">
            <PageName name={titleOf(after)} />
          </span>
        </PageLink>
      ) : (
        <span />
      )}
    </nav>
  )
}

function Trail({ page }: { page: DesignPageId }) {
  const { t } = useTranslation('design')
  const group = isFoundation(page) ? null : groupOf(page)
  const at = group ?? 'foundations'
  return (
    <nav aria-label={t('trail')}>
      <ol className="-mx-2 flex flex-wrap items-center text-sm text-muted-foreground">
        <li>
          <Link to="/docs/design-system" className={TRAIL_LINK}>
            {t('overview')}
          </Link>
        </li>
        <li className="flex items-center before:content-['/'/'']">
          <Link to="/docs/design-system" hash={at} className={TRAIL_LINK}>
            {group ? t(`pages.${group}.title`) : t('foundations')}
          </Link>
        </li>
      </ol>
    </nav>
  )
}

const WORD_START = /(?<=[a-z])(?=[A-Z])/

function Article({ page }: { page: DesignPageId }) {
  const { t } = useTranslation('design')
  const titleOf = usePageTitle()
  const heading = usePageHeading<HTMLHeadingElement>(titleOf(page))
  const Foundation = isFoundation(page) ? FOUNDATION_PAGES[page] : null
  const importLine = isFoundation(page) ? undefined : importLineOf(page)
  return (
    <article className="mx-auto flex max-w-5xl flex-col border-border pb-20 2xl:border-x">
      <header className="flex flex-col gap-3 px-4 pt-4 pb-8 lg:px-12 lg:pt-8 lg:pb-12">
        <Trail page={page} />
        <h1
          {...heading}
          className="text-4xl font-semibold tracking-title wrap-anywhere outline-none"
        >
          <PageName name={titleOf(page)} />
        </h1>
        <p className="max-w-prose text-lg text-pretty text-muted-foreground">
          {isFoundation(page) ? t(`pages.${page}.lead`) : t(`about.${page}`)}
        </p>
        {importLine ? (
          <div className="mt-3 overflow-clip card">
            <CodeBlock code={importLine} />
          </div>
        ) : null}
      </header>
      {Foundation ? <Foundation /> : null}
      {isFoundation(page) ? null : <ComponentPage name={page} />}
      <Neighbours page={page} />
    </article>
  )
}

const MARK = ['blue', 'yellow', 'green', 'red'] as const

export function DesignSystemPage() {
  const wayBack = useWayBack()
  const { t } = useTranslation('design')
  const { page: asked } = useParams({ strict: false })
  const page = asked && isDesignPage(asked) ? asked : null
  const [open, setOpen] = useState(false)
  return (
    <div className="flex min-h-0 flex-1 flex-col bg-card">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-2">
        <Button {...wayBack} />
        <Link
          to="/docs/design-system"
          className="flex min-h-11 min-w-0 flex-1 items-center gap-3 font-semibold"
        >
          <span
            aria-hidden
            className="flex h-6 shrink-0 gap-px overflow-hidden rounded-inner max-sm:hidden"
          >
            {MARK.map((family) => (
              <span
                key={family}
                className="w-1.5"
                style={{ background: `var(--p-${family}-500)` }}
              />
            ))}
          </span>
          <span className="truncate">{t('title')}</span>
        </Link>
        <SiteSearch />
        <ThemeSwitch />
        <div className="lg:hidden">
          <Sheet
            title={t('title')}
            open={open}
            onOpenChange={setOpen}
            button={<Button tone="ghost" label={t('components')} icon={Menu} />}
          >
            <SiteNav page={page} onGo={() => setOpen(false)} />
          </Sheet>
        </div>
      </header>
      <div
        data-overview={page ? undefined : ''}
        className="grid min-h-0 flex-1 lg:grid-cols-[15rem_minmax(0,1fr)] xl:not-data-overview:grid-cols-[15rem_minmax(0,1fr)_14rem]"
      >
        <div className="hidden overflow-y-auto border-e border-border lg:block">
          <SiteNav page={page} />
        </div>
        <div
          key={page}
          data-scroll-restoration-id={`design-${page ?? 'overview'}`}
          className="relative min-w-0 overflow-y-auto"
        >
          <StandIns>{page ? <Article page={page} /> : <Overview />}</StandIns>
        </div>
        {page ? <OnThisPage key={`sections-${page}`} page={page} /> : null}
      </div>
    </div>
  )
}
