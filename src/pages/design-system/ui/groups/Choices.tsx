import { cn } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import {
  Checkbox,
  Choice,
  ColourChoice,
  PAINT,
  PAINTS,
  type Paint,
  Picker,
  Slider,
  Stepper,
} from '@piano/ui'
import { Switch } from '@piano/ui/primitives/switch'
import { Live, Specimen } from '../Specimen'

const HANDS = ['both', 'right', 'left'] as const
type Hands = (typeof HANDS)[number]
const FIRST: Hands = 'both'
const COLOUR: Paint = 'sky'
const BOTH: Hands[] = [FIRST]
const percent = (value: number) => `${value}%`

export function Choices() {
  const { t } = useTranslation('design')
  const { t: common } = useTranslation('common')
  const hands = HANDS.map((value) => ({ value, label: t(`hands.${value}`) }))
  return (
    <>
      <Specimen name="Choice">
        <Live start={FIRST} wide>
          {(value, set) => (
            <Choice label={t('words.hands')} options={hands} value={value} onChange={set} />
          )}
        </Live>
        {(['segments', 'chips', 'tiles', 'cards', 'rows'] as const).map((look) => (
          <Live key={look} start={FIRST} wide title={t(`looks.${look}`)}>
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
        <Live start={BOTH} wide title={t('shows.several')}>
          {(value, set) => (
            <Choice
              multiple
              look="chips"
              label={t('words.hands')}
              options={hands}
              value={value}
              onChange={set}
            />
          )}
        </Live>
        {(['under', 'beside', 'fold'] as const).map((field) => (
          <Live key={field} start={FIRST} wide title={t(`looks.${field}`)}>
            {(value, set) => (
              <Choice
                field={field}
                label={t('words.hands')}
                info={t('words.titleNote')}
                options={hands}
                value={value}
                onChange={set}
              />
            )}
          </Live>
        ))}
      </Specimen>
      <Specimen name="ColourChoice">
        <Live start={COLOUR} wide>
          {(value, set) => (
            <ColourChoice
              label={t('words.colour')}
              value={value}
              onChange={set}
              colours={PAINTS.map((paint) => ({
                value: paint,
                label: common(`style.paints.${paint}`),
                swatch: cn(PAINT[paint].full, PAINT[paint].onFull),
              }))}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="Picker">
        <Live start={FIRST}>
          {(value, set) => (
            <Picker label={t('words.hands')} options={hands} value={value} onChange={set} />
          )}
        </Live>
        <Live start={BOTH} title={t('shows.several')}>
          {(value, set) => (
            <Picker<Hands>
              multiple
              label={t('words.hands')}
              options={hands}
              value={value}
              onChange={set}
            />
          )}
        </Live>
        {(['bare', 'quiet', 'title'] as const).map((look) => (
          <Live key={look} start={FIRST} title={t(`looks.${look}`)}>
            {(value, set) => (
              <Picker
                look={look}
                label={t('words.hands')}
                options={hands}
                value={value}
                onChange={set}
              />
            )}
          </Live>
        ))}
        <Live start={FIRST} wide title={t('looks.list')}>
          {(value, set) => (
            <Picker
              look="open"
              label={t('words.hands')}
              options={hands}
              value={value}
              onChange={set}
            />
          )}
        </Live>
        <Live start={FIRST} title={t('shows.inGroups')}>
          {(value, set) => (
            <Picker
              label={t('words.hands')}
              groups={[
                { label: t('words.hands'), options: hands.slice(0, 2) },
                { options: hands.slice(2) },
              ]}
              value={value}
              onChange={set}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="Switch">
        <Live start={true}>
          {(on, set) => (
            <Switch aria-label={t('words.countIn')} checked={on} onCheckedChange={set} />
          )}
        </Live>
      </Specimen>
      <Specimen name="Checkbox">
        <Live start={true}>
          {(on, set) => (
            <Checkbox aria-label={t('words.countIn')} checked={on} onCheckedChange={set} />
          )}
        </Live>
      </Specimen>
      <Specimen name="Slider">
        <Live start={70} wide>
          {(value, set) => (
            <Slider
              label={t('words.volume')}
              value={value}
              step={5}
              said={percent}
              onChange={set}
            />
          )}
        </Live>
        <Live start={80} wide title={t('shows.oneRow')}>
          {(value, set) => (
            <Slider
              layout="beside"
              label={t('words.volume')}
              value={value}
              step={5}
              said={percent}
              onChange={set}
            />
          )}
        </Live>
        <Live start={90} wide title={t('shows.withEnds')}>
          {(value, set) => (
            <Slider
              layout="beside"
              label={t('words.tempo')}
              value={value}
              min={40}
              max={200}
              start={40}
              end={200}
              onChange={set}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="Stepper">
        <Live start={4}>
          {(value, set) => (
            <Stepper label={t('words.bars')} value={value} min={1} max={16} onChange={set} />
          )}
        </Live>
        <Live start={96} title={t('shows.typed')}>
          {(value, set) => (
            <Stepper
              typed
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
    </>
  )
}
