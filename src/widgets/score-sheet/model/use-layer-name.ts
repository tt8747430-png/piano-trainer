import { createContext, use, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useStaffNames, useStaffTitle, type StaffName } from '@/entities/piece'
import type { Layer } from '@/features/score-editor'
import { isSingleStaff, staffPlace } from '@/shared/lib/notation'

export function useLayerName(
  staves: readonly { readonly name?: StaffName }[],
): (layer: Layer) => string {
  const { t } = useTranslation(['editor', 'music'])
  const names = useStaffNames(staves)
  const title = useStaffTitle()
  return useCallback(
    (layer) =>
      isSingleStaff(layer)
        ? title(names[staffPlace(layer)], staffPlace(layer))
        : layer === 'chords'
          ? t('layers.chords')
          : t(layer === 'rh' ? 'music:view.upper' : 'music:view.lower'),
    [t, names, title],
  )
}

export const LayerNames = createContext<(layer: Layer) => string>((layer) => layer)

export const useSheetLayerName = (): ((layer: Layer) => string) => use(LayerNames)
