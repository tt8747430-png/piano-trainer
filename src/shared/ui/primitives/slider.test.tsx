import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Slider, SliderLabel } from './slider'

const thumbs = () => screen.getAllByRole('slider', { hidden: true })

describe('Slider', () => {
  it('draws one thumb for one number', () => {
    render(<Slider aria-label="Tempo" value={72} min={40} max={160} />)
    expect(thumbs()).toHaveLength(1)
    expect(thumbs()[0]).toHaveAttribute('aria-valuenow', '72')
  })

  it('draws a thumb per value for a range', () => {
    render(<Slider value={[20, 80]} />)
    expect(thumbs()).toHaveLength(2)
  })

  it('names its thumb by its label', () => {
    render(
      <Slider value={72} min={40} max={160}>
        <SliderLabel>Tempo</SliderLabel>
      </Slider>,
    )
    expect(thumbs()[0]).toHaveAttribute('aria-labelledby', screen.getByText('Tempo').id)
  })
})
