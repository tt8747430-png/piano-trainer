import { PlayableExample } from '@piano/ui/music'
import { NO_KEYS, type ShownKeys } from '@piano/ui/music'
import { Link } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  imageSource,
  readProgression,
  type LessonBlock as Block,
  type LessonLink,
  type LessonVariant,
} from '@/entities/lesson'
import { pieceById } from '@/entities/piece'
import {
  ExampleKeyboard,
  intervalExample,
  IntervalCard,
  NotesExample,
  PlayableProgression,
  ProgressionFunctions,
  symbolsRow,
  progressionRow,
  ProgressionStaff,
  ProgressionPlayButton,
  ScaleExample,
  VoicingsExample,
  voicingShown,
} from '@/features/playback'
import { localText } from '@/shared/i18n'
import { createVisitState } from '@/shared/lib'
import { cn, useLocale } from '@piano/ui/lib'
import { C_MAJOR, keyParam, noteFromParam, noteParam, numeralsParam, type Midi } from '@piano/music'
import { voicingKeys } from '@/shared/lib/schedule'
import { styleVars, type BlockStyle } from '@/shared/lib/style'
import { isProgressionRow, placeExample } from '../model/chord-example'
import { gridSymbols } from '../model/chord-grid'
import { isHeardFirst } from '../model/listen-sounds'
import { ChordExamples } from './ChordExamples'
import { LessonLinkRow } from './LessonLinkRow'
import { LessonTable } from './LessonTable'
import { LessonText } from './LessonText'
import { ListenFirst } from './ListenFirst'
import { PatternExample } from './PatternExample'
import { ButtonLink, Choice } from '@piano/ui'
import { BLOCK_STYLE_HOOK } from '../model/dom-hooks'

const SOUNDS_ONLY: (shown: ShownKeys) => void = () => {}

function OwnKeys({
  first = NO_KEYS,
  within,
  children,
}: {
  first?: ShownKeys
  within?: readonly Midi[]
  children: (onShow: (shown: ShownKeys) => void) => ReactNode
}) {
  const [shown, setShown] = useState(first)
  return (
    <div className="flex flex-col gap-3">
      {children(setShown)}
      <ExampleKeyboard shown={shown} within={within} />
    </div>
  )
}

function LinkCard({ title, target }: { title: string; target: LessonLink }) {
  return (
    <ul className="[&_a]:min-h-15 [&_a]:px-0 [&_[data-slot=icon-tile]_svg]:size-5">
      <li>
        <LessonLinkRow title={title} target={target} />
      </li>
    </ul>
  )
}

const useChosen = createVisitState<number>()

function VariantsBlock({ variants }: { variants: readonly LessonVariant[] }) {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const [chosen, setChosen] = useChosen(JSON.stringify(variants), 0)
  const variant = variants[chosen] ?? variants[0]
  if (!variant) return null
  const options = variants.map((each, at) => ({ value: at, label: localText(each.label, locale) }))
  const choice =
    variants.length === 2 ? (
      <Choice label={t('variants')} value={chosen} options={options} onChange={setChosen} />
    ) : (
      <Choice
        look="chips"
        label={t('variants')}
        value={chosen}
        options={options}
        onChange={setChosen}
      />
    )
  return (
    <div className="flex flex-col gap-3">
      {choice}
      <LessonBlock key={chosen} block={variant.example} />
      <p aria-live="polite" className="flex flex-col text-base">
        <span className="font-semibold">{localText(variant.caption, locale)}</span>
        {variant.text ? (
          <span className="text-muted-foreground">{localText(variant.text, locale)}</span>
        ) : null}
      </p>
    </div>
  )
}

export function StyledBlock({ style, children }: { style: BlockStyle; children: ReactNode }) {
  return (
    <div {...BLOCK_STYLE_HOOK.on()} style={styleVars(style)}>
      {children}
    </div>
  )
}

function ImageBlock({ src, alt }: { src: string; alt: string }) {
  const shown = imageSource(src)
  if (!shown) return null
  return (
    <figure>
      <img src={shown} alt={alt} loading="lazy" className="w-full rounded-card object-cover" />
    </figure>
  )
}

export function LessonBlock(props: { block: Exclude<Block, { kind: 'question' }> }) {
  const { block } = props
  const example = <BlockBody {...props} />
  const body = isHeardFirst(block) ? <ListenFirst block={block}>{example}</ListenFirst> : example
  return props.block.style ? <StyledBlock style={props.block.style}>{body}</StyledBlock> : body
}

