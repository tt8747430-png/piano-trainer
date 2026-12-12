import { useId, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useRovingFocus } from '@/shared/lib'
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

function Cell({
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
      className="h-10 min-w-10 rounded-control px-1.5 font-display text-subhead leading-none font-bold whitespace-nowrap text-foreground transition-colors duration-quick hover:duration-0 ease-out hover:bg-foreground/5 aria-pressed:bg-foreground/8 focus-visible:-outline-offset-3 pointer-coarse:h-11"
    >
      {children}
    </button>
  )
}

function Grid({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="grid grid-cols-7 gap-0.5 px-0.5">
      {children}
    </div>
  )
}

const TABS = ['root', 'quality', 'bass'] as const

type Tab = (typeof TABS)[number]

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
  const [tab, setTab] = useState<Tab>('root')
  const tabLabel = { root: t('chord.root'), quality: t('chord.quality'), bass: t('chord.bass') }
  const tabs = useRef<HTMLDivElement>(null)
  const roving = useRovingFocus(tabs)
  const id = useId()
  const tabId = (each: Tab) => `${id}-${each}`
  const panelId = `${id}-panel`
  return (
    <div className="flex w-76 flex-col gap-1">
      <div
        ref={tabs}
        role="tablist"
        aria-label={t('chord.wizard')}
        onFocus={roving.onFocus}
        onKeyDown={roving.onKeyDown}
        className="flex gap-1 px-1.5 shadow-[inset_0_-1px_0_var(--hairline)]"
      >
        {TABS.map((each) => (
          <button
            key={each}
            id={tabId(each)}
            type="button"
            role="tab"
            aria-selected={tab === each}
            aria-controls={tab === each ? panelId : undefined}
            onPointerDown={(event) => event.preventDefault()}
            onClick={() => setTab(each)}
            className="h-10 px-2.5 text-sm text-muted-foreground transition-colors duration-quick hover:duration-0 ease-out hover:text-foreground aria-selected:font-semibold aria-selected:text-foreground aria-selected:shadow-[inset_0_-2px_0_var(--foreground)] focus-visible:-outline-offset-3 pointer-coarse:h-11"
          >
            {tabLabel[each]}
          </button>
        ))}
      </div>
      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={tabId(tab)}
        className="flex flex-col gap-0.5 pt-1"
      >
        {tab === 'root' ? (
          <>
            <Grid label={t('chord.root')}>
              {LETTERS.map((letter) => (
                <Cell
                  key={letter}
                  pressed={from.letter === letter}
                  onChoose={() => {
                    choose({ letter })
                    setTab('quality')
                  }}
                >
                  {letter}
                </Cell>
              ))}
            </Grid>
            <Grid label={t('chord.accidental')}>
              {WIZARD_ACCIDENTALS.map((accidental) => (
                <Cell
                  key={accidental}
                  pressed={from.accidental === accidental}
                  label={t(
                    `accidentals.${accidental === 1 ? 'sharp' : accidental === -1 ? 'flat' : 'natural'}`,
                  )}
                  onChoose={() => choose({ accidental })}
                >
                  {SIGNS[accidental]}
                </Cell>
              ))}
            </Grid>
          </>
        ) : tab === 'quality' ? (
          <>
            <div
              role="group"
              aria-label={t('chord.kind')}
              className="-my-1.5 flex gap-1 overflow-x-auto overscroll-x-contain px-0.5 py-1.5 scrollbar-none"
            >
              {CHORD_FAMILIES.map((each) => (
                <button
                  key={each}
                  type="button"
                  aria-pressed={family === each}
                  onPointerDown={(event) => event.preventDefault()}
                  onClick={() => setFamily(each)}
                  className="h-10 shrink-0 rounded-pill px-2.5 text-xs whitespace-nowrap text-muted-foreground transition-colors duration-quick hover:duration-0 ease-out hover:text-foreground aria-pressed:bg-foreground/8 aria-pressed:font-medium aria-pressed:text-foreground focus-visible:-outline-offset-3 pointer-coarse:h-11"
                >
                  {t(`music:family.${each}`)}
                </button>
              ))}
            </div>
            <div
              role="group"
              aria-label={t('chord.quality')}
              className="grid grid-cols-4 gap-0.5 px-0.5"
            >
              {qualitiesIn(family).map((quality) => (
                <Cell
                  key={quality}
                  pressed={from.quality === quality}
                  label={t(`music:quality.${quality}`)}
                  onChoose={() => {
                    choose({ quality })
                    setTab('bass')
                  }}
                >
                  {printedChord({ root, quality })}
                </Cell>
              ))}
            </div>
          </>
        ) : (
          <div
            role="group"
            aria-label={t('chord.bass')}
            className="grid grid-cols-4 gap-0.5 px-0.5"
          >
            <Cell pressed={from.inversion === 0} onChoose={() => choose({ inversion: 0 })}>
              <span className="font-sans text-sm font-medium">{t('chord.rootBass')}</span>
            </Cell>
            {bassesOf(from).map((bass, at) => (
              <Cell
                key={noteName(bass)}
                pressed={from.inversion === at + 1}
                onChoose={() => choose({ inversion: at + 1 })}
              >
                /{printedNote(bass)}
              </Cell>
            ))}
          </div>
        )}
      </div>
      <div className="mt-1 flex justify-end border-t border-hairline px-0.5 pt-1">
        <button
          type="button"
          onPointerDown={(event) => event.preventDefault()}
          onClick={onAdd}
          className="h-10 rounded-control bg-primary px-3.5 text-sm font-semibold text-primary-foreground transition-colors duration-quick hover:duration-0 hover:bg-primary/90 focus-visible:-outline-offset-3 pointer-coarse:h-11"
        >
          {t('chord.add')}
        </button>
      </div>
    </div>
  )
}
