# Content and testing architecture: how comparable apps do it

Question (owner, 2026-12-11): should Piano Trainer (a) move all built-in learning content (courses, lessons, pieces,
patterns, exercises; today TypeScript in `src/entities/*/content/`, already exported to Supabase) fully into the
database, and (b) delete all its automated tests and write tests again only when needed?

Method: primary sources only (company engineering blogs, official docs, open-source code read on GitHub, the local
static research in `piano-data/research/`). Each claim carries its source and a mark: **exact** (stated in or read from
the source) or **inferred** (my reading). Web pages were read on 2026-12-11; GitHub code is the `main`/`develop`
branch on that day. Where nothing primary exists, that is said.

## 0. Where Piano Trainer stands today (read from the repo)

- Built-in content is TypeScript: about 305 non-test `.ts` files in `src/entities/*/content/` (124 course, 112 piece,
  54 lesson, 9 pattern, others); all `.ts` under `content/` folders, tests and the content API included, total about
  33k lines. **exact** (`find src -path '*/content/*'`).
- It is already a hybrid. `scripts/export-content.mjs` writes every bundled item as a row
  `(kind, id, version, status, audience, meta, body)` with `version = contentHash(JSON.stringify(body))`
  (`src/app/content/export-content.ts:20`). **exact**.
- At run time `startContentUpdates` waits 3 s (and on `online`), asks Supabase for every published `(kind, id, version)`,
  drops cached items whose version now equals the bundled one, fetches bodies whose version differs from both bundle
  and cache in batches of 50, and stores them in IndexedDB `pt-content` (`src/app/content/content-updates.ts`,
  `src/shared/api/content/updates.ts`, `cache.ts`). Selectors overlay kept bodies on the bundle
  (`src/entities/piece/model/selectors.ts:46-55`), accepting a body only if a guard passes (`updatesPiece`,
  `src/entities/piece/model/content-record.ts:15`). **exact**.
- Every published version is kept in `content_versions` by trigger (`supabase/migrations/20261029140000_content.sql`).
  `content_items` has no column for the *format* (schema) version of a body or the oldest app able to read it;
  `version` is a content hash. **exact** (lines 16-27).
- Content text is bilingual inline: `title: { en: …, ru: … }` (e.g. `src/entities/lesson/content/bass-clef.ts:5`). **exact**.
- The PWA precaches all built JS (`globPatterns: ['**/*.{js,css,html,…}']`, `vite.config.ts:77-99`), so the bundled
  content is offline from the first visit. **exact**.
- Tests: 753 `*.test.ts(x)` files in `src` (269 shared, 122 features, 116 pages, 102 widgets, 98 entities, 41 app,
  5 styles; 207 are `.tsx`), plus 4 Playwright specs in `e2e/` and SQL access tests in `supabase/tests/`. **exact**.

## 1. Content: what comparable apps do

### 1.1 Duolingo

