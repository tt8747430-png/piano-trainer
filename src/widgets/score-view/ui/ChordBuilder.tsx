import { cn, keepFocus } from '@piano/ui/lib'
import { Tabs } from '@base-ui/react/tabs'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useQualityName } from '@/shared/i18n'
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
} from '@piano/music'
import {
  bassesOf,
  BUILDER_ACCIDENTALS,
  builderChord,
  type BuilderChoice,
} from '../model/chord-builder'
import { TabPanel, Button } from '@piano/ui'
import { useFieldDocked } from './field-docked'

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
    <Button
      tone="ghost"
      pressed={pressed}
      label={label}
      onPointerDown={keepFocus}
      onClick={onChoose}
      className="min-w-0 px-1 font-score text-sm leading-none font-bold"
    >
      {children}
    </Button>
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

export function ChordBuilder({
  from,
  onChord,
  replaces,
  onWrite,
}: {
  from: BuilderChoice
  onChord: (chord: Chord) => void
  replaces: boolean
  onWrite: () => void
}) {
  const { t } = useTranslation(['editor', 'music'])
  const nameQuality = useQualityName()
  const [family, setFamily] = useState<ChordFamily>(() => chordFamily(from.quality))
  const choose = (next: Partial<BuilderChoice>) => {
    const choice = { ...from, ...next }
    const inversion = Math.min(choice.inversion, bassesOf(choice).length)
    onChord(builderChord({ ...choice, inversion }))
  }
  const root = note(from.letter, from.accidental)
  const [tab, setTab] = useState<Tab>('root')
  const tabLabel = { root: t('chord.root'), quality: t('chord.quality'), bass: t('chord.bass') }
  return (
    <Tabs.Root
      value={tab}
      onValueChange={(next: Tab) => setTab(next)}
      className={cn('flex flex-col gap-1', useFieldDocked() ? 'w-full' : 'w-80')}
    >
      <Tabs.List aria-label={t('chord.builder')} className="flex gap-1 px-1.5 line-b">
        {TABS.map((each) => (
          <Tabs.Tab
            key={each}
            value={each}
            onPointerDown={keepFocus}
            className="h-10 px-2.5 text-sm text-muted-foreground transition-colors duration-quick hover:duration-0 ease-out hover:text-foreground aria-selected:font-semibold aria-selected:text-foreground aria-selected:shadow-[inset_0_-2px_0_var(--foreground)] focus-visible:-outline-offset-3 pointer-coarse:h-11"
          >
            {tabLabel[each]}
          </Tabs.Tab>
        ))}
      </Tabs.List>
      <TabPanel value={tab} className="flex flex-col gap-0.5 pt-1">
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
              {BUILDER_ACCIDENTALS.map((accidental) => (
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
              className="-my-1.5 flex scroll-edges-x gap-1 overflow-x-auto overscroll-x-contain px-0.5 py-1.5 scrollbar-none"
            >
              {CHORD_FAMILIES.map((each) => (
                <Button
                  key={each}
                  tone="ghost"
                  pressed={family === each}
                  onPointerDown={keepFocus}
                  onClick={() => setFamily(each)}
                  size="compact"
                  className="shrink-0 text-xs"
                >
                  {t(`music:family.${each}`)}
                </Button>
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
                  label={nameQuality(quality)}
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
      </TabPanel>
      <div className="mt-1 flex justify-end border-t border-border px-0.5 pt-1">
        <Button onPointerDown={keepFocus} onClick={onWrite}>
          {t(replaces ? 'chord.replace' : 'chord.add')}
        </Button>
      </div>
    </Tabs.Root>
  )
}
