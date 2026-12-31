import { NONE_SHOWN, type ShownKeys } from '@piano/ui/music'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  imageSource,
  type LessonBlock as Block,
  type LessonLink,
  type LessonVariant,
} from '@/entities/lesson'
import { pieceById } from '@/entities/piece'
import {
  Piano,
  intervalExample,
  IntervalCard,
  ScaleExample,
  VoicingsExample,
  voicingShown,
} from '@/features/playback'
import { localText } from '@/shared/i18n'
import { createVisitState } from '@/shared/lib'
import { useLocale, unbroken } from '@piano/ui/lib'
import {
  C_MAJOR,
  noteFromParam,
  noteParam,
  rangeOf,
  type Midi,
  type ChordQuality,
  chordSymbol,
  PITCH_CLASSES,
  qualityRootSpelling,
} from '@piano/music'
import { voicingKeys } from '@/shared/lib/schedule'
import { styleVars, type BlockStyle } from '@/shared/lib/style'
import { isProgressionRow, placeExample } from '../model/chord-example'
import { isHeardFirst } from '../model/listen-sounds'
import { ChordExamples } from './ChordExamples'
import { LessonLinkRow } from './LessonLinkRow'
import { LessonTable } from './LessonTable'
import { NotesExample } from './NotesExample'
import { LessonText } from './LessonText'
import { ListenFirst } from './ListenFirst'
import { ChordRowExample, ProgressionExample } from './ProgressionExample'
import { PatternExample } from './PatternExample'
import { Choice, Group } from '@piano/ui'
import { BLOCK_STYLE_HOOK } from '../model/dom-hooks'

const gridSymbols = (quality: ChordQuality): string[] =>
  PITCH_CLASSES.map((pc) => chordSymbol({ root: qualityRootSpelling(pc, quality), quality }))

const SOUNDS_ONLY: (shown: ShownKeys) => void = () => {}

function OwnKeys({
  first = NONE_SHOWN,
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
      <Piano place="example" {...shown} range={within && rangeOf(within)} />
    </div>
  )
}

function LinkCard({ title, target }: { title: string; target: LessonLink }) {
  return (
    <Group list>
      <li>
        <LessonLinkRow title={title} target={target} />
      </li>
    </Group>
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
      <p role="status" className="flex flex-col text-base">
        <span className="font-semibold">{unbroken(localText(variant.caption, locale))}</span>
        {variant.text ? (
          <span className="text-muted-foreground">{unbroken(localText(variant.text, locale))}</span>
        ) : null}
      </p>
    </div>
  )
}

export function StyledBlock({
  style,
  children,
}: {
  style: BlockStyle | null | undefined
  children: ReactNode
}) {
  if (!style) return children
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
  return <StyledBlock style={props.block.style}>{body}</StyledBlock>
}

function BlockBody({ block }: { block: Exclude<Block, { kind: 'question' }> }) {
  const { t } = useTranslation(['learn', 'music'])
  const locale = useLocale()
  switch (block.kind) {
    case 'text':
      return (
        <p>
          {block.lead ? <strong>{unbroken(localText(block.lead, locale))} </strong> : null}
          <LessonText text={block.text} />
        </p>
      )
    case 'subheading':
      return <h3 className="part-title mt-2">{unbroken(localText(block.text, locale))}</h3>
    case 'bullets':
      return (
        <ul className="flex max-w-[65ch] list-disc flex-col gap-2 ps-6 text-pretty marker:text-muted-foreground in-data-block-style:marker:text-current/70">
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
              className="grid max-w-[65ch] grid-cols-[1.75rem_minmax(0,1fr)] text-pretty [counter-increment:step] before:pe-2 before:text-right before:text-muted-foreground in-data-block-style:before:text-current/70 before:tabular-nums before:content-[counter(step)'.']"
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
          <p className="text-xl font-semibold text-balance">
            {unbroken(localText(block.rule, locale))}
          </p>
          <p className="text-base text-muted-foreground">
            <LessonText text={block.text} />
          </p>
        </div>
      ) : (
        <aside className="flex max-w-[65ch] flex-col gap-1 self-start rounded-control bg-muted px-4 py-3">
          <span className="text-xs font-semibold text-muted-foreground ">{t('example.note')}</span>
          <span className="text-base/[1.45]">
            <LessonText text={block.text} />
          </span>
        </aside>
      )
    case 'variants':
      return <VariantsBlock variants={block.variants} />
    case 'chords':
      return !block.melody && isProgressionRow(block.symbols, block.apart) ? (
        <ChordRowExample symbols={block.symbols} />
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
          bass={block.bass}
          clef={block.clef}
          meter={block.meter ?? '4/4'}
          musicKey={block.key ?? C_MAJOR}
        />
      )
    case 'voicings': {
      const [first] = block.voicings
      return (
        <OwnKeys
          {...(first
            ? { first: voicingShown(first, { key: block.key, satb: block.satb === true }) }
            : {})}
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
    case 'progression':
      return <ProgressionExample block={block} />
    case 'link':
      return <LinkCard title={unbroken(localText(block.title, locale))} target={block.target} />
    case 'image':
      return <ImageBlock src={block.src} alt={localText(block.alt, locale)} />
  }
}
