import { Play, Plus, Search, Settings } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  ButtonLink,
  Group,
  HeadingAction,
  PlayButton,
  PlayToggle,
  IconButton,
  Row,
  SortButton,
  FavouriteButton,
  LearnedToggle,
} from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { Live, Show, Specimen } from '../Specimen'

const UP: 'ascending' | 'descending' = 'ascending'

const nothing = () => undefined

export function Buttons() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="Button">
        <Show title={t('shows.variants')}>
          <Button>{t('words.practise')}</Button>
          <Button variant="outline">{t('words.listen')}</Button>
          <Button variant="secondary">{t('words.open')}</Button>
          <Button variant="outline">{t('words.edit')}</Button>
          <Button variant="quiet">{t('words.skip')}</Button>
          <Button variant="ghost">{t('words.cancel')}</Button>
          <Button variant="link">{t('words.show')}</Button>
          <Button variant="destructive">{t('words.delete')}</Button>
        </Show>
        <Show title={t('shows.sizes')}>
          <Button>{t('words.practise')}</Button>
          <Button size="lg">{t('words.practise')}</Button>
          <Button size="icon" aria-label={t('words.add')}>
            <Plus aria-hidden />
          </Button>
          <Button size="icon-lg" aria-label={t('words.add')}>
            <Plus aria-hidden />
          </Button>
        </Show>
        <Show title={t('shows.icon')}>
          <Button>
            <Play data-icon="inline-start" aria-hidden />
            {t('words.practise')}
          </Button>
          <Button variant="outline">
            <Plus data-icon="inline-start" aria-hidden />
            {t('words.add')}
          </Button>
        </Show>
        <Show title={t('shows.disabled')}>
          <Button disabled>{t('words.practise')}</Button>
          <Button variant="outline" disabled>
            {t('words.listen')}
          </Button>
        </Show>
      </Specimen>
      <Specimen name="ButtonLink">
        <Show>
          <ButtonLink variant="outline" href="#ButtonLink">
            {t('words.song')}
          </ButtonLink>
        </Show>
        <Show>
          <ButtonLink icon={Settings} label={t('words.settings')} href="#ButtonLink" />
        </Show>
        <Show wide>
          <ButtonLink size="wide" href="#ButtonLink">
            {t('words.practise')}
          </ButtonLink>
        </Show>
      </Specimen>
      <Specimen name="IconButton">
        <Show>
          <IconButton label={t('words.search')} icon={Search} />
          <IconButton label={t('words.add')} icon={Plus} />
          <IconButton label={t('words.settings')} icon={Settings} disabled />
        </Show>
      </Specimen>
      <Specimen name="PlayButton">
        <Live start={false}>
          {(playing, set) => (
            <PlayButton label={t('words.listen')} playing={playing} onClick={() => set(!playing)} />
          )}
        </Live>
        <Show title={t('shows.labelledPlay')}>
          <PlayButton look="labelled" label={t('words.listen')} playing={false} onClick={nothing} />
          <PlayButton look="labelled" label={t('words.listen')} playing onClick={nothing} />
        </Show>
        <Show title={t('shows.mainPlay')}>
          <PlayButton tone="primary" label={t('words.listen')} playing={false} onClick={nothing} />
          <PlayButton
            look="labelled"
            tone="primary"
            size="lg"
            label={t('words.listen')}
            playing={false}
            onClick={nothing}
          />
        </Show>
      </Specimen>
      <Specimen name="PlayToggle">
        <Live start={false}>
          {(playing, set) => (
            <PlayToggle playing={playing} onClick={() => set(!playing)}>
              {t('words.chord')}
            </PlayToggle>
          )}
        </Live>
      </Specimen>
      <Specimen name="HeadingAction">
        <Show wide>
          <Group
            title={t('words.practice')}
            action={<HeadingAction label={t('words.edit')} onClick={() => undefined} />}
          >
            <Row title={t('words.song')} onClick={() => undefined} />
          </Group>
        </Show>
      </Specimen>
      <Specimen name="FavouriteButton">
        <Live start={true}>
          {(loved, set) => <FavouriteButton pressed={loved} onToggle={() => set(!loved)} />}
        </Live>
        <Live start={true}>
          {(loved, set) => (
            <FavouriteButton place="row" pressed={loved} onToggle={() => set(!loved)} />
          )}
        </Live>
        <Live start={true}>
          {(loved, set) => (
            <FavouriteButton place="bar" pressed={loved} onToggle={() => set(!loved)} />
          )}
        </Live>
      </Specimen>
      <Specimen name="LearnedToggle">
        <Live start={false}>
          {(learned, set) => <LearnedToggle learned={learned} onToggle={() => set(!learned)} />}
        </Live>
        <Live start={true}>
          {(learned, set) => (
            <LearnedToggle look="bar" learned={learned} onToggle={() => set(!learned)} />
          )}
        </Live>
      </Specimen>
      <Specimen name="SortButton">
        <Live start={UP}>
          {(way, set) => (
            <SortButton
              label={t('words.title')}
              way={way}
              onSort={() => set(way === 'ascending' ? 'descending' : 'ascending')}
            />
          )}
        </Live>
      </Specimen>
    </>
  )
}
