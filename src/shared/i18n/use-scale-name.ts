import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import {
  scaleKindName,
  scaleNameAfterRoot,
  type ScaleKind,
  type SpelledNote,
  SCALE_FAMILIES,
  scaleKindsIn,
} from '@piano/music'
import { useLocale, useNoteName } from '@piano/ui/lib'

export function useScaleName(): (root: SpelledNote, kind: ScaleKind) => string {
  const { t } = useTranslation('music')
  const nameNote = useNoteName()
  const locale = useLocale()
  return useCallback(
    (root, kind) => t('scaleOn', { root: nameNote(root), scale: scaleNameAfterRoot(kind, locale) }),
    [t, locale, nameNote],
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

interface ScaleGroup {
  readonly label: string
  readonly options: readonly { readonly value: ScaleKind; readonly label: string }[]
}

export function useScaleGroups(offered?: readonly ScaleKind[]): readonly ScaleGroup[] {
  const { t } = useTranslation('music')
  const nameOf = useScaleKindName()
  return SCALE_FAMILIES.map((family) => ({
    label: t(`scaleFamily.${family}`),
    options: scaleKindsIn(family)
      .filter((kind) => offered?.includes(kind) ?? true)
      .map((kind) => ({ value: kind, label: nameOf(kind) })),
  })).filter(({ options }) => options.length > 0)
}
