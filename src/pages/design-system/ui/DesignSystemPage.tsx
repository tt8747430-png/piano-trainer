import { StandIns } from './StandIns'
import { Link, useParams } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, Menu, Moon, Sun } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { IconButton, Sheet, SheetContent, BackButton, usePageHeading } from '@piano/ui'
import { DARK_SCHEME, useMediaQuery } from '@piano/ui/lib'
import { resolveTheme, selectTheme, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setTheme } from '@/features/preferences'
import { useReadingSection } from '@/shared/lib'
import {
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
    <IconButton
      label={t(dark ? 'light' : 'dark')}
      icon={dark ? Sun : Moon}
      variant="ghost"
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
      className="hidden overflow-y-auto border-s border-hairline py-8 xl:block"
    >
      <h2 className="px-5 pb-2 font-sans text-footnote font-semibold">{t('onThisPage')}</h2>
      {sections.map((name) => (
        <a
          key={name}
          href={`#${name}`}
          aria-current={reading === name}
          className="flex min-h-9 items-center px-5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground aria-[current=true]:font-semibold aria-[current=true]:text-foreground"
        >
          {t(`parts.${name}`)}
        </a>
      ))}
    </nav>
  )
}

const NEXT_LINK = 'flex min-h-20 flex-col justify-center px-4 hover:bg-muted lg:px-12'

function Neighbours({ page }: { page: DesignPageId }) {
  const { t } = useTranslation('design')
  const titleOf = usePageTitle()
  const { before, after } = neighbours(page)
  return (
    <nav
      aria-label={t('neighbours')}
      className="grid grid-cols-2 divide-x divide-hairline border-y border-hairline"
    >
      {before ? (
        <PageLink page={before} className={NEXT_LINK}>
          <span className="flex items-center gap-1 text-sm text-muted-foreground">
            <ArrowLeft aria-hidden className="size-4" />
            {t('before')}
          </span>
          <span className="truncate font-semibold">{titleOf(before)}</span>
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
          <span className="max-w-full truncate font-semibold">{titleOf(after)}</span>
        </PageLink>
      ) : (
        <span />
      )}
    </nav>
  )
}

function Article({ page }: { page: DesignPageId }) {
  const { t } = useTranslation('design')
  const titleOf = usePageTitle()
  const heading = usePageHeading<HTMLHeadingElement>(titleOf(page))
  const Foundation = isFoundation(page) ? FOUNDATION_PAGES[page] : null
  return (
    <article className="mx-auto flex max-w-5xl flex-col border-hairline pb-20 2xl:border-x">
      <header className="flex flex-col gap-3 px-4 pt-10 pb-10 lg:px-12 lg:pt-14">
        <h1
          {...heading}
          className="font-sans text-4xl font-semibold tracking-title wrap-anywhere outline-none"
        >
          {titleOf(page)}
        </h1>
        <p className="max-w-prose text-lg text-pretty text-muted-foreground">
          {isFoundation(page) ? t(`pages.${page}.lead`) : t(`about.${page}`)}
        </p>
      </header>
      {Foundation ? <Foundation /> : null}
      {isFoundation(page) ? null : <ComponentPage name={page} />}
      <Neighbours page={page} />
    </article>
  )
}

export function DesignSystemPage() {
  const { t } = useTranslation('design')
  const { page: asked } = useParams({ strict: false })
  const page = asked && isDesignPage(asked) ? asked : null
  const [open, setOpen] = useState(false)
  return (
    <div className="flex min-h-0 flex-1 flex-col bg-card">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-hairline px-2">
        <BackButton />
        <Link to="/docs/design-system" className="min-w-0 flex-1 truncate font-semibold">
          {t('title')}
        </Link>
        <SiteSearch />
        <ThemeSwitch />
        <div className="lg:hidden">
          <IconButton
            label={t('components')}
            icon={Menu}
            variant="ghost"
            onClick={() => setOpen(true)}
          />
        </div>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent title={t('title')}>
            <SiteNav page={page} onGo={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
      </header>
      <div
        data-overview={page ? undefined : ''}
        className="grid min-h-0 flex-1 lg:grid-cols-[15rem_minmax(0,1fr)] xl:not-data-overview:grid-cols-[15rem_minmax(0,1fr)_14rem]"
      >
        <div className="hidden overflow-y-auto border-e border-hairline lg:block">
          <SiteNav page={page} />
        </div>
        <div key={page} className="min-w-0 overflow-y-auto">
          <StandIns>{page ? <Article page={page} /> : <Overview />}</StandIns>
        </div>
        {page ? <OnThisPage key={`sections-${page}`} page={page} /> : null}
      </div>
    </div>
  )
}
