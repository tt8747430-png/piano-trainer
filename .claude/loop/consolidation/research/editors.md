# Lesson editors: what exists and what to build on (research, 2026-12-18)

Owner, 2026-12-18: "Find also other editors like Taildraw or TipTap, or what we have now, CodeMirror, with the best
features we could have and improve." "Taildraw" is almost certainly **tldraw** (a canvas/whiteboard SDK, not a text
editor; see below). Everything checked 2026-12-18: licences and last push from the GitHub API, versions and peers from
`npm view`, sizes from bundlephobia (min+gzip with dependencies; rough). **[unverified]** = from memory, not re-checked.

## 1. Facts: the engines

| Editor         | Built on                                          | Model                        | Keeps the Markdown source exactly?                                                                                                                                                                             | Licence                                                                                                                                                                                                         | Latest / last push                                                                           |
| -------------- | ------------------------------------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| CodeMirror 6   | itself                                            | **the text is the document** | yes: nothing is re-serialised                                                                                                                                                                                  | MIT                                                                                                                                                                                                             | `@codemirror/view` 6.44.3, 2026-12-10; repo moved to code.haverbeke.berlin (GitHub archived) |
| ProseMirror    | itself                                            | schema'd document tree       | no: parse → tree → serialise                                                                                                                                                                                   | MIT                                                                                                                                                                                                             | `prosemirror-view` 1.44.4, 2026-12-14; repo also moved off GitHub                            |
| Tiptap 3       | ProseMirror                                       | tree (JSON)                  | no; `@tiptap/markdown` is **"Beta… may have edge cases"**, MarkedJS lexer, custom syntax via `createBlockMarkdownSpec`/`createInlineMarkdownSpec`; table cells one node only (tiptap.dev/docs/editor/markdown) | MIT core + paid Platform                                                                                                                                                                                        | 3.35.2, 2026-12-07; push 2026-12-17                                                          |
| Lexical (Meta) | itself                                            | tree                         | no; `@lexical/markdown` transformers                                                                                                                                                                           | MIT                                                                                                                                                                                                             | 0.54.0 (pre-1.0), 2026-12-17                                                                 |
| BlockNote      | Tiptap/ProseMirror                                | blocks                       | no: Markdown import is **"lossy"**; store `editor.document` JSON instead (blocknotejs.org/docs/features/import/markdown)                                                                                       | MPL-2.0; `@blocknote/xl-*` GPL-3.0 or commercial (repo README)                                                                                                                                                  | 0.58.0, 2026-12-14                                                                           |
| Plate          | Slate                                             | tree                         | no; `@platejs/markdown` (remark)                                                                                                                                                                               | MIT; "Plate Space, Paper & Agent (Pro)" paid (README)                                                                                                                                                           | 53.5.x, 2026-12-18                                                                           |
| Milkdown       | ProseMirror + remark                              | tree, Markdown-first         | no (remark re-prints)                                                                                                                                                                                          | MIT                                                                                                                                                                                                             | 7.25.0, 2026-12-09                                                                           |
| MDXEditor      | **Lexical** (+ CodeMirror for code blocks, mdast) | tree, Markdown in/out        | no (mdast re-prints) **[unverified on edge cases]**                                                                                                                                                            | MIT                                                                                                                                                                                                             | 4.6.4, 2026-12-15; peer React ≥18 or 19                                                      |
| Novel          | Tiptap                                            | tree                         | no                                                                                                                                                                                                             | Apache-2.0                                                                                                                                                                                                      | 1.0.2, **last push 2025-01-18 (stale)**                                                      |
| Yoopta         | Slate                                             | blocks                       | no                                                                                                                                                                                                             | MIT                                                                                                                                                                                                             | 6.0.5, 2026-05-11                                                                            |
| Editor.js      | itself                                            | blocks as JSON               | no Markdown at all (plugins only) **[unverified]**                                                                                                                                                             | Apache-2.0                                                                                                                                                                                                      | 2.31.7, 2026-11-16                                                                           |
| tldraw         | itself                                            | infinite canvas of shapes    | n/a                                                                                                                                                                                                            | **source-available**: "Not to use the Software in Production Environments" without a licence key (LICENSE.md); 100-day trial, commercial licence, or free **hobby** licence on application (tldraw.dev/pricing) | 5.7.0, 2026-12-11                                                                            |

