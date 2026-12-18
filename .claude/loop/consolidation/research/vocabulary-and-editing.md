# Vocabularies, built-in content and inline editing (research, 2026-12-18)

Owner's ask, 2026-12-18: bundled JSON or database? inline editor, Obsidian-like modes, Markdown bugs and headings.
Research paths are under `piano-data/example-data/research/`. **[unverified]** = from memory or not re-checked.

## 1. How music apps store vocabularies and built-in content: facts

| App                       | Vocabularies                                                                                                                                                                                                                                                                                                  | Built-in content                                                                     | Users can extend? | Updated by |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ----------------- | ---------- |
| Dorico 6                  | `Resources/*.xml` entities `{name, entityID, parentEntityID, inheritanceMask}`, inherited; a project copies what it uses (`dorico/data-model/DATA_MODEL.md` §7)                                                                                                                                               | templates, ensembles as entities                                                     | project overrides | release    |
| MuseScore 4               | chord XML in `src/engraving/data/chords/` (`chords_std.xml`, `chords_jazz.xml`…); instruments kept in a **Google Sheet**, `update_instruments_xml.py` writes `share/instruments/instruments.xml` + `instrumentsxml.h` for translation (github.com/musescore/MuseScore `share/instruments/README.md`); GPL-3.0 | `.mscx` templates                                                                    | custom chord file | release    |
| Sibelius 26.8             | chord types in `ChordTypeLibrary.xml` (767); instruments **in the binary** (`sibelius/library-data/LIBRARIES.md`)                                                                                                                                                                                             | worksheets, starters (XML index)                                                     | house styles      | release    |
| Piano Companion           | **code**: `GenerateChords()`, `InitScales()`; names in `.tsv` (`piano-companion/THEORY_ENGINE.md`:15)                                                                                                                                                                                                         | in code                                                                              | not persisted     | release    |
| Suggester 2               | **code**: Kotlin enums (`suggester-2/THEORY_ENGINE.md`:5, 81)                                                                                                                                                                                                                                                 | in code                                                                              | no                | release    |
| Chordio                   | **binary tables** (`chordio/THEORY_ENGINE.md`:10)                                                                                                                                                                                                                                                             | bundled packs imported into Core Data (`CONTENT_FORMATS.md`:182)                     | user packs        | release    |
| ChordLab                  | code                                                                                                                                                                                                                                                                                                          | XML packs in the app (`chordlab/README.md`:17)                                       | no                | release    |
| Tiny Instrument           | compiled (`README.md`:52)                                                                                                                                                                                                                                                                                     | 73 bundled JSON songs                                                                | no                | release    |
| Metronaut                 | Swift                                                                                                                                                                                                                                                                                                         | **seed** `all.json` + live API, cached in Realm (`metronaut/CATALOG_MODEL.md`:13-27) | no                | server     |
| Flat; Hooktheory, musicca | server-side **[unverified]**                                                                                                                                                                                                                                                                                  | public libraries                                                                     | users publish     | server     |

Pattern: vocabularies ship **inside the release**; only catalogues come from a server (Metronaut with an offline seed).
Apps whose vocabularies users extend (Dorico, MuseScore) keep them as **data files with stable ids**.

## 1b. What fits our offline PWA: suggestions

| Option                                | For                                                                   | Against                                                              |
| ------------------------------------- | --------------------------------------------------------------------- | -------------------------------------------------------------------- |
| A. Bundled JSON in `src/`             | checked at build, offline, reviewed in git with the code that uses it | a change needs a deploy (cheap)                                      |
| B. Rows in `content_items` / snapshot | edited without a deploy, same path as lessons                         | a bad row breaks the engine for everyone; ids become runtime strings |
| C. Both (JSON loaded into rows)       | editable later                                                        | two homes for one truth                                              |

Suggestion: **A for engine vocabularies** (qualities, scales, instruments, marks, playback values), shaped as Dorico
entities (`id`, `parent`, fields), names in i18n. **B for curricula** (Hanon, cadences, drill levels). Move a
vocabulary to B only if the owner must edit it without a release.

## 2. Inline editing of authored content: facts

