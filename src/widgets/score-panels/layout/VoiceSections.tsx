import { useTranslation } from 'react-i18next'
import { condenseGroupsOf } from '@/entities/piece'
import { NOTE_VOICES, type NoteVoice } from '@piano/music'
import type { StaffId } from '@piano/music/notation'
import { Checkbox, Choice, Group, Row } from '@piano/ui'
import { useListFormat } from '@piano/ui/lib'
import { CueFields } from './CueFields'
import { useLayoutEdit } from './layout-edit'
import { LayoutSection } from './LayoutSection'
import { useNamedStaves } from './use-named-staves'

export function VoicesShownSection() {
  const { t } = useTranslation('editor')
  const { format, change } = useLayoutEdit()
  const staves = useNamedStaves()
  const voices = format?.voices ?? {}
  const count = Object.keys(voices).length
  const shownOn = (staff: StaffId) => voices[staff] ?? NOTE_VOICES
  const show = (staff: StaffId, voice: NoteVoice, on: boolean) =>
    change({
      voices: {
        ...voices,
        [staff]: NOTE_VOICES.filter((each) =>
          each === voice ? on : shownOn(staff).includes(each),
        ),
      },
    })
  return (
    <LayoutSection
      id="voices"
      value={count === 0 ? t('layout.allVoices') : t('layout.someVoices', { count })}
    >
      <ul className="flex flex-col">
        {staves.map(({ staff, name }) => (
          <li key={staff} className="flex min-h-12 flex-wrap items-center gap-x-4 gap-y-1">
            <span className="min-w-0 flex-1">{name}</span>
            <div
              role="group"
              aria-label={t('layout.staffVoices', { staff: name })}
              className="flex gap-3"
            >
              {NOTE_VOICES.map((voice) => {
                const on = shownOn(staff).includes(voice)
                return (
                  <label
                    key={voice}
                    className="flex min-h-10 items-center gap-2 pointer-coarse:min-h-11"
                  >
                    <Checkbox
                      aria-label={t('layout.voiceShown', { n: voice })}
                      checked={on}
                      reason={on && shownOn(staff).length === 1 ? t('layout.lastVoice') : undefined}
                      onCheckedChange={(checked) => show(staff, voice, checked)}
                    />
                    <span aria-hidden className="tabular-nums">
                      {voice}
                    </span>
                  </label>
                )
              })}
            </div>
          </li>
        ))}
      </ul>
    </LayoutSection>
  )
}

const STEM_WAYS = ['up', 'down'] as const
type StemWay = (typeof STEM_WAYS)[number]
const standardStem = (voice: NoteVoice): StemWay => (voice % 2 === 1 ? 'up' : 'down')

export function StemsSection() {
  const { t } = useTranslation('editor')
  const { draft, changeRules } = useLayoutEdit()
  const stems = draft.notation?.voiceStems
  const turn = (voice: NoteVoice, way: StemWay) => {
    const { [voice]: _was, ...others } = stems ?? {}
    changeRules({ voiceStems: way === standardStem(voice) ? others : { ...others, [voice]: way } })
  }
  return (
    <LayoutSection id="stems" value={t(stems ? 'layout.stemsChanged' : 'layout.stemsStandard')}>
      {NOTE_VOICES.map((voice) => (
        <Choice
          field
          key={voice}
          label={t('layout.voiceStem', { n: voice })}
          value={stems?.[voice] ?? standardStem(voice)}
          options={STEM_WAYS.map((way) => ({ value: way, label: t(`layout.stemWays.${way}`) }))}
          onChange={(way) => turn(voice, way)}
        />
      ))}
    </LayoutSection>
  )
}

export function MultiRestsSection() {
  const { t } = useTranslation('editor')
  const { layout, change } = useLayoutEdit()
  return (
    <LayoutSection id="multiRests" value={t(layout.multiRests ? 'layout.on' : 'layout.off')}>
      <Group>
        <Row
          as="switch"
          title={t('layout.gatherEmptyBars')}
          checked={layout.multiRests}
          onCheckedChange={(multiRests) => change({ multiRests })}
        />
      </Group>
    </LayoutSection>
  )
}

export function CuesSection() {
  const { t } = useTranslation('editor')
  const { format, players } = useLayoutEdit()
  const [player] = players
  const count = format?.cues?.length ?? 0
  return (
    <LayoutSection id="cues" value={count > 0 ? String(count) : t('layout.off')}>
      {player ? <CueFields player={player} /> : null}
    </LayoutSection>
  )
}

export function CondensingSection() {
  const { t } = useTranslation('editor')
  const { draft, format, nameOf, change } = useLayoutEdit()
  const list = useListFormat()
  const condensed = format?.condense === true
  const groups = condenseGroupsOf(draft, format)
  return (
    <LayoutSection id="condensing" value={t(condensed ? 'layout.on' : 'layout.off')}>
      <Group>
        <Row
          as="switch"
          title={t('layout.condense')}
          description={t('layout.condenseWhere')}
          checked={condensed}
          onCheckedChange={(condense) => change({ condense })}
        />
      </Group>
      <Group level="field" tag="h4" surface="bare" title={t('layout.condensingGroups')}>
        {groups.length === 0 ? (
          <p className="text-muted-foreground">{t('layout.noCondensingGroups')}</p>
        ) : (
          <Group>
            {groups.map((group) => (
              <Row as="static" key={group.join(' ')} title={list(group.map(nameOf))} />
            ))}
          </Group>
        )}
      </Group>
    </LayoutSection>
  )
}
