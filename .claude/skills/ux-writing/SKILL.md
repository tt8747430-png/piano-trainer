---
name: ux-writing
description: >-
  Words on piano-trainer screens and boards, in English and Russian: labels, buttons, toasts, errors, empty states.
  Use when copy is written, reviewed or changed, a label is unclear, someone asks what a button should say, or a
  string is added to src/shared/i18n/locales.
---

# UX writing

Interface copy is part of a learner's task, not isolated prose. Improve the experience without inventing product
behaviour or redesigning beyond the request. On a canvas board only the words change: the kit's helpers, the board's
states, its layout and its look stay (how the canvas maps to a design tool: `canvas-design`'s
[on-our-canvas](../canvas-design/references/on-our-canvas.md)).

In a loop, follow the `work-loop` skill: a report is one line and the next item starts.

## The app's rules

- **Both languages.** The canvas is drawn in English; a string that changes changes in `en` and `ru`
  (`src/shared/i18n/locales/en`, `ru`) when it is ported, and the Russian is checked for fit (it runs longer).
  Translate meaning, not word order; no sentences concatenated around variables, plurals through the i18n templates.
  Every Russian term comes from [the glossary](references/glossary-ru.md): one term per thing, across the app.
  Every English term, and the app's spelling and punctuation, come from [the English glossary](references/glossary-en.md).
- **A musician's term always wins** over a plain-language paraphrase, and an option is never explained in a line
  under it ("Chromatically", never "in every key, up by half steps"). "Diatonic | Chromatic", not "In the key |
  Chromatic": choices side by side are the same kind of word.
- **Names come from musicians,** never invented phrases: check the area's spec (`piano-data/specs/<area>.md`) and the
  research (`research` skill) before proposing a new word.
- **Never transform a chord symbol** (no capitals over one: E♭m7 is not E♭M7).

## Rejected phrases

Never in the interface, in either language:

- Between two chords · Между двумя аккордами
- Move smoothly · Плавный переход
- Starting position · Начальное положение
- Lead into each chord · Подвести к каждому аккорду
- Function
- Pulsing chords
- Who wrote it
- Arrows: how the bass moves · Стрелки: как идёт бас
- Вторичные доминанты

## Six checks on every board

From Uxcel's "What is UX Writing?": "if the UX writing is spot-on, users won't even think about it".

1. **Every string has a job:** orientation (a title), action (a button), input (a label), feedback (a toast),
   recovery (an error and its fix), or state (a value). A string with none goes.
2. **No marketing on a working screen:** no slogans, praise of the feature, exclamation marks, "Discover", "Unlock",
   "Amazing". A screen says what is there and what it does.
3. **Fix the flow before the words:** a label that needs a second line to be understood means the control or the
   flow changes (a picture, two choices, a step removed), never an explanation under it.
4. **Microcopy is short:** a button is a verb and its object in one to three words ("Add to library"); a menu item
   one or two; a section head two to four; a toast one sentence of about eight words at most, with its Undo.
5. **The words disappear:** read the screen aloud; any word you stumble on is replaced by the one the learner uses.
6. **One voice:** calm, plain, second person ("Your songs"), present tense, sentence case, on every board; the same
   act is the same verb everywhere, the same object the same noun (Settings, never Options elsewhere).

## Writing rules this app holds

- **Buttons** start with a precise verb and name the outcome; a destructive confirm repeats it ("Delete song", never
  "Yes"). A loss that can be undone happens at once with Undo in its toast instead of a confirm (`piano-ui`).
- **Errors** say what happened, what is affected and what to do next, beside what failed; no blame, no "Oops", no
  "Something went wrong". Offline is a normal state, not an error.
- **Empty states** differ: first run points at the main action; no results names the query, suggests, and gives a
  way out ("No songs match 'fuge'. Clear filters").
- **Never imply success** before the system confirms it; distinguish saved, sent, queued and published.
- **Never invent** features, limits, prices, policies or claims; mark what needs confirmation. Do not silently alter
  consent, privacy, payment or deletion copy.

The general craft of interface writing beyond these is `impeccable`'s; this app's rules above win where they differ.

## Modes

| Mode      | When                                                                 | Does                                                                                                   |
| --------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Review    | only a review was asked for                                          | no edits; findings table below                                                                         |
| Rewrite   | default when intent is unclear (what is found is fixed, `piano-way`) | the smallest change that resolves each issue; tokens, variables and structure kept                     |
| Generate  | copy for new screens or missing states                               | from visible product facts; uncertain behaviour marked                                                 |
| Harmonise | a flow uses several words for one thing                              | pick the term from existing evidence (code, `en` strings, spec); one term per object, one verb per act |

Read each string on its whole screen, in a screenshot at phone and laptop, never as a line of the generator alone.
After an edit, compare both sizes, every sheet and state, for wrapping, truncation and the Russian's length.

## Report

A review starts with one sentence of scope, then:

| Priority | Location | Current | Proposed | Why |
| -------- | -------- | ------- | -------- | --- |

Critical obscures a consequence, misleads or blocks a task; Important causes ambiguity, inconsistency or likely
layout failure; Improvement strengthens clarity or tone. Do not inflate severity. After an edit, report only what
changed, the term decisions, what was verified, and what still needs confirmation.
