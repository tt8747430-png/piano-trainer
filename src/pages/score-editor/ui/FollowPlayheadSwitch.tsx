import { useTranslation } from 'react-i18next'
import { selectScoreView, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setScoreView } from '@/features/preferences'
import { Switch } from '@/shared/ui/primitives/switch'

export function FollowPlayheadSwitch() {
  const { t } = useTranslation('editor')
  const settings = useSettingsStoreApi()
  const following = useSettings((state) => selectScoreView(state).followPlayhead)
  return (
    <label className="flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-control px-2 text-sm whitespace-nowrap text-foreground hover:bg-muted has-focus-visible:outline-2">
      <Switch
        checked={following}
        onCheckedChange={(followPlayhead) => setScoreView(settings, { followPlayhead })}
      />
      {t('status.followPlayhead')}
    </label>
  )
}
