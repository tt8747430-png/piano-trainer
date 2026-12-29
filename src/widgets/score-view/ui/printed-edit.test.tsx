import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { readDraft } from '@/entities/piece'
import { createEditorStore, ScoreEditorContext, stillEditor } from '@/features/edit-score'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import '@/styles/index.css'
import { PrintedEdit } from './PrintedEdit'

it('opens the palette at the group of the printed sign that is pressed', async () => {
  await page.viewport(1280, 800)
  const store = createEditorStore(
    readDraft({ key: 'C', meter: '4/4', tempo: 120, pattern: 'r1', lines: ['{verse} C'] }),
    () => undefined,
  )
  const settings = createSettingsStore()
  const openNotations = vi.fn()
  const editor = stillEditor(store, { field: null, openField: () => undefined })
  await render(
    <SettingsStoreProvider store={settings}>
      <ScoreEditorContext value={{ ...editor, view: { ...editor.view, openNotations } }}>
        <PrintedEdit printed={{ kind: 'time', bar: 0 }} trigger={<button>4/4</button>} />
      </ScoreEditorContext>
    </SettingsStoreProvider>,
  )
  await page.getByRole('button', { name: '4/4' }).click()
  expect(settings.getState().paletteCategory).toBe('time')
  expect(openNotations).toHaveBeenCalledOnce()
})
