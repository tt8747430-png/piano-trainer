import { Button } from '@piano/ui/primitives/button'
import { useTranslation } from 'react-i18next'
import {
  FilterChips,
  FilterChoice,
  FilteredNotice,
  FilterFoot,
  FilterGroup,
  FilterSheet,
} from '@piano/ui'
import { Live, Specimen } from '../Specimen'

const LEVELS = ['easy', 'hard'] as const
type Level = (typeof LEVELS)[number]
const CHOSEN: readonly Level[] = ['easy']

const switched = (on: readonly Level[], level: Level) =>
  on.includes(level) ? on.filter((each) => each !== level) : [...on, level]

export function Filters() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="FilterSheet">
        <Live start={CHOSEN}>
          {(on, set) => (
            <FilterSheet
              count={on.length}
              foot={(close) => (
                <FilterFoot
                  on={on.length > 0}
                  onClear={() => set([])}
                  show={t('words.show')}
                  onShow={close}
                />
              )}
            >
              <FilterGroup title={t('words.level')} list={false}>
                {LEVELS.map((level) => (
                  <FilterChoice
                    key={level}
                    pressed={on.includes(level)}
                    onPress={() => set(switched(on, level))}
                  >
                    {t(`words.${level}`)}
                  </FilterChoice>
                ))}
              </FilterGroup>
            </FilterSheet>
          )}
        </Live>
      </Specimen>
      <Specimen name="FilterChips">
        <Live start={LEVELS}>
          {(on: readonly Level[], set) => (
            <FilterChips
              chips={on.map((level) => ({
                id: level,
                name: t(`words.${level}`),
                off: () => set(switched(on, level)),
              }))}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="FilteredNotice">
        <Live start={true} wide>
          {(shown, set) =>
            shown ? (
              <FilteredNotice shown={4} hidden={20} onClear={() => set(false)} />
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
