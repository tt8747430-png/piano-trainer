import { useNavigate } from '@tanstack/react-router'
import { Component as ComponentIcon, Palette } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ActionSearch, SearchTrigger, type SearchedAction } from '@piano/ui'
import { comboKeys, keysSaid, useShortcuts, useShortcutsPlatform, type Combo } from '@piano/ui/lib'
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
  const mac = useShortcutsPlatform()
  const navigate = useNavigate()
  const titleOf = usePageTitle()
  useShortcuts(t('title'), [{ label: t('search.title'), combo: SEARCH, run: () => setOpen(true) }])
  const actions = FOUND.map((page): SearchedAction => ({
    id: page,
    label: titleOf(page),
    detail: isFoundation(page) ? t(`pages.${page}.lead`) : t(`about.${page}`),
    alsoCalled: isFoundation(page) ? '' : (ALSO_CALLED[page] ?? ''),
    icon: isFoundation(page) ? Palette : ComponentIcon,
    run: () => void navigate({ to: '/docs/design-system/$page', params: { page } }),
  }))
  return (
    <>
      <SearchTrigger
        label={t('search.title')}
        keys={keysSaid(comboKeys(SEARCH, mac), mac)}
        onClick={() => setOpen(true)}
      />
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
        }}
      />
    </>
  )
}
