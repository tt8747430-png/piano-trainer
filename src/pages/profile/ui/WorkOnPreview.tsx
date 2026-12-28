import { Group, Row } from '@piano/ui'
import { ItemPicture, PAGE_TILES } from '@piano/ui/music'
import { Link } from '@tanstack/react-router'
import { useMemo, type ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { useQualityName, useScaleKindName } from '@/shared/i18n'
import {
  EVIDENCE_SIZE,
  selectAllAnswers,
  useProgress,
  WEAK_AFTER,
  weakestSkills,
  type WeakSkill,
} from '@/entities/progress'
import { CUSTOM } from '@/features/trainer'
import { cn } from '@piano/ui/lib'
import { skillOf } from '@piano/music'
import { ProfileSection } from './ProfileSection'

const SHOWN_PER_KIND = 3

type SkillKind = ReturnType<typeof skillOf>['kind']

interface KindGroup {
  readonly kind: SkillKind
  readonly weak: readonly WeakSkill[]
}

function byKind(ranked: readonly WeakSkill[]): KindGroup[] {
  const kindOf = (weak: WeakSkill) => skillOf(weak.skill).kind
  return [...new Set(ranked.map(kindOf))].map((kind) => ({
    kind,
    weak: ranked.filter((weak) => kindOf(weak) === kind).slice(0, SHOWN_PER_KIND),
  }))
}

function Answers({ latest }: { latest: readonly boolean[] }) {
  return (
    <span aria-hidden className="flex shrink-0 gap-1">
      {latest.map((right, index) => (
        <span
          key={index}
          className={cn('size-2 shrink-0 rounded-full', right ? 'bg-border' : 'bg-foreground')}
        />
      ))}
    </span>
  )
}

interface DrillLinkProps extends ComponentProps<'a'> {
  readonly weak: WeakSkill
}

function DrillLink({ weak, ...props }: DrillLinkProps) {
  const skill = skillOf(weak.skill)
  return skill.kind === 'chord' ? (
    <Link
      to="/practice/trainer/$trainerId"
      params={{ trainerId: 'chords' }}
      search={{ level: CUSTOM, chords: skill.quality, drill: 'entry' }}
      {...props}
    />
  ) : (
    <Link
      to="/practice/trainer/$trainerId"
      params={{ trainerId: 'build-scale' }}
      search={{ level: CUSTOM, scales: skill.scale }}
      {...props}
    />
  )
}

function WeakRow({ weak }: { weak: WeakSkill }) {
  const { t } = useTranslation(['account', 'music'])
  const nameScale = useScaleKindName()
  const nameQuality = useQualityName()
  const skill = skillOf(weak.skill)
  return (
    <li>
      <Row
        as="link"
        title={skill.kind === 'chord' ? nameQuality(skill.quality) : nameScale(skill.scale)}
        detail={t('account:profile.workOn.missed', {
          missed: weak.missed,
          total: weak.latest.length,
        })}
        trailing={<Answers latest={weak.latest} />}
        render={<DrillLink weak={weak} />}
      />
    </li>
  )
}

export function WorkOnPreview() {
  const { t } = useTranslation(['account', 'quiz'])
  const answers = useProgress(selectAllAnswers)
  const groups = useMemo(() => byKind(weakestSkills(answers)), [answers])
  return (
    <ProfileSection
      fold="workOn"
      title={t('profile.workOn.title')}
      info={t('profile.workOn.info', { last: EVIDENCE_SIZE, after: WEAK_AFTER })}
    >
      {groups.length === 0 ? (
        <Group>
          <p className="px-4 pt-4 pb-2 text-sm/[1.45] text-pretty text-muted-foreground">
            {t('profile.workOn.none', { after: WEAK_AFTER })}
          </p>
          <Row
            as="link"
            mark={<ItemPicture picture={{ kind: 'icon', ...PAGE_TILES.chords }} size="row" />}
            title={t('quiz:trainers.chords')}
            render={<Link to="/practice/trainer/$trainerId" params={{ trainerId: 'chords' }} />}
          />
          <Row
            as="link"
            mark={<ItemPicture picture={{ kind: 'icon', ...PAGE_TILES.scales }} size="row" />}
            title={t('quiz:trainers.build-scale')}
            render={
              <Link to="/practice/trainer/$trainerId" params={{ trainerId: 'build-scale' }} />
            }
          />
        </Group>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2 lg:items-start lg:gap-x-8">
          {groups.map((group) => (
            <Group key={group.kind} title={t(`profile.workOn.${group.kind}`)} list>
              {group.weak.map((weak) => (
                <WeakRow key={weak.skill} weak={weak} />
              ))}
            </Group>
          ))}
        </div>
      )}
    </ProfileSection>
  )
}
