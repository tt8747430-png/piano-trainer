import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { SideNav, type SideNavPart } from '@piano/ui'
import { FOUNDATION_IDS, GROUP_IDS, GROUPS, type DesignPageId } from '../model/pages'
import { PageLink } from './PageLink'
import { usePageTitle } from './use-page-title'

type Place = DesignPageId | 'overview'

export function SiteNav({ page, onGo }: { page: DesignPageId | null; onGo?: () => void }) {
  const { t } = useTranslation('design')
  const titleOf = usePageTitle()
  const itemsOf = (pages: readonly DesignPageId[]) =>
    pages.map((id) => ({ id, label: titleOf(id) }))
  const parts: readonly SideNavPart<Place>[] = [
    { items: [{ id: 'overview', label: t('overview') }] },
    { title: t('foundations'), startsOpen: true, items: itemsOf(FOUNDATION_IDS) },
    ...GROUP_IDS.map((group) => ({
      title: t(`pages.${group}.title`),
      items: itemsOf(GROUPS[group]),
    })),
  ]
  return (
    <SideNav
      label={t('title')}
      parts={parts}
      current={page ?? 'overview'}
      link={(id, props) =>
        id === 'overview' ? (
          <Link
            to="/docs/design-system"
            activeOptions={{ exact: true }}
            {...(onGo ? { onClick: onGo } : {})}
            {...props}
          />
        ) : (
          <PageLink page={id} onClick={onGo} {...props} />
        )
      }
    />
  )
}
