import { useTranslation } from 'react-i18next'
import { Choice, NumberEntry, Picker, PickerList, Stepper } from '@piano/ui'
import { Checkbox } from '@piano/ui/primitives/checkbox'
import { Slider } from '@piano/ui/primitives/slider'
import { Switch } from '@piano/ui/primitives/switch'
import { Live, Specimen } from '../Specimen'

const HANDS = ['both', 'right', 'left'] as const
type Hands = (typeof HANDS)[number]
const FIRST: Hands = 'both'

export function Choices() {
  const { t } = useTranslation('design')
  const hands = HANDS.map((value) => ({ value, label: t(`hands.${value}`) }))
  return (
    <>
      <Specimen name="Choice" about={t('about.Choice')}>
        {(['segmented', 'chips', 'tiles', 'rows'] as const).map((look) => (
          <Live key={look} start={FIRST} wide>
            {(value, set) => (
              <Choice
                look={look}
                columns={look === 'tiles' ? 3 : undefined}
                label={t('words.hands')}
                options={hands}
                value={value}
                onChange={set}
              />
            )}
          </Live>
        ))}
      </Specimen>
      <Specimen name="Picker" about={t('about.Picker')}>
        <Live start={FIRST}>
          {(value, set) => (
            <Picker label={t('words.hands')} options={hands} value={value} onChange={set} />
          )}
        </Live>
      </Specimen>
      <Specimen name="Switch" about={t('about.Switch')}>
        <Live start={true}>
          {(on, set) => (
            <Switch aria-label={t('words.countIn')} checked={on} onCheckedChange={set} />
          )}
        </Live>
      </Specimen>
      <Specimen name="Checkbox" about={t('about.Checkbox')}>
        <Live start={true}>
          {(on, set) => (
            <Checkbox aria-label={t('words.countIn')} checked={on} onCheckedChange={set} />
          )}
        </Live>
      </Specimen>
      <Specimen name="Slider" about={t('about.Slider')}>
        <Live start={70}>
          {(value, set) => (
            <Slider
              aria-label={t('words.volume')}
              className="w-72"
              value={value}
              min={0}
              max={100}
              onValueChange={(next) => set(Number(next))}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="Stepper" about={t('about.Stepper')}>
        <Live start={4}>
          {(value, set) => (
            <Stepper label={t('words.bars')} value={value} min={1} max={16} onChange={set} />
          )}
        </Live>
      </Specimen>
      <Specimen name="NumberEntry" about={t('about.NumberEntry')}>
        <Live start={96}>
          {(value, set) => (
            <NumberEntry
              label={t('words.tempo')}
              value={value}
              min={30}
              max={240}
              decrease={t('words.slower')}
              increase={t('words.faster')}
              onChange={set}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="PickerList" about={t('about.PickerList')}>
        <Live start={FIRST} wide>
          {(value, set) => (
            <PickerList
              label={t('words.hands')}
              groups={[{ options: hands }]}
              chosen={(each) => each === value}
              onChoose={set}
            />
          )}
        </Live>
      </Specimen>
    </>
  )
}
