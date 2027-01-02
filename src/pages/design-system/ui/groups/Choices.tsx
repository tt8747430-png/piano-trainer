import { cn, formatPercent, useLocale } from '@piano/ui/lib'
import { Pencil } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  ActionMenu,
  Checkbox,
  Choice,
  PAINT,
  PAINTS,
  type Paint,
  Picker,
  Slider,
  Stepper,
} from '@piano/ui'
import { Switch } from '@piano/ui/primitives/switch'
import { declaration, written } from '../../model/code-of'
import { Live, Specimen } from '../Specimen'

const HANDS = ['both', 'right', 'left'] as const
type Hands = (typeof HANDS)[number]
const FIRST: Hands = 'both'
const COLOUR: Paint = 'sky'
const BOTH: Hands[] = [FIRST]

const PHRASES = [2, 4, 8, 16]
const LOCALE = declaration('const locale = useLocale()', useLocale)

export function Choices() {
  const { t } = useTranslation('design')
  const locale = useLocale()
  const percent = written(
    (value: number) => formatPercent(locale, value),
    '(value) => formatPercent(locale, value)',
    LOCALE,
    formatPercent,
  )
  const nameActions = [
    { key: 'edit', label: t('words.edit'), icon: Pencil, onSelect: () => undefined },
  ]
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
        {(['segments', 'chips', 'rows'] as const).map((look) => (
          <Live key={look} start={FIRST} wide title={t(`looks.${look}`)}>
            {(value, set) => (
              <Choice
                look={look}
                label={t('words.hands')}
                options={hands}
                value={value}
                onChange={set}
              />
            )}
          </Live>
        ))}
        <Live start={FIRST} wide title={t('shows.rowsWithMenu')}>
          {(value, set) => (
            <Choice
              look="rows"
              label={t('words.hands')}
              options={hands}
              value={value}
              onChange={set}
              controls={written(
                ({ label }: { label: string }) => (
                  <ActionMenu label={label} actions={nameActions} />
                ),
                (print) => `({ label }) => (
  <ActionMenu
    label={label}
    actions={${print(nameActions)}}
  />
)`,
                ActionMenu,
              )}
            />
          )}
        </Live>
        <Live start={FIRST} wide title={t('looks.tiles')}>
          {(value, set) => (
            <Choice
              look="tiles"
              columns={3}
              label={t('words.hands')}
              options={hands}
              value={value}
              onChange={set}
            />
          )}
        </Live>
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
        <Live start={FIRST} wide title={t('shows.withLabel')}>
          {(value, set) => (
            <Choice
              field
              label={t('words.hands')}
              info={t('words.titleNote')}
              options={hands}
              value={value}
              onChange={set}
            />
          )}
        </Live>
        <Live start={COLOUR} wide title={t('looks.swatches')}>
          {(value, set) => (
            <Choice
              look="swatches"
              label={t('words.colour')}
              value={value}
              onChange={set}
              options={PAINTS.map((paint) => ({
                value: paint,
                label: common(`style.paints.${paint}`),
                swatch: cn(PAINT[paint].full, PAINT[paint].onFull),
              }))}
            />
          )}
        </Live>
        <Live start={FIRST} wide title={t('shows.offAndWhy')}>
          {(value, set) => (
            <Choice
              field
              label={t('words.hands')}
              options={[
                { value: 'both', label: t('hands.both') },
                { value: 'right', label: t('hands.right') },
                { value: 'left', label: t('hands.left'), reason: t('words.oneStaff') },
              ]}
              value={value}
              onChange={set}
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
        <Live start={FIRST} title={t('shows.offAndWhy')}>
          {(value, set) => (
            <Picker
              label={t('words.hands')}
              reason={t('words.oneStaff')}
              options={hands}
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
        <Live start={15} wide title={t('shows.typed')}>
          {(value, set) => (
            <Slider
              label={t('words.margin')}
              unit={t('words.mm')}
              value={value}
              max={50}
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
        <Live start={60} title={t('shows.inWords')}>
          {(value, set) => (
            <Stepper
              label={t('words.volume')}
              value={value}
              min={0}
              max={100}
              step={10}
              format={percent}
              onChange={set}
            />
          )}
        </Live>
        <Live start={4} title={t('shows.fromList')}>
          {(value, set) => (
            <Stepper label={t('words.bars')} values={PHRASES} value={value} onChange={set} />
          )}
        </Live>
      </Specimen>
    </>
  )
}
