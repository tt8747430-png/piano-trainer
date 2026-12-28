import { use, useCallback, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { EngravingCount } from './engraving-count'

export function SheetStatus({ children }: { children: ReactNode }) {
  const { t } = useTranslation('music')
  const waiting = useRef(0)
  const [busy, setBusy] = useState(false)
  const count = useCallback((by: 1 | -1) => {
    waiting.current += by
    setBusy(waiting.current > 0)
  }, [])
  if (use(EngravingCount)) return children
  return (
    <EngravingCount value={count}>
      <p role="status" className="sr-only">
        {busy ? t('sheet.loading') : null}
      </p>
      {children}
    </EngravingCount>
  )
}
