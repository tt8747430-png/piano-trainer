import { unbroken, useLocale } from '@piano/ui/lib'
import { localText } from '@/shared/i18n'
import { figureBook, isLeftFigureId, isRightFigureId } from '../model/figure-book'

interface Hands {
  readonly rh?: string | undefined
  readonly lh?: string | undefined
}

export function useFigureNames(): (hands: Hands) => Hands {
  const locale = useLocale()
  return ({ rh, lh }) => ({
    rh: isRightFigureId(rh) ? unbroken(localText(figureBook().rh.get(rh).name, locale)) : undefined,
    lh: isLeftFigureId(lh) ? unbroken(localText(figureBook().lh.get(lh).name, locale)) : undefined,
  })
}
