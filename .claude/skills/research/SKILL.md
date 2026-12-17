---
name: research
description: Finds what piano-trainer already knows about a feature, flow, control or music topic in piano-data's example data (the research on 12 music apps, reference-app screenshots, books, scores, courses, transcriptions and web references), then fills any gap from primary sources, writing the findings back with citations. Use before building or drawing any feature, whenever the owner names a reference app (Dorico, Flat, Sibelius, Chordify, Noji…), asks "how do the other apps do it", wants a topic researched, or before typing music data by hand.
---

# Research

Look in what we already have before you search the web. Look at the reference app's images before you build or
draw. Research informs how a thing is
built, never whether.

`piano-data/archive/` is off limits.

## Where things are

All paths below are in `piano-data/example-data/`. `INDEX.md` there lists every folder with its file count.

| Folder | What it is for |
|---|---|
| `research/` | Findings from 12 apps, read statically. Start with `research/README.md` (which app holds what), then `research/<app>/INDEX.md`, which lists every file's headings with line numbers. Read a section by its line, never a whole file. Claims are marked **exact** or inferred |
| `research/_shared/app-ready-data/` | Small JSON files ready for the app (glossary EN/RU, instruments, tempo words, clefs, ornaments, Verovio defaults). Use them before typing data by hand |
| `research/_shared/piano-theory-and-libraries/` | Open-source TS libraries and the practice and theory engine rules |
| `research/_shared/open-licensed-resources/` | Fonts and sounds we may ship, with their licences |
| `reference-apps/<app>/` | Screenshots of 17 apps, named by feature (`dorico/001-tutorial-note-input-…png`). Find them with `ls … \| grep -i <word>`, then open every match |
| `web-references/` | Saved pages, screenshots and links from music-theory sites (musicca, piano.org, pianote…) |
| `books/`, `method-books/`, `courses/` | Teaching material, read for content and order, never for UI. Bobrova's material is credited to Bobrova |
| `scores/` | `hymns/` (the choir's songs, `choir-scores` skill) and `pieces/` (real scores to test import and engraving) |
| `transcriptions/youtube/` | Transcripts of lessons and design videos |
| `code-examples/` | Example code as an archive |

Which app to read for which area:

| Area | Research folders | Screenshots |
|---|---|---|
| Score editor, player | `dorico/`, `flat/`, `sibelius/` | `dorico`, `flat-score-editor`, `sibelius` |
| Practice | `metronaut/`, `chordio/` (Wait Mode), `tiny-instrument/`, `scale-runner/` | `flowkey`, `ultimate-piano`, `duolingo-music` |
| Chords and theory | `chordlab/`, `garageband/`, `piano-companion/`, `suggester-2/` | `chordify`, `chord-trainer`, `piano-chords-and-scales-app`, `theory-trainer` |
| Courses and lessons | `tiny-instrument/` (lesson step types) | `courses-app`, `simpleclub`, `quizlet`, `journey-app`, `music-theory-book-app` (content only) |
| Settings, menus, shortcuts | `claude-ai/`, `flat/` | `noji`, `clefs` |

## How to research

1. **Look it up here first.** Use the tables above, then `grep -rn <word>` across the app's research folder. Write
   down which files you read whole and which you only searched.
2. **Look at the images.** Open every matching screenshot of the reference app before deciding anything visual.
3. **Fill the gap from primary sources:** official docs, source code, specs and first-party APIs, not secondary
   write-ups. Use `read-docs` for a library's current API, `firecrawl` for a page, and `firecrawl-deep-research`
   for a question that spans many sources. Trace every claim back to its source.
4. **Write it back** where it belongs, citing each claim's source. App research goes in `research/<app>/`;
   anything that spans apps goes in `research/_shared/`. Then run the indexer below. Record a decision that
   follows from the research in the area's spec, not in the research folder.
5. **Cite by file and heading** when a flow, control or value comes from the research
   (`dorico/ui-flow/APP_FLOW.md` › Write mode).

Hand long reading to a background agent with a fresh context, giving it the question, the folders above and step 4
as its brief. Keep working while it reads.

## Keeping the indexes current

```bash
node .claude/skills/research/scripts/index.mjs   # from piano-trainer's root
```

It rewrites `example-data/INDEX.md` and every `research/<app>/INDEX.md`. Run it after you add files, and commit
the result in the `piano-data` repository (`git -C ../piano-data`).
