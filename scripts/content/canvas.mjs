import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { root } from './server.mjs'

export const usesSnapshot = true

const STAGES = ['beginner', 'intermediate', 'advanced', 'professional']
const capital = (word) => word[0].toUpperCase() + word.slice(1)

function accompaniment(load) {
  const { methodBooks, methodBookOf } = load.book
  const { courseById } = load.course
  const { figureBook, partOfShelf, patternGroups, patternsIn, catalogPatterns } = load.pattern
  const figures = figureBook()
  const { patternSample } = load.playback
  const book = catalogPatterns
  const parts = [...methodBooks().map((each) => each.id), 'styles']
  const partName = (part) => methodBookOf(part)?.name.en ?? load.music.patternPart[part] ?? part
  const rows = patternGroups().flatMap((group) => {
    const part = partOfShelf(group)
    if (part === 'personal') return []
    const stage = methodBookOf(part) ? courseById(part)?.stage : undefined
    return patternsIn(group).flatMap((id) => {
      const pattern = book.item(id)
      if (!pattern) return []
      const notes = patternSample(pattern, book).sounds.flatMap((n) =>
        n.kind === 'note' && (n.part === 'rh' || n.part === 'lh')
          ? [[n.at, n.duration, n.midi, n.part]]
          : [],
      )
      return [
        {
          id,
          part,
          name: pattern.name.en,
          idea: pattern.idea.en,
          level: stage ? `Level ${STAGES.indexOf(stage) + 1}` : '',
          stage: stage ? capital(stage) : '',
          hands: `LH: ${figures.lh.get(pattern.lh).name.en} · RH: ${figures.rh.get(pattern.rh).name.en}`,
          lh: pattern.lh,
          rh: pattern.rh,
          notes,
        },
      ]
    })
  })
  return parts
    .map((part) => ({ part, name: partName(part), rows: rows.filter((row) => row.part === part) }))
    .filter((shelf) => shelf.rows.length > 0)
}

function exercises(load) {
  const { exerciseShelves, groupsOnShelf, groupPaint, exercisesOnShelf } = load.exercise
  return Object.fromEntries(
    exerciseShelves().map((shelf) => [
      shelf.key,
      groupsOnShelf(shelf.key).map((group) => ({
        group: group.key,
        name: group.name.en,
        paint: groupPaint(group),
        rows: exercisesOnShelf(shelf.key)
          .filter((each) => each.group === group.key)
          .map((each) => ({
            id: each.id,
            name: each.name.en,
            line: (each.focus ?? each.trains).en,
            stage: capital(each.stage),
            mark: each.mark ?? '',
          })),
      })),
    ]),
  )
}

const progressions = (load) =>
  load.progressions.catalogProgressionItems().map((each) => ({
    style: each.style,
    id: each.id,
    name: each.name.en,
    major: each.major ?? null,
    minor: each.minor ?? null,
  }))

function legal({ document }) {
  const sections = (id) =>
    document.documentOf(id).sections.map((section) => [section.heading.en, section.text.en])
  return { privacy: sections('privacy'), terms: sections('terms') }
}

export async function run(vite, args) {
  const at = args.indexOf('--out')
  const out =
    at === -1 ? resolve(root, '../piano-data/design/canvas/data') : resolve(args[at + 1] ?? '.')
  const module = (path) => vite.ssrLoadModule(path)
  const load = {
    book: await module('/src/entities/book/index.ts'),
    course: await module('/src/entities/course/index.ts'),
    pattern: await module('/src/entities/pattern/index.ts'),
    exercise: await module('/src/entities/exercise/index.ts'),
    progressions: await module('/src/entities/progression-library/index.ts'),
    document: await module('/src/entities/document/index.ts'),
    playback: await module('/src/features/playback/index.ts'),
    music: (await module('/src/shared/i18n/locales/en/music.json')).default,
    practice: (await module('/src/shared/i18n/locales/en/practice.json')).default,
  }
  const files = {
    'accompaniment.json': accompaniment(load),
    'exercises.json': exercises(load),
    'progressions.json': progressions(load),
    'legal.json': legal(load),
  }
  mkdirSync(out, { recursive: true })
  for (const [name, data] of Object.entries(files)) {
    writeFileSync(join(out, name), JSON.stringify(data, null, 1))
    console.log(`canvas: ${name}`)
  }
}
