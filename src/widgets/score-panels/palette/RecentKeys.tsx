import { useTranslation } from 'react-i18next'
import { ToolsPaused } from '@piano/ui'
import { selectPaletteRecent, useSettings } from '@/entities/settings'
import { MarkKey } from './MarkKeys'
import { RecentCommandKey } from './ChoicesKeys'
import { KeyGrid } from './palette-keys'
import { recentTool, type RecentTool } from './recent-tool'
import { useCategoryWait } from './use-category-wait'

function RecentKey({ tool }: { tool: RecentTool }) {
  return (
    <ToolsPaused value={useCategoryWait(tool.category)}>
      {'face' in tool ? (
        <MarkKey face={tool.face} remembered={false} />
      ) : (
        <RecentCommandKey command={tool.command} />
      )}
    </ToolsPaused>
  )
}

export function RecentKeys() {
  const { t } = useTranslation('editor')
  const recent = useSettings(selectPaletteRecent)
  return (
    <KeyGrid label={t('palette.category.recent')}>
      {recent.map((id) => {
        const tool = recentTool(id)
        return tool ? <RecentKey key={id} tool={tool} /> : null
      })}
    </KeyGrid>
  )
}
