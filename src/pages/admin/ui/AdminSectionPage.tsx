import { useMemo, type JSX } from 'react'
import { useTranslation } from 'react-i18next'
import { useAccount } from '@/shared/lib/account'
import { NotOpen } from '@/shared/ui'
import {
  isAdminSection,
  SettingsScreen,
  useAdminNavCounts,
  useSettingsDialog,
  useSettingsPath,
  type AdminSection,
} from '@/widgets/settings-screen'
import { useOverview } from '../model/use-overview'
import { waitingIn } from '../model/waiting'
import { AccountsTab } from './AccountsTab'
import { ActivityTab } from './ActivityTab'
import { ComponentsTab } from './ComponentsTab'
import { DraftsTab } from './DraftsTab'
import { ErrorsTab } from './ErrorsTab'
import { FeedbackTab } from './FeedbackTab'
import { AdminGroupPage, GroupsTab } from './GroupsTab'
import { OverviewTab } from './OverviewTab'
import { ReportsTab } from './ReportsTab'
import { SwitchesTab } from './SwitchesTab'
import { TextsTab } from './TextsTab'

const SECTIONS: Readonly<Record<AdminSection, () => JSX.Element>> = {
  overview: OverviewTab,
  accounts: AccountsTab,
  groups: GroupsTab,
  flags: SwitchesTab,
  reports: ReportsTab,
  feedback: FeedbackTab,
  errors: ErrorsTab,
  activity: ActivityTab,
  drafts: DraftsTab,
  texts: TextsTab,
  components: ComponentsTab,
}

function NavCounts() {
  const { loaded } = useOverview()
  const counts = useMemo(() => (loaded.kind === 'ready' ? waitingIn(loaded.value) : null), [loaded])
  useAdminNavCounts(counts)
  return null
}

const OWN_SCREEN: ReadonlySet<AdminSection> = new Set(['groups', 'flags'])

export function AdminSectionPage() {
  const { t } = useTranslation('admin')
  const { account } = useAccount()
  const [name = '', item] = useSettingsPath()
    .replace(/^\/admin\//, '')
    .split('/')
  const section: AdminSection = isAdminSection(name) ? name : 'overview'
  const dialog = useSettingsDialog()
  const counts = dialog && account?.role === 'admin' ? <NavCounts /> : null
  if (section === 'groups' && item && account?.role === 'admin')
    return (
      <>
        {counts}
        <AdminGroupPage id={item} />
      </>
    )
  const Section = SECTIONS[section]
  if (OWN_SCREEN.has(section) && account?.role === 'admin')
    return (
      <>
        {counts}
        <Section />
      </>
    )
  return (
    <SettingsScreen title={t(`sections.${section}`)}>
      {counts}
      {account?.role === 'admin' ? <Section /> : <NotOpen kind="admins" line={t('notAdmin')} />}
    </SettingsScreen>
  )
}
