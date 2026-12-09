import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { PieceMusic } from '@/entities/piece'
import { say, sayWhile, useCreditSidesOf, type SheetCreditLines } from '@/shared/ui'
import { exportGraphics, type GraphicsNames } from '../model/export-graphics'

export function useGraphicsExport(): (
  music: PieceMusic,
  names: Omit<GraphicsNames, 'piano' | 'pianoShort' | 'credits'> & {
    readonly credits: SheetCreditLines
  },
) => () => void {
  const { t } = useTranslation(['songs', 'music', 'common'])
  const making = useRef(false)
  const creditSides = useCreditSidesOf()
  return (music, names) =>
    function make() {
      if (making.current) return
      making.current = true
      sayWhile(t('songs:export.makingGraphics'))
      exportGraphics(music, {
        ...names,
        piano: t('music:sheet.staves.piano'),
        pianoShort: t('music:sheet.staves.pianoShort'),
        credits: creditSides(names.credits),
      })
        .then(() => say(t('songs:export.saidGraphics')))
        .catch(() =>
          say(t('songs:export.graphicsFailed'), {
            label: t('common:errors.retry'),
            onClick: make,
          }),
        )
        .finally(() => {
          making.current = false
        })
    }
}
