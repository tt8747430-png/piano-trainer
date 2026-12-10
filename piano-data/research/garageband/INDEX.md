# garageband: every research file and its headings

Written by `scripts/research-index.mjs`; read a section by its line, never a file whole.

## DETECTION_RULES.md (83 lines)

- GarageBand Chord Detection Rules (line 1)
  - Where detection happens (line 7)
  - Algo 0: rule-based root voting (exact) (line 23)
    - Special cases (checked first; interval sets are relative to the bass and must match exactly) (line 32)
    - General vote (line 45)
  - Algo 1: neural network (architecture only) (line 68)
  - Naming vocabulary (from MAHarmony strings) (line 77)

## README.md (47 lines)

- GarageBand chord detection: recovered rules (line 1)
  - Compared with ChordLab's detector (`../chordlab-export/chord_detector.py`) (line 19)
  - Notes (line 38)