Live-preview layers for CodeMirror 6:

- **Obsidian**: "Obsidian uses CodeMirror 6 (CM6) to power the Markdown editor"; Live Preview look is built from CM6
  decorations and view plugins (docs.obsidian.md/plugins/editor/extensions). Modes: Live Preview, Source, Reading view.
- **codemirror-rich-markdoc** (MIT, 123 stars, last push 2024-11-20): hides Markdown marks except around the cursor;
  replaces tables, blockquotes and **Markdoc tags** with rendered block widgets that open to source when the cursor
  enters. Known issues: images, `[foo]` shown as a link, arrow keys into a widget jump to the wrong end (README).
  A demo-grade starting point, not a dependency.
- **HyperMD**: CodeMirror 5 only, last push 2021 (dead).

Paid parts: Tiptap's editor and these extensions are MIT on npm today: `extension-drag-handle(-react)`,
`collaboration`, `unique-id`, `table-of-contents`, `file-handler`, `markdown`, `mathematics`, `details`. Paid
(tiptap.dev/pricing): Platform from $49/month (hosted collaboration, comments, history, AI, DOCX), Track Changes
$249/month, Compare from $2,969/month. Collaboration itself works free over our own Yjs server (`y-tiptap`).

Other columns, briefly:

- **Custom blocks (staff, chord, keyboard, playable example, question)**: React node views in Tiptap
  (`ReactNodeViewRenderer`), BlockNote custom blocks, Plate/Slate elements, Lexical `DecoratorNode`, CM6 block
  widgets (`Decoration.replace({block: true})`). All can host our React music views; CM6 widgets are not editable as
  rich text inside (the cursor reveals the source instead).
- **Slash menu / drag handles**: built into BlockNote, Plate templates, Yoopta, Novel; Tiptap via `suggestion` +
  drag-handle (both MIT); Lexical playground has both (copy, not package) **[unverified]**; CM6 has neither (use
  `@codemirror/autocomplete` for `/`).
- **Tables**: Tiptap `TableKit`, BlockNote, Plate, Lexical, MDXEditor yes; CM6 only as text or a rendered widget.
- **Yjs**: CM6 `y-codemirror.next`, Tiptap `y-tiptap`, Lexical `@lexical/yjs` (peer `yjs`), BlockNote, Plate
  `@platejs/yjs` **[unverified for Plate]**.
- **Mobile/touch**: CM6 and ProseMirror lean on native `contenteditable` and work on iOS/Android **[unverified, known
  IME quirks]**; drag handles are mouse-first everywhere **[unverified]**.
- **React 19**: Tiptap, BlockNote, Plate, MDXEditor, Lexical, tldraw peers all allow 19; CM6 has no React layer.
- **Size (bundlephobia)**: CM6 view ~79 kB, Lexical ~71 kB, Editor.js ~63 kB, BlockNote React ~265 kB, tldraw
  ~557 kB, MDXEditor ~575 kB. Tiptap core/Milkdown did not report.

How others handle source vs preview: **Obsidian**: three modes over one CM6 text (above). **Notion, Craft**:
blocks only; Markdown is import/export, no source mode **[unverified]**. **Bear 2**: Markdown text with an option to
hide the marks **[unverified]**.

**tldraw for lessons**: a whiteboard SDK, not a text editor. It could be an embedded **diagram block**, but
production needs a licence key, it adds ~557 kB, and our staff and keyboard are better drawn by our own components.
Fit: low; at most a lazy-loaded optional block later.

## 2. Facts: what we have (`rg @tiptap|@codemirror|content-source src`)

