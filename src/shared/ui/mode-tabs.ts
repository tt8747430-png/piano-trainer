import { Music, Pencil, type LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'

// A mode shows the score another way: the page's main area is the panel its tab names.
export const MODE_PANEL = 'content'

export type ScoreMode = 'practice' | 'edit'

export interface ModeTab {
  readonly which: ScoreMode
  readonly icon: LucideIcon
  readonly label: string
  readonly chosen: boolean
  readonly reason: string | undefined
  readonly onClick: (() => void) | undefined
}

export function useModeTabs({
  mode,
  waiting,
  onPractice,
  onEdit,
}: {
  mode: ScoreMode
  waiting?: string | undefined
  onPractice(): void
  onEdit?: (() => void) | undefined
}): { readonly label: string; readonly tabs: readonly ModeTab[] } {
  const { t } = useTranslation('common')
  const tab = (
    which: ScoreMode,
    icon: LucideIcon,
    label: string,
    act: (() => void) | undefined,
  ): ModeTab => {
    const chosen = mode === which
    const reason = which === 'practice' && !chosen ? waiting : undefined
    return { which, icon, label, chosen, reason, onClick: chosen || reason ? undefined : act }
  }
  return {
    label: t('editMode.label'),
    tabs: [
      tab('practice', Music, t('editMode.practice'), onPractice),
      tab('edit', Pencil, t('editMode.editing'), onEdit),
    ],
  }
}
