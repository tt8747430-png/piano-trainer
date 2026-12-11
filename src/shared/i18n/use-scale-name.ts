import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { printedNote, type ScaleKind, type SpelledNote } from '@/shared/lib/music'

export function useScaleName(): (root: SpelledNote, kind: ScaleKind) => string {
  const { t } = useTranslation('music')
  return useCallback((root, kind) => `${printedNote(root)} ${t(`scaleName.${kind}`)}`, [t])
}
