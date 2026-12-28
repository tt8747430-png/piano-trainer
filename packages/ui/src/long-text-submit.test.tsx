import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { userEvent } from 'vitest/browser'
import { TextField } from './TextField'

function LongText({ onSubmit }: { onSubmit: () => void }) {
  const [value, setValue] = useState('')
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
    >
      <TextField label="Comment" rows={4} value={value} onChange={setValue} />
    </form>
  )
}

describe('a field of several lines', () => {
  it.each(['Meta', 'Control'])(
    'submits its form on %s and Enter, not on Enter alone',
    async (key) => {
      const onSubmit = vi.fn()
      const screen = await render(<LongText onSubmit={onSubmit} />)
      await screen.getByLabelText('Comment').click()
      await userEvent.keyboard('{Enter}')
      expect(onSubmit).not.toHaveBeenCalled()
      await userEvent.keyboard(`{${key}>}{Enter}{/${key}}`)
      expect(onSubmit).toHaveBeenCalledOnce()
    },
  )
})
