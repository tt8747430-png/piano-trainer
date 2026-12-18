import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import {
  printedNote,
  scaleKindName,
  scaleNameAfterRoot,
  type ScaleKind,
  type SpelledNote,
} from '@/shared/lib/music'
import { useLocale } from './use-locale'

export function useScaleName(): (root: SpelledNote, kind: ScaleKind) => string {
  const { t } = useTranslation('music')
  const locale = useLocale()
  return useCallback(
    (root, kind) =>
      t('scaleOn', { root: printedNote(root), scale: scaleNameAfterRoot(kind, locale) }),
    [t, locale],
  )
}

export function useScaleKindName(): (kind: ScaleKind) => string {
  const locale = useLocale()
  return useCallback((kind) => scaleKindName(kind, locale), [locale])
}

export function useScaleNameAfterRoot(): (kind: ScaleKind) => string {
  const locale = useLocale()
  return useCallback((kind) => scaleNameAfterRoot(kind, locale), [locale])
}
