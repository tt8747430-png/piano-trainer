import { Button } from '@piano/ui'
import { declaration, written } from '../../model/code-of'
import { useLocale } from '@piano/ui/lib'
import { useTrainer } from '@/features/trainer'
import { TrainerBoard } from '@/widgets/player'
import { type About } from '@/entities/lesson'
import type { ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { keyParam, note } from '@piano/music'
import { RichText, LearningStepHeader, RichTextEditor } from '@/widgets/document'
import { SaveProgressionSheet, ProgressionPractice } from '@/widgets/progression'
import { Live, Show, Specimen } from '../Specimen'

const C_MAJOR = { tonic: note('C'), minor: false }
const LINE = { p: 'I vi IV V', key: keyParam(C_MAJOR) }
const START: ComponentProps<typeof SaveProgressionSheet>['start'] = {
  name: '',
  line: LINE.p,
  key: LINE.key,
}
const nothing = () => undefined

const SCALES: ComponentProps<typeof TrainerBoard>['asks'] = {
  kind: 'scales',
  kinds: ['major', 'natural'],
  descending: false,
}
const RECORD = { answered: nothing, ran: nothing }

const TRAINER_LINE = declaration(
  (print) =>
    `const trainer = useTrainer(${print(SCALES)}, ${print({ record: RECORD, rounds: 10 })})`,
  useTrainer,
)

function Quiz() {
  const trainer = useTrainer(SCALES, { record: RECORD, rounds: 10 })
  return (
    <Show wide>
      <TrainerBoard trainer={written(trainer, 'trainer', TRAINER_LINE)} asks={SCALES} />
    </Show>
  )
}

const inBoth = (text: string) => ({ en: text, ru: text })

function useExampleAbout(): About {
  const { t } = useTranslation('design')
  return [
    {
      heading: inBoth(t('words.lessonOne')),
      blocks: [
        { kind: 'text', text: inBoth(t('words.middleC')) },
        { kind: 'notes', clef: 'treble', notes: 'C4/4' },
      ],
      takeaway: inBoth(t('words.middleCShort')),
    },
  ]
}

function Writing() {
  const { t } = useTranslation('design')
  const locale = useLocale()
  const about = useExampleAbout()
  return (
    <Show wide>
      <RichTextEditor initial={about} locale={locale} label={t('words.about')} onChange={nothing} />
    </Show>
  )
}

export function Lessons() {
  const { t } = useTranslation('design')
  const about = useExampleAbout()
  return (
    <>
      <Specimen name="RichText">
        <Show wide>
          <RichText sections={about} />
        </Show>
      </Specimen>
      <Specimen name="RichTextEditor">
        <Writing />
      </Specimen>
      <Specimen name="LearningStepHeader">
        <Show wide>
          <LearningStepHeader step="scale:major" />
        </Show>
      </Specimen>
      <Specimen name="ProgressionPractice">
        <Show wide>
          <ProgressionPractice musicKey={C_MAJOR} inPlayer={LINE} />
        </Show>
      </Specimen>
      <Specimen name="SaveProgressionSheet">
        <Live start={false}>
          {(open: boolean, set) => (
            <>
              <Button tone="outline" onClick={() => set(true)}>
                {t('words.open')}
              </Button>
              <SaveProgressionSheet open={open} start={START} onKept={nothing} onOpenChange={set} />
            </>
          )}
        </Live>
      </Specimen>
      <Specimen name="TrainerBoard">
        <Quiz />
      </Specimen>
    </>
  )
}