function BlockBody({ block }: { block: Exclude<Block, { kind: 'question' }> }) {
  const { t } = useTranslation(['learn', 'music'])
  const locale = useLocale()
  switch (block.kind) {
    case 'text':
      return (
        <p>
          {block.lead ? <strong>{localText(block.lead, locale)} </strong> : null}
          <LessonText text={block.text} />
        </p>
      )
    case 'subheading':
      return (
        <h3 className="mt-2 font-sans text-lg/[normal] font-bold text-balance">
          {localText(block.text, locale)}
        </h3>
      )
    case 'bullets':
      return (
        <ul className="flex max-w-[65ch] list-disc flex-col gap-2 ps-6 text-pretty marker:text-muted-foreground">
          {block.bullets.map((bullet) => (
            <li key={bullet.en}>
              <LessonText text={bullet} />
            </li>
          ))}
        </ul>
      )
    case 'table':
      return <LessonTable rows={block.rows} />
    case 'steps':
      return (
        <ol className="flex flex-col gap-2 ps-2 [counter-reset:step]">
          {block.steps.map((step) => (
            <li
              key={step.en}
              className="grid max-w-[65ch] grid-cols-[1.75rem_minmax(0,1fr)] text-pretty [counter-increment:step] before:pe-2 before:text-right before:text-muted-foreground before:tabular-nums before:content-[counter(step)'.']"
            >
              <span>
                <LessonText text={step} />
              </span>
            </li>
          ))}
        </ol>
      )
    case 'note':
      return block.rule ? (
        <div className="flex flex-col gap-1 card p-4">
          <p className="text-xl font-semibold text-balance">{localText(block.rule, locale)}</p>
          <p className="text-base text-muted-foreground">
            <LessonText text={block.text} />
          </p>
        </div>
      ) : (
        <aside className="flex max-w-[65ch] flex-col gap-0.5 self-start rounded-control bg-muted px-4 py-3">
          <span className="text-xs font-bold tracking-caps text-muted-foreground uppercase">
            {t('example.note')}
          </span>
          <span className="text-base/[1.45]">
            <LessonText text={block.text} />
          </span>
        </aside>
      )
    case 'variants':
      return <VariantsBlock variants={block.variants} />
    case 'chords':
      return !block.melody && isProgressionRow(block.symbols, block.apart) ? (
        <PlayableProgression chords={symbolsRow(block.symbols)} onShow={SOUNDS_ONLY}>
          <PlayableExample play={<ProgressionPlayButton variant="outline" />}>
            <ProgressionStaff />
          </PlayableExample>
        </PlayableProgression>
      ) : (
        <ChordExamples symbols={block.symbols} melody={block.melody} onShow={SOUNDS_ONLY} />
      )
    case 'grid': {
      const symbols = gridSymbols(block.quality)
      const [first] = symbols
      return (
        <OwnKeys
          {...(first ? { first: placeExample(first) } : {})}
          within={symbols.flatMap((symbol) => placeExample(symbol).keys)}
        >
          {(onShow) => <ChordExamples symbols={symbols} onShow={onShow} />}
        </OwnKeys>
      )
    }
    case 'scale':
      return <ScaleExample root={noteParam(block.root)} kind={block.scale} />
    case 'interval': {
      const root = noteParam(block.root)
      return (
        <OwnKeys first={intervalExample(noteFromParam(root), block.interval).shown}>
          {(onShow) => <IntervalCard root={root} name={block.interval} onShow={onShow} />}
        </OwnKeys>
      )
    }
    case 'notes':
      return (
        <NotesExample
          notes={block.notes}
          {...(block.bass ? { bass: block.bass } : {})}
          clef={block.clef}
          meter={block.meter ?? '4/4'}
          keyParam={keyParam(block.key ?? C_MAJOR)}
          onShow={SOUNDS_ONLY}
        />
      )
    case 'voicings': {
      const [first] = block.voicings
      return (
        <OwnKeys
          {...(first ? { first: voicingShown(first, block.key) } : {})}
          within={block.voicings.flatMap(({ hands }) => voicingKeys(hands))}
        >
          {(onShow) => (
            <VoicingsExample
              voicings={block.voicings}
              musicKey={block.key}
              satb={block.satb === true}
              onShow={onShow}
            />
          )}
        </OwnKeys>
      )
    }
    case 'pattern': {
      const piece = pieceById(block.piece)
      if (!piece) throw new RangeError(`A lesson plays a pattern over "${block.piece}": no piece`)
      return <PatternExample pattern={block.pattern} piece={piece} onShow={SOUNDS_ONLY} />
    }
    case 'progression': {
      const { numerals, key, size } = readProgression(block)
      const motion = block.show === 'motion'
      return (
        <PlayableProgression
          chords={progressionRow(numerals, key, size)}
          musicKey={key}
          onShow={SOUNDS_ONLY}
        >
          <ProgressionStaff />
          <ProgressionFunctions />
          <div className={cn('flex items-center gap-2', motion && 'flex-wrap')}>
            <ProgressionPlayButton
              variant="outline"
              {...(motion ? { label: t('music:harmony.playChain') } : {})}
            />
            <ButtonLink
              variant="outline"
              className="h-auto min-h-11 min-w-0 shrink px-4 py-1.5 whitespace-normal"
              render={
                <Link
                  to="/practice/progressions/line"
                  search={{
                    key: keyParam(key),
                    p: numeralsParam(numerals),
                    size,
                  }}
                />
              }
            >
              {t('example.inProgressions')}
              <ArrowUpRight aria-hidden data-icon="inline-end" />
            </ButtonLink>
          </div>
        </PlayableProgression>
      )
    }
    case 'link':
      return <LinkCard title={localText(block.title, locale)} target={block.target} />
    case 'image':
      return <ImageBlock src={block.src} alt={localText(block.alt, locale)} />
  }
}
