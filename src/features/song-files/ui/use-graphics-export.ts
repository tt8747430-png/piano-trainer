import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { PieceMusic } from '@/entities/piece'
import { say, sayWhile, useCreditSidesOf, type SheetCreditLines } from '@/shared/ui'
import { exportGraphics, type GraphicsFormat, type GraphicsNames } from '../model/export-graphics'

export function useGraphicsExport(): (
  music: PieceMusic,
  names: Omit<GraphicsNames, 'piano' | 'pianoShort' | 'credits'> & {
    readonly credits: SheetCreditLines
  },
  format: GraphicsFormat,
) => () => void {
  const { t } = useTranslation(['songs', 'music', 'common'])
  const making = useRef(false)
  const creditSides = useCreditSidesOf()
  return (music, names, format) =>
    function make() {
      if (making.current) return
      making.current = true
      const words = format === 'svg' ? 'Graphics' : 'Image'
      sayWhile(t(`songs:export.making${words}`))
      exportGraphics(
        music,
        {
          ...names,
          piano: t('music:sheet.staves.piano'),
          pianoShort: t('music:sheet.staves.pianoShort'),
          credits: creditSides(names.credits),
        },
        format,
      )
        .then(() => say(t(`songs:export.said${words}`)))
        .catch(() =>
          say(t(`songs:export.${format === 'svg' ? 'graphics' : 'image'}Failed`), {
            label: t('common:errors.retry'),
            onClick: make,
          }),
        )
        .finally(() => {
          making.current = false
        })
    }
}
