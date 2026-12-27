import { Link, useParams } from '@tanstack/react-router'
import { Menu, Moon, Sun } from 'lucide-react'
import { useState, type JSX } from 'react'
import { useTranslation } from 'react-i18next'
import { RoundButton, Sheet, SheetContent } from '@piano/ui'
import { resolveTheme, selectTheme, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setTheme } from '@/features/preferences'
import { DARK_SCHEME, useMediaQuery } from '@piano/ui/lib'
import { useReadingSection } from '@/shared/lib'
import { BackButton } from '@/shared/ui'
import { FIRST_PAGE, isDesignPage, NAV, PAGES, type DesignPageId } from '../model/pages'
import { Bars } from './groups/Bars'
import { Buttons } from './groups/Buttons'
import { Choices } from './groups/Choices'
import { Fields } from './groups/Fields'
import { Rows } from './groups/Rows'
import { Dialogs } from './groups/Dialogs'
import { Feedback } from './groups/Feedback'
import { Filters } from './groups/Filters'
import { Lists } from './groups/Lists'
import { Menus } from './groups/Menus'
import { Music } from './groups/Music'
import { Tools } from './groups/Tools'
import { Colours, Shape, Type } from './groups/Foundations'

const GROUPS: Readonly<Record<DesignPageId, () => JSX.Element>> = {
  colours: Colours,
  type: Type,
  shape: Shape,
  buttons: Buttons,
  choices: Choices,
  fields: Fields,
  rows: Rows,
  menus: Menus,
  dialogs: Dialogs,
  feedback: Feedback,
  tools: Tools,
  filters: Filters,
  lists: Lists,
  music: Music,
  bars: Bars,
}

const NAV_LINK =
  'flex min-h-11 items-center px-5 text-subhead text-muted-foreground hover:bg-muted hover:text-foreground aria-[current=page]:bg-foreground aria-[current=page]:font-semibold aria-[current=page]:text-background lg:min-h-10'

function Pages({ onGo }: { onGo?: () => void }) {
  const { t } = useTranslation('design')
  return (
    <nav aria-label={t('title')} className="flex flex-col gap-5 py-4">
      {(['foundations', 'components'] as const).map((part) => (
        <div key={part}>
          <h2 className="px-5 pb-2 font-sans text-footnote font-semibold">{t(part)}</h2>
          {NAV[part].map((page) => (
            <Link
              key={page}
              to="/docs/design-system/$page"
              params={{ page }}
              className={NAV_LINK}
              onClick={onGo}
            >
              {t(`pages.${page}.title`)}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  )
}

const PARTS = ['palette', 'roles', 'sizes', 'faces', 'corners', 'layers'] as const
const isPart = (name: string): name is (typeof PARTS)[number] => PARTS.some((part) => part === name)

function ThemeSwitch() {
  const { t } = useTranslation('design')
  const settings = useSettingsStoreApi()
  const dark = resolveTheme(useSettings(selectTheme), useMediaQuery(DARK_SCHEME)) === 'dark'
  return (
    <RoundButton
      label={t(dark ? 'light' : 'dark')}
      icon={dark ? Sun : Moon}
      variant="ghost"
      onClick={() => setTheme(settings, dark ? 'light' : 'dark')}
    />
  )
}

function OnThisPage({ page }: { page: DesignPageId }) {
  const { t } = useTranslation('design')
  const reading = useReadingSection(PAGES[page])
  return (
    <nav
      aria-label={t('onThisPage')}
      className="hidden overflow-y-auto border-s border-hairline py-4 xl:block"
    >
      <h2 className="px-5 pb-2 font-sans text-footnote font-semibold">{t('onThisPage')}</h2>
      {PAGES[page].map((name) => (
        <a
          key={name}
          href={`#${name}`}
          aria-current={reading === name}
          className="flex min-h-9 items-center px-5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground aria-[current=true]:font-semibold aria-[current=true]:text-foreground"
        >
          {isPart(name) ? t(`parts.${name}`) : name}
        </a>
      ))}
    </nav>
  )
}

export function DesignSystemPage() {
  const { t } = useTranslation('design')
  const { page: asked } = useParams({ strict: false })
  const page = asked && isDesignPage(asked) ? asked : FIRST_PAGE
  const [open, setOpen] = useState(false)
  const Components = GROUPS[page]
  return (
    <div className="flex min-h-0 flex-1 flex-col bg-card">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-hairline px-2">
        <BackButton />
        <p className="min-w-0 flex-1 truncate font-semibold">{t('title')}</p>
        <ThemeSwitch />
        <div className="lg:hidden">
          <RoundButton label={t('components')} icon={Menu} onClick={() => setOpen(true)} />
        </div>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent title={t('title')}>
            <Pages onGo={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
      </header>
      <div className="grid min-h-0 flex-1 lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)_14rem]">
        <div className="hidden overflow-y-auto border-e border-hairline lg:block">
          <Pages />
        </div>
        <div key={page} className="overflow-y-auto">
          <article className="mx-auto flex max-w-3xl flex-col px-4 pt-10 pb-20 lg:px-10">
            <h1 className="font-sans text-4xl font-semibold tracking-title">
              {t(`pages.${page}.title`)}
            </h1>
            <p className="max-w-prose pt-3 pb-10 text-lg text-muted-foreground">
              {t(`pages.${page}.lead`)}
            </p>
            <Components />
          </article>
        </div>
        <OnThisPage page={page} />
      </div>
    </div>
  )
}
