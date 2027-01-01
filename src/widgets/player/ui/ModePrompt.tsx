import type { TFunction } from 'i18next'
import { ArrowDown, ArrowUp, Check, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, formatPercent, useLocale, useNoteSpelling } from '@piano/ui/lib'
import type { NoteSpeller, SpelledNote } from '@piano/music'
import type { AskedNotes, ModeFeedback } from '../model/mode-feedback'

export type Unaided = 'read' | 'memory' | 'hear' | 'ear'

function unaidedSentence(
  feedback: ModeFeedback,
  how: Unaided,
  t: TFunction<'player'>,
): string | null {
  switch (feedback.kind) {
    case 'play':
      return t(`prompt.${how}`)
    case 'not':
      return t(how === 'ear' ? 'prompt.listenAgain' : 'prompt.again')
    case 'octave':
      return t(`prompt.${feedback.way}`)
    default:
      return null
  }
}

function sentenceOf(feedback: ModeFeedback, t: TFunction<'player'>, spell: NoteSpeller): string {
  const names = (notes: readonly SpelledNote[] = []) => notes.map(spell).join(' ')
  const asked = ([first, second]: AskedNotes) =>
    second
      ? t('eachHand', { left: names(first.notes), right: names(second.notes) })
      : names(first.notes)
  switch (feedback.kind) {
    case 'follow':
    case 'comesIn':
      return t(`prompt.${feedback.kind}`)
    case 'play':
      return t('playThese', { notes: asked(feedback.notes) })
    case 'not':
      return t('notThat', { note: spell(feedback.note), notes: asked(feedback.notes) })
    case 'octave':
      return t(feedback.way === 'lower' ? 'octaveLower' : 'octaveHigher', {
        notes: asked(feedback.notes),
      })
    case 'right':
      return t('right')
    case 'finished':
      return feedback.score === 100
        ? t('finishedClean')
        : t('finishedScore', { score: feedback.score })
  }
}

const KEY = {
  lh: 'bg-hand-lh-wash border-hand-lh text-ink',
  rh: 'bg-hand-rh-wash border-hand-rh text-ink',
  both: 'bg-key-white border-input text-ink',
  wrong: 'bg-destructive border-destructive text-destructive-foreground',
} as const

const PRESSED = {
  lh: 'bg-hand-lh',
  rh: 'bg-hand-rh',
  both: 'bg-muted',
  wrong: '',
} as const

function NoteKey({
  look,
  pressed = false,
  children,
}: {
  look: keyof typeof KEY
  pressed?: boolean
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        'inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-control border border-b-4 px-2 leading-none low-phone:h-8 low-phone:min-w-8 @max-[17rem]:min-w-7 @max-[17rem]:px-1 @max-[17rem]:text-sm [&_svg]:size-4',
        KEY[look],
        pressed && ['translate-y-0.75 border-b', PRESSED[look]],
      )}
    >
      {children}
    </span>
  )
}

function Asked({ hands }: { hands: AskedNotes }) {
  const { t } = useTranslation('common')
  const spell = useNoteSpelling()
  return hands.map(({ hand, notes, got }) => (
    <span key={hand} className="inline-flex flex-wrap items-center gap-1">
      {hands.length > 1 ? (
        <span className="me-1 text-sm font-medium text-muted-foreground @max-[17rem]:hidden">
          {t(`handsShort.${hand}`)}
        </span>
      ) : null}
      {notes.map((note) => (
        <NoteKey key={spell(note)} look={hand} pressed={got.includes(note)}>
          {spell(note)}
        </NoteKey>
      ))}
    </span>
  ))
}

function Shown({ feedback, sentence }: { feedback: ModeFeedback; sentence: string }) {
  const { t } = useTranslation('player')
  const locale = useLocale()
  const spell = useNoteSpelling()
  switch (feedback.kind) {
    case 'follow':
    case 'comesIn':
      return (
        <span className="text-sm font-normal text-balance text-muted-foreground">{sentence}</span>
      )
    case 'play':
      return (
        <>
          <span className="@max-[17rem]:hidden">{t('prompt.play')}</span>
          <Asked hands={feedback.notes} />
        </>
      )
    case 'not':
      return (
        <>
          <NoteKey look="wrong" pressed>
            <X strokeWidth={3} />
            {spell(feedback.note)}
          </NoteKey>
          <span className="ms-1 @max-[17rem]:hidden">{t('prompt.play')}</span>
          <Asked hands={feedback.notes} />
        </>
      )
    case 'octave': {
      const Way = feedback.way === 'lower' ? ArrowDown : ArrowUp
      return (
        <>
          <span className="inline-flex items-center gap-1 text-destructive-text">
            <Way className="size-5" strokeWidth={2.5} />
            {t(`prompt.${feedback.way}`)}
          </span>
          <Asked hands={feedback.notes} />
        </>
      )
    }
    case 'right':
      return (
        <>
          <Check className="size-6 text-success" strokeWidth={3} />
          <span>{sentence}</span>
        </>
      )
    case 'finished':
      return (
        <>
          <Check className="size-6 shrink-0 text-success" strokeWidth={3} />
          <span className="hidden text-balance @min-[17rem]:inline">{sentence}</span>
          <span className="tabular-nums @min-[17rem]:hidden">
            {formatPercent(locale, feedback.score)}
          </span>
        </>
      )
  }
}

export function ModePrompt({
  feedback,
  unaided,
  className,
}: {
  feedback: ModeFeedback | null
  unaided?: Unaided | undefined
  className?: string
}) {
  const { t } = useTranslation('player')
  const spell = useNoteSpelling()
  const plain = feedback && unaided ? unaidedSentence(feedback, unaided, t) : null
  const sentence = plain ?? (feedback ? sentenceOf(feedback, t, spell) : '')
  return (
    <div className="@container">
      <p aria-live="polite" className="sr-only">
        {sentence}
      </p>
      <div
        aria-hidden
        className={cn(
          'flex min-h-11 flex-wrap items-center justify-center gap-x-2 gap-y-1 text-base font-semibold low-phone:min-h-9',
          className,
        )}
      >
        {plain ? (
          <span
            className={cn(
              feedback?.kind === 'play' ? 'text-muted-foreground' : 'text-destructive-text',
            )}
          >
            {plain}
          </span>
        ) : feedback ? (
          <Shown feedback={feedback} sentence={sentence} />
        ) : null}
      </div>
    </div>
  )
}
