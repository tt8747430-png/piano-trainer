import { useNavigate } from '@tanstack/react-router'
import { Component as ComponentIcon, Palette, Search } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ActionSearch, RoundButton, type SearchedAction } from '@piano/ui'
import { comboKeys, keysSaid, useShortcuts, useShortcutsPlatform, type Combo } from '@piano/ui/lib'
import { COMPONENTS, FOUNDATION_IDS, isFoundation, type DesignPageId } from '../model/pages'
import { usePageTitle } from './use-page-title'

const SEARCH: Combo = { code: 'KeyK', mod: true }
const FOUND: readonly DesignPageId[] = [...FOUNDATION_IDS, ...COMPONENTS]

export function SiteSearch() {
  const { t } = useTranslation('design')
  const [open, setOpen] = useState(false)
  const mac = useShortcutsPlatform()
  const navigate = useNavigate()
  const titleOf = usePageTitle()
  useShortcuts(t('title'), [{ label: t('search.title'), combo: SEARCH, run: () => setOpen(true) }])
  const actions = FOUND.map((page): SearchedAction => ({
    id: page,
    label: titleOf(page),
    icon: isFoundation(page) ? Palette : ComponentIcon,
    run: () => void navigate({ to: '/docs/design-system/$page', params: { page } }),
  }))
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden h-9 w-64 items-center gap-2 rounded-control border border-input bg-card px-3 text-sm text-muted-foreground hover:bg-muted lg:flex"
      >
        <Search aria-hidden className="size-4" />
        <span className="flex-1 text-start">{t('search.title')}</span>
        <kbd className="font-sans text-footnote">{keysSaid(comboKeys(SEARCH, mac), mac)}</kbd>
      </button>
      <div className="lg:hidden">
        <RoundButton
          label={t('search.title')}
          icon={Search}
          variant="ghost"
          onClick={() => setOpen(true)}
        />
      </div>
      <ActionSearch
        open={open}
        onOpenChange={setOpen}
        actions={actions}
        words={{
          title: t('search.title'),
          placeholder: t('search.placeholder'),
          all: t('search.all'),
          found: t('search.found'),
          none: (query) => t('search.none', { query }),
          go: t('search.go'),
        }}
      />
    </>
  )
}
