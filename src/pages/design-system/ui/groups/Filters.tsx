import { Button } from '@piano/ui/primitives/button'
import { useTranslation } from 'react-i18next'
import { ActiveFilterChips, HiddenByFilters, FilterSheet, Choice } from '@piano/ui'
import { Live, Specimen } from '../Specimen'

const LEVELS = ['easy', 'hard'] as const
type Level = (typeof LEVELS)[number]
const ANY = 'any'

const switched = (on: readonly Level[], level: Level) =>
  on.includes(level) ? on.filter((each) => each !== level) : [...on, level]

export function Filters() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="FilterSheet">
        <Live<Level | typeof ANY> start={ANY}>
          {(level, set) => (
            <FilterSheet
              activeCount={level === ANY ? 0 : 1}
              resultLabel={t('words.show')}
              onClear={() => set(ANY)}
            >
              <Choice
                look="chips"
                field="fold"
                label={t('words.level')}
                value={level}
                options={[
                  { value: ANY, label: t('words.anyLevel') },
                  ...LEVELS.map((each) => ({ value: each, label: t(`words.${each}`) })),
                ]}
                onChange={set}
              />
            </FilterSheet>
          )}
        </Live>
      </Specimen>
      <Specimen name="ActiveFilterChips">
        <Live start={LEVELS}>
          {(on: readonly Level[], set) => (
            <ActiveFilterChips
              chips={on.map((level) => ({
                id: level,
                name: t(`words.${level}`),
                off: () => set(switched(on, level)),
              }))}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="HiddenByFilters">
        <Live start={true} wide>
          {(shown, set) =>
            shown ? (
              <HiddenByFilters shown={4} hidden={20} onClear={() => set(false)} />
            ) : (
              <Button variant="link" onClick={() => set(true)}>
                {t('words.showAgain')}
              </Button>
            )
          }
        </Live>
      </Specimen>
    </>
  )
}
