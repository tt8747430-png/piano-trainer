import { Picker, Row } from '@/shared/ui'
import { chosenOf, pickOf, type BandChoice } from '../model/band'

export function ChoiceRow({ choice }: { choice: BandChoice }) {
  return (
    <Row
      as="static"
      title={choice.label}
      info={choice.info}
      control={
        <Picker
          look="quiet"
          align="end"
          label={choice.label}
          value={chosenOf(choice)?.value ?? ''}
          options={choice.options}
          onChange={pickOf(choice)}
        />
      }
    />
  )
}
