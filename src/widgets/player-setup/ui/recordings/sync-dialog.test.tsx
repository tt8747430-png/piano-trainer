import { beforeAll, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { UNSYNCED } from '@/entities/recording'
import { allLocalesReady } from '@/shared/i18n'
import { SyncDialog } from './SyncDialog'

beforeAll(allLocalesReady)

it('says what each switched-off button waits for', async () => {
  const recording = { id: 'one', name: 'One', src: 'device:one', sync: UNSYNCED }
  await render(
    <SyncDialog
      recording={recording}
      bars={[1, 2]}
      onSave={() => undefined}
      onClose={() => undefined}
    />,
  )
  for (const [name, why] of [
    ['Tap bar 1', 'Play the recording first.'],
    ['Remove marker', 'Choose a marker first.'],
    ['Reset sync', 'No markers yet.'],
  ] as const)
    await expect.element(page.getByRole('button', { name })).toHaveAccessibleDescription(why)
})
