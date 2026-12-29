# UX principles, as this app reads them

A review names the principle a finding breaks. Sources: Laws of UX, Figma's seven UI principles, the UX Design
Institute's fundamentals. The laws with their sources and numbers: [laws](laws.md).

## The learner

Hands on the keys, a phone on the stand, often one free hand, sometimes offline in a hall. What they came to do (play
this song, learn this lesson, write this bar) is the screen's first and largest thing.

## Principles

| Principle              | Here                                                                                       |
| ---------------------- | ------------------------------------------------------------------------------------------ |
| Hierarchy              | one primary action; size, weight and space say what matters                                |
| Progressive disclosure | the next step, not every option; detail behind ⓘ, sheets and folds                         |
| Consistency            | one component per job; familiar platform patterns beat inventions                          |
| Contrast               | blue marks the one main action, yellow Play; danger is red and alone; 4.5:1 in both themes |
| Proximity              | what belongs together sits closer; destructive acts sit apart                              |
| Alignment              | one gutter, one grid, shared edges, tabular numbers                                        |
| Context                | the same features upright, on its side and on a laptop; offline is no error                |
| User control           | Undo or confirm every loss; a way back from every screen; drafts kept                      |
| Feedback               | every tap answers within 100ms; a toast says what happened; empty states                   |
| Accessibility          | WCAG 2.2 AA: 44px targets, focus order, names matching labels, reduced motion              |
| Speed                  | under 400ms from tap to response; no layout shift                                          |

Laws that shape layouts: Fitts (primary acts large, in the thumb's reach), Hick and Miller (few choices, the rest
folded), serial position (the key act first or last), Von Restorff (one main action per screen), goal-gradient and
Zeigarnik (show progress, Continue), peak-end (a lesson's end says what was done and what is next), Jakob (work like
the apps learners know), Postel (accept `6/8`, `6:8`, chords typed many ways; output one form), Tesler (defaults carry
what cannot be removed), active user (teach in place with empty states and ⓘ).

## Order by relevance

- What the learner came for first, then what they use most; rare and dangerous last, apart.
- In a list: Recently used and Favourites first, then the learner's level or the musician's order (circle of fifths,
  scale degrees, learning order), never alphabetical when a musical order exists.
- In a sheet: the setting most changed at the top. In a bar: the primary action trailing (Apple HIG), the subject's
  own controls beside it, then the gear, then More, last.
- The same kind of list is ordered the same way on every screen.

## One thing, one icon, one word

- One glyph per object or act across the app, the canvas and both sizes. Lucide only, one stroke weight; the app's
  own glyphs (`packages/ui/src/icons.ts`) only where Lucide has none.
- Before choosing an icon, grep what that thing already wears (`grep -rn "<Name>" src --include=*.tsx`) and reuse it;
  a change of icon changes it on every screen in the same commit.
- Same object, same word on every screen (Settings, never Options here and Preferences there).
