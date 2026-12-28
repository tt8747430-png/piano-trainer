import { Picker, Row } from '@piano/ui'
import { chosenOf, pickOf, type PlayerBarChoice } from '../model/player-bar'

export function ChoiceRow({ choice }: { choice: PlayerBarChoice }) {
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
