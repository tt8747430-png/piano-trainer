import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  CHORD_FAMILIES,
  chordFamily,
  LETTERS,
  note,
  noteName,
  printedChord,
  qualitiesIn,
  type Chord,
  type ChordFamily,
  printedNote,
} from '@/shared/lib/music'
import { bassesOf, WIZARD_ACCIDENTALS, wizardChord, type WizardChoice } from '../model/chord-wizard'

function Chip({
  pressed,
  label,
  onChoose,
  children,
}: {
  pressed: boolean
  label?: string
  onChoose: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      aria-label={label}
      title={label}
      onPointerDown={(event) => event.preventDefault()}
      onClick={onChoose}
      className="h-10 min-w-10 shrink-0 rounded-control border border-hairline bg-card px-2 font-display text-base font-semibold whitespace-nowrap text-card-foreground choice focus-visible:-outline-offset-3"
    >
      {children}
    </button>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex gap-1 overflow-x-auto overscroll-x-contain scrollbar-none"
    >
      {children}
    </div>
  )
}

const SIGNS = { [-1]: '♭', 0: '♮', 1: '♯' } as const

export function ChordWizard({
  from,
  onChord,
  onAdd,
}: {
  from: WizardChoice
  onChord: (chord: Chord) => void
  onAdd: () => void
}) {
  const { t } = useTranslation(['editor', 'music'])
  const [family, setFamily] = useState<ChordFamily>(() => chordFamily(from.quality))
  const choose = (next: Partial<WizardChoice>) => {
    const choice = { ...from, ...next }
    const inversion = Math.min(choice.inversion, bassesOf(choice).length)
    onChord(wizardChord({ ...choice, inversion }))
  }
  const root = note(from.letter, from.accidental)
  return (
    <div className="flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-1.5">
      <Row label={t('chord.root')}>
        {LETTERS.map((letter) => (
          <Chip key={letter} pressed={from.letter === letter} onChoose={() => choose({ letter })}>
            {letter}
          </Chip>
        ))}
      </Row>
      <Row label={t('chord.accidental')}>
        {WIZARD_ACCIDENTALS.map((accidental) => (
          <Chip
            key={accidental}
            pressed={from.accidental === accidental}
            label={t(
              `accidentals.${accidental === 1 ? 'sharp' : accidental === -1 ? 'flat' : 'natural'}`,
            )}
            onChoose={() => choose({ accidental })}
          >
            {SIGNS[accidental]}
          </Chip>
        ))}
      </Row>
      <Row label={t('chord.kind')}>
        {CHORD_FAMILIES.map((each) => (
          <Chip key={each} pressed={family === each} onChoose={() => setFamily(each)}>
            <span className="font-sans text-sm font-medium">{t(`music:family.${each}`)}</span>
          </Chip>
        ))}
      </Row>
      <Row label={t('chord.quality')}>
        {qualitiesIn(family).map((quality) => (
          <Chip
            key={quality}
            pressed={from.quality === quality}
            label={t(`music:quality.${quality}`)}
            onChoose={() => choose({ quality })}
          >
            {printedChord({ root, quality })}
          </Chip>
        ))}
      </Row>
      <div className="flex items-end gap-1">
        <div className="min-w-0 flex-1">
          <Row label={t('chord.bass')}>
            <Chip pressed={from.inversion === 0} onChoose={() => choose({ inversion: 0 })}>
              <span className="font-sans text-sm font-medium">{t('chord.rootBass')}</span>
            </Chip>
            {bassesOf(from).map((bass, at) => (
              <Chip
                key={noteName(bass)}
                pressed={from.inversion === at + 1}
                onChoose={() => choose({ inversion: at + 1 })}
              >
                /{printedNote(bass)}
              </Chip>
            ))}
          </Row>
        </div>
        <button
          type="button"
          onPointerDown={(event) => event.preventDefault()}
          onClick={onAdd}
          className="h-10 shrink-0 rounded-control bg-primary px-3 text-sm font-semibold text-primary-foreground transition-colors duration-150 hover:bg-primary/90"
        >
          {t('chord.add')}
        </button>
      </div>
    </div>
  )
}