- **Obsidian**: one CodeMirror 6 editor with two editing modes, _Live Preview_ ("shows formatted text inline while
  hiding most Markdown syntax. When your cursor enters formatted content, the underlying syntax becomes visible") and
  _Source mode_ (all syntax), plus a separate rendered _Reading view_; toggled with Cmd+E
  (https://obsidian.md/help/edit-and-read). Live Preview being CodeMirror 6 is **[unverified here]** (its CSS classes
  are `.markdown-source-view.mod-cm6`, forum.obsidian.md/t/side-by-side-live-preview/72763).
- **Ghost**: the Koenig editor is "based on the Lexical framework", MIT (github.com/TryGhost/Koenig).
- **Notion, Craft**: proprietary block editors; the page you read is the page you edit. Substack: ProseMirror **[unverified]**.
- **Docusaurus / Starlight**: no in-page editing; an "Edit this page" link opens the Markdown file in GitHub
  (`editUrl` / `editLink` options) **[unverified: not re-fetched]**.
- **Admin editing on the live page**: TinaCMS "click-to-edit": in edit mode fields carry `data-tina-field` metadata,
  outlined on the page, and a click opens that field, including fields inside rich text
  (https://tina.io/docs/contextual-editing/tinafield); Apache-2.0. Keystatic stores rich text as **Markdoc** with
  custom content components (https://keystatic.com/docs/fields/markdoc); MIT. Sanity (Presentation tool) and Payload
  (Live Preview) do the same against a database **[unverified: not re-fetched]**.
- **Engines and licences** (GitHub API): CodeMirror 6 MIT, ProseMirror MIT, Tiptap MIT, Lexical MIT, Milkdown MIT,
  Markdoc MIT. BlockNote: core MPL-2.0, some packages GPL/commercial **[unverified]**.
- **We already have both engines.** `package.json` has `@codemirror/*` (the Administration source editor,
  `src/pages/admin/ui/text/SourceEditor.tsx`, with a Write/Preview switch in `TextEditorPage.tsx`:43) and
  `@tiptap/*` (`src/widgets/document/`, the inline lesson editor at `/lessons/$lessonId/edit`, used for own lessons
  **and** for built-in lesson drafts via `DraftLessonEditor` and `useLessonDraft`). So a built-in lesson has **two
  editors**: Tiptap on the page and Markdoc on the Administration page.

## 3. Our Markdown pipeline today: facts

The saved lesson is JSON in `content_items`; Markdoc is a projection: `decompileText` → `writeSource` for the editor,
`readSource` → `compileText` on save (`src/features/edit-text/model/text-kinds.ts`). Tests:
`npx vitest run src/shared/lib/content-source` → 2 files, 40 tests pass. Probes below were run against
`readSource`/`writeSource` from a scratch test outside the repo.

**Accepted**: front matter of `key: <JSON>` lines (`read-source.ts`:173); `##` headings, optional `{% id=… %}`;
paragraphs, with an optional bold lead `**Lead** text`; lists; block tags `staff chord scale interval progression
voicings voicing grid pattern steps question answer image callout link variants variant takeaway step`; inline
`{% chord %}`, `{% note %}`, paired `{% ref %}` (`tags.ts`:28-131).

**Refused** (probe output): `#` and `###` ("A section starts with ##", `read-source.ts`:149); italic, bold inside a
sentence, links, inline code, images, hard line breaks ("A line holds only text and the tags chord, note and ref",
:62); blockquote, `---` rule, table, code fence (:166); unquoted front matter `title: Hello` and multi-line YAML
("Write the value as JSON"); `**Note**: text` (colon after the bold); text such as `<3>` ("reads as a placeholder").

**Bugs found:**

1. **Nested list items are dropped silently**: `- one\n  - inner\n- two` reads as `one, two` (`read-source.ts`:120
   keeps only paragraph and inline children).
2. **Bullet lists come back numbered, and numbering restarts at 1**: the model has no list kind; `writeSource`
   always writes `1.` (`write-source.ts`:148).
3. **Saving rewrites prose**: any word that parses as a chord (`Em`, `G7`) is turned into `{% chord %}` on write when
   en and ru hold the same words (`write-source.ts`:110-115), so the source changes under the author.
4. **The editor highlights what the reader refuses**: `SourceEditor.tsx`:148 uses `GFM` (tables, strikethrough), and
   Markdown italic/link styles, yet all are refused on save.
5. **Only the first problem is reported** (`read-source.ts`:216). Front matter is a hand parser, not YAML.

Root cause: the limits are the **lesson model's**, not Markdoc's. The Tiptap schema matches them (`doc-schema.ts`:125-137
turns off italic, link, bullet list, code, blockquote, hard break; `heading: { levels: [2] }`). Supporting `#`/`###`,
italic or links means extending the `Lesson` JSON first, then both editors.

## Suggestions

1. One editor, inline: retire the Administration Markdoc editor for lessons and make the Tiptap document on the
   lesson page the only way to edit built-in lessons (it already is for drafts), with a
   source toggle (CodeMirror over the same Markdoc, like Obsidian's Source mode) for power edits and translations.
2. Before adding heading levels or marks, extend the `Lesson` model (heading level 1-3, inline marks em/strong/link,
   list kind and nesting), with a carry-forward step; then the reader, writer and Tiptap schema follow.
3. Fix bugs 1-3 test-first now; they lose or change data.
4. Keep the Administration page for what is not a page: translation catalogues (`.po`), the catalog order, imports.