- Course data is "processed off-line and serialized into files in AWS S3"; the Session Generator fetches it and caches it
  in memory; user data is fetched separately because it cannot be shared. **exact**:
  [Rewriting Duolingo's engine in Scala, 2017-01-31](https://blog.duolingo.com/rewriting-duolingos-engine-in-scala).
  So content is a published, serialised artefact built offline from an authoring system, not rows queried live. **inferred**.
- Apps "request and parse your entire course metadata on app startup"; Duolingo is moving to fetching only the current
  section ("up to a 90% reduction"); "prefetching lessons for offline usage" was moved after the home screen loads.
  **exact**: [3 interesting engineering problems, 2024-05-15](https://blog.duolingo.com/unique-engineering-problems).
  Content is downloaded, not bundled, and offline is a prefetch of upcoming lessons. **inferred**.
- Authoring: courses ("trees") are built in contributor tooling, measured by course-quality metrics (lexemes per lesson
  "between 6 and 7 is optimal", lessons per skill 4-6, quit rate, CEFR level) and released "as A/B experiments to a
  portion of learners". **exact**: [Improving course creation, 2019-09-09](https://blog.duolingo.com/how-were-improving-duolingos-course-creation-process).
- Exercises are generated from a structured prompt template (language, CEFR level, theme filled by engineering;
  exercise type and grammar by the designer; fixed rules such as length under 75 characters), then a human selects and
  edits, and experts approve before release. **exact**: [How Duolingo uses AI to create lessons faster, 2023-06-22](https://blog.duolingo.com/large-language-model-duolingo-lessons).
- Content versioning versus app versions, schema validation of course data, the client cache format: **no primary
  source found.** Third-party "Duolingo offline" guides exist but are not primary and contradict each other.

### 1.2 Khan Academy

- Content entities are immutable objects in a "frozen model store"; edits make revision entities; a **publish** builds a
  new store keyed by SHA-1 and a single setting `last_published_commit` points to the live one; servers switch on the
  next request. **exact**: [Evolving our content infrastructure (W. Chargin, 2016-09-19)](https://blog.khanacademy.org/?p=380).
- i18n: translation goes through Crowdin; because each English publish "risks reverting content to English", they
  replaced the single pointer with `last_published_commits`, one published version **per locale**, so a locale can stay
  on an older, fully translated version. **exact** (same post).
- Later each item was stored separately keyed by a hash of its data, with a manifest mapping item IDs to hashes; servers
  fetch only the items a request needs and keep frequent ones in memory. **exact**:
  [Memcached-backed content infrastructure (B. Kraft, 2017-05-15)](https://blog.khanacademy.org/?p=373).
  This is the same shape as Piano Trainer's `(kind, id) -> version hash` list plus bodies. **inferred**.
- Schema validation of content (open source, Perseus, Khan's exercise format): `parse-perseus-json` parses raw JSON into
  the TS type, "gracefully handles old data formats" by defaulting missing fields and migrating renamed ones; each
  parser has a typetest so parser and type cannot drift; **regression tests** run real production items (archive of
  November 2024) through the parser, and contributors must add old-format data whenever they add or rename a field.
  **exact**: [Khan/perseus `packages/perseus-core/src/parse-perseus-json/README.md`](https://github.com/Khan/perseus/blob/main/packages/perseus-core/src/parse-perseus-json/README.md).
  Perseus also ships `perseus-linter` (lint rules for content JSON, catching errors "before they are published") and
  `perseus-editor` (the authoring UI). **exact** (package list of the repo).
- Offline: Khan Academy's own apps download videos; offline exercises are served through Kolibri (below). The official
  material found is support-forum replies, not engineering posts. **No primary engineering source found** for Khan's own
  offline app.

### 1.3 Kolibri / Kolibri Studio (Learning Equality; open source; offline-first education, carries Khan content)

- Authoring is in Studio; a channel is published and imported by devices from Studio, a peer device on the LAN, or a USB
  drive; internet is needed only for online import or update. Updates are an explicit "UPDATE CHANNEL" step, advised
  during low activity because updates to channels used in lessons "may break them". **exact**:
  [Kolibri docs, Channels and resources](https://kolibri.readthedocs.io/en/latest/manage/resources.html).
- Content has its own **schema version, separate from the app version**: `CONTENT_DB_SCHEMA_VERSIONS` lists versions 1-7
  and older betas; `CONTENT_SCHEMA_VERSION = VERSION_7` is "the latest compatible exported schema version for this
  version of Kolibri"; channels also carry `channel_version`. **exact**:
  [`kolibri/core/content/constants/schema_versions.py`](https://github.com/learningequality/kolibri/blob/develop/kolibri/core/content/constants/schema_versions.py),
  [`kolibri/core/content/models.py`](https://github.com/learningequality/kolibri/blob/develop/kolibri/core/content/models.py) (line 517).

### 1.4 Anki (open source)

- No built-in course content: decks are user data or shared `.apkg` packages. The exporter offers "Support older Anki
  versions (slower/larger files)"; without it "older Anki clients cannot read the file". **exact**:
  [Anki manual, Exporting](https://docs.ankiweb.net/exporting.html). So the content *format* is versioned and the
  writer can target older readers. **inferred**.
- Collection schema: `SCHEMA_MIN_VERSION = 11`, `SCHEMA_MAX_VERSION = 18`; new files start at 11 and are upgraded step by
  step (`if ver < 14 … if ver < 15 …`); there is a downgrade path back to 11; opening a file outside the range fails
  with `FileTooOld` / `FileTooNew`. **exact**:
  [`rslib/src/storage/upgrades/mod.rs`](https://github.com/ankitects/anki/blob/main/rslib/src/storage/upgrades/mod.rs),
  [`rslib/src/storage/sqlite.rs`](https://github.com/ankitects/anki/blob/main/rslib/src/storage/sqlite.rs) (lines 486-487).
- Sync: the first sync is one-way; afterwards changes merge; note-type (schema) changes "can't be merged" and force a
  one-way sync; when the same card is reviewed twice it keeps the state of the latest answer. **exact**:
  [Anki manual, Syncing](https://docs.ankiweb.net/syncing.html).

### 1.5 Installed music apps (local static research in this repo)

- **Metronaut**: ships a 75,879-byte `Resources/all.json` seed (149 pieces, 73 collections, a `cursor` 7065) and a live
  catalog API whose `All` payload also carries `cursor`. **exact**. That the seed is a first-launch snapshot followed by
  cursor deltas is **inferred** by that research. Source: `piano-data/research/metronaut/CATALOG_MODEL.md` §1, §3.
- **Tiny Instrument**: the curriculum is compiled Swift (`Models/TheoryCurriculum+Chapter0…9.swift`); 73 songs are
  bundled JSON (`Resources/Songs/*.json`); sound fonts beyond the bundled ones are downloaded from GitHub releases; the
  app is English only. **exact**: `piano-data/research/tiny-instrument/01_CONTENT_MODEL.md` §1-2,
  `04_DESIGN_SYSTEM.md`/`05_SOUND_MIDI.md` (INDEX line 60), `07_ANALYTICS_PRIVACY_LOCALISATION.md`.
- **Chordio**: lessons and score packs are bundled NSKeyedArchiver files authored in a separate tool,
  "ChordioLessonCreator", by drag and drop. **exact**: `piano-data/research/chordio/CONTENT_FORMATS.md` §1.
- Pattern across the three: built-in learning content ships **inside the app**; only catalogues and large media come
  from the network. **inferred**.

### 1.6 Simply Piano (JoyTunes), flowkey, Yousician, Skoove, Mimo, Brilliant

- Simply Piano: the only engineering posts found are "A look under-the-hood of Simply Piano" Part 1 (UI frameworks:
  native menus, Sparrow/libgdx in-game; Yoni Tsafir, 2018) and Part 2 (MusicSense recognition). Neither describes content
  storage or delivery. **exact** for the topics: [Part 1](https://medium.com/hellosimply/a-look-under-the-hood-of-simply-piano-part-1-7050d297f611),
  [Part 2](https://medium.com/hellosimply/a-look-under-the-hood-of-simply-piano-part-2-3ba3cafa1bbf).
- flowkey, Yousician, Skoove, Mimo, Brilliant: **no primary engineering source found** on content architecture or
  testing (searches returned marketing, help pages and third-party reviews only). Brilliant's help pages say lessons need
  a connection (not checked at source; not relied on).

### 1.7 Platform guidance (offline-first PWA)

- Precaching: Workbox downloads the precache list at `install`; on an update it works out "which assets are completely
  new and which … need updating" and fetches only those; removed entries are deleted at `activate`; revisions must come
  from a build tool. **exact**: [workbox-precaching](https://developer.chrome.com/docs/workbox/modules/workbox-precaching).
- Strategies: cache-only needs assets precached; cache-first for hash-versioned static assets; network-first for data
  that should be fresh online with an offline fallback; stale-while-revalidate for data that may be briefly stale.
  **exact**: [Caching strategies overview](https://developer.chrome.com/docs/workbox/caching-strategies-overview).
- Storage: Cache Storage for the resources that load the app; "For other data, use IndexedDB"; site data is "best
  effort" and the browser "may evict site data at its discretion"; Safari caps script-writable storage at seven days
  unless the site is an installed PWA; persistent storage "is not automatically cleared". **exact**:
  [Storage for the web](https://web.dev/articles/storage-for-the-web).
  Consequence: an IndexedDB copy of content is a cache that can vanish; precached JS is restored only by the service
  worker, so content that must work offline on first run belongs in the precache. **inferred**.
- Supabase has no built-in offline mode: its offline pages point to partners (PowerSync, ElectricSQL, RxDB, Replicache,
  Legend-State) and tutorials ([offline tag](https://supabase.com/blog/tags/offline)). **exact**. Its WatermelonDB
  tutorial syncs with two RPCs (`pull` with `last_pulled_at`, `push`), last write wins, and names the cost: "maintain the
  database schema in Supabase, and the local schema" and "the amount of friction it adds to changing the data model".
  **exact**: [Offline-first React Native Apps with Expo, WatermelonDB, and Supabase (2023-10-08)](https://supabase.com/blog/react-native-offline-first-watermelon-db).

## 2. Testing: what such teams keep and drop

- **Duolingo** is adding tests, not removing them: an LLM pipeline wrote iOS unit tests aimed at ViewModels and
  Repositories ("Files that follow clean MVVM patterns" are upweighted); MVVM coverage went "from 9% to 30%" over 250
  PRs, each reviewed by an engineer; "verification becomes the bottleneck" as code gets cheaper. **exact**:
  [Automated unit test generation pipeline for iOS (K. Agrawal, 2026-06-24)](https://blog.duolingo.com/ai-ios-unit-test-generation-pipeline/).
  For the session-generator rewrite they tested "virtually every single method", with unit, integration and feature
  tests. **exact**: [Scala rewrite](https://blog.duolingo.com/rewriting-duolingos-engine-in-scala). They also A/B test
  content and models ("we believe in testing everything"). **exact**: [unique engineering problems](https://blog.duolingo.com/unique-engineering-problems).
- **Khan Academy (Perseus)** keeps data-driven **regression tests on real old content** plus typetests tying parsers to
  types (§1.2). **exact**. Their memcached move exposed "a blind spot in our testing" on internationalised pages and was
  rolled out from about 1% of requests. **exact** ([post](https://blog.khanacademy.org/?p=373)).
- **Anki** keeps **migration round-trip tests** inline with the upgrade code: `migrated_entities_survive_schema_11_roundtrip`
  and a test that fails if `SCHEMA_MAX_VERSION` moves without a downgrade path; tests that files below min / above max
  are refused. **exact**: [`upgrades/mod.rs`](https://github.com/ankitects/anki/blob/main/rslib/src/storage/upgrades/mod.rs),
  [`sqlite.rs`](https://github.com/ankitects/anki/blob/main/rslib/src/storage/sqlite.rs) (lines 725-837). All checks run
  through one command, `./ninja check`. **exact**: [docs/development.md](https://github.com/ankitects/anki/blob/main/docs/development.md).
- **Google**: brittle tests make "test maintenance … consume a larger and larger proportion of the team's time"; "the
  ideal test is unchanging"; test via public APIs so tests "fail only in the event of meaningful changes"; test state,
  not interactions. **exact**: [Software Engineering at Google, ch. 12](https://abseil.io/resources/swe-book/html/ch12.html).
  "Change-Detector Tests Considered Harmful" (Testing on the Toilet, 2015-01-27) titles the same point; the body did not
  render, so only the title is cited. [link](https://testing.googleblog.com/2015/01/testing-on-toilet-change-detector-tests.html).
- **Published views on deleting tests**: Ham Vocke (Thoughtworks), on martinfowler.com: "I delete high-level tests
  that are already covered on a lower level", "Every single test in your test suite is additional baggage", "hit the
  delete key", and keep end-to-end tests "to a bare minimum"; but also "If a higher-level test spots an error and there's
  no lower-level test failing, you need to write a lower-level test". **exact**:
  [The Practical Test Pyramid (2018-02-26)](https://martinfowler.com/articles/practical-test-pyramid.html).
- **No primary source found that recommends deleting a whole suite** and rewriting tests on demand. Every source above
  deletes *selectively*: duplicates, brittle or change-detector tests, surplus end-to-end tests. **exact** as a statement
  about what was found.

## 3. What this means for Piano Trainer

### (a) Content fully in the database

1. **Do not make the database the only copy the app can read.** Every offline-capable system found ships or
   downloads a *published snapshot* and reads it locally: Duolingo serialised files then prefetch (§1.1), Khan frozen
   publishes (§1.2), Kolibri imported channel databases (§1.3), Metronaut's bundled seed plus cursor (§1.5), the
   installed piano apps' bundled lessons (§1.5). A DB-only app would show empty Learn pages on a first offline run, and
   an IndexedDB copy can be evicted (§1.7). **inferred** from the cited facts.
2. **Moving the source of truth is a different, defensible change.** If the owner wants to author in the database
   (the admin content editor already exists: `/admin`, `widgets/content-editor`), the evidence supports: author and
   publish in Supabase, then **generate the bundled seed from the published rows at build time** (JSON precached by
   Workbox, revisioned by the build), and keep today's version-list delta update. That is Metronaut's seed-plus-cursor
   and Khan's publish-snapshot pattern. **inferred**.
3. **Add a content format version, separate from the app version and the content hash.** Kolibri keeps
   `CONTENT_SCHEMA_VERSION` per app build and a list of readable versions; Anki refuses files outside
   `[MIN, MAX]` and can write for older readers (§1.3, §1.4). Today `content_items` has only a hash, so a body written in
   a newer shape can reach an older installed PWA, held back only by per-kind guards such as `updatesPiece`. Concretely:
   a `format` column, `versions()` filtered to formats this build can read. **inferred**.
4. **Validate at the boundary, with regression data.** TypeScript content is checked by `tsc` for free; content read
   from the database is `unknown` (`ContentItem.body`). Perseus's answer: parsers whose inferred types are typetested
   against the data types, migration of old shapes inside the parser, and regression fixtures of real old content
   (§1.2). Moving content to the DB without this trades a compile-time check for silent runtime gaps. **inferred**.
5. **Keep publish history and rollback** (already present: `content_versions`). Khan pins a published pointer; Kolibri
   warns that updates can break lessons in use (§1.2, §1.3). **inferred**.
6. **i18n:** with two locales authored together, inline `{ en, ru }` is fine. Khan's per-locale published pointer
   matters only once translation lags authoring (§1.2). **inferred**.
7. **Supabase gives no offline layer**; a full sync engine (PowerSync and the like) brings a second local schema and
   friction on every model change (§1.7). For read-only built-in content, the existing hash-list + IndexedDB overlay is
   the lighter fit. **inferred**.

### (b) Deleting all ~757 test files

1. **No primary source supports deleting the whole suite.** The teams found keep or grow tests on core logic (Duolingo),
   on migrations of saved data (Anki), and on old content formats (Khan); the deletion advice is selective (§2).
2. **Keep (evidence-backed):**
   - unit tests on the pure kernel, `src/shared/lib/{music,notation,arrangement,exercise,schedule}` and
     `entities/*/model` (the 90% coverage gate in `test:cov` already names them): Duolingo, Google ch. 12;
   - every saved-store `steps` migration test and `saved-store.test.ts` (the repo rule "Saved stores carry a save forward
     and lose none" depends on them): Anki's round-trip tests;
   - content parsing / guard tests and the export tests (`src/app/content/*.test.ts`, `src/shared/api/content/*.test.ts`,
     `entities/*/content/*.test.ts`), extended with old-format fixtures: Perseus;
   - `src/app/architecture.test.ts`, `settings-homes.test.ts`, `theme-boot.test.ts`, `avoid-words.test.ts` (cheap,
     enforce standing rules);
   - `supabase/tests/*-access.sql` (who can read and write what);
   - the 4 Playwright specs as a smoke test, kept few (Vocke).
3. **Candidates to delete (evidence-backed criteria, not a list read file by file):** tests that duplicate a
   lower-level test of the same rule; tests asserting markup, class names or call order rather than outcomes
   (change-detector, interaction tests); tests rewritten on most UI changes. The 207 `.tsx` tests in pages, widgets and
   features are where to look first. **inferred**: which of them qualify needs reading each one.
4. **Caveat:** CLAUDE.md says CI runs only by hand and the local tests are the gate before `main`, and loops already run
   no tests. Removing the suite removes the only automated gate; the "write when needed" moment is usually found by a
   learner losing data. **inferred**.

## Sources not reachable or not primary

- Duolingo offline behaviour, Brilliant offline, flowkey/Yousician/Skoove/Mimo architecture: only third-party or help
  pages; not used for claims.
- The "Change-Detector Tests" post body did not render; only its title and date are cited.
- Duolingo's MVVM test talk figures (700 PRs, 11%→24%) appear only in a secondary write-up; not used.
