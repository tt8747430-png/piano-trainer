import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useReportError } from './lib/report-error'

export type Problem = string | null

export function useAct(act: () => Problem | Promise<Problem>, done: () => void) {
  const { t } = useTranslation('common')
  const report = useReportError()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<Problem>(null)
  const run = async () => {
    setBusy(true)
    setProblem(null)
    try {
      const said = await act()
      if (said === null) done()
      else setProblem(said)
    } catch (thrown) {
      report(thrown, window.location.pathname)
      setProblem(t('actFailed'))
    }
    setBusy(false)
  }
  return { busy, problem, forget: () => setProblem(null), run: () => void run() }
}
