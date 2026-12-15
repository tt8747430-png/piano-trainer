import AxeBuilder from '@axe-core/playwright'
import { test as base, expect, type Page } from '@playwright/test'
import { SETTINGS_VERSION } from '../src/entities/settings/model/store'

export const test = base.extend({
  page: async ({ page }, provide) => {
    await page.addInitScript((version) => {
      if (!localStorage.getItem('pt-settings'))
        localStorage.setItem('pt-settings', JSON.stringify({ state: { welcomed: true }, version }))
    }, SETTINGS_VERSION)
    await provide(page)
  },
})

export async function violations(page: Page) {
  await page.waitForFunction(() =>
    document.getAnimations().every((animation) => {
      const end = animation.effect?.getComputedTiming().endTime
      return animation.playState !== 'running' || typeof end !== 'number' || end > 2000
    }),
  )
  const { violations: found } = await new AxeBuilder({ page }).analyze()
  return found
    .filter((each) => each.impact === 'serious' || each.impact === 'critical')
    .map((each) => ({
      rule: each.id,
      targets: each.nodes.slice(0, 3).map((node) => node.target.join(' ')),
    }))
}

export { expect }