| Code                                                | Lines (no tests)     | Role                                                                                                                                                                                                                                             |
| --------------------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/widgets/document/` (13 files import `@tiptap`) | 4,785                | Tiptap lesson editor at `/lessons/$lessonId/edit` (`LessonDocument`, `doc-schema`, `SlashMenu`, `BlockTools`, `DocToolbar`, `InsertSheet`…) **plus** reader views (`LessonView`, `ExampleView`, `QuestionBlock`) that stay whichever editor wins |
| `src/pages/admin/ui/text/`                          | 1,219                | Administration: CodeMirror `SourceEditor.tsx` (the only `@codemirror` importer), Write/Preview, translation panes                                                                                                                                |
| `src/features/edit-text/`                           | 330                  | `text-kinds.ts`, `use-text-editor.ts`                                                                                                                                                                                                            |
| `src/shared/lib/content-source/`                    | 1,383 (2 test files) | Markdoc `readSource`/`writeSource`, tags, `.po` catalogue                                                                                                                                                                                        |

We already ship Tiptap 3.35.2 (no `@tiptap/markdown`), CodeMirror 6 and Markdoc 0.7.0. The saved lesson is JSON;
Markdoc is a projection (vocabulary-and-editing.md §3), so **no editor today keeps a source text exactly**.

## 3. Suggestions

### The best lesson editor (from Obsidian, Notion, Craft, Ghost, TinaCMS)

1. Edit **on the lesson page itself**; the page you read is the page you edit (Notion, Craft, TinaCMS click-to-edit).
2. Three modes, one shortcut (Cmd+E as in Obsidian): **Reading**, **Live** (formatted, marks hidden), **Source**
   (Markdoc text, for power edits and bulk translation).
3. Headings 1-3, bold/italic/link, bullet **and** numbered lists with nesting, quote, rule, table, callout.
4. Music blocks as live previews: staff, chord, scale, keyboard, progression, playable example, question; each
   opens an inspector (the `InsertSheet`/`ExampleFields` we have).
5. `/` menu, Markdown shortcuts (`## `, `- `, `> `), drag handle with block menu (move, duplicate, turn into).
6. Inline chord and note chips that never rewrite prose (fixes bug 3).
7. Errors shown inline at the line, all of them, not the first only.
8. en/ru side by side per block; undo history; autosave draft, publish step.
9. Touch: block insert from a bottom sheet, no hover-only controls (phone is a target).
10. Later: Yjs collaboration, comments, version history.

### Candidate stacks, ranked

**1. Tiptap as the one editor, Markdoc as the stored source (recommended).**
Gives: keeps the 4,785-line document widget, its slash menu, blocks and React node views; drag handle, unique ids,
tables, Yjs all MIT; React 19 supported. Add a Source mode that opens the same lesson as Markdoc in our existing CM6
`SourceEditor` (no live preview in that mode). Costs: extend the `Lesson` model (heading levels, marks, list kind and
nesting) with a carry-forward step, then the Tiptap schema and `readSource`/`writeSource`; retire the Administration
lesson editing path (~1,200 lines become a source mode or go). Risks: source is re-printed, not kept byte-for-byte
(acceptable: JSON is the truth); `@tiptap/markdown` is Beta, so keep Markdoc as our own serialiser.
Replaces: the Administration editor for lessons; nothing in the reader.

**2. CodeMirror 6 with an Obsidian-style live preview over Markdoc.**
Gives: the source **is** the document, so round-trip is exact and the chord-rewrite class of bugs disappears; one
engine for Live and Source; small; Obsidian proves the model at scale. Costs: we build the live preview ourselves
(hidden marks, heading/list styling, block widgets for every music tag; codemirror-rich-markdoc shows the approach and
its bugs); slash menu, drag handles, tables and touch editing of music blocks are ours to build; the lesson must
become Markdoc text as the truth (a model change for `content_items`). Risks: rich-text feel on phones is weaker than
Tiptap's **[unverified]**; widgets cannot be edited inline, only via an inspector. Replaces: most of
`src/widgets/document` editor code (~2,000 of 4,785 lines **[estimate]**), keeps the reader views.

**3. BlockNote (or Plate) as a ready Notion-style editor.**
Gives: slash menu, drag handles, side menu, tables, Yjs out of the box, React 19. Costs: ~265 kB; its own UI kit
(Mantine or shadcn) to restyle into our design system; rewrite our blocks as its custom blocks. Risks: Markdown is
lossy by its own docs; pre-1.0 API churn (0.58); XL packages GPL. Replaces: the Tiptap widget wholesale; since
BlockNote sits on Tiptap, it buys UI we already have. Not recommended.

Not candidates: Novel (stale), Editor.js (no Markdown), Milkdown/MDXEditor (re-print too; a second engine),
Lexical (a migration with no gain), tldraw (canvas, licence key).
