# A Notion-style editor with a ribbon: Tiptap, CKEditor, our design (research, 2026-12-18)

Owner, 2026-12-18: "a Notion-like style with docs-like editor features from Notion, like [slash commands]… Also, like
this ribbon with all these cool features" (screenshot `piano-data/example-data/reference-apps/tiptap/001-docx-editor-ribbon-properties-pages.png`:
tiptap.dev's home demo, ribbon tabs Home/Insert/Design/Layout/View, groups Font/Paragraph/Styles, a right Properties
panel with Selection/Document tabs and a breadcrumb `Document › Section break › Paragraph`, status pill
`Page 1 of 5 · 792 words · 100%`). Read with `editors.md` and `vocabulary-and-editing.md`. All checked 2026-12-18;
**[unverified]** = not confirmed at a primary source.

## 1. Facts: Tiptap templates, extensions, prices

Plans (https://tiptap.dev/pricing): **Start $49/mo**, **Team $149/mo** ("Pages for page-based layouts"), Business
$999/mo; add-ons Track Changes $249/mo, Compare from $2,969/mo, AI Toolkit by sales. Collaboration, comments and
history "require managed cloud documents".

| Template      | What it has                                                                                                                                                                                                                                                                                 | Plan                                                                      | Source                                                |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------- |
| Simple editor | toolbar, marks, lists, links, image upload                                                                                                                                                                                                                                                  | **Open source (MIT)**, CLI copies source into the repo, Vite supported    | tiptap.dev/docs/ui-components/templates/simple-editor |
| Notion-like   | drag handle, slash menu (headings, lists, tables, dividers, math), floating toolbar, turn-into, mention, emoji, colour, AI writing menu, Yjs collaboration                                                                                                                                  | **Start plan** required in production; needs Collaboration and AI app IDs | …/templates/notion-like-editor                        |
| DOCX editor   | Pages layout, headers/footers, footnotes, page breaks, zoom 40-200%, DOCX import/export, PDF preview, collaboration; **Next.js App Router only**; uses `@tiptap-pro/extension-pages`, `-convert-kit`, `-import-docx`, `-export-docx`, `-export-pdf`, `-comments`, `-pagebreak`, `-provider` | **Team plan**                                                             | …/templates/docx-editor                               |
| Agent editor  | shown on the home page; **no template page** in the docs index (tiptap.dev/docs/llms.txt); the AI Toolkit is a "Paid add-on, Beta"                                                                                                                                                          | paid **[unverified]**                                                     | —                                                     |

The docs page for the DOCX template lists a toolbar, file menu and settings sidebar; the **Home/Insert/Design/Layout/
View ribbon and Properties panel are seen only in the home-page demo** (screenshot) **[unverified as shipped]**.

**Pagination** is **Tiptap Pages** (`@tiptap-pro/extension-pages`): "Team plan, Beta", private npm registry, needs
ConvertKit and its own TableKit (tiptap.dev/docs/pages/getting-started/overview). No `@tiptap/extension-pagination` on
npm (404).

**UI Components** (MIT repo github.com/ueberdosis/tiptap-ui-components, last push 2025-12-12): the CLI copies React
source into the project. Plan tags on each page: **Start plan**: `slash-dropdown-menu`, `suggestion-menu`,
`drag-context-menu`, `turn-into-dropdown`, `mention-dropdown-menu`, `ai-menu`, `table-node`, `toc-node`,
`image-node-pro`, `comment-button`, `line-spacing`, `indent`, `sidebar`. **Open source**: mark, heading, list, link,
colour-text, text-align, font-size, undo-redo, search-and-replace, `zoom-dropdown-menu`, primitives.

**Underlying extensions are MIT on npm, 3.35.2** (`npm view`): `suggestion` (slash and `@`), `drag-handle(-react)`,
`table`, `details` (toggles), `mention`, `emoji`, `unique-id`, `file-handler`, `table-of-contents`.
**Comments**: "Start plan", cloud document server (tiptap.dev/docs/comments/getting-started/overview).

**Can paid template source live in our repo?** The Pro License grants use "limited to the term of the respective
Subscription", and "any editing… or other modification of the Pro Software is prohibited"; MIT items "are not Pro
Software" (https://tiptap.dev/pro-license). So paid templates stop being ours when the subscription ends; MIT ones can
be copied and changed freely.

**CKEditor 5** (https://ckeditor.com/pricing/; `ckeditor5` 49.3.1, 2026-12-16): Free $0 (1,000 loads/mo, watermark,
cloud), Essential $160/mo, Professional $319/mo, Custom by quote; Collaboration add-on $299/mo (comments, track
changes, history), AI from $160/mo. Self-hosted **GPL 2+** for GPL-compliant projects; our closed app would need a
commercial licence. Slash commands from Essential; **Pagination only in Custom**. UI: the "Decoupled (document)" editor
with a separate toolbar and a menu bar placed yourself (ckeditor.com/docs/ckeditor5/latest/getting-started/setup/editor-types.html,
…/setup/menubar.html); no ribbon component **[unverified]**. A second engine beside Tiptap: not a fit.

## 2. Facts: Notion's editing features and where Tiptap has them

From https://www.notion.com/help/writing-and-editing-basics and …/help/keyboard-shortcuts:

| Notion                        | How it works                                                | Tiptap piece                                                | Free?                                                                   |
| ----------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------- |
| `/` menu                      | `/h1`, `/bullet`, `/toggle`, `/quote`, `/div`…              | `@tiptap/suggestion` (+ paid `slash-dropdown-menu`)         | engine MIT; **we have `SlashMenu.tsx`**                                 |
| `⋮⋮` block handle             | drag to move; click for Turn into, Color, Duplicate, Delete | `drag-handle-react` (+ paid `drag-context-menu`)            | MIT; **we have `BlockTools.tsx`** (turn into, style, duplicate, remove) |
| Turn into                     | block → another type                                        | commands                                                    | ours (`menus.ts`)                                                       |
| Inline toolbar on selection   | bold, italic, link, colour                                  | `BubbleMenu` from `@tiptap/react/menus`                     | MIT                                                                     |
| Toggle                        | collapsible block                                           | `details`                                                   | MIT                                                                     |
| Callout, columns              | coloured box, side-by-side                                  | custom nodes **[no official column extension, unverified]** | ours                                                                    |
| Embeds                        | video, images                                               | `youtube`, `image`, `file-handler`                          | MIT                                                                     |
| `@` mentions, `[[` page links | person, page, date                                          | `mention` with our lesson list                              | MIT                                                                     |
| Markdown shortcuts            | `## `, `- `, `> `, `**b**`                                  | input rules in StarterKit                                   | MIT                                                                     |

## 3. Suggestions: our lesson/course/song-notes editor

**Base**: keep our Tiptap widget, add MIT extensions, buy nothing. Every paid piece in the screenshot is either
DOCX/print (pages, Word export) which a piano lesson does not need, or a UI we already wrote.

**Layout (laptop)**, top to bottom:

1. **Ribbon**, four tabs, each tab a row of labelled groups like Word (shadcn `Tabs` + our `Toolbar`):
   - **Home**: _History_ (undo, redo) · _Text_ (bold, italic, link, clear) · _Paragraph_ (heading 1-3 dropdown, bullet,
     numbered, indent) · _Styles_ (live tiles: Body, Heading, Callout, Quote, Tip, as in Word's gallery).
   - **Insert**: _Music_ (staff, chord, scale, interval, progression, voicings, keyboard, pattern, **playable
     example**) · _Learner_ (question, exercise, steps, takeaway) · _Media_ (image, video, link to lesson/song) ·
     _Layout_ (table, toggle, columns, divider). The same list as the `/` menu (`INSERTABLES`, `GROUP_OF`).
   - **Music**: contextual tab shown when a music block is selected (Word shows Table/Picture tabs this way): key,
     clef, hand, tempo, play, transpose; replaces opening a sheet for common fields.
   - **View**: Reading / Live / **Source** (Markdoc in our CodeMirror `SourceEditor`), en | ru | side by side, outline,
     focus mode.
2. **Page**: one continuous column, no pagination; `/` menu, `⋮⋮` handle, bubble toolbar on selection, Markdown
   shortcuts.
3. **Properties panel** (right, collapsible), two tabs as in the screenshot: **Selection** (breadcrumb
   `Lesson › Section › Chord`, then the block's fields: today's `ExampleFields`/`StyleEditor`) and **Document**
   (title, level, course, tags, cover, languages, built-in vs mine, publish state).
4. **Status bar**: `Section 2 of 5 · 312 words · 4 examples · Saved` plus a problems count that opens all errors.

**Phone**: a ribbon does not fit. Facts: Word on iPhone shows the ribbon only after tapping the edit icon, as a bottom
pane with a tab picker, hidden with the down arrow (https://support.microsoft.com/en-us/word/show-or-hide-the-ribbon-in-word-for-mobile-devices);
Google Docs on phones uses a **Format** button opening Text and Paragraph sections (https://support.google.com/docs/answer/1663349);
Notion mobile shows a toolbar above the keyboard with `+`, turn into, marks **[unverified]**. Ours: a toolbar pinned
above the keyboard (`+` insert, `Aa` text, block menu, undo); `+` opens today's `InsertSheet` grouped like the Insert
tab; Properties become a bottom sheet; the `⋮⋮` handle becomes a tap on the block, then the block menu (no hover).

**Cost against the 4,785 lines** of `src/widgets/document/` (line counts from `wc -l`):

- **Reused as is** (~3,200): reader views (`ExampleView` 606, `LessonView` 226, `QuestionBlock`, `LessonBlock`,
  `ChordExamples`…), the model (`lesson-doc`, `doc-blocks`, `doc-schema`, `lesson-question`), `ExampleFields`,
  `StyleEditor`, draft and publish screens.
- **Reused, reshaped** (~800): `SlashMenu` 136, `BlockTools` 171, `menus` 161, `commands` 107, `InsertSheet` 91 feed
  the ribbon's Insert tab, the `/` menu and the phone sheet from one action list.
- **New** (estimate ~1,200-1,800 lines): `Ribbon` with tabs and groups, Styles gallery, contextual Music tab,
  Properties panel shell, status bar, phone keyboard toolbar, bubble menu, Source switch wiring. Plus MIT
  extensions: `details`, `table`, `mention`, `unique-id`, `drag-handle-react` (replacing our hand-rolled drag only if
  it handles touch better **[unverified]**).
- **Prerequisite** (from `vocabulary-and-editing.md`): the `Lesson` model must gain heading levels 1-3, italic, link,
  list kind and nesting, with a carry-forward step, before the ribbon's Text and Paragraph groups can do anything;
  today `doc-schema.ts` turns them off.
- **Not bought**: Pages, DOCX/PDF, comments, AI, Notion-like template (paid, cloud-tied, Next.js-first, and the
  Pro License forbids changing the source).
