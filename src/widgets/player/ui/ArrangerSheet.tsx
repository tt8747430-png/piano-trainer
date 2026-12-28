import { Choice, Sheet, SheetContent, Group } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import {
  ARRANGER_NUMBERS,
  MAINS,
  type ArrangerNumber,
  type Into,
  type Main,
  type SectionMarks,
} from '@piano/music/arrangement'
import { ROMAN } from './marks-line'

type Pick<V extends string> = V | 'none'
const orNone = <V extends string>(value: V | null): Pick<V> => value ?? 'none'
const fromNone = <V extends string>(value: Pick<V>): V | null => (value === 'none' ? null : value)
const numbered = (value: ArrangerNumber | null) => (value === null ? 'none' : String(value))

export function ArrangerSheet({
  open,
  onOpenChange,
  name,
  marks,
  repeats,
  first,
  last,
  onChange,
}: {
  open: boolean
  onOpenChange(open: boolean): void
  name: string
  marks: SectionMarks
  repeats: number
  first: boolean
  last: boolean
  onChange(marks: SectionMarks): void
}) {
  const { t } = useTranslation('practice')
  const none = { value: 'none', label: t('chordPlayer.arranger.none') } as const
  const numberedOptions = (kind: 'intro' | 'ending') => [
    none,
    ...ARRANGER_NUMBERS.map((n) => ({
      value: String(n),
      label: t(`chordPlayer.arranger.${kind}`, { n: ROMAN[n] }),
    })),
  ]
  const readNumber = (value: string): ArrangerNumber | null => {
    const n = Number(value)
    return ARRANGER_NUMBERS.find((each) => each === n) ?? null
  }
  return (
    <Sheet laptop="popover" width="w-115" height={460} open={open} onOpenChange={onOpenChange}>
      <SheetContent aside="end" title={t('chordPlayer.arranger.title', { name })}>
        <div className="flex flex-col gap-6">
          {first ? (
            <Group surface="bare" tag="h3" title={t('chordPlayer.arranger.introLabel')}>
              <Choice
                label={t('chordPlayer.arranger.introLabel')}
                value={numbered(marks.intro)}
                options={numberedOptions('intro')}
                onChange={(value) => onChange({ ...marks, intro: readNumber(value) })}
              />
            </Group>
          ) : null}
          {Array.from({ length: repeats }, (_, pass) => {
            const title = t('chordPlayer.arranger.pass', { count: pass + 1, ordinal: true })
            return (
              <Group surface="bare" tag="h3" key={pass} title={title}>
                <Choice
                  label={title}
                  value={orNone<Main>(marks.mains[pass] ?? null)}
                  options={[none, ...MAINS.map((main) => ({ value: main, label: main }))]}
                  onChange={(value) =>
                    onChange({
                      ...marks,
                      mains: Array.from({ length: repeats }, (_, at) =>
                        at === pass ? fromNone<Main>(value) : (marks.mains[at] ?? null),
                      ),
                    })
                  }
                />
              </Group>
            )
          })}
          <Group surface="bare" tag="h3" title={t('chordPlayer.arranger.intoLabel')}>
            <Choice
              label={t('chordPlayer.arranger.intoLabel')}
              value={orNone<Into>(marks.into)}
              options={[
                none,
                { value: 'fill', label: t('chordPlayer.arranger.into.fill') },
                { value: 'break', label: t('chordPlayer.arranger.into.break') },
              ]}
              onChange={(value) => onChange({ ...marks, into: fromNone<Into>(value) })}
            />
          </Group>
          {last ? (
            <Group surface="bare" tag="h3" title={t('chordPlayer.arranger.endingLabel')}>
              <Choice
                label={t('chordPlayer.arranger.endingLabel')}
                value={numbered(marks.ending)}
                options={numberedOptions('ending')}
                onChange={(value) => onChange({ ...marks, ending: readNumber(value) })}
              />
            </Group>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  )
}
