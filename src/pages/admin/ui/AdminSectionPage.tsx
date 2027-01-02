import { useEffect, useMemo, useReducer, type JSX } from 'react'
import { useTranslation } from 'react-i18next'
import {
  isAdminSection,
  SettingsScreen,
  useAdminNavCounts,
  useSettingsDialog,
  useSettingsPath,
  type AdminSection,
} from '@/widgets/settings-screen'
import { CountAgainContext } from '../model/count-again'
import { useOverview } from '../model/use-overview'
import { waitingIn } from '../model/waiting'
import { AccountsTab } from './AccountsTab'
import { ActivityTab } from './ActivityTab'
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
}

function NavCounts({ changes }: { changes: number }) {
  const { loaded, reload } = useOverview()
  useEffect(() => {
    if (changes > 0) reload()
  }, [changes, reload])
  const counts = useMemo(() => (loaded.kind === 'ready' ? waitingIn(loaded.value) : null), [loaded])
  useAdminNavCounts(counts)
  return null
}

const OWN_SCREEN: ReadonlySet<AdminSection> = new Set(['groups', 'flags'])

export function AdminSectionPage() {
  const dialog = useSettingsDialog()
  const [changes, countAgain] = useReducer((n: number) => n + 1, 0)
  return (
    <CountAgainContext value={countAgain}>
      {dialog ? <NavCounts changes={changes} /> : null}
      <SectionScreen />
    </CountAgainContext>
  )
}

function SectionScreen() {
  const { t } = useTranslation('admin')
  const [name = '', item] = useSettingsPath()
    .replace(/^\/admin\//, '')
    .split('/')
  const section: AdminSection = isAdminSection(name) ? name : 'overview'
  if (section === 'groups' && item) return <AdminGroupPage id={item} />
  const Section = SECTIONS[section]
  if (OWN_SCREEN.has(section)) return <Section />
  return (
    <SettingsScreen title={t(`sections.${section}`)}>
      <Section />
    </SettingsScreen>
  )
}
