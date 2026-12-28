import { useNavigate } from '@tanstack/react-router'
import { Component as ComponentIcon, Palette, Search } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, SearchWindow, type SearchedItem } from '@piano/ui'
import {
  keyHint,
  LAPTOP,
  useMediaQuery,
  useShortcuts,
  useShortcutsPlatform,
  type Combo,
} from '@piano/ui/lib'
import {
  ALSO_CALLED,
  COMPONENTS,
  FOUNDATION_IDS,
  isFoundation,
  type DesignPageId,
} from '../model/pages'
import { usePageTitle } from './use-page-title'

const SEARCH: Combo = { code: 'KeyK', mod: true }
const FOUND: readonly DesignPageId[] = [...FOUNDATION_IDS, ...COMPONENTS]

export function SiteSearch() {
  const { t } = useTranslation('design')
  const [open, setOpen] = useState(false)
  const laptop = useMediaQuery(LAPTOP)
  const mac = useShortcutsPlatform()
  const navigate = useNavigate()
  const titleOf = usePageTitle()
  useShortcuts(t('title'), [{ label: t('search.title'), combo: SEARCH, run: () => setOpen(true) }])
  const items = FOUND.map((page): SearchedItem => ({
    id: page,
    label: titleOf(page),
    detail: isFoundation(page) ? t(`pages.${page}.lead`) : t(`about.${page}`),
    alsoCalled: isFoundation(page) ? '' : (ALSO_CALLED[page] ?? ''),
    icon: isFoundation(page) ? Palette : ComponentIcon,
    run: () => void navigate({ to: '/docs/design-system/$page', params: { page } }),
  }))
  return (
    <>
      {laptop ? (
        <Button
          tone="outline"
          icon={Search}
          title={keyHint(t('search.title'), SEARCH, mac)}
          onClick={() => setOpen(true)}
        >
          {t('words.search')}
        </Button>
      ) : (
        <Button
          tone="ghost"
          icon={Search}
          label={t('search.title')}
          onClick={() => setOpen(true)}
        />
      )}
      <SearchWindow
        open={open}
        onOpenChange={setOpen}
        title={t('search.title')}
        placeholder={t('search.placeholder')}
        groups={[{ title: t('search.all'), items }]}
        empty={(query) => (
          <p className="px-3 py-4 text-sm text-muted-foreground">{t('search.none', { query })}</p>
        )}
      />
    </>
  )
}
