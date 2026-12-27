import { describe, expect, it } from 'vitest'
import type { ErrorReporter } from '@/shared/api/errors'
import { FEEDBACK_PREFIX } from './feedback'
import { createErrorReports } from './reports'

function heard() {
  const sent: string[] = []
  const port: ErrorReporter = {
    report: ({ message }) => {
      sent.push(message)
      return Promise.resolve({ ok: true, value: undefined })
    },
  }
  return { sent, port }
}

describe('createErrorReports', () => {
  it('sends an automatic report while the switch is on', () => {
    const { sent, port } = heard()
    createErrorReports(port, () => true).report(new Error('Engraving broke'), '/songs')
    expect(sent).toEqual(['Engraving broke'])
  })

  it('sends no automatic report while the switch is off, and still sends written feedback', () => {
    const { sent, port } = heard()
    const reports = createErrorReports(port, () => false)
    reports.report(new Error('Engraving broke'), '/songs')
    void reports.sendFeedback('The metronome skips a beat', '/settings/feedback')
    expect(sent).toEqual([`${FEEDBACK_PREFIX}The metronome skips a beat`])
  })

  it('reads the switch at each report, so turning it off stops the next one', () => {
    const { sent, port } = heard()
    let on = true
    const reports = createErrorReports(port, () => on)
    reports.report(new Error('First'), '/')
    on = false
    reports.report(new Error('Second'), '/')
    expect(sent).toEqual(['First'])
  })

  it('sends written feedback even after the run’s automatic reports are used up', () => {
    const { sent, port } = heard()
    const reports = createErrorReports(port, () => true)
    for (let n = 0; n < 12; n += 1) reports.report(new Error(`Error ${n}`), '/')
    void reports.sendFeedback('Still here', '/settings/feedback')
    expect(sent.at(-1)).toBe(`${FEEDBACK_PREFIX}Still here`)
  })
})
